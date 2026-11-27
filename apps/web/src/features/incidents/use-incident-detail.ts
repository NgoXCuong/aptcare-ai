"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "@/lib/api/client";
import { authErrorMessage } from "@/features/auth/auth-error";
import type { AssignmentState } from "@/features/assignments/assignments.types";
import type { IncidentDetail, IncidentHistory, IncidentImage } from "./incidents.types";
interface DetailData {
  item: IncidentDetail;
  history: IncidentHistory;
  images: IncidentImage[];
  assignment: AssignmentState;
}

// Đọc các phần chi tiết bằng cùng phiên, không dùng ảnh hoặc phân công giả trên giao diện.
async function loadDetail(id: string, page: number): Promise<DetailData> {
  const [item, history, images, assignment] = await Promise.all([
    api<IncidentDetail>(`/incidents/${id}`),
    api<IncidentHistory>(`/incidents/${id}/history?page=${page}`),
    api<{ items: IncidentImage[] }>(`/incidents/${id}/attachments`),
    api<AssignmentState>(`/incidents/${id}/assignment`),
  ]);
  return { item, history, images: images.items, assignment };
}

// Đồng bộ chi tiết và ngăn phản hồi của trang cũ ghi đè dữ liệu mới.
export function useIncidentDetail(id: string, page: number) {
  const [data, setData] = useState<DetailData | null>(null);
  const [error, setError] = useState("");
  const serial = useRef(0);
  const reload = useCallback(() => {
    const request = ++serial.current;
    return loadDetail(id, page)
      .then((value) => {
        if (request === serial.current) {
          setData(value);
          setError("");
        }
      })
      .catch((err) => {
        if (request === serial.current) {
          setData(null);
          setError(authErrorMessage(err, "Không tải được phiếu. Hãy kiểm tra kết nối và thử lại."));
        }
      });
  }, [id, page]);
  useEffect(() => {
    const counter = serial;
    void reload();
    return () => {
      counter.current++;
    };
  }, [reload]);
  return { data, error, reload };
}
