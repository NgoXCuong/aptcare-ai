import {
  BarChart3,
  BookOpenCheck,
  Coins,
  Layers,
  Lock,
} from "lucide-react";
import { INCIDENT_STATUSES, WORKFLOW_STEPS } from "./home.data";

// Hiển thị lưới tính năng Bento Grid và quy trình 5 bước xử lý sự cố
export function HomeFeatures() {
  return (
    <>
      <section
        id="tinh-nang"
        className="scroll-mt-20 border-y border-[var(--border)] bg-[var(--background)] py-16 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-widest text-[var(--primary)]">
              Kiến trúc nghiệp vụ toàn diện
            </span>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[var(--foreground)] sm:text-4xl">
              Mọi công cụ vận hành trên một nền tảng duy nhất
            </h2>
            <p className="mt-3 text-sm leading-7 text-[var(--muted-foreground)] sm:text-base">
              Thiết kế chặt chẽ cho chung cư nhiều tòa nhà: vận hành ổn định ngay
              cả khi dịch vụ AI tạm gián đoạn, luôn đặt con người làm trung tâm
              phê duyệt.
            </p>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-6">
            <article className="flex flex-col justify-between rounded-3xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md md:col-span-4">
              <div>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--primary)]">
                  <Layers size={20} />
                </span>
                <h3 className="mt-4 text-lg font-bold text-[var(--foreground)]">
                  Quản lý vòng đời sự cố khép kín &amp; lịch sử giao dịch
                </h3>
                <p className="mt-2 text-sm leading-6 text-[var(--muted-foreground)]">
                  Mỗi phiếu sự cố có mã định danh duy nhất, ghi nhận mọi lần
                  chuyển trạng thái, phân công, tạm dừng chờ vật tư và mở lại
                  trong cùng giao dịch cơ sở dữ liệu.
                </p>
              </div>
              <div className="mt-5 flex flex-wrap items-center gap-2">
                {INCIDENT_STATUSES.map((status, idx) => (
                  <span
                    key={status}
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      idx === 3
                        ? "bg-[var(--primary)] text-[var(--primary-foreground)]"
                        : "bg-[var(--secondary)] text-[var(--secondary-foreground)]"
                    }`}
                  >
                    {status}
                  </span>
                ))}
              </div>
            </article>

            <article className="rounded-3xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md md:col-span-2">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-600 dark:text-emerald-400">
                <Lock size={20} />
              </span>
              <h3 className="mt-4 text-lg font-bold text-[var(--foreground)]">
                Tách biệt trao đổi &amp; ghi chú nội bộ
              </h3>
              <p className="mt-2 text-sm leading-6 text-[var(--muted-foreground)]">
                Bình luận theo từng phiếu giữa cư dân và nhân sự; ghi chú chẩn
                đoán kỹ thuật nội bộ được bảo vệ tuyệt đối ở tầng API.
              </p>
            </article>

            <article className="rounded-3xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md md:col-span-2">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/12 text-indigo-600 dark:text-indigo-400">
                <BookOpenCheck size={20} />
              </span>
              <h3 className="mt-4 text-lg font-bold text-[var(--foreground)]">
                Kho tài liệu RAG có kiểm soát
              </h3>
              <p className="mt-2 text-sm leading-6 text-[var(--muted-foreground)]">
                Lưu embedding bằng <code>pgvector</code>, chỉ trả lời từ tài liệu
                đã phê duyệt kèm trích dẫn nguồn rõ ràng.
              </p>
            </article>

            <article className="rounded-3xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md md:col-span-2">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/12 text-amber-600 dark:text-amber-400">
                <Coins size={20} />
              </span>
              <h3 className="mt-4 text-lg font-bold text-[var(--foreground)]">
                Ghi nhận chi phí &amp; nguồn chi
              </h3>
              <p className="mt-2 text-sm leading-6 text-[var(--muted-foreground)]">
                Phân định rõ chi phí dự kiến, thực tế, chứng từ và nguồn chi
                (bảo trì, vận hành, bảo hành, cư dân) do nhân sự có thẩm quyền
                xác nhận.
              </p>
            </article>

            <article className="rounded-3xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md md:col-span-2">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/12 text-sky-600 dark:text-sky-400">
                <BarChart3 size={20} />
              </span>
              <h3 className="mt-4 text-lg font-bold text-[var(--foreground)]">
                Báo cáo SLA &amp; chất lượng ML
              </h3>
              <p className="mt-2 text-sm leading-6 text-[var(--muted-foreground)]">
                Thống kê thời gian phản hồi, tỷ lệ quá hạn, khối lượng kỹ thuật
                viên và tỷ lệ nhãn ML được ban quản lý chấp nhận.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section id="quy-trinh" className="scroll-mt-20 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-semibold uppercase tracking-widest text-[var(--primary)]">
              Quy trình chuẩn hóa
            </span>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[var(--foreground)] sm:text-4xl">
              5 bước khép kín từ phản ánh đến hài lòng
            </h2>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {WORKFLOW_STEPS.map((item) => (
              <div
                key={item.step}
                className="relative rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-xs"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent)] text-sm font-bold text-[var(--primary)]">
                  {item.step}
                </span>
                <h3 className="mt-4 text-base font-bold text-[var(--foreground)]">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs leading-6 text-[var(--muted-foreground)]">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
