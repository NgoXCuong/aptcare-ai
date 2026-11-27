import type { Prisma } from "../../../generated/prisma/client";
import type { SessionUser } from "../../../common/types/auth.types";
import type { StaffQueryDto } from "../dto/staff.dto";

export const STAFF_SELECT = {
  id: true,
  full_name: true,
  role: true,
  building_id: true,
  specialty_category_code: true,
  is_active: true,
  account_state: true,
  is_available: true,
  staff_version: true,
  buildings: { select: { code: true, name: true } },
  incident_categories: { select: { name: true, is_active: true } },
} as const satisfies Prisma.usersSelect;
export const ACTIVE_WORK = ["ASSIGNED", "IN_PROGRESS", "WAITING", "REOPENED"];

// Giới hạn danh sách nhân sự theo tòa hoặc chính kỹ thuật viên, không dựa vào menu.
export function staffWhere(actor: SessionUser, query: StaffQueryDto): Prisma.usersWhereInput {
  const scope = actor.role === "ADMIN" ? {} : { id: actor.id };
  return {
    AND: [
      scope,
      {
        role: "TECHNICIAN",
        building_id: query.buildingId,
        specialty_category_code: query.categoryCode,
        is_available: query.available === undefined ? undefined : query.available === "true",
        full_name: query.search ? { contains: query.search, mode: "insensitive" } : undefined,
      },
    ],
  };
}

// Đếm việc đang xử lý bằng một truy vấn nhóm, tránh truy vấn từng kỹ thuật viên.
export async function workload(tx: Prisma.TransactionClient, ids: string[]) {
  if (!ids.length) return new Map<string, number>();
  const counts = await tx.incident_assignments.groupBy({
    by: ["technician_id"],
    where: { technician_id: { in: ids }, ended_at: null, incidents: { status: { in: ACTIVE_WORK } } },
    _count: { _all: true },
  });
  return new Map(counts.map((row) => [row.technician_id, row._count._all]));
}

// Trả hồ sơ vận hành an toàn, không công bố email, hash mật khẩu hoặc token_version.
export function presentStaff(row: Prisma.usersGetPayload<{ select: typeof STAFF_SELECT }>, count: number) {
  return {
    id: row.id,
    fullName: row.full_name,
    buildingId: row.building_id,
    building: row.buildings,
    specialtyCategoryCode: row.specialty_category_code,
    specialty: row.incident_categories?.name ?? null,
    specialtyActive: row.incident_categories?.is_active ?? false,
    isAvailable: row.is_available,
    isActive: row.is_active && row.account_state === "ACTIVE",
    version: row.staff_version,
    activeWorkload: count,
  };
}
