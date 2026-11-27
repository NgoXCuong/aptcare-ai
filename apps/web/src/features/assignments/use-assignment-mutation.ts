"use client";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { ApiError, api } from "@/lib/api/client";
import { authErrorMessage } from "@/features/auth/auth-error";
import type { IncidentDetail } from "@/features/incidents/incidents.types";
import type { AssignmentState } from "./assignments.types";

// Đóng gói payload từ form, luôn gắn version và lượt phân công đang hiển thị.
function assignmentPayload(item: IncidentDetail, state: AssignmentState, operation: string, form: FormData) {
  const reason = form.get("reason") || undefined;
  if (operation === "ASSIGN") {
    if (!form.get("technicianId")) throw new Error("Hãy chọn kỹ thuật viên.");
    return { version: item.version, technicianId: form.get("technicianId"), reason };
  }
  return {
    version: item.version,
    assignmentId: state.current?.id,
    action: operation,
    reason,
    ...(operation === "COMPLETE" ? { rootCause: form.get("rootCause"), summary: form.get("summary") } : {}),
  };
}

// Gửi giao việc hoặc cập nhật tiến độ, không ghi đè khi phiên bản đã lỗi thời.
export function useAssignmentMutation(
  item: IncidentDetail,
  state: AssignmentState,
  operation: string,
  close: () => void,
  reload: () => Promise<void>,
) {
  const [busy, setBusy] = useState(false);
  // Xử lý thông báo, khóa gửi lặp và tải lại phiếu khi có xung đột phiên bản.
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    setBusy(true);
    try {
      const payload = assignmentPayload(item, state, operation, form);
      const result = await api<{ message: string }>(
        `/incidents/${item.id}/${operation === "ASSIGN" ? "assignment" : "work"}`,
        { method: operation === "ASSIGN" ? "POST" : "PATCH", body: JSON.stringify(payload) },
      );
      toast.success(result.message);
      close();
      await reload();
    } catch (err) {
      toast.error(authErrorMessage(err, err instanceof Error ? err.message : "Chưa thể cập nhật phiếu."));
      if (err instanceof ApiError && err.status === 409) await reload();
    } finally {
      setBusy(false);
    }
  }
  return { busy, submit };
}
