import { Activity, ClipboardCheck, ClipboardList, Clock, Inbox } from "lucide-react";
import { DashboardStatCard } from "@/components/dashboard-header";
import type { Role } from "@/features/auth/session";
import type { DashboardData } from "./dashboard.types";

// Xây bốn chỉ số công việc phù hợp từng vai trò từ tổng dữ liệu API.
export function DashboardMetrics({ data, role }: { data: DashboardData | null; role: Role }) {
  const count = (...statuses: string[]) => data ? statuses.reduce((sum, status) => sum + (data.statuses[status] ?? 0), 0) : "—";
  const metrics = role === "ADMIN" ? [
    { label: "Sự cố đang mở", value: data?.open ?? "—", icon: ClipboardList },
    { label: "Cần tiếp nhận", value: count("NEW", "REOPENED"), icon: Inbox },
    { label: "Đang xử lý", value: count("ASSIGNED", "IN_PROGRESS", "WAITING"), icon: Activity },
    { label: "Chờ cư dân xác nhận", value: count("AWAITING_CONFIRMATION"), icon: ClipboardCheck },
  ] : role === "TECHNICIAN" ? [
    { label: "Đang phụ trách", value: data?.total ?? "—", icon: ClipboardList },
    { label: "Chưa nhận việc", value: count("ASSIGNED"), icon: Inbox },
    { label: "Đang xử lý", value: count("IN_PROGRESS", "REOPENED"), icon: Activity },
    { label: "Đang chờ", value: count("WAITING"), icon: Clock },
  ] : [
    { label: "Tổng phản ánh của tôi", value: data?.total ?? "—", icon: ClipboardList },
    { label: "Sự cố đang mở", value: data?.open ?? "—", icon: Activity },
    { label: "Cần xác nhận kết quả", value: count("AWAITING_CONFIRMATION"), icon: Inbox },
    { label: "Đã đóng", value: count("CLOSED"), icon: ClipboardCheck },
  ];
  return <section aria-label="Chỉ số vận hành" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
    {metrics.map((item, index) => <DashboardStatCard key={item.label} {...item} tone={index === 1 ? "amber" : index === 3 ? "emerald" : "primary"} />)}
  </section>;
}
