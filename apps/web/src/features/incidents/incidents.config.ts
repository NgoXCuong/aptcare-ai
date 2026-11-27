export const STATUS_LABELS: Record<string, string> = {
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
export const PRIORITY_LABELS: Record<string, string> = {
  LOW: "Thấp",
  NORMAL: "Bình thường",
  HIGH: "Cao",
  CRITICAL: "Khẩn cấp",
};
export const ACTION_LABELS: Record<string, string> = {
  RECEIVED: "Tiếp nhận phiếu",
  REJECTED: "Từ chối phiếu",
  CANCELLED: "Hủy phiếu",
  CLOSED: "Xác nhận hoàn thành",
  REOPENED: "Yêu cầu xử lý lại",
  TRIAGE: "Phân loại & ưu tiên",
};
export const BOARD_COLUMNS = [
  { name: "Cần tiếp nhận", statuses: ["NEW", "REOPENED"], color: "bg-blue-500" },
  { name: "Đã tiếp nhận", statuses: ["RECEIVED"], color: "bg-sky-500" },
  { name: "Đang xử lý", statuses: ["ASSIGNED", "IN_PROGRESS", "WAITING"], color: "bg-amber-500" },
  { name: "Chờ xác nhận", statuses: ["AWAITING_CONFIRMATION"], color: "bg-violet-500" },
  { name: "Đã kết thúc", statuses: ["CLOSED", "REJECTED", "CANCELLED"], color: "bg-slate-500" },
];

// Định dạng thời gian sự cố theo múi giờ Việt Nam.
export function incidentDate(value: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(value));
}
