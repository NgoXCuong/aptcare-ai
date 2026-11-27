"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { CheckCircle2, Coins, Edit3 } from "lucide-react";
import { api } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useSession } from "@/features/auth/session-gate";
import { authErrorMessage } from "@/features/auth/auth-error";
import type { IncidentDetail } from "./incidents.types";

const FUNDING_LABELS: Record<string, string> = {
  UNDETERMINED: "Chờ xác định",
  MAINTENANCE_FUND: "Kinh phí bảo trì",
  OPERATING_FUND: "Kinh phí vận hành",
  OWNER_OCCUPANT: "Chủ sở hữu / Cư dân",
  WARRANTY: "Bảo hành",
  OTHER: "Nguồn khác",
};

// Định dạng số tiền VND hoặc hiển thị chưa xác định
function formatVnd(value: number | null | undefined) {
  if (value === null || value === undefined) return "Chưa xác định";
  return `${new Intl.NumberFormat("vi-VN").format(value)} đ`;
}

// Hiển thị và cho phép Ban quản lý ghi nhận chi phí, nguồn chi trên phiếu sự cố
export function IncidentCostCard({
  item,
  onChanged,
}: {
  item: IncidentDetail;
  onChanged: () => Promise<void>;
}) {
  const user = useSession();
  const isAdmin = user.role === "ADMIN";
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);

  if (!isAdmin && !item.cost) return null;

  // Gửi cập nhật chi phí và nguồn chi kèm kiểm tra phiên bản phiếu
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    const estRaw = String(data.get("estimatedCost") ?? "").trim();
    const actRaw = String(data.get("actualCost") ?? "").trim();
    setBusy(true);
    try {
      await api(`/incidents/${item.id}/cost`, {
        method: "PATCH",
        body: JSON.stringify({
          version: item.version,
          estimatedCost: estRaw === "" ? null : Number(estRaw),
          actualCost: actRaw === "" ? null : Number(actRaw),
          fundingSource: String(data.get("fundingSource") ?? "UNDETERMINED"),
          payerDescription: String(data.get("payerDescription") ?? "").trim() || null,
          costBasis: String(data.get("costBasis") ?? "").trim() || null,
          costVisibleToReporter: data.get("visible") === "on",
          confirm: data.get("confirm") === "on",
          reason: String(data.get("reason") ?? "").trim() || undefined,
        }),
      });
      toast.success("Đã cập nhật thông tin chi phí.");
      setEditing(false);
      await onChanged();
    } catch (err) {
      toast.error(authErrorMessage(err, "Chưa thể cập nhật chi phí."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <Coins size={17} className="text-[var(--primary)]" />
            Chi phí &amp; nguồn chi
          </CardTitle>
          {isAdmin && (
            <Button variant="outline" size="sm" className="h-8 text-xs" onClick={() => setEditing((v) => !v)}>
              <Edit3 size={13} /> {editing ? "Đóng" : "Cập nhật"}
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-3 text-xs">
        {editing ? (
          <form onSubmit={handleSubmit} className="auth-form auth-form-compact">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="form-field">
                <Label htmlFor="estimatedCost">Chi phí dự kiến (VND)</Label>
                <Input id="estimatedCost" name="estimatedCost" type="number" min={0} defaultValue={item.cost?.estimatedCost ?? ""} disabled={busy} />
              </div>
              <div className="form-field">
                <Label htmlFor="actualCost">Chi phí thực tế (VND)</Label>
                <Input id="actualCost" name="actualCost" type="number" min={0} defaultValue={item.cost?.actualCost ?? ""} disabled={busy} />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="form-field">
                <Label htmlFor="fundingSource">Nguồn chi</Label>
                <select
                  id="fundingSource"
                  name="fundingSource"
                  defaultValue={item.cost?.fundingSource ?? "UNDETERMINED"}
                  disabled={busy}
                  className="h-9 rounded-md border border-[var(--input)] bg-[var(--background)] px-2.5 text-sm"
                >
                  {Object.entries(FUNDING_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
              </div>
              <div className="form-field">
                <Label htmlFor="payerDescription">Bên chịu phí</Label>
                <Input id="payerDescription" name="payerDescription" defaultValue={item.cost?.payerDescription ?? ""} disabled={busy} placeholder="VD: Quỹ bảo trì / Chủ căn hộ" />
              </div>
            </div>
            <div className="form-field">
              <Label htmlFor="costBasis">Căn cứ xác định</Label>
              <Input id="costBasis" name="costBasis" defaultValue={item.cost?.costBasis ?? ""} disabled={busy} placeholder="Hạng mục chung, biên bản kiểm tra…" />
            </div>
            <div className="form-field">
              <Label htmlFor="costReason">Lý do cập nhật (không bắt buộc)</Label>
              <Input id="costReason" name="reason" maxLength={500} disabled={busy} placeholder="VD: Cập nhật theo báo giá thực tế…" />
            </div>
            <div className="flex flex-wrap gap-4 pt-1">
              <label className="flex cursor-pointer items-center gap-2">
                <input type="checkbox" name="visible" defaultChecked={item.cost?.visibleToReporter ?? false} disabled={busy} />
                Công bố cho cư dân
              </label>
              <label className="flex cursor-pointer items-center gap-2">
                <input type="checkbox" name="confirm" defaultChecked={Boolean(item.cost?.confirmedAt)} disabled={busy} />
                Xác nhận chi phí
              </label>
            </div>
            <Button type="submit" size="sm" disabled={busy}>
              {busy ? "Đang lưu…" : "Lưu chi phí"}
            </Button>
          </form>
        ) : (
          <>
            <dl className="grid gap-2.5 sm:grid-cols-2">
              <div>
                <dt className="text-[var(--muted-foreground)]">Dự kiến</dt>
                <dd className="mt-0.5 font-semibold">{formatVnd(item.cost?.estimatedCost)}</dd>
              </div>
              <div>
                <dt className="text-[var(--muted-foreground)]">Thực tế</dt>
                <dd className="mt-0.5 font-semibold">{formatVnd(item.cost?.actualCost)}</dd>
              </div>
              <div>
                <dt className="text-[var(--muted-foreground)]">Nguồn chi</dt>
                <dd className="mt-0.5 font-semibold">{FUNDING_LABELS[item.cost?.fundingSource ?? "UNDETERMINED"]}</dd>
              </div>
              <div>
                <dt className="text-[var(--muted-foreground)]">Bên chịu phí</dt>
                <dd className="mt-0.5 font-semibold">{item.cost?.payerDescription || "Chưa xác định"}</dd>
              </div>
            </dl>
            {item.cost?.costBasis && (
              <p className="text-[var(--muted-foreground)]">
                <strong>Căn cứ:</strong> {item.cost.costBasis}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {item.cost?.confirmedAt ? (
                <Badge variant="outline" className="crm-status-active gap-1 text-[11px]">
                  <CheckCircle2 size={12} /> Đã xác nhận bởi {item.cost.confirmedByName}
                </Badge>
              ) : (
                <Badge variant="secondary" className="text-[11px]">Chưa xác nhận</Badge>
              )}
              {isAdmin && (
                <Badge variant="outline" className="text-[11px]">
                  {item.cost?.visibleToReporter ? "Đang công bố cư dân" : "Nội bộ"}
                </Badge>
              )}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
