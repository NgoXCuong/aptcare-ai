"use client";

import { useEffect, useState } from "react";
import { getApiHealth } from "@/lib/api/client";

type HealthState = "checking" | "online" | "offline";

export function LiveApiPill() {
  const [state, setState] = useState<HealthState>("checking");

  useEffect(() => {
    let active = true;
    getApiHealth()
      .then((health) => {
        if (active) setState(health.status === "ok" ? "online" : "offline");
      })
      .catch(() => {
        if (active) setState("offline");
      });
    return () => {
      active = false;
    };
  }, []);

  const dotClass =
    state === "online"
      ? "bg-emerald-500"
      : state === "offline"
        ? "bg-amber-500"
        : "bg-blue-500";

  const label =
    state === "online"
      ? "Hệ thống API trực tuyến · Sẵn sàng vận hành"
      : state === "offline"
        ? "Chế độ xem trước giao diện · API đang ngoại tuyến"
        : "Đang kiểm tra kết nối hệ thống…";

  return (
    <div
      role="status"
      className="inline-flex items-center gap-2.5 rounded-full border border-[var(--border)] bg-[var(--card)]/90 px-3.5 py-1.5 text-xs font-medium text-[var(--muted-foreground)] shadow-xs backdrop-blur-sm"
    >
      <span className="relative flex h-2 w-2">
        {state !== "offline" && (
          <span
            className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${dotClass}`}
          />
        )}
        <span className={`relative inline-flex h-2 w-2 rounded-full ${dotClass}`} />
      </span>
      <span>{label}</span>
    </div>
  );
}
