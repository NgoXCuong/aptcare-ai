"use client";
import { useMemo, useState } from "react";
import { getCoreRowModel, getFilteredRowModel, getPaginationRowModel, getSortedRowModel, useReactTable,
  type PaginationState, type SortingState, type VisibilityState } from "@tanstack/react-table";
import type { DataTableProps } from "./data-table";
import { useTableSelection } from "./use-table-selection";
import { selectionColumn } from "./data-table-selection";

// Giữ state TanStack và chuyển truy vấn sang API khi bảng dùng dữ liệu phân trang server.
export function useDataTable<T>(props: DataTableProps<T>) {
  "use no memo"; // Instance TanStack v8 thay đổi nội bộ, không memo hóa bằng React Compiler.
  const { data, columns, getRowId, serverPagination: server, serverSorting } = props;
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 });
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const { rowSelection, setRowSelection } = useTableSelection(data);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const allColumns = useMemo(() => [selectionColumn<T>(), ...columns], [columns]);
  // eslint-disable-next-line react-hooks/incompatible-library -- Hook này đã loại khỏi React Compiler để giữ instance TanStack sống.
  const table = useReactTable({
    data, columns: allColumns, getRowId, getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(), getSortedRowModel: getSortedRowModel(), getFilteredRowModel: getFilteredRowModel(),
    manualPagination: !!server, manualSorting: !!server, manualFiltering: !!server, rowCount: server?.total,
    enableSorting: !server || !!serverSorting, enableMultiSort: false, enableRowSelection: !props.disabled && !props.loading,
    state: { sorting: serverSorting?.value ?? sorting, globalFilter, rowSelection, columnVisibility,
      pagination: server ? { pageIndex: server.page - 1, pageSize: server.pageSize } : pagination },
    onRowSelectionChange: setRowSelection, onColumnVisibilityChange: setColumnVisibility,
    onGlobalFilterChange: setGlobalFilter,
    onSortingChange: (update) => {
      setRowSelection({});
      const next = typeof update === "function" ? update(table.getState().sorting) : update;
      if (serverSorting) serverSorting.onChange(next); else setSorting(next);
    },
    onPaginationChange: (update) => {
      setRowSelection({});
      const next = typeof update === "function" ? update(table.getState().pagination) : update;
      if (server) server.onPageChange(next.pageIndex + 1); else setPagination(next);
    },
  });
  return table;
}
