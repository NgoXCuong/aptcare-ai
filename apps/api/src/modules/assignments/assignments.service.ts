import { BadRequestException, Inject, Injectable } from "@nestjs/common";
import type { Prisma } from "../../generated/prisma/client";
import { PrismaService } from "../../infrastructure/prisma/prisma.service";
import type { SessionUser } from "../../common/types/auth.types";
import { incidentTransaction } from "../incidents/helpers/incident-transaction";
import { assertCategory } from "../incidents/helpers/incident-policy";
import { NotificationsService } from "../notifications/notifications.service";
import { AssignIncidentDto } from "./dto/assignments.dto";
import { ASSIGNABLE, assignmentContext, assignmentTime, eligibleTechnician } from "./helpers/assignment-policy";

@Injectable()
export class AssignmentsService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(NotificationsService) private readonly notifications: NotificationsService,
  ) {}

  // Giao hoặc chuyển người phụ trách trong một transaction, luôn giữ lịch sử bàn giao và gửi thông báo.
  async assign(actor: SessionUser, id: string, dto: AssignIncidentDto) {
    await incidentTransaction(this.prisma, actor, async (tx) => {
      const { item, current } = await assignmentContext(tx, actor, id, dto.version);
      if (!ASSIGNABLE.includes(item.status))
        throw new BadRequestException("Trạng thái phiếu không cho phép phân công.");
      if (!item.category_code) throw new BadRequestException("Cần xác nhận danh mục trước khi phân công.");
      await assertCategory(tx, item.category_code);
      const target = await eligibleTechnician(tx, dto.technicianId, item.building_id);
      if (current?.technician_id === target.id) throw new BadRequestException("Kỹ thuật viên này đã phụ trách phiếu.");
      const at = assignmentTime(current);
      if (current)
        await tx.incident_assignments.update({
          where: { id: current.id },
          data: { ended_at: at, end_reason: dto.reason },
        });
      await tx.incident_assignments.create({
        data: { incident_id: id, technician_id: target.id, assigned_by: actor.id, assigned_at: at },
      });
      await tx.incidents.update({
        where: { id, version: dto.version },
        data: { status: "ASSIGNED", updated_by: actor.id, change_reason: dto.reason, resolved_at: null, closed_at: null },
      });
      await tx.incident_history.create({
        data: {
          incident_id: id,
          actor_id: actor.id,
          event_type: "ASSIGNMENT",
          old_data: current
            ? { technicianName: current.users_incident_assignments_technician_idTousers.full_name }
            : undefined,
          new_data: { message: `Giao việc cho ${target.full_name}`, technicianName: target.full_name },
          reason: dto.reason,
        },
      });
      await this.notifyAssignment(tx, item, target, current?.technician_id ?? null, dto.reason);
    });
    return { message: "Đã cập nhật người phụ trách." };
  }

  // Gửi thông báo trong cùng transaction tới kỹ thuật viên mới, KTV cũ (nếu chuyển giao) và cư dân.
  private async notifyAssignment(
    tx: Prisma.TransactionClient,
    item: { id: string; ticket_no: bigint; reporter_id: string },
    target: { id: string; full_name: string },
    previousTechnicianId: string | null,
    reason: string,
  ) {
    const ticket = `#${item.ticket_no.toString()}`;
    await this.notifications.createInTx(tx, {
      userId: target.id,
      incidentId: item.id,
      title: `Bạn được phân công phiếu ${ticket}`,
      body: `Ban quản lý đã giao phiếu ${ticket} cho bạn. Ghi chú: ${reason}`,
    });
    if (previousTechnicianId && previousTechnicianId !== target.id) {
      await this.notifications.createInTx(tx, {
        userId: previousTechnicianId,
        incidentId: item.id,
        title: `Phiếu ${ticket} đã được chuyển giao`,
        body: `Phiếu ${ticket} đã được chuyển cho kỹ thuật viên ${target.full_name}. Lý do: ${reason}`,
      });
    }
    if (item.reporter_id !== target.id) {
      await this.notifications.createInTx(tx, {
        userId: item.reporter_id,
        incidentId: item.id,
        title: `Phiếu ${ticket} đã được phân công kỹ thuật viên`,
        body: `Kỹ thuật viên ${target.full_name} đã được phân công xử lý phiếu của bạn.`,
      });
    }
  }
}
