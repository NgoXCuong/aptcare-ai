"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/data-table/data-table";
import type { ImportResult } from "./onboarding-invite-card";

type PreviewRow = ImportResult["results"][number];
const columns: ColumnDef<PreviewRow>[] = [
  { accessorKey: "row", header: "Dòng", cell: ({ row }) => row.original.row + 1 },
  { accessorKey: "email", header: "Email" },
  { accessorFn: (row) => row.error || "Hợp lệ", id: "result", header: "Kết quả", cell: ({ row }) =>
    <Badge variant={row.original.error ? "destructive" : "secondary"} className="whitespace-normal">{row.original.error || "Hợp lệ"}</Badge> },
];

// Xem mọi dòng CSV với tìm kiếm, sắp xếp và phân trang cục bộ trên toàn bộ kết quả.
export function InvitePreview({ preview }: { preview: ImportResult }) {
  return (
    <div className="min-w-0 space-y-3 rounded-xl border p-3">
      <p className="text-xs font-medium">{preview.results.filter((row) => row.error).length} dòng lỗi / {preview.results.length} dòng.</p>
      <DataTable columns={columns} data={preview.results} getRowId={(row) => String(row.row)} label="Kết quả kiểm tra CSV"
        searchPlaceholder="Tìm email hoặc kết quả CSV…" emptyMessage="Không tìm thấy dòng CSV phù hợp." />
    </div>
  );
}
