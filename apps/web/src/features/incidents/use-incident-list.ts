"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "@/lib/api/client";
import { authErrorMessage } from "@/features/auth/auth-error";
import type { IncidentPage } from "./incidents.types";

// Đồng bộ danh sách theo URL bộ lọc, bỏ qua phản hồi cũ khi đổi trang liên tiếp.
export function useIncidentList(query: string) {
  const [result, setResult] = useState<{ query: string; data: IncidentPage } | null>(null);
  const [error, setError] = useState("");
  const serial = useRef(0);
  const reload = useCallback(() => {
    const request = ++serial.current;
    return api<IncidentPage>(`/incidents?${query}`)
      .then((data) => {
        if (request === serial.current) {
          setResult({ query, data });
          setError("");
        }
      })
      .catch((err) => {
        if (request === serial.current) setError(authErrorMessage(err, "Chưa thể tải danh sách phiếu."));
      });
  }, [query]);
  useEffect(() => {
    const counter = serial;
    void reload();
    return () => {
      counter.current++;
    };
  }, [reload]);
  return { data: result?.query === query ? result.data : null, error, reload };
}
