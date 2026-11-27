import { BadRequestException, Inject, Injectable } from "@nestjs/common";
import { PrismaService } from "../../infrastructure/prisma/prisma.service";
import type { SessionUser } from "../../common/types/auth.types";
import { incidentScope, scopedIncident } from "../incidents/helpers/incident-policy";
import { STAFF_SELECT, workload } from "../staff/helpers/staff-query";
import { ASSIGNABLE, ASSIGNMENT_SELECT } from "./helpers/assignment-policy";

@Injectable()
export class AssignmentReadService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  // Công bố người đang phụ trách và các hành động đúng actor; không trả thông tin liên hệ riêng.
  async current(actor: SessionUser, id: string) {
    const item = await scopedIncident(this.prisma, actor, id);
    const row = await this.prisma.incident_assignments.findFirst({
      where: { incident_id: id, ended_at: null, incidents: incidentScope(actor) },
      select: ASSIGNMENT_SELECT,
    });
    return {
      current: row
        ? {
            id: row.id,
            technicianId: row.technician_id,
            technicianName: row.users_incident_assignments_technician_idTousers.full_name,
            assignedAt: row.assigned_at,
            acceptedAt: row.accepted_at,
          }
        : null,
      canAssign: actor.role === "ADMIN" && ASSIGNABLE.includes(item.status),
      actions: this.actions(actor, item.status, row),
    };
  }

  // Xác định bước kỹ thuật viên có thể thực hiện từ dữ liệu phân công hiện hành.
  private actions(actor: SessionUser, status: string, row: { technician_id: string; accepted_at: Date | null } | null) {
    if (actor.role !== "TECHNICIAN" || row?.technician_id !== actor.id) return [];
    if (status === "ASSIGNED" && !row.accepted_at) return ["ACCEPT"];
    if (!row.accepted_at) return [];
    if (status === "IN_PROGRESS") return ["NOTE", "WAIT", "COMPLETE"];
    if (["WAITING", "REOPENED"].includes(status)) return ["NOTE", "RESUME"];
    return [];
  }

  // Gợi ý theo chuyên môn trước, sau đó ít việc; quản lý vẫn chọn và chịu trách nhiệm xác nhận.
  async candidates(actor: SessionUser, id: string, page: number) {
    const item = await scopedIncident(this.prisma, actor, id);
    if (!ASSIGNABLE.includes(item.status))
      throw new BadRequestException("Phiếu chưa được tiếp nhận hoặc không còn ở bước phân công.");
    return this.prisma.$transaction(
      async (tx) => {
        const users = await tx.users.findMany({
          where: {
            role: "TECHNICIAN",
            building_id: item.building_id,
            is_active: true,
            account_state: "ACTIVE",
            is_available: true,
            buildings: { is_active: true },
          },
          select: STAFF_SELECT,
        });
        const counts = await workload(
          tx,
          users.map((user) => user.id),
        );
        const options = users.map((user) => ({
          id: user.id,
          fullName: user.full_name,
          specialty: user.incident_categories?.name ?? null,
          matchesCategory:
            !!item.category_code &&
            user.specialty_category_code === item.category_code &&
            !!user.incident_categories?.is_active,
          activeWorkload: counts.get(user.id) ?? 0,
        }));
        options.sort(
          (a, b) =>
            Number(b.matchesCategory) - Number(a.matchesCategory) ||
            a.activeWorkload - b.activeWorkload ||
            a.fullName.localeCompare(b.fullName, "vi") ||
            a.id.localeCompare(b.id),
        );
        return { items: options.slice((page - 1) * 20, page * 20), total: options.length, page, pageSize: 20 };
      },
      { isolationLevel: "RepeatableRead" },
    );
  }
}
