"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import {
  CheckCircle2,
  Edit3,
  EyeOff,
  LoaderCircle,
  Plus,
  Power,
  RefreshCw,
  Search,
  Tags,
} from "lucide-react";
import { api } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  DashboardPageHeader,
  DashboardStatCard,
} from "@/components/dashboard-header";
import { useSession } from "@/features/auth/session-gate";
import { authErrorMessage } from "@/features/auth/auth-error";
import {
  CategoryFormDialog,
  type IncidentCategoryItem,
} from "./category-dialog";

// Hiển thị giao diện quản lý Danh mục sự cố dạng lưới thẻ toàn chiều rộng
export function CategoriesPanel() {
  const user = useSession();
  const isAdmin = user.role === "ADMIN";
  const [items, setItems] = useState<IncidentCategoryItem[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [dialog, setDialog] = useState<{
    open: boolean;
    editing: IncidentCategoryItem | null;
  }>({ open: false, editing: null });

  // Tải lại danh sách danh mục sự cố khi người dùng thao tác
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = isAdmin ? "?includeInactive=true" : "";
      const res = await api<{ items: IncidentCategoryItem[] }>(`/incident-categories${qs}`);
      setItems(res.items);
    } catch (err) {
      toast.error(authErrorMessage(err, "Chưa tải được danh mục sự cố."));
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    let active = true;
    const qs = isAdmin ? "?includeInactive=true" : "";
    api<{ items: IncidentCategoryItem[] }>(`/incident-categories${qs}`)
      .then((res) => { if (active) setItems(res.items); })
      .catch((err: unknown) => {
        if (active) toast.error(authErrorMessage(err, "Chưa tải được danh mục sự cố."));
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [isAdmin]);

  // Tạo mới hoặc cập nhật thông tin một danh mục sự cố
  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    const editing = dialog.editing;
    setBusy(true);
    try {
      const payload = {
        ...(!editing ? { code: String(data.get("code") ?? "").trim() } : {}),
        name: String(data.get("name") ?? "").trim(),
        description: String(data.get("description") ?? "").trim(),
      };
      await api(
        editing ? `/incident-categories/${encodeURIComponent(editing.code)}` : "/incident-categories",
        { method: editing ? "PATCH" : "POST", body: JSON.stringify(payload) },
      );
      toast.success(editing ? "Đã cập nhật danh mục sự cố." : "Đã tạo danh mục sự cố mới.");
      setDialog({ open: false, editing: null });
      await load();
    } catch (err) {
      toast.error(authErrorMessage(err, "Không thể lưu danh mục sự cố."));
    } finally {
      setBusy(false);
    }
  }

  // Bật hoặc ẩn trạng thái hoạt động của danh mục sự cố
  async function handleToggle(item: IncidentCategoryItem) {
    if (busy) return;
    setBusy(true);
    try {
      await api(`/incident-categories/${encodeURIComponent(item.code)}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !item.isActive }),
      });
      toast.success(item.isActive ? "Đã ẩn danh mục sự cố." : "Đã kích hoạt lại danh mục.");
      await load();
    } catch (err) {
      toast.error(authErrorMessage(err, "Chưa thể đổi trạng thái danh mục."));
    } finally {
      setBusy(false);
    }
  }

  const normalized = query.trim().toLowerCase();
  const filtered = items.filter(
    (item) =>
      !normalized ||
      item.code.toLowerCase().includes(normalized) ||
      item.name.toLowerCase().includes(normalized) ||
      (item.description ?? "").toLowerCase().includes(normalized),
  );
  const activeCount = items.filter((item) => item.isActive).length;

  return (
    <div className="space-y-5">
      <DashboardPageHeader
        eyebrow="Chuẩn hóa phân loại & ML"
        title="Danh mục sự cố"
        description="Quản lý mã nhóm sự cố ổn định dùng cho tiếp nhận thủ công, phân công kỹ thuật và nhãn huấn luyện ML."
        actions={
          <>
            <Button variant="outline" size="sm" disabled={loading || busy} onClick={() => void load()}>
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Làm mới
            </Button>
            {isAdmin && (
              <Button size="sm" disabled={busy} onClick={() => setDialog({ open: true, editing: null })}>
                <Plus size={15} /> Thêm danh mục
              </Button>
            )}
          </>
        }
      />

      <div className="grid gap-3.5 sm:grid-cols-3">
        <DashboardStatCard label="Tổng danh mục" value={items.length} icon={Tags} />
        <DashboardStatCard label="Đang áp dụng" value={activeCount} icon={CheckCircle2} tone="emerald" />
        <DashboardStatCard label="Đã tạm ẩn" value={items.length - activeCount} icon={EyeOff} tone="amber" />
      </div>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full max-w-sm">
            <Search size={14} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[var(--muted-foreground)]" />
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Tìm theo mã, tên hoặc mô tả danh mục…" className="h-9 pl-8 text-xs" />
          </div>
          <span className="text-xs text-[var(--muted-foreground)]">Hiển thị {filtered.length} / {items.length} danh mục</span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-12 text-sm text-[var(--muted-foreground)]">
            <LoaderCircle size={18} className="animate-spin text-[var(--primary)]" /> Đang tải danh mục sự cố…
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--border)] py-12 text-center">
            <Tags size={28} className="mx-auto text-[var(--muted-foreground)]" />
            <p className="mt-2.5 text-sm font-semibold text-[var(--foreground)]">
              {items.length === 0 ? "Chưa có danh mục sự cố nào" : "Không tìm thấy danh mục phù hợp"}
            </p>
          </div>
        ) : (
          <div className="grid gap-3.5 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((item) => (
              <article key={item.code} className="flex flex-col justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--app-bg)]/60 p-4 transition-all hover:border-[var(--primary)]/40">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="secondary" className="font-mono text-xs font-bold">{item.code}</Badge>
                    <Badge variant="outline" className={`text-[11px] ${item.isActive ? "crm-status-active" : "crm-status-locked"}`}>
                      {item.isActive ? "Hoạt động" : "Đã ẩn"}
                    </Badge>
                  </div>
                  <h2 className="mt-2.5 text-base font-bold text-[var(--foreground)]">{item.name}</h2>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--muted-foreground)]">
                    {item.description || "Chưa có mô tả chi tiết cho danh mục này."}
                  </p>
                </div>
                {isAdmin && (
                  <div className="flex items-center gap-2 border-t border-[var(--border)]/70 pt-3">
                    <Button variant="outline" size="sm" className="h-8 flex-1 text-xs" disabled={busy} onClick={() => setDialog({ open: true, editing: item })}>
                      <Edit3 size={13} /> Chỉnh sửa
                    </Button>
                    <Button variant="outline" size="sm" className="h-8 flex-1 text-xs" disabled={busy} onClick={() => void handleToggle(item)}>
                      <Power size={13} /> {item.isActive ? "Tạm ẩn" : "Kích hoạt"}
                    </Button>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>

      <CategoryFormDialog open={dialog.open} editing={dialog.editing} busy={busy} onOpenChange={(open) => setDialog((s) => ({ ...s, open }))} onSubmit={handleSave} />
    </div>
  );
}
