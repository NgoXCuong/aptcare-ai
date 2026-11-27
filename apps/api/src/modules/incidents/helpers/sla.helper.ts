// Mục tiêu thời gian phản hồi và xử lý SLA (tính bằng phút) theo mức ưu tiên
const SLA_TARGETS_MINUTES: Record<
  string,
  { response: number; resolution: number }
> = {
  CRITICAL: { response: 15, resolution: 120 },
  HIGH: { response: 30, resolution: 240 },
  NORMAL: { response: 120, resolution: 1440 },
  LOW: { response: 240, resolution: 2880 },
};

// Tính mốc hạn phản hồi và hạn xử lý SLA dựa trên thời điểm gốc và mức ưu tiên
export function computeSlaDeadlines(priority: string, baseDate = new Date()) {
  const target = SLA_TARGETS_MINUTES[priority] ?? SLA_TARGETS_MINUTES.NORMAL;
  const baseMs = baseDate.getTime();
  return {
    response_due_at: new Date(baseMs + target.response * 60_000),
    resolution_due_at: new Date(baseMs + target.resolution * 60_000),
  };
}

// Kiểm tra phiếu sự cố có đang quá hạn xử lý SLA hay không
export function isIncidentOverdue(
  status: string,
  resolutionDueAt: Date | null,
) {
  if (!resolutionDueAt) return false;
  if (["CLOSED", "REJECTED", "CANCELLED"].includes(status)) return false;
  return resolutionDueAt.getTime() < Date.now();
}
