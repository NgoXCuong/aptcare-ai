import { AuthFrame } from '@/features/auth/auth-frame';
import { AuthFlow } from '@/features/auth/auth-flow';
import { authTitles } from '@/features/auth/auth-config';
export const metadata = { title: 'Nhận lại email xác minh hoặc lời mời kích hoạt | AptCare AI', robots: { index: false, follow: false } };
export default function Page() { return <AuthFrame title={authTitles['resend-verification']} description="Nhận lại email xác minh hoặc lời mời kích hoạt. Chờ ít nhất 60 giây giữa các lần gửi."><AuthFlow mode="resend-verification" /></AuthFrame>; }
