import { AuthFrame } from '@/features/auth/auth-frame';
import { LoginForm } from '@/features/auth/login-form';
export const metadata = { title: 'Đăng nhập | AptCare AI' };
export default function LoginPage() { return <AuthFrame title="Đăng nhập" description="Chào mừng trở lại. Đăng nhập để tiếp tục."><LoginForm /></AuthFrame>; }
