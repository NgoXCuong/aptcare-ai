"use client";
import { useState, type FormEvent, type Dispatch, type SetStateAction } from "react";
import { toast } from "sonner";
import { api } from "@/lib/api/client";
import type { Role, SessionUser } from "@/features/auth/session";

interface ActionContext {
  role: Role; busy: boolean; target: SessionUser | null;
  setBusy: Dispatch<SetStateAction<boolean>>;
  setRole: Dispatch<SetStateAction<Role>>;
  setCreateOpen: Dispatch<SetStateAction<boolean>>;
  setTarget: Dispatch<SetStateAction<SessionUser | null>>;
  reload: () => void;
  onError: (error: unknown, message: string) => void;
}

// Tạo tài khoản qua API và giữ form khi có lỗi xác thực dữ liệu.
async function createUser(event: FormEvent<HTMLFormElement>, state: ActionContext) {
  event.preventDefault();
  if (state.busy) return;
  const data = new FormData(event.currentTarget);
  const phone = String(data.get("phone") ?? "").trim();
  state.setBusy(true); toast.dismiss("users-result");
  try {
    await api("/users", { method: "POST", body: JSON.stringify({
      fullName: String(data.get("fullName") ?? "").trim(), email: String(data.get("email") ?? "").trim(),
      password: data.get("password"), role: state.role, ...(phone ? { phone } : {}),
      ...(state.role === "TECHNICIAN" ? { buildingId: data.get("buildingId") } : {}),
    }) });
    state.setCreateOpen(false); state.setRole("RESIDENT"); state.reload();
    toast.success("Đã tạo tài khoản.", { id: "users-result" });
  } catch (error) { state.onError(error, "Không tạo được tài khoản. Vui lòng thử lại."); }
  finally { state.setBusy(false); }
}

// Khóa/mở khóa sau xác nhận và yêu cầu tải lại dữ liệu hiện tại.
async function changeUserStatus(state: ActionContext) {
  if (!state.target || state.busy) return;
  state.setBusy(true); toast.dismiss("users-result");
  try {
    await api(`/users/${state.target.id}/status`, { method: "PATCH", body: JSON.stringify({ isActive: !state.target.isActive }) });
    toast.success(state.target.isActive ? "Đã khóa tài khoản và vô hiệu hóa phiên." : "Đã mở khóa tài khoản.", { id: "users-result" });
    state.setTarget(null); state.reload();
  } catch (error) { state.onError(error, "Không cập nhật được tài khoản. Vui lòng thử lại."); }
  finally { state.setBusy(false); }
}

// Gom trạng thái dialog và các mutation tài khoản, tách khỏi giao diện danh sách.
export function useUsersActions(reload: () => void, onError: ActionContext["onError"]) {
  const [role, setRole] = useState<Role>("RESIDENT");
  const [busy, setBusy] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [target, setTarget] = useState<SessionUser | null>(null);
  const state = { role, busy, target, setBusy, setRole, setCreateOpen, setTarget, reload, onError };
  return { role, setRole, busy, createOpen, setCreateOpen, target, setTarget,
    create: (event: FormEvent<HTMLFormElement>) => createUser(event, state), changeStatus: () => changeUserStatus(state) };
}
