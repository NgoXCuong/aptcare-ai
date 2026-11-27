"use client";
import type { ColumnDef } from "@tanstack/react-table";
import { Checkbox } from "@/components/ui/checkbox";

// Chọn các dòng thuộc trang đang xem; chưa gắn thao tác ghi hàng loạt.
export function selectionColumn<T>(): ColumnDef<T> {
  return {
    id: "select", enableSorting: false, enableHiding: false,
    header: ({ table }) => <Checkbox disabled={!table.getRowModel().rows.some((row) => row.getCanSelect())} aria-label="Chọn tất cả trên trang"
      checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && "indeterminate")}
      onCheckedChange={(checked) => table.toggleAllPageRowsSelected(checked === true)} />,
    cell: ({ row }) => <Checkbox disabled={!row.getCanSelect()} aria-label={`Chọn dòng ${row.index + 1}`} checked={row.getIsSelected()}
      onCheckedChange={(checked) => row.toggleSelected(checked === true)} />,
  };
}
