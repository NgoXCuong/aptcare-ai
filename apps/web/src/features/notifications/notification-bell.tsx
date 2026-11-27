"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, CheckCheck } from "lucide-react";
import { api } from "@/lib/api/client";
import { Button } from "@/components/ui/button";

interface NotificationItem {
  id: string;
  incidentId: string | null;
  title: string;
  body: string;
  readAt: string | null;
  createdAt: string;
}

interface NotificationPage {
  items: NotificationItem[];
  unreadCount: number;
}

// Hiển thị nút chuông thông báo kèm hộp danh sách và đánh dấu đã đọc trên Topbar
export function NotificationBell() {
  const router = useRouter();
  const boxRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [data, setData] = useState<NotificationPage>({ items: [], unreadCount: 0 });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    const fetchList = () => {
      api<NotificationPage>("/notifications?page=1")
        .then((res) => { if (active) setData(res); })
        .catch(() => { /* Bỏ qua lỗi mạng tạm thời khi polling */ });
    };
    fetchList();
    const timer = window.setInterval(fetchList, 45000);
    window.addEventListener("focus", fetchList);
    return () => {
      active = false;
      clearInterval(timer);
      window.removeEventListener("focus", fetchList);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, [open]);

  // Đánh dấu đã đọc một thông báo và mở phiếu sự cố tương ứng nếu có
  async function handleSelect(item: NotificationItem) {
    if (!item.readAt) {
      await api(`/notifications/${item.id}/read`, { method: "PATCH" }).catch(() => null);
      setData((prev) => ({
        unreadCount: Math.max(0, prev.unreadCount - 1),
        items: prev.items.map((n) => (n.id === item.id ? { ...n, readAt: new Date().toISOString() } : n)),
      }));
    }
    setOpen(false);
    if (item.incidentId) router.push(`/dashboard/incidents/${item.incidentId}`);
  }

  // Đánh dấu tất cả thông báo hiện tại là đã đọc
  async function handleReadAll() {
    if (busy || !data.unreadCount) return;
    setBusy(true);
    try {
      await api("/notifications/read-all", { method: "PATCH" });
      setData((prev) => ({
        unreadCount: 0,
        items: prev.items.map((n) => ({ ...n, readAt: n.readAt ?? new Date().toISOString() })),
      }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div ref={boxRef} className="relative">
      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        className="relative h-9 w-9 rounded-full"
        aria-label="Thông báo"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <Bell size={16} />
        {data.unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
            {data.unreadCount > 9 ? "9+" : data.unreadCount}
          </span>
        )}
      </Button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--popover)] shadow-xl sm:w-96">
          <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3">
            <span className="text-sm font-semibold text-[var(--foreground)]">
              Thông báo ({data.unreadCount} chưa đọc)
            </span>
            {data.unreadCount > 0 && (
              <Button variant="ghost" size="sm" className="h-7 px-2 text-xs" disabled={busy} onClick={() => void handleReadAll()}>
                <CheckCheck size={13} /> Đọc tất cả
              </Button>
            )}
          </div>
          <div className="max-h-80 overflow-y-auto divide-y divide-[var(--border)]/70">
            {data.items.length === 0 ? (
              <p className="py-8 text-center text-xs text-[var(--muted-foreground)]">
                Chưa có thông báo nào.
              </p>
            ) : (
              data.items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => void handleSelect(item)}
                  className={`flex w-full cursor-pointer flex-col gap-1 px-4 py-3 text-left transition-colors hover:bg-[var(--secondary)]/70 ${
                    !item.readAt ? "bg-[var(--accent)]/40" : ""
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--foreground)]">{item.title}</span>
                    {!item.readAt && <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--primary)]" />}
                  </div>
                  <p className="line-clamp-2 text-xs text-[var(--muted-foreground)]">{item.body}</p>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
