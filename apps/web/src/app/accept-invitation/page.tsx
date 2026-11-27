import { AuthFrame } from '@/features/auth/auth-frame';
import { AuthFlow } from '@/features/auth/auth-flow';
import { authTitles } from '@/features/auth/auth-config';
export const metadata = { title: 'Đặt mật khẩu riêng để xác nhận lời mời tham gia | AptCare AI', robots: { index: false, follow: false } };
export default function Page() { return <AuthFrame title={authTitles['accept-invitation']} description="Đặt mật khẩu riêng để xác nhận lời mời tham gia."><AuthFlow mode="accept-invitation" /></AuthFrame>; }
