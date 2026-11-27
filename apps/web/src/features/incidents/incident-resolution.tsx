import type { IncidentDetail } from "./incidents.types";

// Hiển thị kết quả công khai để cư dân xác nhận hoặc yêu cầu xử lý lại có căn cứ.
export function IncidentResolution({ item }: { item: IncidentDetail }) {
  if (!item.resolutionSummary) return null;
  const previous = !["AWAITING_CONFIRMATION", "CLOSED"].includes(item.status);
  return (
    <section className="space-y-3 rounded-xl border bg-muted/40 p-4">
      <h2 className="text-sm font-semibold">{previous ? "Kết quả lần xử lý trước" : "Kết quả xử lý"}</h2>
      <div className="text-sm">
        <strong>Nguyên nhân</strong>
        <p className="mt-1 whitespace-pre-wrap break-words leading-6">{item.rootCause || "Chưa cập nhật"}</p>
      </div>
      <div className="text-sm">
        <strong>Biện pháp và kết quả</strong>
        <p className="mt-1 whitespace-pre-wrap break-words leading-6">{item.resolutionSummary}</p>
      </div>
    </section>
  );
}
