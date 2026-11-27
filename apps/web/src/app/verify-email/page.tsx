import { AuthFrame } from '@/features/auth/auth-frame';
import { AuthFlow } from '@/features/auth/auth-flow';
import { authTitles } from '@/features/auth/auth-config';
export const metadata = { title: 'Xác minh email của bạn để tiếp tục | AptCare AI', robots: { index: false, follow: false } };
export default function Page() { return <AuthFrame title={authTitles['verify-email']} description="Xác minh email của bạn để tiếp tục."><AuthFlow mode="verify-email" /></AuthFrame>; }
