"use client";
import { Building2, CalendarDays, CircleUserRound, Mail, Phone, ShieldCheck } from "lucide-react";
import { DashboardPageHeader } from "@/components/dashboard-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AccountSecurity } from "./account-security";
import { ResidentAccount } from "./resident-account";
import { roleLabels, type SessionUser } from "./session";
import { useSession } from "./session-gate";

// Hiển thị hồ sơ cá nhân tại trang riêng, giữ toàn bộ thông tin hiện có.
function AccountProfile({ user }: { user: SessionUser }) {
  const fields = [
    { label: "Họ và tên", value: user.fullName, icon: CircleUserRound },
    { label: "Địa chỉ email", value: user.email, icon: Mail },
    { label: "Số điện thoại", value: user.phone || "Chưa cập nhật", icon: Phone },
    { label: "Xác minh email", value: user.emailVerifiedAt ? "Đã xác minh" : "Chưa xác minh", icon: ShieldCheck },
    { label: "Vai trò", value: roleLabels[user.role], icon: ShieldCheck },
    { label: "Phạm vi", value: user.role === "ADMIN" ? "Toàn hệ thống" : user.role === "RESIDENT" ? "Theo liên kết căn hộ" : "Tòa nhà được phân công", icon: Building2 },
    { label: "Ngày tạo tài khoản", value: new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date(user.createdAt)), icon: CalendarDays },
  ];
  return <Card className="min-w-0 rounded-2xl"><CardHeader><CardTitle>Thông tin cá nhân</CardTitle></CardHeader><CardContent>
    <dl className="grid gap-3 sm:grid-cols-2">{fields.map(({ icon: Icon, ...field }) => <div key={field.label} className="min-w-0 rounded-xl border bg-muted/30 p-3.5">
      <dt className="flex items-center gap-2 text-xs text-muted-foreground"><Icon size={14} />{field.label}</dt><dd className="mt-2 break-words text-sm font-semibold">{field.value}</dd>
    </div>)}</dl>
  </CardContent></Card>;
}

// Tách hồ sơ, bảo mật và yêu cầu cư trú khỏi trang tổng quan vận hành.
export function AccountPanel() {
  const user = useSession();
  return <div className="space-y-5">
    <DashboardPageHeader eyebrow="Tài khoản" title="Tài khoản cá nhân" description="Thông tin hồ sơ, cư trú và bảo mật đăng nhập của bạn." />
    <div className="grid min-w-0 items-start gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <div className="min-w-0 space-y-5"><AccountProfile user={user} />{user.role === "RESIDENT" && <ResidentAccount />}</div>
      <AccountSecurity />
    </div>
  </div>;
}
