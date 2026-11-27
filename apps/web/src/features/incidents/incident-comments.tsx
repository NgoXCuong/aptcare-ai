"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Lock, MessageSquare, Send } from "lucide-react";
import { api } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useSession } from "@/features/auth/session-gate";
import { authErrorMessage } from "@/features/auth/auth-error";
import { roleLabels, type Role } from "@/features/auth/session";
import { incidentDate } from "./incidents.config";

interface CommentItem {
  id: string;
  body: string;
  isInternal: boolean;
  createdAt: string;
  authorName: string;
  authorRole: Role;
}

interface CommentPage {
  items: CommentItem[];
  total: number;
  page: number;
  pageSize: number;
}

// Hiển thị khu vực trao đổi theo phiếu và ghi chú nội bộ tách biệt theo quyền
export function IncidentComments({
  incidentId,
  status,
}: {
  incidentId: string;
  status: string;
}) {
  const user = useSession();
  const isStaff = user.role !== "RESIDENT";
  const isReadonly = ["CLOSED", "REJECTED", "CANCELLED"].includes(status);
  const [data, setData] = useState<CommentPage>({ items: [], total: 0, page: 1, pageSize: 25 });
  const [page, setPage] = useState(1);
  const [body, setBody] = useState("");
  const [isInternal, setIsInternal] = useState(false);
  const [busy, setBusy] = useState(false);

  // Tải danh sách bình luận theo trang chỉ định
  const loadPage = useCallback(
    async (targetPage: number) => {
      try {
        const res = await api<CommentPage>(`/incidents/${incidentId}/comments?page=${targetPage}`);
        setData(res);
      } catch {
        /* Bỏ qua nếu phiếu không truy cập được */
      }
    },
    [incidentId],
  );

  useEffect(() => {
    let active = true;
    api<CommentPage>(`/incidents/${incidentId}/comments?page=${page}`)
      .then((res) => { if (active) setData(res); })
      .catch(() => null);
    return () => { active = false; };
  }, [incidentId, page]);

  // Gửi bình luận công khai hoặc ghi chú nội bộ và chuyển tới trang cuối để thấy tin mới
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !body.trim()) return;
    setBusy(true);
    try {
      await api(`/incidents/${incidentId}/comments`, {
        method: "POST",
        body: JSON.stringify({ body: body.trim(), isInternal: isStaff ? isInternal : false }),
      });
      setBody("");
      setIsInternal(false);
      const lastPage = Math.max(1, Math.ceil((data.total + 1) / data.pageSize));
      if (lastPage !== page) setPage(lastPage);
      else await loadPage(lastPage);
    } catch (err) {
      toast.error(authErrorMessage(err, "Chưa thể gửi trao đổi."));
    } finally {
      setBusy(false);
    }
  }

  const totalPages = Math.max(1, Math.ceil(data.total / data.pageSize));

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <MessageSquare size={17} className="text-[var(--primary)]" />
          Trao đổi &amp; ghi chú ({data.total})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {data.items.length === 0 ? (
          <p className="text-xs text-[var(--muted-foreground)]">Chưa có trao đổi nào trên phiếu này.</p>
        ) : (
          <div className="space-y-2.5">
            {data.items.map((item) => (
              <div
                key={item.id}
                className={`rounded-xl border p-3 text-sm ${
                  item.isInternal
                    ? "border-amber-500/40 bg-amber-500/8"
                    : "border-[var(--border)] bg-[var(--app-bg)]/60"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <strong className="text-[var(--foreground)]">{item.authorName}</strong>
                    <Badge variant="outline" className="text-[10px]">
                      {roleLabels[item.authorRole]}
                    </Badge>
                    {item.isInternal && (
                      <Badge variant="secondary" className="gap-1 text-[10px] text-amber-700 dark:text-amber-300">
                        <Lock size={10} /> Nội bộ
                      </Badge>
                    )}
                  </div>
                  <span className="text-[var(--muted-foreground)]">{incidentDate(item.createdAt)}</span>
                </div>
                <p className="mt-1.5 whitespace-pre-wrap break-words text-xs leading-6 text-[var(--foreground)]">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
              Trang trước
            </Button>
            <span className="text-[var(--muted-foreground)]">
              Trang {page}/{totalPages}
            </span>
            <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
              Trang sau
            </Button>
          </div>
        )}

        {isReadonly ? (
          <p className="text-xs text-[var(--muted-foreground)]">Phiếu đã kết thúc ở chế độ chỉ đọc.</p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-2.5 border-t border-[var(--border)] pt-3">
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={2}
              maxLength={2000}
              disabled={busy}
              placeholder={isInternal ? "Nhập ghi chú kỹ thuật nội bộ (ẩn với cư dân)…" : "Nhập nội dung trao đổi…"}
              className="w-full rounded-xl border border-[var(--input)] bg-[var(--background)] px-3 py-2 text-sm outline-none focus:border-[var(--ring)]"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              {isStaff ? (
                <label className="flex cursor-pointer items-center gap-2 text-xs text-[var(--muted-foreground)]">
                  <input
                    type="checkbox"
                    checked={isInternal}
                    onChange={(e) => setIsInternal(e.target.checked)}
                    disabled={busy}
                  />
                  Ghi chú nội bộ (ẩn với cư dân)
                </label>
              ) : (
                <span />
              )}
              <Button type="submit" size="sm" disabled={busy || !body.trim()}>
                <Send size={13} /> {busy ? "Đang gửi…" : "Gửi"}
              </Button>
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
