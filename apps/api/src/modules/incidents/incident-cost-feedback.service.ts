import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
} from "@nestjs/common";
import { PrismaService } from "../../infrastructure/prisma/prisma.service";
import type { SessionUser } from "../../common/types/auth.types";
import { NotificationsService } from "../notifications/notifications.service";
import type {
  CreateIncidentFeedbackDto,
  UpdateIncidentCostDto,
} from "./dto/incident-phase3.dto";
import { scopedIncident } from "./helpers/incident-policy";
import { incidentTransaction } from "./helpers/incident-transaction";
import { IncidentsService } from "./incidents.service";

@Injectable()
export class IncidentCostFeedbackService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(IncidentsService) private readonly incidents: IncidentsService,
    @Inject(NotificationsService)
    private readonly notifications: NotificationsService,
  ) {}

  // Ghi nhận chi phí dự kiến/thực tế, nguồn chi và xác nhận bởi quản trị viên
  async updateCost(
    actor: SessionUser,
    incidentId: string,
    dto: UpdateIncidentCostDto,
  ) {
    if (actor.role !== "ADMIN") {
      throw new ForbiddenException("Chỉ ban quản lý được cập nhật chi phí.");
    }
    if (dto.fundingSource === "OTHER" && !dto.payerDescription) {
      throw new BadRequestException(
        "Nguồn chi Khác bắt buộc ghi rõ bên chịu phí.",
      );
    }

    await incidentTransaction(this.prisma, actor, async (tx) => {
      const item = await scopedIncident(tx, actor, incidentId);
      if (item.version !== dto.version) {
        throw new ConflictException(
          "Phiếu vừa thay đổi. Hãy tải lại trước khi cập nhật chi phí.",
        );
      }

      const prev = await tx.incidents.findUniqueOrThrow({
        where: { id: incidentId },
        select: {
          ticket_no: true,
          reporter_id: true,
          estimated_cost: true,
          actual_cost: true,
          funding_source: true,
          cost_visible_to_reporter: true,
        },
      });

      const estimated =
        dto.estimatedCost === undefined
          ? undefined
          : dto.estimatedCost === null
            ? null
            : BigInt(dto.estimatedCost);
      const actual =
        dto.actualCost === undefined
          ? undefined
          : dto.actualCost === null
            ? null
            : BigInt(dto.actualCost);

      const confirmed = Boolean(dto.confirm);
      const result = await tx.incidents.updateMany({
        where: { id: incidentId, version: dto.version },
        data: {
          ...(estimated !== undefined ? { estimated_cost: estimated } : {}),
          ...(actual !== undefined ? { actual_cost: actual } : {}),
          funding_source: dto.fundingSource,
          ...(dto.payerDescription !== undefined
            ? { payer_description: dto.payerDescription || null }
            : {}),
          ...(dto.costBasis !== undefined
            ? { cost_basis: dto.costBasis || null }
            : {}),
          ...(dto.costVisibleToReporter !== undefined
            ? { cost_visible_to_reporter: dto.costVisibleToReporter }
            : {}),
          cost_confirmed_by: confirmed ? actor.id : null,
          cost_confirmed_at: confirmed ? new Date() : null,
          updated_by: actor.id,
          change_reason: dto.reason || "Cập nhật chi phí sự cố",
        },
      });
      if (!result.count) {
        throw new ConflictException("Phiếu vừa được người khác cập nhật.");
      }

      // Trigger SQL record_incident_history() tự động ghi bản ghi COST với đầy đủ giá trị OLD/NEW chính xác.
      if (dto.costVisibleToReporter && !prev.cost_visible_to_reporter) {
        await this.notifications.createInTx(tx, {
          userId: prev.reporter_id,
          incidentId,
          title: `Đã công bố thông tin chi phí phiếu #${prev.ticket_no.toString()}`,
          body: "Ban quản lý đã cập nhật thông tin chi phí và nguồn chi liên quan đến phiếu của bạn.",
        });
      }
    });

    return this.incidents.detail(actor, incidentId);
  }

  // Cho phép cư dân gửi đánh giá 1–5 sao một lần duy nhất sau khi phiếu đã đóng
  async submitFeedback(
    actor: SessionUser,
    incidentId: string,
    dto: CreateIncidentFeedbackDto,
  ) {
    if (actor.role !== "RESIDENT") {
      throw new ForbiddenException("Chỉ cư dân báo sự cố được gửi đánh giá.");
    }

    return incidentTransaction(this.prisma, actor, async (tx) => {
      const item = await scopedIncident(tx, actor, incidentId);
      if (item.status !== "CLOSED") {
        throw new BadRequestException(
          "Chỉ có thể đánh giá sau khi phiếu sự cố đã đóng.",
        );
      }

      const existing = await tx.feedback.findUnique({
        where: { incident_id: incidentId },
        select: { id: true },
      });
      if (existing) {
        throw new ConflictException("Phiếu sự cố này đã được đánh giá trước đó.");
      }

      const saved = await tx.feedback.create({
        data: {
          incident_id: incidentId,
          user_id: actor.id,
          rating: dto.rating,
          comment: dto.comment || null,
        },
        select: { id: true, rating: true, comment: true, created_at: true },
      });

      return {
        id: saved.id,
        rating: saved.rating,
        comment: saved.comment,
        createdAt: saved.created_at,
      };
    });
  }
}
