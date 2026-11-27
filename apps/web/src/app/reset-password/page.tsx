import { AuthFrame } from '@/features/auth/auth-frame';
import { AuthFlow } from '@/features/auth/auth-flow';
import { authTitles } from '@/features/auth/auth-config';
export const metadata = { title: 'Tạo mật khẩu mới cho tài khoản của bạn | AptCare AI', robots: { index: false, follow: false } };
export default function Page() { return <AuthFrame title={authTitles['reset-password']} description="Tạo mật khẩu mới cho tài khoản của bạn."><AuthFlow mode="reset-password" /></AuthFrame>; }
