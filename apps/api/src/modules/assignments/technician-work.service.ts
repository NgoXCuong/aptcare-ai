import { Inject, Injectable } from "@nestjs/common";
import type { Prisma } from "../../generated/prisma/client";
import { PrismaService } from "../../infrastructure/prisma/prisma.service";
import type { SessionUser } from "../../common/types/auth.types";
import { incidentTransaction } from "../incidents/helpers/incident-transaction";
import { NotificationsService } from "../notifications/notifications.service";
import { TechnicianWorkDto } from "./dto/assignments.dto";
import { assignmentContext, assignmentTime } from "./helpers/assignment-policy";
import { assertWorkAction, workStatus, WORK_LABELS } from "./helpers/workflow-policy";

@Injectable()
export class TechnicianWorkService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(NotificationsService) private readonly notifications: NotificationsService,
  ) {}

  // Nhận việc, cập nhật chờ/tiếp tục/hoàn tất và ghi lịch sử công khai trong cùng transaction.
  async update(actor: SessionUser, id: string, dto: TechnicianWorkDto) {
    await incidentTransaction(this.prisma, actor, async (tx) => {
      const { item, current } = await assignmentContext(tx, actor, id, dto.version);
      assertWorkAction(dto, current, actor.id, item.status);
      const at = assignmentTime(current);
      if (dto.action === "ACCEPT")
        await tx.incident_assignments.update({ where: { id: current!.id }, data: { accepted_at: at } });
      await tx.incidents.update({
        where: { id, version: dto.version },
        data: {
          status: workStatus(dto.action, item.status),
          updated_by: actor.id,
          change_reason: dto.reason || null,
          ...(dto.action === "COMPLETE"
            ? { resolved_at: at, root_cause: dto.rootCause, resolution_summary: dto.summary }
            : {}),
          ...(dto.action === "RESUME" ? { resolved_at: null, closed_at: null } : {}),
        },
      });
      await tx.incident_history.create({
        data: {
          incident_id: id,
          actor_id: actor.id,
          event_type: "WORKLOG",
          new_data: {
            message: WORK_LABELS[dto.action],
            ...(dto.action === "COMPLETE" ? { rootCause: dto.rootCause!, summary: dto.summary! } : {}),
          },
          reason: dto.reason || null,
        },
      });
      await this.notifyReporter(tx, actor, item, dto);
    });
    return { message: WORK_LABELS[dto.action] };
  }

  // Thông báo cho cư dân khi kỹ thuật viên nhận việc, tạm chờ, tiếp tục hoặc hoàn tất xử lý.
  private async notifyReporter(
    tx: Prisma.TransactionClient,
    actor: SessionUser,
    item: { id: string; ticket_no: bigint; reporter_id: string },
    dto: TechnicianWorkDto,
  ) {
    if (dto.action === "NOTE" || item.reporter_id === actor.id) return;
    const ticket = `#${item.ticket_no.toString()}`;
    const bodyByAction: Record<Exclude<TechnicianWorkDto["action"], "NOTE">, string> = {
      ACCEPT: `Kỹ thuật viên ${actor.fullName} đã nhận việc và bắt đầu xử lý phiếu ${ticket}.`,
      WAIT: `Phiếu ${ticket} tạm chuyển sang trạng thái chờ xử lý.${dto.reason ? ` Lý do: ${dto.reason}` : ""}`,
      RESUME: `Kỹ thuật viên ${actor.fullName} đã tiếp tục xử lý phiếu ${ticket}.`,
      COMPLETE: `Kỹ thuật viên ${actor.fullName} đã hoàn tất xử lý phiếu ${ticket}. Vui lòng kiểm tra và xác nhận đóng phiếu.`,
    };
    await this.notifications.createInTx(tx, {
      userId: item.reporter_id,
      incidentId: item.id,
      title: `${WORK_LABELS[dto.action]} (${ticket})`,
      body: bodyByAction[dto.action],
    });
  }
}
