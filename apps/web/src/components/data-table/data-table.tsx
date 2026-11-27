"use client";

import type { ColumnDef, SortingState } from "@tanstack/react-table";
import { DataTableBody, DataTableHeader } from "./data-table-content";
import { DataTablePagination } from "./data-table-pagination";
import { DataTableToolbar, type TableSearch } from "./data-table-toolbar";
import { useDataTable } from "./use-data-table";
import { Table } from "@/components/ui/table";

export interface ServerPagination {
  page: number; pageSize: number; total: number; onPageChange: (page: number) => void;
}
export interface DataTableProps<T> {
  columns: ColumnDef<T>[];
  data: T[];
  label: string;
  getRowId: (row: T) => string;
  emptyMessage?: string;
  serverPagination?: ServerPagination;
  serverSorting?: { value: SortingState; onChange: (value: SortingState) => void };
  serverSearch?: TableSearch;
  searchPlaceholder?: string;
  loading?: boolean;
  disabled?: boolean;
}

// Hiển thị toolbar, checkbox, menu cột và phân trang theo mẫu DataTable shadcn.
export function DataTable<T>(props: DataTableProps<T>) {
  "use no memo"; // Không memo hóa đối tượng TanStack v8 truyền xuống các component bảng.
  const table = useDataTable(props);
  const search = props.serverSearch ?? (!props.serverPagination && props.searchPlaceholder ? {
    value: String(table.getState().globalFilter), placeholder: props.searchPlaceholder,
    onChange: (value: string) => { table.setGlobalFilter(value); table.setPageIndex(0); },
  } : undefined);
  return (
    <div className="min-w-0 space-y-4" data-slot="data-table" aria-busy={props.loading || undefined}>
      <DataTableToolbar table={table} search={search} />
      <div className="overflow-hidden rounded-xl border">
        <Table aria-label={props.label}>
          <DataTableHeader table={table} disabled={props.disabled || props.loading} />
          <DataTableBody table={table} emptyMessage={props.emptyMessage ?? "Chưa có dữ liệu."} />
        </Table>
      </div>
      <DataTablePagination table={table} disabled={!!props.disabled || !!props.loading} fixedPageSize={!!props.serverPagination} />
    </div>
  );
}
