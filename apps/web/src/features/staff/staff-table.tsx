"use client";
import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/data-table/data-table";
import type { StaffItem, StaffPage } from "./staff.types";

// Định nghĩa cột hồ sơ, chuyên môn và số việc của kỹ thuật viên.
function staffColumns(edit: (item: StaffItem) => void): ColumnDef<StaffItem>[] {
  return [
    { accessorKey: "fullName", header: "Kỹ thuật viên", cell: ({ row }) => <>
      <strong>{row.original.fullName}</strong>
      {!row.original.isActive && <p className="text-xs text-destructive">Tài khoản chưa hoạt động / đã khóa</p>}
    </> },
    { id: "building", header: "Tòa phụ trách", cell: ({ row }) => row.original.building?.name || "Chưa phân công tòa" },
    { accessorKey: "specialty", header: "Chuyên môn", cell: ({ row }) => <>
      {row.original.specialty || "Chưa đặt chuyên môn"}
      {row.original.specialty && !row.original.specialtyActive && <span className="block text-xs text-muted-foreground">Danh mục đã ẩn</span>}
    </> },
    { accessorKey: "isAvailable", header: "Nhận việc mới", cell: ({ row }) => <Badge variant={row.original.isAvailable ? "secondary" : "outline"}>
      {row.original.isAvailable ? "Sẵn sàng" : "Tạm ngừng"}</Badge> },
    { accessorKey: "activeWorkload", header: "Đang xử lý" },
    { id: "actions", header: "Thao tác", cell: ({ row }) => <Button size="sm" variant="outline" onClick={() => edit(row.original)}>Cập nhật hồ sơ</Button> },
  ];
}

// Hiển thị hồ sơ bằng DataTable, giữ bộ lọc và phân trang từ API.
export function StaffTable({ data, edit, onPageChange }: { data: StaffPage; edit: (item: StaffItem) => void; onPageChange: (page: number) => void }) {
  return (
    <div className="min-w-0 space-y-4 rounded-2xl border bg-card p-4">
      <DataTable columns={staffColumns(edit)} data={data.items} getRowId={(item) => item.id} label="Danh sách kỹ thuật viên"
        emptyMessage="Không có kỹ thuật viên phù hợp."
        serverPagination={{ page: data.page, pageSize: data.pageSize, total: data.total, onPageChange }} />
      <p className="text-xs text-muted-foreground">Tải việc gồm phiếu đã phân công, đang xử lý, đang chờ hoặc mở lại; không tính phiếu chờ cư dân xác nhận.</p>
    </div>
  );
}
