"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  Layers,
  Menu,
  Sparkles,
  Users,
  Workflow,
  Home,
  X,
} from "lucide-react";
import { Brand } from "@/components/brand";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";

const NAV_ITEMS = [
  { label: "Trang chủ", href: "/", icon: Home, exact: true },
  { label: "Tính năng", href: "/#tinh-nang", icon: Layers, exact: false },
  {
    label: "Trải nghiệm AI",
    href: "/#ai-demo",
    icon: Sparkles,
    exact: false,
    accent: true,
  },
  { label: "Quy trình", href: "/#quy-trinh", icon: Workflow, exact: false },
  { label: "Vai trò", href: "/#vai-tro", icon: Users, exact: false },
];

export function PublicHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isHome = pathname === "/";
  const isLogin = pathname === "/login";
  const isRegister = pathname === "/register";

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border)]/75 bg-[var(--background)]/80 backdrop-blur-xl transition-colors">
      {/* Subtle signature top gradient accent */}
      <div
        aria-hidden="true"
        className="h-[2px] w-full bg-gradient-to-r from-[#2563eb] via-[#38bdf8] to-[#6366f1] opacity-85"
      />

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
        <div className="shrink-0">
          <Brand />
        </div>

        {/* Center Floating Pill Navigation (Desktop) */}
        <nav
          aria-label="Điều hướng chính"
          className="hidden items-center gap-0.5 rounded-full border border-[var(--border)]/80 bg-[var(--secondary)]/60 p-1 shadow-xs backdrop-blur-md lg:flex"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = item.exact && isHome;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-all ${
                  active
                    ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                    : "text-[var(--muted-foreground)] hover:bg-[var(--card)]/70 hover:text-[var(--foreground)]"
                }`}
              >
                <Icon
                  size={14}
                  className={
                    item.accent
                      ? "text-[var(--primary)]"
                      : active
                        ? "text-[var(--primary)]"
                        : "opacity-75"
                  }
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right Action Cluster */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <ThemeToggle />

          <Button
            asChild
            variant={isLogin ? "secondary" : "ghost"}
            size="sm"
            className={`hidden h-9 rounded-full px-4 text-[13px] font-semibold sm:inline-flex ${
              isLogin
                ? "border border-[var(--primary)]/30 bg-[var(--accent)] text-[var(--accent-foreground)]"
                : ""
            }`}
          >
            <Link href="/login">Đăng nhập</Link>
          </Button>

          <Button
            asChild
            size="sm"
            className={`hidden h-9 rounded-full px-4 text-[13px] font-semibold shadow-md transition-all sm:inline-flex ${
              isRegister
                ? "bg-[var(--primary)] text-[var(--primary-foreground)] ring-2 ring-[var(--primary)]/30"
                : "bg-gradient-to-r from-[#2563eb] to-[#0284c7] text-white shadow-blue-600/20 hover:brightness-110"
            }`}
          >
            <Link href="/register">
              Đăng ký cư dân
              <ArrowRight size={14} />
            </Link>
          </Button>

          {/* Mobile menu toggle */}
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            className="h-9 w-9 rounded-full lg:hidden"
            aria-label={mobileOpen ? "Đóng menu" : "Mở menu điều hướng"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X size={17} /> : <Menu size={17} />}
          </Button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileOpen && (
        <div className="border-t border-[var(--border)] bg-[var(--background)]/95 px-5 py-4 backdrop-blur-xl lg:hidden">
          <nav
            aria-label="Điều hướng di động"
            className="flex flex-col gap-1"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = item.exact && isHome;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                      : "text-[var(--foreground)] hover:bg-[var(--secondary)]"
                  }`}
                >
                  <Icon
                    size={16}
                    className={
                      item.accent || active
                        ? "text-[var(--primary)]"
                        : "text-[var(--muted-foreground)]"
                    }
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[var(--border)] pt-3 sm:hidden">
            <Button
              asChild
              variant="outline"
              className="h-10 rounded-xl text-sm font-semibold"
              onClick={() => setMobileOpen(false)}
            >
              <Link href="/login">Đăng nhập</Link>
            </Button>
            <Button
              asChild
              className="h-10 rounded-xl bg-gradient-to-r from-[#2563eb] to-[#0284c7] text-sm font-semibold text-white"
              onClick={() => setMobileOpen(false)}
            >
              <Link href="/register">Đăng ký</Link>
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}
