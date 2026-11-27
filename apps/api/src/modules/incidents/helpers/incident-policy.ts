import { BadRequestException, NotFoundException } from "@nestjs/common";
import type { Prisma } from "../../../generated/prisma/client";
import type { SessionUser } from "../../../common/types/auth.types";
import { currentMembership } from "../../../common/utils/residence-date.util";

export type IncidentTx = Prisma.TransactionClient;

// Giới hạn đọc phiếu theo chủ phiếu còn cư trú, tòa phụ trách hoặc phân công hiện hành.
export function incidentScope(actor: SessionUser): Prisma.incidentsWhereInput {
  if (actor.role === "ADMIN") return {};
  if (actor.role === "TECHNICIAN")
    return {
      building_id: actor.buildingId ?? "00000000-0000-0000-0000-000000000000",
      incident_assignments: { some: { technician_id: actor.id, ended_at: null } },
    };
  return {
    reporter_id: actor.id,
    buildings: {
      is_active: true,
      apartments: { some: { is_active: true, apartment_memberships: { some: currentMembership(actor.id) } } },
    },
    OR: [
      { apartment_id: null },
      { apartments: { is: { is_active: true, apartment_memberships: { some: currentMembership(actor.id) } } } },
    ],
  };
}

// Kiểm tra căn hộ, tòa và membership trước khi cho cư dân tạo phiếu.
export async function assertReportLocation(
  tx: IncidentTx,
  actor: SessionUser,
  dto: { buildingId: string; apartmentId?: string; locationType: string },
) {
  if ((dto.locationType === "PRIVATE_UNIT") !== !!dto.apartmentId)
    throw new BadRequestException("Chọn căn hộ cho vị trí trong căn hộ; khu vực chung không gán căn hộ.");
  const apartment = await tx.apartments.findFirst({
    where: {
      ...(dto.apartmentId ? { id: dto.apartmentId } : {}),
      building_id: dto.buildingId,
      is_active: true,
      buildings: { is_active: true },
      apartment_memberships: { some: currentMembership(actor.id) },
    },
    select: { id: true },
  });
  if (!apartment) throw new BadRequestException("Bạn chưa có quyền cư trú còn hiệu lực tại vị trí này.");
}

// Không tiết lộ sự tồn tại của phiếu nằm ngoài phạm vi người dùng.
export async function scopedIncident(tx: IncidentTx, actor: SessionUser, id: string) {
  const item = await tx.incidents.findFirst({
    where: { AND: [{ id }, incidentScope(actor)] },
    select: {
      id: true,
      ticket_no: true,
      reporter_id: true,
      building_id: true,
      status: true,
      version: true,
      priority: true,
      category_code: true,
      first_responded_at: true,
      created_at: true,
    },
  });
  if (!item) throw new NotFoundException("Không tìm thấy phiếu trong phạm vi truy cập.");
  return item;
}

// Chỉ cho phép dùng danh mục đang hoạt động khi tạo hoặc phân loại phiếu.
export async function assertCategory(tx: IncidentTx, code?: string) {
  if (!code) return;
  if (!(await tx.incident_categories.findFirst({ where: { code, is_active: true }, select: { code: true } })))
    throw new BadRequestException("Danh mục không tồn tại hoặc đã bị ẩn.");
}
