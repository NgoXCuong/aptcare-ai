'use client';
import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { CheckCircle2, LoaderCircle, MailCheck } from 'lucide-react';
import { api } from '@/lib/api/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PasswordInput } from './password-input';
import { authErrorMessage } from './auth-error';
import { ResidenceFields } from './residence-fields';
import { authTitles, type AuthMode } from './auth-config';
export function AuthFlow({ mode }: { mode: AuthMode }) {
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState('');
  const [token, setToken] = useState<string | null>(null);
  const readToken = useRef(false);
  const tokenMode = ['verify-email', 'reset-password', 'accept-invitation'].includes(mode);
  const newPassword = ['register', 'reset-password', 'accept-invitation'].includes(mode);
  useEffect(() => {
    if (tokenMode && !readToken.current) {
      readToken.current = true;
      const value = new URLSearchParams(window.location.hash.slice(1)).get('token') || '';
      setToken(value);
      if (value) window.history.replaceState(null, '', window.location.pathname);
    }
  }, [tokenMode]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (busy) return;
    const data = new FormData(event.currentTarget);
    if (newPassword && data.get('password') !== data.get('confirmPassword')) { toast.error('Mật khẩu xác nhận chưa khớp.'); return; }
    const payload: Record<string, unknown> = {};
    for (const [key, value] of data.entries()) if (key !== 'confirmPassword') payload[key] = value;
    if (tokenMode) payload.token = token;
    setBusy(true);
    try { const result = await api<{ message: string }>(`/auth/${mode}`, { method: 'POST', body: JSON.stringify(payload) }); setDone(result.message); toast.success(result.message); }
    catch (err) { toast.error(authErrorMessage(err, 'Không thể thực hiện. Vui lòng thử lại.')); }
    finally { setBusy(false); }
  }
  if (done) return <div className="auth-flow-result" role="status"><CheckCircle2 size={32} /><h2>{tokenMode ? 'Đã hoàn tất' : 'Kiểm tra hộp thư của bạn'}</h2><p>{done}</p>{mode === 'register' && <p>Xác minh email xong, bạn có thể đăng nhập. Ban quản lý sẽ kiểm tra thông tin cư trú trước khi cấp quyền căn hộ.</p>}<Button asChild><Link href="/login">Về trang đăng nhập</Link></Button>{!tokenMode && <Button variant="link" onClick={() => setDone('')}>Thử lại với email khác</Button>}</div>;
  if (tokenMode && token === null) return <p role="status">Đang đọc liên kết…</p>;
  if (tokenMode && !token) return <div className="auth-flow-result"><MailCheck size={30} /><p>Vui lòng mở liên kết đầy đủ từ email. Nếu đã tải lại trang hoặc liên kết hết hạn, hãy yêu cầu email mới.</p><Button asChild variant="outline"><Link href={mode === 'verify-email' ? '/resend-verification' : '/forgot-password'}>Yêu cầu email mới</Link></Button><Link href="/login">Về đăng nhập</Link></div>;
  return <><form className={mode === 'register' ? 'auth-form auth-form-compact' : 'auth-form'} onSubmit={submit} aria-busy={busy}>
    {mode === 'register' ? (
      <>
        <div className="auth-field-grid">
          <div className="form-field"><Label htmlFor="fullName">Họ và tên</Label><Input id="fullName" name="fullName" required maxLength={150} autoComplete="name" disabled={busy} placeholder="Nguyễn Văn A" /></div>
          <div className="form-field"><Label htmlFor="phone">Số điện thoại (tùy chọn)</Label><Input id="phone" name="phone" type="tel" maxLength={30} autoComplete="tel" disabled={busy} placeholder="09xx xxx xxx" /></div>
        </div>
        <div className="form-field"><Label htmlFor="email">Email</Label><Input id="email" name="email" type="email" required maxLength={255} autoComplete="email" disabled={busy} placeholder="ban@example.com" /></div>
        <div className="auth-field-group">
          <ResidenceFields disabled={busy} compact />
          <p className="text-xs text-muted-foreground">Nhập mã tòa và căn hộ do BQL cung cấp. Đăng ký không tự cấp quyền truy cập căn hộ.</p>
        </div>
        <div className="auth-field-group">
          <div className="auth-field-grid">
            <div className="form-field"><Label htmlFor="password">Mật khẩu mới</Label><PasswordInput id="password" name="password" required minLength={12} maxLength={128} autoComplete="new-password" disabled={busy} /></div>
            <div className="form-field"><Label htmlFor="confirmPassword">Xác nhận mật khẩu</Label><PasswordInput id="confirmPassword" name="confirmPassword" required minLength={12} maxLength={128} autoComplete="new-password" disabled={busy} /></div>
          </div>
          <p className="text-xs text-muted-foreground">Dùng 12–128 ký tự, ưu tiên cụm từ dài và riêng biệt.</p>
        </div>
      </>
    ) : (
      <>
        {!tokenMode && <div className="form-field"><Label htmlFor="email">Email</Label><Input id="email" name="email" type="email" required maxLength={255} autoComplete="email" disabled={busy} placeholder="ban@example.com" /></div>}
        {newPassword && <><div className="form-field"><Label htmlFor="password">Mật khẩu mới</Label><PasswordInput id="password" name="password" required minLength={12} maxLength={128} autoComplete="new-password" disabled={busy} /><p className="text-xs text-muted-foreground">Dùng 12–128 ký tự, ưu tiên cụm từ dài và riêng biệt.</p></div><div className="form-field"><Label htmlFor="confirmPassword">Xác nhận mật khẩu</Label><PasswordInput id="confirmPassword" name="confirmPassword" required minLength={12} maxLength={128} autoComplete="new-password" disabled={busy} /></div></>}
      </>
    )}
    {mode === 'verify-email' && <p>Bấm xác nhận để xác minh địa chỉ email. Ban quản lý sẽ duyệt quyền cư trú riêng.</p>}
    <Button type="submit" className="login-submit" disabled={busy}>{busy && <LoaderCircle size={17} className="animate-spin" />}{busy ? 'Đang xử lý…' : mode === 'verify-email' ? 'Xác nhận email' : authTitles[mode]}</Button>
  </form><div className={mode === 'register' ? 'login-support login-support-inline' : 'login-support'}><Button asChild variant="link"><Link href="/login">Đã có tài khoản? Đăng nhập</Link></Button>{mode === 'register' && <Button asChild variant="link"><Link href="/resend-verification">Chưa nhận được email?</Link></Button>}</div></>;
}
