"use client";

import type { Table } from "@tanstack/react-table";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuCheckboxItem } from "@/components/ui/dropdown-menu";

export interface TableSearch { value: string; onChange: (value: string) => void; placeholder: string }

// Cung cấp thanh tìm kiếm và ẩn/hiện các cột dữ liệu theo mẫu shadcn.
export function DataTableToolbar<T>({ table, search }: { table: Table<T>; search?: TableSearch }) {
  const columns = table.getAllLeafColumns().filter((column) => column.getCanHide());
  const visible = columns.filter((column) => column.getIsVisible()).length;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      {search ? <Input maxLength={150} className="min-w-0 sm:max-w-sm" value={search.value} aria-label={search.placeholder} placeholder={search.placeholder}
        onChange={(event) => { table.resetRowSelection(); search.onChange(event.target.value); }} /> : <div />}
      <DropdownMenu>
        <DropdownMenuTrigger asChild><Button variant="outline" size="sm">Cột<ChevronDown size={14} /></Button></DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-44">
          {columns.map((column) => <DropdownMenuCheckboxItem key={column.id} checked={column.getIsVisible()}
            disabled={visible === 1 && column.getIsVisible()} onSelect={(event) => event.preventDefault()}
            onCheckedChange={(checked) => column.toggleVisibility(checked)}>
            {typeof column.columnDef.header === "string" ? column.columnDef.header : column.id}
          </DropdownMenuCheckboxItem>)}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
