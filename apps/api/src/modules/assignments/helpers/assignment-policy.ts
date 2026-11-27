import { BadRequestException, ConflictException } from "@nestjs/common";
import type { Prisma } from "../../../generated/prisma/client";
import type { SessionUser } from "../../../common/types/auth.types";
import { scopedIncident } from "../../incidents/helpers/incident-policy";

export const ASSIGNABLE = ["RECEIVED", "ASSIGNED", "IN_PROGRESS", "WAITING", "REOPENED"];
export const ASSIGNMENT_SELECT = {
  id: true,
  technician_id: true,
  assigned_at: true,
  accepted_at: true,
  users_incident_assignments_technician_idTousers: { select: { full_name: true } },
} as const;

// Khóa logic theo phiên bản phiếu và tải đúng bản ghi phân công đang còn hiệu lực.
export async function assignmentContext(tx: Prisma.TransactionClient, actor: SessionUser, id: string, version: number) {
  const item = await scopedIncident(tx, actor, id);
  if (item.version !== version) throw new ConflictException("Phiếu vừa thay đổi. Hãy làm mới trước khi thao tác.");
  const current = await tx.incident_assignments.findFirst({
    where: { incident_id: id, ended_at: null },
    select: ASSIGNMENT_SELECT,
  });
  return { item, current };
}

// Kiểm tra tòa, tài khoản và sẵn sàng trong transaction thay vì tin danh sách gợi ý cũ.
export async function eligibleTechnician(tx: Prisma.TransactionClient, id: string, buildingId: string) {
  const user = await tx.users.findFirst({
    where: {
      id,
      role: "TECHNICIAN",
      building_id: buildingId,
      is_active: true,
      account_state: "ACTIVE",
      is_available: true,
      buildings: { is_active: true },
    },
    select: { id: true, full_name: true },
  });
  if (!user)
    throw new BadRequestException("Kỹ thuật viên không còn sẵn sàng, khác tòa hoặc tài khoản không hoạt động.");
  return user;
}

// Chọn thời điểm không sớm hơn lúc nhận/giao việc, tránh sai số DATE có microsecond.
export function assignmentTime(current?: { assigned_at: Date; accepted_at: Date | null } | null) {
  return new Date(Math.max(Date.now(), current?.assigned_at.getTime() ?? 0, current?.accepted_at?.getTime() ?? 0) + 1);
}
