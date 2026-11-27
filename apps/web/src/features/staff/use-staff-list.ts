"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "@/lib/api/client";
import { authErrorMessage } from "@/features/auth/auth-error";
import type { StaffPage } from "./staff.types";

// Tải hồ sơ và tải công việc từ API, bỏ qua phản hồi của bộ lọc cũ.
export function useStaffList(query: string, enabled: boolean) {
  const [state, setState] = useState<{ key: string; data: StaffPage } | null>(null);
  const [error, setError] = useState("");
  const serial = useRef(0);
  const reload = useCallback(() => {
    if (!enabled) return Promise.resolve();
    const request = ++serial.current;
    return api<StaffPage>(`/staff?${query}`)
      .then((data) => {
        if (request === serial.current) {
          setState({ key: query, data });
          setError("");
        }
      })
      .catch((err) => {
        if (request === serial.current) setError(authErrorMessage(err, "Chưa tải được kỹ thuật viên."));
      });
  }, [query, enabled]);
  useEffect(() => {
    const counter = serial;
    void reload();
    return () => {
      counter.current++;
    };
  }, [reload]);
  return { data: state?.key === query ? state.data : null, error, reload };
}
