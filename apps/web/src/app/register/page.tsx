import { AuthFrame } from '@/features/auth/auth-frame';
import { AuthFlow } from '@/features/auth/auth-flow';
import { authTitles } from '@/features/auth/auth-config';
export const metadata = { title: 'Đăng ký cư dân và xác minh email để bắt đầu | AptCare AI', robots: { index: false, follow: false } };
export default function Page() { return <AuthFrame title={authTitles['register']} description="Đăng ký cư dân và xác minh email để bắt đầu." compact><AuthFlow mode="register" /></AuthFrame>; }
