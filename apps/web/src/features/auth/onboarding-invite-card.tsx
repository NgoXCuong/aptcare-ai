"use client";

import { Download, FileSpreadsheet, Mail, Send, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { InvitePreview } from "./onboarding-invite-preview";

export interface ImportRow {
  fullName: string;
  email: string;
  phone?: string;
  buildingCode: string;
  apartmentCode: string;
  relationship: string;
}

export interface ImportResult {
  results: { row: number; email: string; error: string | null }[];
  queued: number;
}

// Hiển thị thẻ nhập tệp CSV, kiểm tra lỗi và gửi lời mời cư dân hàng loạt
export function OnboardingInviteCard({
  rows,
  preview,
  progress,
  mail,
  busy,
  onReadCsv,
  onValidate,
  onInvite,
}: {
  rows: ImportRow[];
  preview: ImportResult | null;
  progress: string;
  mail: { pending: number; failed: number } | null;
  busy: boolean;
  onReadCsv: (file?: File) => void;
  onValidate: () => void;
  onInvite: () => void;
}) {
  const hasErrors = Boolean(preview?.results.some((r) => r.error));

  return (
    <Card className="rounded-2xl border-[var(--border)] shadow-xs">
      <CardHeader className="border-b border-[var(--border)]/70 pb-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--primary)]">
            <FileSpreadsheet size={18} />
          </span>
          <div>
            <CardTitle className="text-base">Mời cư dân hàng loạt (CSV)</CardTitle>
            <CardDescription className="text-xs">
              Tối đa 1.000 dòng/tệp, tự động gửi theo từng đợt 100 lời mời.
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--app-bg)]/70 px-3.5 py-2.5">
          <span className="text-xs text-[var(--muted-foreground)]">
            Excel: chọn lưu dạng <strong>CSV UTF-8</strong>.
          </span>
          <Button asChild variant="outline" size="sm" className="h-8 text-xs">
            <a href="/templates/resident-invitations.csv" download>
              <Download size={13} /> Tải mẫu CSV
            </a>
          </Button>
        </div>

        <div className="form-field">
          <Label htmlFor="residentCsv">Danh sách cư dân (CSV, tối đa 2 MB)</Label>
          <Input
            id="residentCsv"
            type="file"
            accept=".csv,text/csv"
            disabled={busy}
            onChange={(e) => onReadCsv(e.target.files?.[0])}
          />
          <p className="text-xs text-[var(--muted-foreground)]">
            Cột <code>relationship</code>: OWNER (chủ sở hữu), TENANT (thuê), OCCUPANT (thành viên).
          </p>
        </div>

        {progress && (
          <p role="status" className="rounded-xl bg-[var(--accent)] px-3 py-2 text-xs font-medium text-[var(--accent-foreground)]">
            {progress}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={busy || !rows.length}
            onClick={onValidate}
          >
            <ShieldCheck size={14} />
            {busy ? "Đang xử lý…" : "Kiểm tra danh sách"}
          </Button>
          <Button
            size="sm"
            disabled={busy || !preview || hasErrors}
            onClick={onInvite}
          >
            <Send size={14} />
            Xác nhận gửi {rows.length || ""} lời mời
          </Button>
        </div>

        {preview && <InvitePreview preview={preview} />}

        {mail && (
          <div className="flex items-start gap-2 rounded-xl border border-[var(--border)] bg-[var(--app-bg)] px-3.5 py-2.5 text-xs text-[var(--muted-foreground)]">
            <Mail size={14} className="mt-0.5 shrink-0 text-[var(--primary)]" />
            <span>
              Hàng đợi email: <strong>{mail.pending}</strong> chờ gửi ·{" "}
              <strong>{mail.failed}</strong> thất bại sau 8 lần thử.
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
