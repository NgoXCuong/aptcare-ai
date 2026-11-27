"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, ApiError } from "@/lib/api/client";
import type { DashboardData } from "./dashboard.types";

// Đọc snapshot tổng quan và hủy request khi rời trang hoặc yêu cầu làm mới.
export function useDashboard() {
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [revision, setRevision] = useState(0);
  const reload = useCallback(() => { setLoading(true); setRevision((value) => value + 1); }, []);
  useEffect(() => {
    const controller = new AbortController(); let active = true;
    api<DashboardData>("/dashboard", { signal: controller.signal })
      .then((value) => { if (active) { setData(value); setError(""); } })
      .catch((failure: unknown) => {
        if (!active) return;
        if (failure instanceof ApiError && failure.status === 401) router.replace("/login");
        else setError("Chưa thể cập nhật tổng quan. Vui lòng thử lại.");
      }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; controller.abort(); };
  }, [revision, router]);
  return { data, error, loading, reload };
}
