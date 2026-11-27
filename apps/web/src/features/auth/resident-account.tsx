'use client';
import Link from 'next/link';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { api } from '@/lib/api/client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ResidenceFields, relationshipLabels } from './residence-fields';
import { useSession } from './session-gate';
import { authErrorMessage } from './auth-error';
interface Apartment { code: string; buildings: { code: string; name: string } }
interface Residence {
  applications: { id: string; status: string; relationship: string; reason: string | null; apartment: Apartment }[];
  memberships: { id: string; relationship: string; start_date: string; end_date: string | null; apartments: Apartment }[];
}
const statusLabels: Record<string, string> = { PENDING: 'Chờ xác nhận', APPROVED: 'Đã duyệt', REJECTED: 'Cần bổ sung / đã từ chối', INVITED: 'Chờ kích hoạt lời mời' };
export function ResidentAccount() {
  const user = useSession();
  const [data, setData] = useState<Residence | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const load = useCallback(() => api<Residence>('/auth/residence').then((result) => { setData(result); setError(''); }).catch(() => { setError('Chưa thể tải thông tin cư trú.'); }), []);
  useEffect(() => { void load(); }, [load]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (busy) return;
    const form = event.currentTarget; const values = Object.fromEntries(new FormData(form)); setBusy(true);
    try { const result = await api<{ message: string }>('/auth/residence', { method: 'POST', body: JSON.stringify(values) }); toast.success(result.message); form.reset(); setFormOpen(false); await load(); }
    catch (err) { toast.error(authErrorMessage(err, 'Chưa thể gửi yêu cầu.')); } finally { setBusy(false); }
  }
  return <Card><CardHeader><CardTitle>Căn hộ và yêu cầu cư trú</CardTitle><CardDescription>Xác minh email xác nhận chủ tài khoản; ban quản lý xác nhận quyền cư trú.</CardDescription></CardHeader><CardContent className="onboarding-stack">{!user.emailVerifiedAt && <p className="crm-info-note">Email chưa được xác minh. <Link className="underline" href="/resend-verification">Nhận email xác minh</Link></p>}{error ? <div role="alert">{error}<Button variant="link" onClick={load}>Thử lại</Button></div> : !data ? <p role="status">Đang tải thông tin cư trú…</p> : <><div className="onboarding-list">{data.memberships.length === 0 && <p className="crm-muted">Chưa có căn hộ được liên kết. Bạn vẫn có thể theo dõi yêu cầu bên dưới.</p>}{data.memberships.map((m) => <div className="onboarding-item" key={m.id}><strong>{m.apartments.buildings.name} · {m.apartments.code}</strong><span>{relationshipLabels[m.relationship]}</span><span className="text-sm crm-muted">Từ {new Date(m.start_date).toLocaleDateString('vi-VN', { timeZone: 'UTC' })}{m.end_date ? ` đến trước ${new Date(m.end_date).toLocaleDateString('vi-VN', { timeZone: 'UTC' })}` : ' · Không xác định ngày kết thúc'}</span></div>)}</div><div className="onboarding-list">{data.applications.map((app) => <div className="onboarding-item" key={app.id}><div className="onboarding-status"><strong>{app.apartment.buildings.code} · {app.apartment.code}</strong><Badge variant="outline">{!user.emailVerifiedAt && app.status === 'PENDING' ? 'Cần xác minh email' : statusLabels[app.status]}</Badge></div><span className="text-sm">{relationshipLabels[app.relationship]}</span>{app.reason && <p className="text-sm">Phản hồi: {app.reason}</p>}</div>)}</div><div className="onboarding-actions"><Button variant="outline" onClick={load}>Làm mới trạng thái</Button><Button onClick={() => setFormOpen(!formOpen)} disabled={!user.emailVerifiedAt}>{formOpen ? 'Đóng yêu cầu mới' : 'Yêu cầu liên kết căn hộ'}</Button></div>{formOpen && <form className="auth-form" onSubmit={submit} aria-busy={busy}><ResidenceFields disabled={busy} /><Button type="submit" disabled={busy}>{busy ? 'Đang gửi…' : 'Gửi yêu cầu cư trú'}</Button></form>}</>}</CardContent></Card>;
}
