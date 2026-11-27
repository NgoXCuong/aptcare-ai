"use client";

import { CheckCircle2, ClipboardCheck, XCircle } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DataTable } from "@/components/data-table/data-table";
import { relationshipLabels } from "./residence-fields";

export interface ResidentApplicationItem {
  id: string;
  relationship: string;
  createdAt: string;
  user: { full_name: string; email: string; phone: string | null };
  apartment: { code: string; buildings: { code: string; name: string } };
}

export interface ResidentApplicationsPage {
  items: ResidentApplicationItem[];
  total: number;
  page: number;
  pageSize: number;
}

interface ApplicationsProps {
  data: ResidentApplicationsPage | null;
  page: number;
  error: string;
  busy: boolean;
  onReload: () => void;
  onPageChange: (nextPage: number) => void;
  onReview: (app: ResidentApplicationItem, approve: boolean) => void;
}

// Định nghĩa cột hồ sơ và giữ nguyên thao tác duyệt/từ chối có xác nhận.
function applicationColumns(busy: boolean, onReview: ApplicationsProps["onReview"]): ColumnDef<ResidentApplicationItem>[] {
  return [
    { id: "resident", header: "Cư dân", cell: ({ row: { original: app } }) => <>
      <strong className="block text-sm">{app.user.full_name}</strong>
      <span className="block text-xs text-muted-foreground">{app.user.email}</span>
      {app.user.phone && <span className="block text-xs text-muted-foreground">{app.user.phone}</span>}
    </> },
    { id: "apartment", header: "Căn hộ", cell: ({ row }) => <span className="font-mono text-xs font-semibold">
      {row.original.apartment.buildings.code} · {row.original.apartment.code}</span> },
    { accessorKey: "relationship", header: "Quan hệ", cell: ({ row }) => relationshipLabels[row.original.relationship] },
    { id: "actions", header: "Thao tác", cell: ({ row }) => <div className="flex flex-wrap gap-1.5">
      <Button size="sm" disabled={busy} onClick={() => onReview(row.original, true)}><CheckCircle2 size={13} />Duyệt</Button>
      <Button size="sm" variant="outline" disabled={busy} onClick={() => onReview(row.original, false)}><XCircle size={13} />Từ chối</Button>
    </div> },
  ];
}

// Hiển thị dữ liệu chờ duyệt cùng trạng thái tải/lỗi và phân trang từ server.
function ApplicationResults({ data, error, busy, onReload, onPageChange, onReview }: ApplicationsProps) {
  if (error) return <div role="alert" className="text-sm text-destructive">{error}<Button variant="link" onClick={onReload}>Thử lại</Button></div>;
  if (!data) return <p role="status" className="py-8 text-center text-sm text-muted-foreground">Đang tải yêu cầu…</p>;
  return <DataTable columns={applicationColumns(busy, onReview)} data={data.items} getRowId={(app) => app.id}
    label="Yêu cầu chờ xác nhận" emptyMessage="Không có yêu cầu chờ duyệt ở trang này." disabled={busy}
    serverPagination={{ page: data.page, pageSize: data.pageSize, total: data.total, onPageChange }} />;
}

// Đặt DataTable yêu cầu cư trú trong thẻ tiếp nhận hiện hành.
export function OnboardingApplicationsCard(props: ApplicationsProps) {
  return (
    <Card className="min-w-0 rounded-2xl shadow-xs">
      <CardHeader className="border-b pb-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-primary"><ClipboardCheck size={18} /></span>
          <div>
            <CardTitle className="flex items-center gap-2 text-base">Yêu cầu chờ xác nhận {props.data && <Badge variant="secondary">{props.data.total}</Badge>}</CardTitle>
            <CardDescription className="text-xs">Chỉ hiển thị cư dân đã xác minh email. Kiểm tra hồ sơ trước khi duyệt.</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="min-w-0 pt-4"><ApplicationResults {...props} /></CardContent>
    </Card>
  );
}
