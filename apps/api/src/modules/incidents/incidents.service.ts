import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import type { Prisma } from "../../generated/prisma/client";
import { PrismaService } from "../../infrastructure/prisma/prisma.service";
import type { SessionUser } from "../../common/types/auth.types";
import { CreateIncidentDto, IncidentQueryDto } from "./dto/incidents.dto";
import { incidentScope, assertCategory, assertReportLocation } from "./helpers/incident-policy";
import { incidentTransaction } from "./helpers/incident-transaction";
import { computeSlaDeadlines } from "./helpers/sla.helper";
import { INCIDENT_SELECT, presentIncident } from "./presenters/incident.presenter";

// Tạo bộ lọc danh sách kết hợp quyền và các điều kiện tìm kiếm đã được kiểm tra.
function listWhere(actor: SessionUser, query: IncidentQueryDto): Prisma.incidentsWhereInput {
  const search = query.search
    ? {
        OR: [
          { title: { contains: query.search, mode: "insensitive" as const } },
          { location_description: { contains: query.search, mode: "insensitive" as const } },
        ],
      }
    : {};
  return {
    AND: [
      incidentScope(actor),
      {
        status: query.status,
        priority: query.priority,
        building_id: query.buildingId,
        category_code: query.categoryCode,
      },
      search,
    ],
  };
}

@Injectable()
export class IncidentsService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  // Liệt kê phiếu có phân trang và tổng số theo cùng bộ lọc, trong một snapshot.
  async list(actor: SessionUser, query: IncidentQueryDto) {
    const where = listWhere(actor, query);
    const [rows, total] = await this.prisma.$transaction(
      [
        this.prisma.incidents.findMany({
          where,
          select: INCIDENT_SELECT,
          orderBy: [{ created_at: "desc" }, { id: "desc" }],
          take: 25,
          skip: (query.page - 1) * 25,
        }),
        this.prisma.incidents.count({ where }),
      ],
      { isolationLevel: "RepeatableRead" },
    );
    return { items: rows.map((row) => presentIncident(row, actor)), total, page: query.page, pageSize: 25 };
  }

  // Lấy chi tiết bằng cùng phạm vi quyền với danh sách; chỉ công khai chi phí cho cư dân khi được phép.
  async detail(actor: SessionUser, id: string) {
    const row = await this.prisma.incidents.findFirst({
      where: { AND: [{ id }, incidentScope(actor)] },
      select: {
        ...INCIDENT_SELECT,
        description: true,
        first_responded_at: true,
        closed_at: true,
        resolved_at: true,
        root_cause: true,
        resolution_summary: true,
        estimated_cost: true,
        actual_cost: true,
        funding_source: true,
        payer_description: true,
        cost_basis: true,
        cost_visible_to_reporter: true,
        cost_confirmed_at: true,
        users_incidents_cost_confirmed_byTousers: { select: { full_name: true } },
        feedback: { select: { id: true, rating: true, comment: true, created_at: true } },
      },
    });
    if (!row) throw new NotFoundException("Không tìm thấy phiếu trong phạm vi truy cập.");
    const canSeeCost = actor.role !== "RESIDENT" || row.cost_visible_to_reporter;
    return {
      ...presentIncident(row, actor),
      description: row.description,
      firstRespondedAt: row.first_responded_at,
      closedAt: row.closed_at,
      resolvedAt: row.resolved_at,
      rootCause: row.root_cause,
      resolutionSummary: row.resolution_summary,
      cost: canSeeCost
        ? {
            estimatedCost: row.estimated_cost !== null ? Number(row.estimated_cost) : null,
            actualCost: row.actual_cost !== null ? Number(row.actual_cost) : null,
            fundingSource: row.funding_source,
            payerDescription: row.payer_description,
            costBasis: row.cost_basis,
            visibleToReporter: row.cost_visible_to_reporter,
            confirmedAt: row.cost_confirmed_at,
            confirmedByName: row.users_incidents_cost_confirmed_byTousers?.full_name ?? null,
          }
        : null,
      feedback: row.feedback
        ? {
            id: row.feedback.id,
            rating: row.feedback.rating,
            comment: row.feedback.comment,
            createdAt: row.feedback.created_at,
          }
        : null,
    };
  }

  // Tạo phiếu NEW kèm mốc SLA mặc định; trigger SQL ghi lịch sử trong cùng giao dịch.
  async create(actor: SessionUser, dto: CreateIncidentDto) {
    const id = await incidentTransaction(this.prisma, actor, async (tx) => {
      await assertReportLocation(tx, actor, dto);
      await assertCategory(tx, dto.categoryCode);
      const sla = computeSlaDeadlines("NORMAL");
      const row = await tx.incidents.create({
        data: {
          title: dto.title,
          description: dto.description,
          reporter_id: actor.id,
          building_id: dto.buildingId,
          apartment_id: dto.apartmentId ?? null,
          location_type: dto.locationType,
          location_description: dto.locationDescription,
          category_code: dto.categoryCode ?? null,
          ...sla,
          updated_by: actor.id,
        },
        select: { id: true },
      });
      return row.id;
    });
    return this.detail(actor, id);
  }

  // Đọc lịch sử theo trang; chỉ cho ADMIN xem bản ghi chi phí nội bộ (COST).
  async history(actor: SessionUser, id: string, page: number) {
    const allowedEvents =
      actor.role === "ADMIN"
        ? ["CREATED", "STATUS", "CATEGORY", "PRIORITY", "ASSIGNMENT", "WORKLOG", "COST"]
        : ["CREATED", "STATUS", "CATEGORY", "PRIORITY", "ASSIGNMENT", "WORKLOG"];
    const where: Prisma.incident_historyWhereInput = {
      incident_id: id,
      event_type: { in: allowedEvents },
      incidents: incidentScope(actor),
    };
    await this.detail(actor, id);
    const [items, total] = await this.prisma.$transaction(
      [
        this.prisma.incident_history.findMany({
          where,
          select: {
            id: true,
            event_type: true,
            old_data: true,
            new_data: true,
            reason: true,
            created_at: true,
            users: { select: { full_name: true } },
          },
          orderBy: { id: "desc" },
          take: 25,
          skip: (page - 1) * 25,
        }),
        this.prisma.incident_history.count({ where }),
      ],
      { isolationLevel: "RepeatableRead" },
    );
    return {
      items: items.map((item) => ({
        id: item.id.toString(),
        eventType: item.event_type,
        oldData: item.old_data,
        newData: item.new_data,
        reason: item.reason,
        createdAt: item.created_at,
        actorName: item.users.full_name,
      })),
      total,
      page,
      pageSize: 25,
    };
  }
}
