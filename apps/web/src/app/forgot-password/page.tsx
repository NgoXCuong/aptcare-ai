import { AuthFrame } from '@/features/auth/auth-frame';
import { AuthFlow } from '@/features/auth/auth-flow';
import { authTitles } from '@/features/auth/auth-config';
export const metadata = { title: 'Nhập email tài khoản để nhận hướng dẫn khôi phục | AptCare AI', robots: { index: false, follow: false } };
export default function Page() { return <AuthFrame title={authTitles['forgot-password']} description="Nhập email tài khoản để nhận hướng dẫn khôi phục."><AuthFlow mode="forgot-password" /></AuthFrame>; }
