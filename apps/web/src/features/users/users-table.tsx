"use client";

import { AlertCircle, LoaderCircle } from "lucide-react";
import type { ColumnDef, SortingState } from "@tanstack/react-table";
import { DataTable } from "@/components/data-table/data-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { roleLabels, type SessionUser } from "@/features/auth/session";

import type { UserList, UserQuery, UserSort } from "./users.types";
import { UserRowActions } from "./user-row-actions";
export type { UserList } from "./users.types";
interface UsersTableProps {
  list: UserList | null;
  loading: boolean;
  busy: boolean;
  currentUserId: string;
  onReload: () => void;
  onSelectTarget: (user: SessionUser) => void;
  query: UserQuery;
  onQueryChange: (next: UserQuery) => void;
}

// Trả về trạng thái kích hoạt hoặc khóa của tài khoản.
function accountStatus(user: SessionUser) {
  if (!user.isActive) return "Đã khóa";
  if (user.accountState === "INVITED") return "Chờ kích hoạt";
  if (user.accountState === "UNVERIFIED") return "Chờ xác minh email";
  return "Hoạt động";
}

// Định nghĩa cột tài khoản và hành động theo phiên người dùng hiện tại.
function userColumns({ busy, currentUserId, onSelectTarget }: UsersTableProps): ColumnDef<SessionUser>[] {
  return [
    { accessorKey: "fullName", header: "Tài khoản", cell: ({ row: { original: user } }) => (
      <div className="user-table-person">
        <span className="crm-avatar">{user.fullName.trim().charAt(0).toLocaleUpperCase("vi")}</span>
        <div><strong>{user.fullName}</strong></div>
      </div>
    ) },
    { accessorKey: "email", header: "Email" },
    { accessorKey: "role", header: "Vai trò", cell: ({ row }) => <Badge variant="outline">{roleLabels[row.original.role]}</Badge> },
    { id: "status", accessorFn: accountStatus, header: "Trạng thái", cell: ({ row }) => <Badge variant="outline"
      className={row.original.isActive ? "crm-status-active" : "crm-status-locked"}>{accountStatus(row.original)}</Badge> },
    { accessorKey: "createdAt", header: "Ngày tạo", cell: ({ row }) => new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date(row.original.createdAt)) },
    { id: "actions", header: "Thao tác", enableHiding: false, cell: ({ row }) =>
      <UserRowActions user={row.original} currentUserId={currentUserId} busy={busy} onSelect={onSelectTarget} /> },
  ];
}

// Hiển thị DataTable tài khoản và điều khiển phân trang thật từ API.
export function UsersTable(props: UsersTableProps) {
  const { list, loading, busy, onReload, query, onQueryChange } = props;
  if (loading && !list) return <div role="status" className="crm-empty-state"><LoaderCircle size={25} className="animate-spin" /><p>Đang tải danh sách tài khoản…</p></div>;
  if (!list) return <div className="crm-empty-state"><AlertCircle size={26} /><h2>Chưa tải được dữ liệu</h2>
    <p>Kiểm tra kết nối và thử tải lại danh sách.</p><Button variant="outline" onClick={onReload}>Thử lại</Button></div>;
  // Chuyển thứ tự cột sang danh sách trường được API cho phép.
  const sort = (value: SortingState) => onQueryChange({ ...query, page: 1,
    sortBy: (value[0]?.id ?? "createdAt") as UserSort, sortOrder: value[0] ? (value[0].desc ? "desc" : "asc") : "desc" });
  return <DataTable columns={userColumns({ ...props, busy: busy || loading })} data={list.items} getRowId={(user) => user.id}
    label="Danh sách tài khoản" emptyMessage="Không có tài khoản phù hợp."
    loading={loading} disabled={busy || loading}
    serverSearch={{ value: query.search, placeholder: "Tìm theo tên hoặc email…", onChange: (search) => onQueryChange({ ...query, page: 1, search }) }}
    serverSorting={{ value: [{ id: query.sortBy, desc: query.sortOrder === "desc" }], onChange: sort }}
    serverPagination={{ page: list.page, pageSize: list.pageSize, total: list.total, onPageChange: (page) => onQueryChange({ ...query, page }) }} />;
}
