"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { KeyRound, LoaderCircle, ShieldAlert } from "lucide-react";
import { api } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PasswordInput } from "./password-input";
import { authErrorMessage } from "./auth-error";

export function AccountSecurity() {
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    if (data.get("password") !== data.get("confirmPassword")) {
      toast.error("Mật khẩu xác nhận chưa khớp.");
      return;
    }
    setBusy(true);
    try {
      const result = await api<{ message: string }>("/auth/change-password", {
        method: "POST",
        body: JSON.stringify({
          currentPassword: data.get("currentPassword"),
          password: data.get("password"),
        }),
      });
      toast.success(result.message);
      router.replace("/login");
    } catch (err) {
      toast.error(authErrorMessage(err, "Chưa thể đổi mật khẩu."));
      setBusy(false);
    }
  }

  return (
    <Card
      id="account-security"
      className="scroll-mt-24 rounded-3xl border-[var(--border)] shadow-xs"
    >
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--primary)]">
            <KeyRound size={18} />
          </span>
          <div>
            <CardTitle className="text-base">Đổi mật khẩu</CardTitle>
            <CardDescription className="text-xs">
              Dùng 12–128 ký tự, ưu tiên cụm từ dài và riêng biệt.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <form
          className="auth-form auth-form-compact"
          onSubmit={submit}
          aria-busy={busy}
        >
          <div className="form-field">
            <Label htmlFor="currentPassword">Mật khẩu hiện tại</Label>
            <PasswordInput
              id="currentPassword"
              name="currentPassword"
              required
              maxLength={128}
              autoComplete="current-password"
              disabled={busy}
            />
          </div>
          <div className="form-field">
            <Label htmlFor="newPassword">Mật khẩu mới</Label>
            <PasswordInput
              id="newPassword"
              name="password"
              required
              minLength={12}
              maxLength={128}
              autoComplete="new-password"
              disabled={busy}
            />
          </div>
          <div className="form-field">
            <Label htmlFor="confirmNewPassword">Xác nhận mật khẩu mới</Label>
            <PasswordInput
              id="confirmNewPassword"
              name="confirmPassword"
              required
              minLength={12}
              maxLength={128}
              autoComplete="new-password"
              disabled={busy}
            />
          </div>
          <div className="flex items-start gap-2 rounded-xl border border-[var(--border)] bg-[var(--app-bg)] px-3 py-2.5 text-xs text-[var(--muted-foreground)]">
            <ShieldAlert size={15} className="mt-0.5 shrink-0 text-[var(--primary)]" />
            <span>
              Đổi mật khẩu sẽ kết thúc tất cả phiên đăng nhập hiện tại để đảm
              bảo an toàn.
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <Button
              type="submit"
              disabled={busy}
              className="h-10 rounded-xl px-5 font-semibold"
            >
              {busy && <LoaderCircle size={15} className="animate-spin" />}
              {busy ? "Đang lưu…" : "Cập nhật mật khẩu"}
            </Button>
            <Button asChild variant="link" size="sm" className="px-0 text-xs">
              <Link href="/forgot-password">Quên mật khẩu hiện tại?</Link>
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
