"use client";

import { flexRender, type Table as TableInstance } from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

// Hiển thị tên cột và thao tác sắp xếp đúng khả năng của nguồn dữ liệu.
export function DataTableHeader<T>({ table, disabled }: { table: TableInstance<T>; disabled?: boolean }) {
  return (
    <TableHeader className="bg-muted/50">
      {table.getHeaderGroups().map((group) => (
        <TableRow key={group.id}>
          {group.headers.map((header) => {
            const sorted = header.column.getIsSorted();
            const Icon = sorted === "asc" ? ArrowUp : sorted === "desc" ? ArrowDown : ArrowUpDown;
            return (
              <TableHead key={header.id} aria-sort={sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : undefined}>
                {!header.isPlaceholder && (header.column.getCanSort()
                  ? <Button variant="ghost" size="sm" className="-ml-2" disabled={disabled} onClick={header.column.getToggleSortingHandler()}>
                      {flexRender(header.column.columnDef.header, header.getContext())}<Icon size={14} />
                    </Button>
                  : flexRender(header.column.columnDef.header, header.getContext()))}
              </TableHead>
            );
          })}
        </TableRow>
      ))}
    </TableHeader>
  );
}

// Render ô nghiệp vụ từ định nghĩa cột và thông báo rỗng nhất quán.
export function DataTableBody<T>({ table, emptyMessage }: { table: TableInstance<T>; emptyMessage: string }) {
  const rows = table.getRowModel().rows;
  return (
    <TableBody>
      {rows.length ? rows.map((row) => (
        <TableRow key={row.id} data-state={row.getIsSelected() ? "selected" : undefined}>
          {row.getVisibleCells().map((cell) => (
            <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
          ))}
        </TableRow>
      )) : <TableRow><TableCell colSpan={table.getVisibleLeafColumns().length} className="h-28 text-center text-muted-foreground">{emptyMessage}</TableCell></TableRow>}
    </TableBody>
  );
}
