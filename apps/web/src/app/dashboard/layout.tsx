import { SessionGate } from '@/features/auth/session-gate';
export default function DashboardLayout({ children }: { children: React.ReactNode }) { return <SessionGate>{children}</SessionGate>; }
