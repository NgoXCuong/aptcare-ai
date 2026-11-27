import Link from "next/link";
import { ArrowRight, Building2, ClipboardList, Plus, UserCheck, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Role } from "@/features/auth/session";
import type { DashboardData } from "./dashboard.types";

// Đưa các lối tắt nghiệp vụ đúng vai trò lên tổng quan, không đưa cấu hình tài khoản làm trọng tâm.
export function DashboardActions({ data, role }: { data: DashboardData; role: Role }) {
  const links = role === "ADMIN" ? [
    { href: "/dashboard/onboarding", title: "Tiếp nhận cư dân", description: `${data.pendingApplications ?? 0} hồ sơ chờ xác nhận`, icon: UserCheck },
    { href: "/dashboard/staff", title: "Đội ngũ kỹ thuật", description: "Chuyên môn và trạng thái nhận việc", icon: Users },
    { href: "/dashboard/buildings", title: "Tòa nhà & căn hộ", description: "Tra cứu phạm vi và vị trí sự cố", icon: Building2 },
  ] : role === "TECHNICIAN" ? [
    { href: "/dashboard/incidents", title: "Danh sách công việc", description: "Nhận việc và cập nhật tiến độ", icon: ClipboardList },
    { href: "/dashboard/staff", title: "Trạng thái nhận việc", description: "Cập nhật sẵn sàng của bạn", icon: Users },
  ] : [
    { href: "/dashboard/incidents/new", title: "Gửi phản ánh mới", description: "Báo sự cố kèm vị trí và hình ảnh", icon: Plus },
    { href: "/dashboard/account", title: "Căn hộ & cư trú", description: "Xem liên kết căn hộ và yêu cầu xác nhận", icon: Building2 },
  ];
  return <Card className="min-w-0 rounded-2xl shadow-xs">
    <CardHeader><CardTitle>Cần lưu ý & thao tác nhanh</CardTitle></CardHeader>
    <CardContent className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-3"><p className="text-xs text-muted-foreground">Khẩn cấp đang mở</p><strong className="mt-1 block text-2xl text-destructive">{data.priorities.CRITICAL ?? 0}</strong></div>
        <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3"><p className="text-xs text-muted-foreground">Ưu tiên cao đang mở</p><strong className="mt-1 block text-2xl text-amber-700 dark:text-amber-400">{data.priorities.HIGH ?? 0}</strong></div>
      </div>
      <div className="space-y-2">{links.map(({ icon: Icon, ...item }) => <Link key={item.href} href={item.href} className="flex items-center gap-3 rounded-xl border p-3 transition-colors hover:bg-accent/50 focus-visible:outline-2 focus-visible:outline-ring">
        <Icon size={18} className="shrink-0 text-primary" /><div className="min-w-0 flex-1"><p className="text-sm font-semibold">{item.title}</p><p className="mt-1 text-xs text-muted-foreground">{item.description}</p></div><ArrowRight size={15} className="shrink-0 text-muted-foreground" />
      </Link>)}</div>
    </CardContent>
  </Card>;
}
