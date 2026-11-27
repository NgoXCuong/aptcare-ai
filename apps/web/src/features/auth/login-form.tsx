"use client";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { CircleHelp, LoaderCircle, LogIn, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { PasswordInput } from "./password-input";
import { authErrorMessage } from "./auth-error";
import type { SessionUser } from "./session";

export function LoginForm() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [support, setSupport] = useState(false);
  useEffect(() => {
    let active = true;
    api<{ user: SessionUser }>("/me")
      .then(() => {
        if (active) router.replace("/dashboard");
      })
      .catch(() => {
        /* The login form remains available without a session. */
      });
    return () => {
      active = false;
    };
  }, [router]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    setBusy(true);
    toast.dismiss("login-result");
    try {
      await api<{ user: SessionUser }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: String(data.get("email") ?? "").trim(),
          password: data.get("password"),
        }),
      });
      toast.success("Đăng nhập thành công.", { id: "login-result" });
      router.replace("/dashboard");
    } catch (err) {
      toast.error("Đăng nhập không thành công", {
        id: "login-result",
        description: authErrorMessage(
          err,
          "Không thể kết nối hệ thống. Vui lòng kiểm tra kết nối và thử lại.",
        ),
      });
      setBusy(false);
    }
  }
  return (
    <>
      <form onSubmit={submit} className="auth-form" aria-busy={busy}>
        <div className="form-field">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            inputMode="email"
            placeholder="Nhập email của bạn"
            required
            maxLength={255}
            disabled={busy}
          />
        </div>
        <div className="form-field">
          <Label htmlFor="password">Mật khẩu</Label>
          <PasswordInput
            id="password"
            name="password"
            autoComplete="current-password"
            placeholder="Nhập mật khẩu của bạn"
            required
            maxLength={128}
            disabled={busy}
          />
        </div>
        <div className="auth-inline-links"><Link href="/forgot-password">Quên mật khẩu?</Link><Link href="/resend-verification">Gửi lại email xác minh</Link></div>
        <Button disabled={busy} type="submit" className="login-submit">
          {busy ? (
            <LoaderCircle className="animate-spin" size={18} />
          ) : (
            <LogIn size={18} />
          )}
          {busy ? "Đang đăng nhập…" : "Đăng nhập"}
        </Button>
        <div className="login-session-note">
          <ShieldCheck size={16} />
          <span>Phiên đăng nhập được bảo vệ trên trình duyệt.</span>
        </div>
      </form>
      <div className="login-support" id="login-support">
        <span>Chưa có tài khoản?</span><Button asChild variant="outline"><Link href="/register">Đăng ký cư dân</Link></Button>
        <Button type="button" variant="link" onClick={() => setSupport(true)}>
          <CircleHelp size={15} />
          Hỗ trợ đăng nhập
        </Button>
      </div>
      <Dialog open={support} onOpenChange={setSupport}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Hỗ trợ đăng nhập</DialogTitle>
            <DialogDescription>
              Cư dân tự đăng ký hoặc kích hoạt qua email mời.
            </DialogDescription>
          </DialogHeader>
          <p className="text-sm leading-7 text-muted-foreground">Quên mật khẩu: yêu cầu email khôi phục. Chưa xác minh hoặc lời mời hết hạn: yêu cầu gửi lại email. Liên hệ ban quản lý để kiểm tra mã tòa/căn hộ hoặc yêu cầu cư trú. Không chia sẻ mật khẩu và liên kết email.</p>
          <Button onClick={() => setSupport(false)}>Đã hiểu</Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
