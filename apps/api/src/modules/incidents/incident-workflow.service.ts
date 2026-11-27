import { BadRequestException, ConflictException, ForbiddenException, Inject, Injectable } from "@nestjs/common";
import { PrismaService } from "../../infrastructure/prisma/prisma.service";
import type { SessionUser } from "../../common/types/auth.types";
import { IncidentStatusDto, IncidentTriageDto } from "./dto/incidents.dto";
import { incidentActions, STATUS_LABELS_VI } from "./presenters/incident.presenter";
import { incidentTransaction } from "./helpers/incident-transaction";
import { computeSlaDeadlines } from "./helpers/sla.helper";
import { assertCategory, scopedIncident } from "./helpers/incident-policy";
import { IncidentsService } from "./incidents.service";
import { NotificationsService } from "../notifications/notifications.service";

@Injectable()
export class IncidentWorkflowService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(IncidentsService) private readonly incidents: IncidentsService,
    @Inject(NotificationsService) private readonly notifications: NotificationsService,
  ) {}

  // Chuyển trạng thái được phép và kiểm soát phiên bản để tránh ghi đè thao tác khác.
  async status(actor: SessionUser, id: string, dto: IncidentStatusDto) {
    await incidentTransaction(this.prisma, actor, async (tx) => {
      const item = await scopedIncident(tx, actor, id);
      if (item.version !== dto.version)
        throw new ConflictException("Phiếu vừa thay đổi. Hãy tải lại trước khi thao tác.");
      if (!incidentActions(item.status, actor).includes(dto.status))
        throw new BadRequestException("Không được chuyển trạng thái theo thao tác này.");
      if (["REJECTED", "CANCELLED", "REOPENED"].includes(dto.status) && !dto.reason)
        throw new BadRequestException("Cần nhập lý do cho thao tác này.");
      if (["CLOSED", "CANCELLED", "REJECTED"].includes(dto.status)) {
        const defaultReason =
          actor.role === "ADMIN" ? "Ban quản lý xác nhận hoàn thành." : "Cư dân xác nhận hoàn thành.";
        await tx.incident_assignments.updateMany({
          where: { incident_id: id, ended_at: null },
          data: { ended_at: new Date(Date.now() + 1), end_reason: dto.reason || defaultReason },
        });
      }
      const responded = actor.role === "ADMIN" && !item.first_responded_at;
      const result = await tx.incidents.updateMany({
        where: { id, version: dto.version },
        data: {
          status: dto.status,
          updated_by: actor.id,
          change_reason: dto.reason || null,
          ...(responded ? { first_responded_at: new Date() } : {}),
          ...(dto.status === "CLOSED" ? { closed_at: new Date() } : {}),
          ...(dto.status === "REOPENED" ? { resolved_at: null, closed_at: null } : {}),
        },
      });
      if (!result.count) throw new ConflictException("Phiếu vừa được người khác cập nhật.");
      if (actor.id !== item.reporter_id) {
        const statusLabel = STATUS_LABELS_VI[dto.status] ?? dto.status;
        await this.notifications.createInTx(tx, {
          userId: item.reporter_id,
          incidentId: id,
          title: `Cập nhật trạng thái phiếu #${item.ticket_no.toString()}`,
          body: `Phiếu của bạn đã chuyển sang trạng thái "${statusLabel}".${dto.reason ? ` Lý do: ${dto.reason}` : ""}`,
        });
      }
    });
    return this.incidents.detail(actor, id);
  }

  // Ban quản lý xác nhận danh mục và ưu tiên, đồng bộ lại hạn SLA và lưu lịch sử thay đổi.
  async triage(actor: SessionUser, id: string, dto: IncidentTriageDto) {
    if (actor.role !== "ADMIN") throw new ForbiddenException("Chỉ ban quản lý được phân loại phiếu.");
    await incidentTransaction(this.prisma, actor, async (tx) => {
      const item = await scopedIncident(tx, actor, id);
      if (item.version !== dto.version) throw new ConflictException("Phiếu vừa thay đổi. Hãy tải lại.");
      if (!incidentActions(item.status, actor).includes("TRIAGE"))
        throw new BadRequestException("Phiếu không còn ở bước phân loại.");
      await assertCategory(tx, dto.categoryCode);
      if (item.priority === dto.priority && item.category_code === dto.categoryCode)
        throw new BadRequestException("Danh mục và ưu tiên chưa thay đổi.");
      const sla = item.priority !== dto.priority ? computeSlaDeadlines(dto.priority, item.created_at) : {};
      await tx.incidents.update({
        where: { id, version: dto.version },
        data: {
          priority: dto.priority,
          category_code: dto.categoryCode,
          ...sla,
          updated_by: actor.id,
          change_reason: dto.reason,
        },
      });
      if (item.priority !== dto.priority)
        await tx.incident_history.create({
          data: {
            incident_id: id,
            actor_id: actor.id,
            event_type: "PRIORITY",
            old_data: { priority: item.priority },
            new_data: { priority: dto.priority },
            reason: dto.reason,
          },
        });
    });
    return this.incidents.detail(actor, id);
  }
}
