import type { Role } from "@/features/auth/session";
export const DASHBOARD_COPY: Record<Role, { title: string; scope: string; attention: string; empty: string }> = {
  ADMIN: { title: "Tổng quan vận hành", scope: "Theo dõi sự cố và điều phối trên toàn hệ thống.", attention: "Cần tiếp nhận & phân công", empty: "Không có phiếu đang chờ tiếp nhận hoặc phân công." },
  TECHNICIAN: { title: "Công việc của tôi", scope: "Theo dõi các phiếu đang được phân công cho bạn.", attention: "Công việc cần xử lý", empty: "Bạn chưa có công việc cần xử lý. Các phiếu chờ cư dân xác nhận nằm ở phần trạng thái." },
  RESIDENT: { title: "Tổng quan cư dân", scope: "Theo dõi phản ánh và kết quả xử lý trong phạm vi cư trú của bạn.", attention: "Chờ bạn xác nhận", empty: "Chưa có phiếu cần bạn xác nhận kết quả xử lý." },
};
export const EVENT_LABELS: Record<string, string> = { CREATED: "Tạo phiếu", STATUS: "Cập nhật trạng thái", CATEGORY: "Xác nhận danh mục", PRIORITY: "Điều chỉnh ưu tiên", ASSIGNMENT: "Phân công xử lý", WORKLOG: "Cập nhật tiến độ" };
