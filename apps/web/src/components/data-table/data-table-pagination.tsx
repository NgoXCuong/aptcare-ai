"use client";

import type { Table } from "@tanstack/react-table";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// Dùng số dòng từ API hoặc tập kết quả đã lọc, không phân trang lại dữ liệu server.
export function DataTablePagination<T>({ table, disabled, fixedPageSize }: { table: Table<T>; disabled: boolean; fixedPageSize: boolean }) {
  const { pageIndex, pageSize } = table.getState().pagination;
  const total = table.getRowCount();
  const pages = Math.max(1, table.getPageCount());
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
      <span className="text-muted-foreground" aria-live="polite">
        {table.getSelectedRowModel().rows.length} / {table.getRowModel().rows.length} dòng trên trang đã chọn
        <span className="block text-xs">{total ? pageIndex * pageSize + 1 : 0}–{Math.min((pageIndex + 1) * pageSize, total)} / {total} kết quả</span>
      </span>
      <div className="flex flex-wrap items-center gap-3">
        {!fixedPageSize && <Select value={String(pageSize)} onValueChange={(value) => table.setPageSize(Number(value))}>
          <SelectTrigger aria-label="Số dòng mỗi trang"><SelectValue /></SelectTrigger>
          <SelectContent>{[10, 20, 50, 100].map((size) => <SelectItem key={size} value={String(size)}>{size} dòng</SelectItem>)}</SelectContent>
        </Select>}
        <span>Trang {pageIndex + 1} / {pages}</span>
        <Button variant="outline" size="sm" disabled={disabled || !table.getCanPreviousPage()} onClick={() => table.previousPage()}>
          <ChevronLeft size={15} />Trang trước
        </Button>
        <Button variant="outline" size="sm" disabled={disabled || !table.getCanNextPage()} onClick={() => table.nextPage()}>
          Trang sau<ChevronRight size={15} />
        </Button>
      </div>
    </div>
  );
}
