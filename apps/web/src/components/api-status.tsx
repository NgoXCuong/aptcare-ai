"use client";
import { useEffect, useState } from "react";
import { getApiHealth } from "@/lib/api/client";

export function ApiStatus() {
  const [status, setStatus] = useState("Đang kiểm tra kết nối backend…");
  useEffect(() => {
    let active = true;
    getApiHealth()
      .then((health) => {
        if (active)
          setStatus(
            health.status === "ok"
              ? "Đã kết nối NestJS backend"
              : "Backend chưa sẵn sàng",
          );
      })
      .catch(() => {
        if (active)
          setStatus("Chưa kết nối backend. Hãy chạy npm run dev:api.");
      });
    return () => {
      active = false;
    };
  }, []);
  return (
    <p
      role="status"
      className="mt-6 rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600"
    >
      {status}
    </p>
  );
}
