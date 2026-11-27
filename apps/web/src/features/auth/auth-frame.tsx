import Image from 'next/image';
import Link from 'next/link';
import { KeyRound, ShieldCheck, Users } from 'lucide-react';
import { PublicHeader } from '@/components/public-header';
import { Card, CardContent, CardHeader } from '@/components/ui/card';

export function AuthFrame({ title, description, compact = false, children }: { title: string; description: string; compact?: boolean; children: React.ReactNode }) {
  return <div className="auth-public-layout">
    <PublicHeader />

    <main className={compact ? 'auth-login-layout auth-layout-compact' : 'auth-login-layout'}>
      <section className="auth-welcome" id="auth-intro" aria-labelledby="auth-welcome-title">
        <span className="auth-welcome-eyebrow">CHÀO MỪNG ĐẾN VỚI APTCARE AI</span>
        <h2 id="auth-welcome-title">Kết nối cộng đồng.<br /><span>Chăm sóc không gian sống.</span></h2>
        <p>Truy cập không gian của bạn để đồng hành cùng cư dân, ban quản lý và đội ngũ kỹ thuật.</p>
        <figure className="auth-residence-figure">
          <Image src="/images/aptcare-residences.png" alt="Minh họa khu căn hộ hiện đại với sân vườn xanh và lối đi chung" width={1536} height={1024} sizes="(max-width: 850px) 100vw, (max-width: 1300px) 52vw, 620px" preload className="auth-residence-image" />
          <figcaption><ShieldCheck size={15} /><span>Không gian sống được quan tâm mỗi ngày</span><small>Ảnh minh họa</small></figcaption>
        </figure>
        <div className="auth-welcome-points">
          <span><Users size={17} />Không gian theo vai trò</span>
          <span><ShieldCheck size={17} />Truy cập được bảo vệ</span>
        </div>
      </section>

      <section id="auth-form" className="auth-card-region" aria-labelledby="auth-login-title">
        <Card className="auth-login-card">
          <CardHeader className={compact ? 'auth-card-header-compact' : undefined}>
            <span className="auth-icon"><KeyRound size={compact ? 20 : 23} /></span>
            <div className="auth-card-heading">
              <h1 id="auth-login-title">{title}</h1>
              <p className="auth-card-description">{description}</p>
            </div>
          </CardHeader>
          <CardContent>{children}</CardContent>
        </Card>
        <p className="auth-account-note"><ShieldCheck size={15} />Xác minh email. Kết nối đúng căn hộ.</p>
      </section>
    </main>

    <footer className="auth-public-footer">
      <div className="auth-public-footer-inner">
        <div><strong>AptCare AI</strong><span>Chăm sóc không gian sống.</span></div>
        <nav aria-label="Điều hướng cuối trang"><Link href="/">Trang chủ</Link><Link href="/login">Đăng nhập</Link><Link href="/login#login-support">Hỗ trợ tài khoản</Link></nav>
        <span className="auth-copyright">© 2026 AptCare AI</span>
      </div>
    </footer>
  </div>;
}

