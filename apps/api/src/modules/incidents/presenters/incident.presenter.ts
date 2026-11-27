import type { Prisma } from "../../../generated/prisma/client";
import type { SessionUser } from "../../../common/types/auth.types";
import { isIncidentOverdue } from "../helpers/sla.helper";

export const INCIDENT_SELECT = {
  id: true,
  ticket_no: true,
  title: true,
  location_type: true,
  location_description: true,
  status: true,
  priority: true,
  version: true,
  response_due_at: true,
  resolution_due_at: true,
  created_at: true,
  updated_at: true,
  reporter_id: true,
  building_id: true,
  apartment_id: true,
  category_code: true,
  buildings: { select: { code: true, name: true } },
  apartments: { select: { code: true } },
  incident_categories: { select: { name: true } },
  users_incidents_reporter_idTousers: { select: { full_name: true } },
} as const satisfies Prisma.incidentsSelect;
export type IncidentRow = Prisma.incidentsGetPayload<{ select: typeof INCIDENT_SELECT }>;

export const STATUS_LABELS_VI: Record<string, string> = {
  NEW: "Mới gửi",
  RECEIVED: "Đã tiếp nhận",
  ASSIGNED: "Đã phân công",
  IN_PROGRESS: "Đang xử lý",
  WAITING: "Đang chờ",
  AWAITING_CONFIRMATION: "Chờ xác nhận",
  CLOSED: "Đã đóng",
  REOPENED: "Mở lại",
  REJECTED: "Đã từ chối",
  CANCELLED: "Đã hủy",
};

// Chỉ công bố hành động hợp lệ của actor trên trạng thái phiếu hiện tại.
export function incidentActions(status: string, actor: SessionUser): string[] {
  if (actor.role === "ADMIN") {
    if (["NEW", "REOPENED"].includes(status)) return ["RECEIVED", "REJECTED", "TRIAGE"];
    if (status === "RECEIVED") return ["REJECTED", "TRIAGE"];
    if (status === "AWAITING_CONFIRMATION") return ["CLOSED", "REOPENED"];
    if (status === "CLOSED") return ["REOPENED"];
  }
  if (actor.role === "RESIDENT") {
    if (["NEW", "REOPENED"].includes(status)) return ["CANCELLED"];
    if (status === "AWAITING_CONFIRMATION") return ["CLOSED", "REOPENED"];
    if (status === "CLOSED") return ["REOPENED"];
  }
  return [];
}

// Trả dữ liệu phiếu an toàn, đổi bigint thành chuỗi và dùng tên trường camelCase.
export function presentIncident(row: IncidentRow, actor: SessionUser) {
  return {
    id: row.id,
    ticketNo: row.ticket_no.toString(),
    title: row.title,
    locationType: row.location_type,
    locationDescription: row.location_description,
    status: row.status,
    priority: row.priority,
    version: row.version,
    responseDueAt: row.response_due_at,
    resolutionDueAt: row.resolution_due_at,
    isOverdue: isIncidentOverdue(row.status, row.resolution_due_at),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    buildingId: row.building_id,
    apartmentId: row.apartment_id,
    categoryCode: row.category_code,
    building: row.buildings,
    apartment: row.apartments,
    category: row.incident_categories,
    reporterName: row.users_incidents_reporter_idTousers.full_name,
    actions: incidentActions(row.status, actor),
  };
}
