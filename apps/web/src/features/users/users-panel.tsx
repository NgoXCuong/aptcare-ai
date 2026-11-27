"use client";

import Link from "next/link";
import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CheckCircle2, LockKeyhole, Plus, RefreshCw, ShieldCheck, Users } from "lucide-react";
import { ApiError } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardPageHeader, DashboardStatCard } from "@/components/dashboard-header";
import { useSession } from "@/features/auth/session-gate";
import { authErrorMessage } from "@/features/auth/auth-error";
import { UsersTable } from "./users-table";
import { CreateUserDialog, UserStatusDialog } from "./user-dialogs";
import { useUsersList } from "./use-users-list";
import { useUsersActions } from "./use-users-actions";

type UsersData = ReturnType<typeof useUsersList>;
type UsersActions = ReturnType<typeof useUsersActions>;

// Kiểm tra quyền ADMIN trước khi hiển thị dữ liệu tài khoản.
export function UsersPanel() {
  const current = useSession();
  if (current.role === "ADMIN") return <AdminUsers />;
  return <Card className="access-denied"><CardHeader><ShieldCheck size={30} />
    <CardTitle><h1>Không có quyền truy cập</h1></CardTitle><CardDescription>Chỉ quản trị viên được quản lý tài khoản.</CardDescription>
    </CardHeader><CardContent><Button asChild variant="outline"><Link href="/dashboard">Về trang chính</Link></Button></CardContent></Card>;
}

// Hiển thị các chỉ số theo tổng kết quả và trang dữ liệu hiện tại.
function UsersSummary({ data }: { data: UsersData }) {
  const active = data.list?.items.filter((user) => user.isActive).length ?? 0;
  return <div className="grid gap-3.5 sm:grid-cols-3">
    <DashboardStatCard label="Tổng số tài khoản phù hợp" value={data.list?.total ?? "—"} icon={Users} />
    <DashboardStatCard label="Đang hoạt động (trang này)" value={data.list ? active : "—"} icon={CheckCircle2} tone="emerald" />
    <DashboardStatCard label="Đã khóa (trang này)" value={data.list ? data.list.items.length - active : "—"} icon={LockKeyhole} tone="amber" />
  </div>;
}

// Đặt DataTable trong thẻ danh sách và nối truy vấn từ toolbar với API.
function UsersListCard({ data, actions, currentUserId }: { data: UsersData; actions: UsersActions; currentUserId: string }) {
  return <Card className="users-card rounded-2xl shadow-xs">
    <CardHeader className="users-list-header"><div>
      <CardTitle className="flex items-center gap-2 text-base"><Users size={18} className="text-primary" />Danh sách tài khoản
        {data.list && <Badge variant="secondary">{data.list.total}</Badge>}</CardTitle>
      <CardDescription className="text-xs">Tìm kiếm, sắp xếp và quản lý trạng thái truy cập.</CardDescription>
    </div></CardHeader>
    <CardContent className="users-table-content">
      <UsersTable list={data.list} loading={data.loading} busy={actions.busy} currentUserId={currentUserId}
        onReload={data.load} onSelectTarget={actions.setTarget} query={data.query} onQueryChange={data.changeQuery} />
    </CardContent>
  </Card>;
}

// Điều phối dữ liệu, dialog và lỗi phiên của trang tài khoản.
function AdminUsers() {
  const current = useSession();
  const router = useRouter();
  // Chuẩn hóa lỗi API và chuyển về đăng nhập khi hết phiên.
  const onError = useCallback((error: unknown, fallback: string) => {
    if (error instanceof ApiError && error.status === 401) router.replace("/login");
    else toast.error(authErrorMessage(error, fallback), { id: "users-result" });
  }, [router]);
  const data = useUsersList(onError);
  const actions = useUsersActions(data.load, onError);
  return <div className="space-y-5">
    <DashboardPageHeader eyebrow="Quản trị truy cập" title="Quản lý tài khoản" description="Cấp tài khoản, phân vai trò và quản lý quyền truy cập hệ thống."
      actions={<>
        <Button variant="outline" size="sm" onClick={data.load} disabled={actions.busy || data.loading}><RefreshCw size={14} className={data.loading ? "animate-spin" : ""} />Tải lại</Button>
        <Button size="sm" onClick={() => { actions.setRole("RESIDENT"); actions.setCreateOpen(true); }} disabled={actions.busy || data.loading}><Plus size={16} />Tạo tài khoản</Button>
      </>} />
    <UsersSummary data={data} />
    <UsersListCard data={data} actions={actions} currentUserId={current.id} />
    <p className="users-permission-note"><ShieldCheck size={16} />Quyền quản trị được kiểm tra lại ở mỗi thao tác. Bạn không thể tự khóa tài khoản đang sử dụng.</p>
    <CreateUserDialog open={actions.createOpen} busy={actions.busy} role={actions.role} buildings={data.buildings}
      onOpenChange={actions.setCreateOpen} onRoleChange={actions.setRole} onSubmit={actions.create} />
    <UserStatusDialog target={actions.target} busy={actions.busy} onClose={() => actions.setTarget(null)} onConfirm={() => void actions.changeStatus()} />
  </div>;
}
