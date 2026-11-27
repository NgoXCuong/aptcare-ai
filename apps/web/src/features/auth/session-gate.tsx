"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  AlertCircle,
  Building2,
  ClipboardList,
  CircleUserRound,
  LayoutDashboard,
  LoaderCircle,
  Tags,
  UserCheck,
  Users,
} from "lucide-react";
import { ApiError, api } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Brand } from "@/components/brand";
import { roleLabels, type SessionUser } from "./session";
import {
  DashboardSidebar,
  DashboardTopbar,
  type NavLinkItem,
} from "./dashboard-shell";

const SessionContext = createContext<SessionUser | null>(null);

// Lấy thông tin phiên người dùng hiện tại từ SessionContext
export function useSession() {
  const user = useContext(SessionContext);
  if (!user) throw new Error("Session unavailable");
  return user;
}

// Tạo danh sách menu điều hướng tương ứng với vai trò người dùng
function buildNavLinks(role: SessionUser["role"]): NavLinkItem[] {
  return [
    { href: "/dashboard", title: "Tổng quan", icon: LayoutDashboard, group: "access" },
    { href: "/dashboard/account", title: "Tài khoản cá nhân", icon: CircleUserRound, group: "access" },
    ...(role === "ADMIN"
      ? [{ href: "/dashboard/users", title: "Quản lý tài khoản", icon: Users, group: "access" as const }]
      : []),
    ...(role === "ADMIN"
      ? [{ href: "/dashboard/onboarding", title: "Tiếp nhận cư dân", icon: UserCheck, group: "access" as const }]
      : []),
    ...(role !== 'RESIDENT' ? [{ href: '/dashboard/staff', title: 'Kỹ thuật viên', icon: Users, group: 'operations' as const }] : []),
    { href: "/dashboard/incidents", title: "Sự cố & Tiếp nhận", icon: ClipboardList, group: "operations" },
    { href: "/dashboard/buildings", title: "Tòa nhà & Căn hộ", icon: Building2, group: "operations" },
    { href: "/dashboard/categories", title: "Danh mục sự cố", icon: Tags, group: "operations" },
  ];
}

// Hiển thị màn hình chờ hoặc báo lỗi khi kiểm tra phiên đăng nhập
function SessionLoadingState({
  error,
  onRetry,
}: {
  error: string;
  onRetry: () => void;
}) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[var(--app-bg)] px-6 py-12">
      <Brand />
      <div className="mt-6 flex w-full max-w-md flex-col items-center gap-3 rounded-3xl border border-[var(--border)] bg-[var(--card)] p-8 text-center shadow-sm">
        {error ? (
          <>
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--error-bg)] text-[var(--error-text)]">
              <AlertCircle size={24} />
            </span>
            <h1 className="text-lg font-bold text-[var(--foreground)]">
              Chưa thể tải không gian làm việc
            </h1>
            <p role="alert" className="text-sm text-[var(--muted-foreground)]">
              {error}
            </p>
            <Button className="mt-2 rounded-xl" onClick={onRetry}>
              Thử lại
            </Button>
          </>
        ) : (
          <>
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent)] text-[var(--primary)]">
              <LoaderCircle size={24} className="animate-spin" />
            </span>
            <p role="status" className="text-sm font-medium text-[var(--muted-foreground)]">
              Đang kiểm tra phiên đăng nhập…
            </p>
          </>
        )}
      </div>
    </main>
  );
}

// Kiểm tra phiên đăng nhập định kỳ và bọc toàn bộ giao diện Dashboard
export function SessionGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let active = true;
    let refreshing = false;
    async function refresh() {
      if (refreshing) return;
      refreshing = true;
      try {
        const result = await api<{ user: SessionUser }>("/me");
        if (active) {
          setUser(result.user);
          setError("");
        }
      } catch (err) {
        if (!active) return;
        setUser(null);
        if (err instanceof ApiError && err.status === 401)
          router.replace("/login");
        else setError("Không thể kết nối hệ thống. Vui lòng thử lại.");
      } finally {
        refreshing = false;
      }
    }
    void refresh();
    const onFocus = () => void refresh();
    window.addEventListener("focus", onFocus);
    const timer = window.setInterval(onFocus, 60000);
    return () => {
      active = false;
      clearInterval(timer);
      window.removeEventListener("focus", onFocus);
    };
  }, [router, reload]);

  // Đăng xuất phiên hiện tại và chuyển về trang đăng nhập
  async function logout() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await api("/auth/logout", { method: "POST" });
      toast.success("Đã đăng xuất.", { id: "session-result" });
      setUser(null);
      router.replace("/login");
    } catch {
      toast.error("Chưa thể đăng xuất. Vui lòng thử lại.", { id: "session-result" });
      setBusy(false);
    }
  }

  if (!user) {
    return (
      <SessionLoadingState
        error={error}
        onRetry={() => {
          setError("");
          setReload((n) => n + 1);
        }}
      />
    );
  }

  const currentTitle = pathname.startsWith("/dashboard/account") ? "Tài khoản cá nhân" : pathname.startsWith("/dashboard/staff") ? "Kỹ thuật viên" : pathname.startsWith("/dashboard/incidents") ? "Sự cố & Tiếp nhận" : pathname.startsWith("/dashboard/onboarding")
    ? "Tiếp nhận cư dân"
    : pathname.startsWith("/dashboard/users")
      ? "Quản lý tài khoản"
      : pathname.startsWith("/dashboard/buildings")
        ? "Tòa nhà & Căn hộ"
        : pathname.startsWith("/dashboard/categories")
          ? "Danh mục sự cố"
          : "Tổng quan";
  const links = buildNavLinks(user.role);

  return (
    <SessionContext value={user}>
      <div className="flex min-h-screen bg-[var(--app-bg)] text-[var(--foreground)]">
        <DashboardSidebar user={user} pathname={pathname} links={links} />

        <div className="flex min-w-0 flex-1 flex-col">
          <DashboardTopbar
            user={user}
            pathname={pathname}
            currentTitle={currentTitle}
            links={links}
            busy={busy}
            onLogout={logout}
          />

          <main className="mx-auto w-full max-w-[1600px] flex-1 space-y-5 px-4 py-5 sm:px-6 lg:px-7">
            {error && (
              <div role="alert" className="crm-message crm-error">
                <AlertCircle size={18} />
                <p>{error}</p>
              </div>
            )}
            {children}
          </main>

          <footer className="border-t border-[var(--border)] bg-[var(--background)]/70 px-4 py-3 text-xs text-[var(--muted-foreground)] sm:px-6 lg:px-7">
            <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-3">
              <span>AptCare AI · Hệ thống quản lý vận hành chung cư</span>
              <Badge variant="outline" className="rounded-full text-[11px]">
                {roleLabels[user.role]}
              </Badge>
            </div>
          </footer>
        </div>
      </div>
    </SessionContext>
  );
}
