import Link from "next/link";
import { ArrowRight, MessageSquareText, Sparkles } from "lucide-react";
import { PublicHeader } from "@/components/public-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { HomeHero } from "@/features/home/home-hero";
import { HomeFeatures } from "@/features/home/home-features";
import { AiDispatchDemo } from "@/features/home/ai-dispatch-demo";
import { RoleShowcase } from "@/features/home/role-showcase";

// Hiển thị trang chủ tổng quan của hệ thống AptCare AI
export default function Home() {
  return (
    <div className="min-h-screen bg-[var(--app-bg)] text-[var(--foreground)]">
      <PublicHeader />

      <main>
        <HomeHero />

        <section id="ai-demo" className="scroll-mt-20 py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <Badge variant="outline" className="mb-3 rounded-full px-3 py-1 text-xs">
                <Sparkles size={13} className="mr-1 text-[var(--primary)]" />
                Trải nghiệm tương tác
              </Badge>
              <h2 className="text-3xl font-bold tracking-tight text-[var(--foreground)] sm:text-4xl">
                AI hỗ trợ điều phối nhanh gấp nhiều lần
              </h2>
              <p className="mt-3 text-sm leading-7 text-[var(--muted-foreground)] sm:text-base">
                Từ phản ánh tự nhiên bằng tiếng Việt, hệ thống tự động gợi ý danh
                mục, đề xuất kỹ thuật viên rảnh việc đúng chuyên môn và trích dẫn
                quy trình xử lý chuẩn.
              </p>
            </div>
            <div className="mt-10">
              <AiDispatchDemo />
            </div>
          </div>
        </section>

        <HomeFeatures />

        <section
          id="vai-tro"
          className="scroll-mt-20 border-t border-[var(--border)] bg-[var(--background)] py-16 sm:py-20"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="max-w-2xl">
              <span className="text-xs font-semibold uppercase tracking-widest text-[var(--primary)]">
                Thiết kế theo vai trò
              </span>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-[var(--foreground)] sm:text-4xl">
                Không gian chuyên biệt cho từng đối tượng
              </h2>
              <p className="mt-3 text-sm leading-7 text-[var(--muted-foreground)] sm:text-base">
                Chọn vai trò để xem cách AptCare AI tối ưu công việc hằng ngày từ
                cư dân đến quản trị hệ thống.
              </p>
            </div>
            <div className="mt-10">
              <RoleShowcase />
            </div>
          </div>
        </section>

        <HomeCtaBanner />
      </main>

      <HomeFooter />
    </div>
  );
}

// Hiển thị banner kêu gọi đăng ký và đăng nhập ở cuối trang chủ
function HomeCtaBanner() {
  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1d4ed8] via-[#2563eb] to-[#0284c7] px-6 py-12 text-white shadow-2xl shadow-blue-900/20 sm:px-12 sm:py-16">
          <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-white/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-sky-300/20 blur-3xl" />
          <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white backdrop-blur-xs">
                <MessageSquareText size={14} /> Bắt đầu ngay hôm nay
              </span>
              <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                Sẵn sàng nâng tầm vận hành chung cư với AptCare AI?
              </h2>
              <p className="mt-3 text-sm leading-7 text-blue-100 sm:text-base">
                Đăng ký tài khoản cư dân để kết nối căn hộ hoặc đăng nhập vào
                không gian quản trị và điều phối của bạn.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button
                asChild
                size="lg"
                className="h-12 rounded-xl bg-white px-6 text-sm font-semibold text-[#1d4ed8] hover:bg-blue-50"
              >
                <Link href="/register">
                  Đăng ký cư dân
                  <ArrowRight size={17} />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-12 rounded-xl border-white/40 bg-white/10 px-6 text-sm font-semibold text-white hover:bg-white/20 hover:text-white"
              >
                <Link href="/login">Đăng nhập hệ thống</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// Hiển thị chân trang với các liên kết truy cập nhanh của AptCare AI
function HomeFooter() {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--background)]">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-5 py-8 text-sm text-[var(--muted-foreground)] sm:flex-row sm:items-center sm:px-8">
        <div>
          <p className="font-semibold text-[var(--foreground)]">AptCare AI</p>
          <p className="mt-0.5 text-xs">
            Hệ thống quản lý &amp; điều phối xử lý sự cố chung cư ứng dụng ML và
            LLM.
          </p>
        </div>
        <nav
          aria-label="Liên kết cuối trang"
          className="flex flex-wrap items-center gap-5 text-xs font-medium"
        >
          <Link href="/login" className="hover:text-[var(--primary)]">
            Đăng nhập
          </Link>
          <Link href="/register" className="hover:text-[var(--primary)]">
            Đăng ký cư dân
          </Link>
          <Link href="/forgot-password" className="hover:text-[var(--primary)]">
            Quên mật khẩu
          </Link>
          <Link href="/resend-verification" className="hover:text-[var(--primary)]">
            Xác minh email
          </Link>
        </nav>
        <span className="text-xs">© 2026 AptCare AI</span>
      </div>
    </footer>
  );
}
