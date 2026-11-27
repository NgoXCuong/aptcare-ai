"use client";

import Link from "next/link";
import {
  BarChart3,
  Bot,
  Building2,
  ChevronRight,
  Home,
  LoaderCircle,
  LogOut,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Brand } from "@/components/brand";
import { ThemeToggle } from "@/components/theme-toggle";
import { NotificationBell } from "@/features/notifications/notification-bell";
import { roleLabels, type SessionUser } from "./session";

export interface NavLinkItem {
  href: string;
  title: string;
  icon: LucideIcon;
  group?: "access" | "operations";
}

const UPCOMING_NAV = [
  { title: "Trợ lý AI & Tài liệu", phase: "GĐ 5", icon: Bot },
  { title: "Báo cáo SLA", phase: "GĐ 6", icon: BarChart3 },
];

// Hiển thị một nhóm liên kết điều hướng trong thanh Sidebar
function SidebarNavGroup({
  label,
  ariaLabel,
  items,
  pathname,
}: {
  label: string;
  ariaLabel: string;
  items: NavLinkItem[];
  pathname: string;
}) {
  return (
    <div>
      <p className="mb-2 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
        {label}
      </p>
      <nav className="flex flex-col gap-1" aria-label={ariaLabel}>
        {items.map(({ href, title, icon: Icon }) => {
          const active = pathname === href || (href !== "/dashboard" && pathname.startsWith(`${href}/`));
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-all ${
                active
                  ? "bg-[var(--primary)] text-[var(--primary-foreground)] shadow-sm shadow-blue-600/20"
                  : "text-[var(--muted-foreground)] hover:bg-[var(--secondary)] hover:text-[var(--foreground)]"
              }`}
            >
              <Icon size={17} className="shrink-0" />
              <span className="truncate">{title}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

// Hiển thị thanh điều hướng bên trái cho khung làm việc Dashboard trên desktop
export function DashboardSidebar({
  user,
  pathname,
  links,
}: {
  user: SessionUser;
  pathname: string;
  links: NavLinkItem[];
}) {
  const initials = user.fullName
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((part) => part.charAt(0))
    .join("")
    .toLocaleUpperCase("vi");

  return (
    <aside className="sticky top-0 hidden h-screen w-[276px] shrink-0 flex-col border-r border-[var(--border)] bg-[var(--card)] lg:flex">
      <div className="border-b border-[var(--border)]/70 px-5 py-4">
        <Brand />
      </div>

      <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-4 py-5">
        <div className="flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--app-bg)]/80 px-3.5 py-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--primary)]">
            <Building2 size={18} />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
              Không gian làm việc
            </p>
            <p className="truncate text-sm font-bold text-[var(--foreground)]">
              {roleLabels[user.role]}
            </p>
          </div>
        </div>

        <SidebarNavGroup
          label="Quản lý truy cập"
          ariaLabel="Điều hướng tài khoản"
          items={links.filter((item) => item.group !== "operations")}
          pathname={pathname}
        />
        <SidebarNavGroup
          label="Dữ liệu vận hành"
          ariaLabel="Điều hướng vận hành"
          items={links.filter((item) => item.group === "operations")}
          pathname={pathname}
        />

        <div>
          <p className="mb-2 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
            Lộ trình vận hành
          </p>
          <div className="flex flex-col gap-1">
            {UPCOMING_NAV.map(({ title, phase, icon: Icon }) => (
              <div
                key={title}
                className="flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs text-[var(--muted-foreground)]/75"
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon size={15} className="shrink-0 opacity-70" />
                  <span className="truncate">{title}</span>
                </span>
                <span className="shrink-0 rounded-md border border-[var(--border)] bg-[var(--app-bg)] px-1.5 py-0.5 text-[10px] font-semibold">
                  {phase}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-auto rounded-2xl border border-[var(--border)] bg-[var(--accent)]/55 p-3.5">
          <div className="flex items-start gap-2.5">
            <ShieldCheck size={18} className="mt-0.5 shrink-0 text-[var(--primary)]" />
            <div className="text-xs leading-relaxed">
              <p className="font-semibold text-[var(--foreground)]">Phiên được bảo vệ</p>
              <p className="mt-0.5 text-[var(--muted-foreground)]">
                Dữ liệu và thao tác được xác thực theo vai trò ở backend.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-[var(--border)] p-4">
        <div className="flex items-center gap-3 rounded-2xl bg-[var(--app-bg)]/80 px-3 py-2.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#2563eb] to-[#0284c7] text-xs font-bold text-white shadow-xs">
            {initials}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-[var(--foreground)]">
              {user.fullName}
            </p>
            <p className="truncate text-xs text-[var(--muted-foreground)]">
              {user.email}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}

// Hiển thị thanh tiêu đề phía trên cùng và menu di động của Dashboard
export function DashboardTopbar({
  user, pathname, currentTitle, links, busy, onLogout,
}: {
  user: SessionUser;
  pathname: string;
  currentTitle: string;
  links: NavLinkItem[];
  busy: boolean;
  onLogout: () => void;
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border)]/80 bg-[var(--background)]/85 backdrop-blur-xl">
      <div aria-hidden="true" className="h-[2px] w-full bg-gradient-to-r from-[#2563eb] via-[#38bdf8] to-[#6366f1] opacity-85" />
      <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-7">
        <div className="flex min-w-0 items-center gap-2 text-sm">
          <Link href="/" className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[var(--muted-foreground)] transition-colors hover:bg-[var(--secondary)] hover:text-[var(--foreground)]" title="Về trang chủ">
            <Home size={15} />
            <span className="hidden sm:inline">AptCare AI</span>
          </Link>
          <ChevronRight size={14} className="shrink-0 text-[var(--muted-foreground)]" />
          <strong className="truncate font-semibold text-[var(--foreground)]">{currentTitle}</strong>
          <Badge variant="outline" className="ml-1 hidden rounded-full text-[11px] md:inline-flex">{roleLabels[user.role]}</Badge>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5">
          <NotificationBell />
          <ThemeToggle />
          <Button variant="outline" size="sm" className="h-9 rounded-full px-3.5 text-xs font-semibold sm:text-[13px]" onClick={onLogout} disabled={busy}>
            {busy ? <LoaderCircle size={15} className="animate-spin" /> : <LogOut size={15} />}
            {busy ? "Đang đăng xuất…" : "Đăng xuất"}
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto border-t border-[var(--border)]/70 px-4 py-2 lg:hidden">
        {links.map(({ href, title, icon: Icon }) => {
          const active = pathname === href || (href !== "/dashboard" && pathname.startsWith(`${href}/`));
          return (
            <Link
              key={href}
              href={href}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                active ? "bg-[var(--primary)] text-[var(--primary-foreground)]" : "bg-[var(--secondary)] text-[var(--foreground)]"
              }`}
            >
              <Icon size={14} />
              {title}
            </Link>
          );
        })}
      </div>
    </header>
  );
}
