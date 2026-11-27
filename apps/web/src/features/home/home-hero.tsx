import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Clock3,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { LiveApiPill } from "./live-api-pill";
import { HOME_METRICS } from "./home.data";

// Hiển thị phần Hero đầu trang cùng thanh chỉ số nổi bật của AptCare AI
export function HomeHero() {
  return (
    <section className="relative overflow-hidden border-b border-[var(--border)] bg-[var(--background)]">
      <div className="home-grid-bg pointer-events-none absolute inset-0 opacity-45" />
      <div className="home-hero-glow pointer-events-none absolute inset-0" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-14 sm:px-8 lg:grid-cols-[1.08fr_0.92fr] lg:py-20">
        <div>
          <LiveApiPill />
          <h1 className="mt-5 text-4xl font-bold leading-[1.14] tracking-tight text-[var(--foreground)] sm:text-5xl lg:text-[54px]">
            Vận hành chung cư{" "}
            <span className="bg-gradient-to-r from-[#2563eb] via-[#3b82f6] to-[#0ea5e9] bg-clip-text text-transparent dark:from-[#60a5fa] dark:via-[#93c5fd] dark:to-[#38bdf8]">
              thông minh
            </span>
            .
            <br />
            Điều phối sự cố bằng AI.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-[var(--muted-foreground)] sm:text-lg">
            AptCare AI số hóa trọn vẹn quy trình tiếp nhận, phân loại sự cố tiếng
            Việt bằng <strong>Machine Learning</strong>, điều phối kỹ thuật viên
            theo SLA và tra cứu quy trình có nguồn bằng <strong>LLM + RAG</strong>.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button
              asChild
              size="lg"
              className="h-12 rounded-xl px-6 text-sm font-semibold shadow-lg shadow-blue-600/20"
            >
              <Link href="/register">
                Đăng ký cư dân ngay
                <ArrowRight size={17} />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="h-12 rounded-xl px-6 text-sm font-semibold"
            >
              <Link href="/login">Đăng nhập hệ thống</Link>
            </Button>
            <Button
              asChild
              variant="ghost"
              size="lg"
              className="h-12 rounded-xl px-4 text-sm font-semibold text-[var(--primary)]"
            >
              <a href="#ai-demo">
                <Sparkles size={16} />
                Thử mô phỏng AI
              </a>
            </Button>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs font-medium text-[var(--muted-foreground)] sm:text-sm">
            <span className="inline-flex items-center gap-2">
              <ShieldCheck size={16} className="text-[var(--primary)]" />
              Phân quyền theo tòa nhà &amp; căn hộ
            </span>
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 size={16} className="text-emerald-600 dark:text-emerald-400" />
              Đã sẵn sàng Auth, Onboarding &amp; Quản trị
            </span>
          </div>
        </div>

        <HeroVisualCard />
      </div>

      <div className="relative border-t border-[var(--border)] bg-[var(--app-bg)]/70">
        <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-y divide-[var(--border)] sm:divide-y-0 lg:grid-cols-4">
          {HOME_METRICS.map((item) => (
            <div key={item.value} className="px-5 py-5 sm:px-7">
              <p className="text-lg font-bold tracking-tight text-[var(--primary)] sm:text-xl">
                {item.value}
              </p>
              <p className="mt-0.5 text-sm font-semibold text-[var(--foreground)]">
                {item.label}
              </p>
              <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// Hiển thị khung ảnh minh họa chung cư kèm thẻ nổi phiếu sự cố và phân loại ML
function HeroVisualCard() {
  return (
    <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
      <div className="relative overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--card)] p-2.5 shadow-2xl shadow-slate-900/10">
        <div className="relative overflow-hidden rounded-2xl">
          <Image
            src="/images/aptcare-residences.png"
            alt="Khu chung cư hiện đại được vận hành bởi AptCare AI"
            width={1536}
            height={1024}
            priority
            sizes="(max-width: 1024px) 100vw, 48vw"
            className="aspect-[4/3] w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/65 via-slate-950/10 to-transparent" />

          <div className="home-float-slow absolute right-3 bottom-3 left-3 rounded-2xl border border-white/20 bg-slate-950/75 p-3.5 text-white backdrop-blur-md sm:right-auto sm:max-w-[300px]">
            <div className="flex items-center justify-between gap-2 text-[11px] text-slate-300">
              <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-400">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                Đang xử lý · #INC-2048
              </span>
              <span>Tòa A · A-1201</span>
            </div>
            <p className="mt-1.5 text-xs font-semibold text-white">
              Rò rỉ ống xả dưới chậu rửa bếp
            </p>
            <div className="mt-2 flex items-center justify-between text-[11px] text-slate-300">
              <span className="inline-flex items-center gap-1">
                <Wrench size={12} className="text-sky-400" /> KT. Minh Tuấn
              </span>
              <span className="inline-flex items-center gap-1 text-sky-300">
                <Clock3 size={12} /> Còn 1h 42m SLA
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="home-float-delayed hidden rounded-2xl border border-[var(--border)] bg-[var(--card)]/95 p-3 shadow-xl backdrop-blur-md sm:absolute sm:-top-5 sm:-right-4 sm:flex sm:items-center sm:gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--primary)]">
          <Bot size={20} />
        </span>
        <div>
          <p className="text-[11px] font-medium text-[var(--muted-foreground)]">
            ML Phân loại tự động
          </p>
          <p className="text-sm font-bold text-[var(--foreground)]">
            Cấp thoát nước · <span className="text-[var(--primary)]">96.4%</span>
          </p>
        </div>
      </div>
    </div>
  );
}
