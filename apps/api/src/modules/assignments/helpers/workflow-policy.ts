import { BadRequestException, ForbiddenException } from "@nestjs/common";
import type { TechnicianWorkDto } from "../dto/assignments.dto";

// Kiểm tra đúng người, đúng lượt phân công và bước workflow trước khi ghi tiến độ.
export function assertWorkAction(
  dto: TechnicianWorkDto,
  current: { id: string; technician_id: string; accepted_at: Date | null } | null,
  actorId: string,
  status: string,
) {
  if (!current || current.id !== dto.assignmentId || current.technician_id !== actorId)
    throw new ForbiddenException("Lượt phân công đã thay đổi hoặc bạn không còn phụ trách.");
  const accepting = dto.action === "ACCEPT" && status === "ASSIGNED" && !current.accepted_at;
  const working =
    !!current.accepted_at && status === "IN_PROGRESS" && ["WAIT", "COMPLETE", "NOTE"].includes(dto.action);
  const resuming =
    !!current.accepted_at && ["WAITING", "REOPENED"].includes(status) && ["RESUME", "NOTE"].includes(dto.action);
  if (!accepting && !working && !resuming) throw new BadRequestException("Thao tác không phù hợp trạng thái hiện tại.");
  if (["WAIT", "RESUME", "NOTE"].includes(dto.action) && !dto.reason)
    throw new BadRequestException("Cần nhập nội dung cập nhật hoặc lý do.");
}

// Ánh xạ thao tác kỹ thuật viên sang trạng thái cố định, không nhận trạng thái tùy ý.
export function workStatus(action: TechnicianWorkDto["action"], previous: string) {
  if (action === "ACCEPT" || action === "RESUME") return "IN_PROGRESS";
  if (action === "WAIT") return "WAITING";
  if (action === "COMPLETE") return "AWAITING_CONFIRMATION";
  return previous;
}

export const WORK_LABELS = {
  ACCEPT: "Đã nhận và bắt đầu xử lý",
  WAIT: "Tạm chờ xử lý",
  RESUME: "Tiếp tục xử lý",
  COMPLETE: "Hoàn tất xử lý, chờ cư dân xác nhận",
  NOTE: "Cập nhật tiến độ",
};
