import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
} from "@nestjs/common";
import type { Prisma } from "../../generated/prisma/client";
import { PrismaService } from "../../infrastructure/prisma/prisma.service";
import type { SessionUser } from "../../common/types/auth.types";
import { NotificationsService } from "../notifications/notifications.service";
import type { CreateIncidentCommentDto } from "./dto/incident-phase3.dto";
import { scopedIncident } from "./helpers/incident-policy";
import { incidentTransaction } from "./helpers/incident-transaction";

const READONLY_STATUSES = ["CLOSED", "REJECTED", "CANCELLED"];

@Injectable()
export class IncidentCommentsService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(NotificationsService)
    private readonly notifications: NotificationsService,
  ) {}

  // Lấy danh sách bình luận phân trang; luôn ẩn ghi chú nội bộ đối với cư dân
  async list(actor: SessionUser, incidentId: string, page: number) {
    const take = 25;
    await scopedIncident(this.prisma, actor, incidentId);

    const where: Prisma.incident_commentsWhereInput = {
      incident_id: incidentId,
      ...(actor.role === "RESIDENT" ? { is_internal: false } : {}),
    };

    const [rows, total] = await this.prisma.$transaction([
      this.prisma.incident_comments.findMany({
        where,
        select: {
          id: true,
          body: true,
          is_internal: true,
          created_at: true,
          author_id: true,
          users: { select: { full_name: true, role: true } },
        },
        orderBy: [{ created_at: "asc" }, { id: "asc" }],
        take,
        skip: (page - 1) * take,
      }),
      this.prisma.incident_comments.count({ where }),
    ]);

    return {
      items: rows.map((row) => ({
        id: row.id,
        body: row.body,
        isInternal: row.is_internal,
        createdAt: row.created_at,
        authorId: row.author_id,
        authorName: row.users.full_name,
        authorRole: row.users.role,
      })),
      total,
      page,
      pageSize: take,
    };
  }

  // Tạo bình luận mới hoặc ghi chú nội bộ và gửi thông báo tới bên liên quan
  async create(
    actor: SessionUser,
    incidentId: string,
    dto: CreateIncidentCommentDto,
  ) {
    const isInternal = Boolean(dto.isInternal);
    if (isInternal && actor.role === "RESIDENT") {
      throw new ForbiddenException("Cư dân không được tạo ghi chú nội bộ.");
    }

    return incidentTransaction(this.prisma, actor, async (tx) => {
      const item = await scopedIncident(tx, actor, incidentId);
      if (READONLY_STATUSES.includes(item.status)) {
        throw new BadRequestException("Phiếu đã kết thúc, không thể trao đổi thêm.");
      }

      const created = await tx.incident_comments.create({
        data: {
          incident_id: incidentId,
          author_id: actor.id,
          body: dto.body,
          is_internal: isInternal,
        },
        select: {
          id: true,
          body: true,
          is_internal: true,
          created_at: true,
          author_id: true,
          users: { select: { full_name: true, role: true } },
        },
      });

      const meta = await tx.incidents.findUnique({
        where: { id: incidentId },
        select: {
          ticket_no: true,
          reporter_id: true,
          incident_assignments: {
            where: { ended_at: null },
            select: { technician_id: true },
            take: 1,
          },
        },
      });

      if (meta && !isInternal && actor.id !== meta.reporter_id) {
        await this.notifications.createInTx(tx, {
          userId: meta.reporter_id,
          incidentId,
          title: `Phản hồi mới trên phiếu #${meta.ticket_no.toString()}`,
          body: `${actor.fullName}: ${dto.body.slice(0, 120)}`,
        });
      }
      const techId = meta?.incident_assignments[0]?.technician_id;
      if (meta && techId && techId !== actor.id) {
        await this.notifications.createInTx(tx, {
          userId: techId,
          incidentId,
          title: `${isInternal ? "Ghi chú nội bộ" : "Trao đổi mới"} trên phiếu #${meta.ticket_no.toString()}`,
          body: `${actor.fullName}: ${dto.body.slice(0, 120)}`,
        });
      }

      return {
        id: created.id,
        body: created.body,
        isInternal: created.is_internal,
        createdAt: created.created_at,
        authorId: created.author_id,
        authorName: created.users.full_name,
        authorRole: created.users.role,
      };
    });
  }
}
