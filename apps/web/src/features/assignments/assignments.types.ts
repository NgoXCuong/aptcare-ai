export interface CurrentAssignment {
  id: string;
  technicianId: string;
  technicianName: string;
  assignedAt: string;
  acceptedAt: string | null;
}
export interface AssignmentState {
  current: CurrentAssignment | null;
  canAssign: boolean;
  actions: string[];
}
export interface Candidate {
  id: string;
  fullName: string;
  specialty: string | null;
  matchesCategory: boolean;
  activeWorkload: number;
}
export interface CandidatePage {
  items: Candidate[];
  total: number;
  page: number;
  pageSize: number;
}
export const WORK_LABELS: Record<string, string> = {
  ACCEPT: "Nhận việc & bắt đầu",
  WAIT: "Tạm chờ xử lý",
  RESUME: "Tiếp tục xử lý",
  COMPLETE: "Báo hoàn tất xử lý",
  NOTE: "Cập nhật tiến độ",
};
