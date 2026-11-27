"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Papa from "papaparse";
import { toast } from "sonner";
import { FileSpreadsheet, Mail, RefreshCw, UserCheck } from "lucide-react";
import { api } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DashboardPageHeader,
  DashboardStatCard,
} from "@/components/dashboard-header";
import { useSession } from "./session-gate";
import { authErrorMessage } from "./auth-error";
import {
  OnboardingInviteCard,
  type ImportResult,
  type ImportRow,
} from "./onboarding-invite-card";
import {
  OnboardingApplicationsCard,
  type ResidentApplicationItem,
  type ResidentApplicationsPage,
} from "./onboarding-applications-card";

// Hiển thị màn hình duyệt yêu cầu cư trú và mời cư dân hàng loạt dạng 2 cột
export function OnboardingPanel() {
  const user = useSession();
  const allowed = user.role === "ADMIN";
  const [data, setData] = useState<ResidentApplicationsPage | null>(null);
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [review, setReview] = useState<{
    app: ResidentApplicationItem;
    approve: boolean;
  } | null>(null);
  const [rows, setRows] = useState<ImportRow[]>([]);
  const [preview, setPreview] = useState<ImportResult | null>(null);
  const [progress, setProgress] = useState("");
  const [mail, setMail] = useState<{ pending: number; failed: number } | null>(null);

  // Tải danh sách yêu cầu chờ duyệt và trạng thái hàng đợi email SMTP
  const load = useCallback(() => {
    if (!allowed) return Promise.resolve();
    return Promise.all([
      api<ResidentApplicationsPage>(`/onboarding/applications?page=${page}`),
      user.role === "ADMIN"
        ? api<{ pending: number; failed: number }>("/onboarding/mail-status").catch(() => null)
        : Promise.resolve(null),
    ])
      .then(([result, status]) => {
        setData(result);
        setMail(status);
        setError("");
      })
      .catch((err) => {
        setError(authErrorMessage(err, "Chưa thể tải yêu cầu cư trú."));
      });
  }, [allowed, page, user.role]);

  useEffect(() => {
    void load();
  }, [load]);

  // Gửi quyết định duyệt hoặc từ chối một yêu cầu cư trú
  async function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!review || busy) return;
    const reason = String(new FormData(event.currentTarget).get("reason") || "").trim();
    setBusy(true);
    try {
      const result = await api<{ message: string }>(
        `/onboarding/applications/${review.app.id}/review`,
        { method: "POST", body: JSON.stringify({ approve: review.approve, reason }) },
      );
      toast.success(result.message);
      setReview(null);
      await load();
    } catch (err) {
      toast.error(authErrorMessage(err, "Chưa thể xử lý yêu cầu."));
    } finally {
      setBusy(false);
    }
  }

  // Đọc và kiểm tra cấu trúc cột của tệp CSV danh sách cư dân
  async function readCsv(file?: File) {
    setRows([]);
    setPreview(null);
    setProgress("");
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Tệp CSV tối đa 2 MB.");
      return;
    }
    try {
      const parsed = Papa.parse<Record<string, string>>(await file.text(), {
        header: true,
        skipEmptyLines: "greedy",
        transformHeader: (header) => header.trim().replace(/^\uFEFF/, ""),
      });
      const columns = ["fullName", "email", "phone", "buildingCode", "apartmentCode", "relationship"];
      const invalidHeader =
        parsed.errors.length ||
        !parsed.meta.fields ||
        columns.some((key) => !parsed.meta.fields!.includes(key)) ||
        parsed.meta.fields.some((key) => !columns.includes(key));
      if (invalidHeader) throw new Error("Tệp không đúng mẫu. Hãy dùng đúng 6 cột trong tệp mẫu.");
      if (!parsed.data.length || parsed.data.length > 1000) {
        throw new Error("Mỗi tệp cần từ 1 đến 1.000 cư dân.");
      }
      const values = parsed.data.map((r) =>
        Object.fromEntries(columns.map((key) => [key, (r[key] || "").trim()])),
      ) as unknown as ImportRow[];
      setRows(values);
      setProgress(`Đã đọc ${values.length} dòng. Bấm kiểm tra trước khi gửi lời mời.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Không thể đọc tệp CSV.");
    }
  }

  // Kiểm tra hợp lệ danh sách cư dân CSV trước khi phát hành lời mời
  async function validate() {
    if (busy || !rows.length) return;
    setBusy(true);
    setPreview(null);
    try {
      const result = await api<ImportResult>("/onboarding/invitations", {
        method: "POST",
        body: JSON.stringify({ rows, preview: true }),
      });
      setPreview(result);
      const hasErr = result.results.some((r) => r.error);
      toast[hasErr ? "error" : "success"](
        hasErr ? "Tệp có lỗi. Hãy sửa và tải lại." : "Tệp hợp lệ. Bạn có thể gửi lời mời.",
      );
    } catch (err) {
      toast.error(authErrorMessage(err, "Chưa kiểm tra được tệp."));
    } finally {
      setBusy(false);
    }
  }

  // Phát hành lời mời kích hoạt tài khoản theo từng đợt 100 cư dân
  async function invite() {
    if (busy || !preview || preview.results.some((r) => r.error)) return;
    setBusy(true);
    let queued = 0;
    setPreview(null);
    try {
      for (let index = 0; index < rows.length; index += 100) {
        const result = await api<ImportResult>("/onboarding/invitations", {
          method: "POST",
          body: JSON.stringify({ rows: rows.slice(index, index + 100), preview: false }),
          signal: AbortSignal.timeout(60000),
        });
        if (result.results.some((r) => r.error)) {
          throw new Error("Một số dòng vừa thay đổi. Hãy kiểm tra lại tệp trước khi gửi tiếp.");
        }
        queued += result.queued;
        setProgress(`Đã xếp hàng ${queued}/${rows.length} lời mời.`);
      }
      toast.success(`Đã xếp hàng ${queued} lời mời. Cư dân sẽ đặt mật khẩu riêng qua email.`);
      setRows([]);
    } catch (err) {
      toast.error(authErrorMessage(err, err instanceof Error ? err.message : "Chưa thể gửi hết lời mời."));
    } finally {
      setBusy(false);
      await load();
    }
  }

  if (!allowed) {
    return (
      <Card>
        <CardHeader><CardTitle>Bạn không có quyền tiếp nhận cư dân</CardTitle></CardHeader>
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      <DashboardPageHeader
        eyebrow="Quản lý truy cập"
        title="Tiếp nhận cư dân"
        description="Duyệt yêu cầu liên kết căn hộ và mời cư dân hàng loạt vào hệ thống."
        actions={
          <Button variant="outline" size="sm" onClick={() => void load()} disabled={busy}>
            <RefreshCw size={14} /> Làm mới
          </Button>
        }
      />

      <div className="grid gap-3.5 sm:grid-cols-3">
        <DashboardStatCard label="Yêu cầu chờ duyệt" value={data?.total ?? "—"} icon={UserCheck} />
        <DashboardStatCard label="Dòng CSV đã nạp" value={rows.length} icon={FileSpreadsheet} tone="emerald" />
        <DashboardStatCard label="Hàng đợi email SMTP" value={mail ? `${mail.pending} chờ` : "Sẵn sàng"} icon={Mail} tone="sky" />
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[1.25fr_0.95fr]">
        <OnboardingApplicationsCard data={data} page={page} error={error} busy={busy} onReload={() => void load()} onPageChange={setPage} onReview={(app, approve) => setReview({ app, approve })} />
        <OnboardingInviteCard rows={rows} preview={preview} progress={progress} mail={mail} busy={busy} onReadCsv={(file) => void readCsv(file)} onValidate={() => void validate()} onInvite={() => void invite()} />
      </div>

      <Dialog open={!!review} onOpenChange={(open) => !busy && !open && setReview(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{review?.approve ? "Xác nhận quyền cư trú" : "Từ chối yêu cầu cư trú"}</DialogTitle>
            <DialogDescription>
              {review?.app.user.full_name} · {review?.app.apartment.buildings.code} / {review?.app.apartment.code}.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submitReview} className="auth-form auth-form-compact">
            <div className="form-field">
              <Label htmlFor="reviewReason">{review?.approve ? "Ghi chú (không bắt buộc)" : "Lý do từ chối"}</Label>
              <Input id="reviewReason" name="reason" maxLength={500} required={!review?.approve} disabled={busy} />
            </div>
            <Button type="submit" disabled={busy}>{busy ? "Đang xử lý…" : "Xác nhận"}</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
