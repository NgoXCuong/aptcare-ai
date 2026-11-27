"use client";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { ApiError, api } from "@/lib/api/client";
import { authErrorMessage } from "@/features/auth/auth-error";
import type { IncidentDetail } from "./incidents.types";

// Đóng gói payload workflow, không cho form tự đặt trạng thái hay phiên bản ngoài hành động.
function actionPayload(item: IncidentDetail, action: string, data: FormData) {
  if (action === "TRIAGE" && !data.get("categoryCode")) throw new Error("Chọn danh mục trước khi xác nhận.");
  const common = { version: item.version, reason: data.get("reason") || undefined };
  return action === "TRIAGE"
    ? { ...common, categoryCode: data.get("categoryCode"), priority: data.get("priority") }
    : { ...common, status: action };
}

// Quản lý trạng thái gửi, giữ form khi lỗi và tải lại bản mới nếu gặp xung đột.
export function useIncidentAction(
  item: IncidentDetail,
  action: string,
  onChanged: () => Promise<void>,
  onClose: () => void,
) {
  const [busy, setBusy] = useState(false);
  // Gửi đúng endpoint với phiên bản hiện tại và thông báo kết quả ở góc trên phải.
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    setBusy(true);
    try {
      const payload = actionPayload(item, action, data);
      await api(`/incidents/${item.id}/${action === "TRIAGE" ? "triage" : "status"}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      toast.success("Đã cập nhật phiếu sự cố.");
      onClose();
      await onChanged();
    } catch (err) {
      toast.error(authErrorMessage(err, err instanceof Error ? err.message : "Chưa thể cập nhật phiếu."));
      if (err instanceof ApiError && err.status === 409) await onChanged();
    } finally {
      setBusy(false);
    }
  }
  return { busy, submit };
}
