"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Star } from "lucide-react";
import { api } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useSession } from "@/features/auth/session-gate";
import { authErrorMessage } from "@/features/auth/auth-error";
import type { IncidentDetail } from "./incidents.types";
import { incidentDate } from "./incidents.config";

// Hiển thị đánh giá hài lòng sau xử lý hoặc biểu mẫu gửi đánh giá cho cư dân
export function IncidentFeedbackCard({
  item,
  onChanged,
}: {
  item: IncidentDetail;
  onChanged: () => Promise<void>;
}) {
  const user = useSession();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);

  const canRate = user.role === "RESIDENT" && item.status === "CLOSED" && !item.feedback;
  if (!item.feedback && !canRate) return null;

  // Gửi đánh giá 1–5 sao và nhận xét của cư dân lên backend
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      await api(`/incidents/${item.id}/feedback`, {
        method: "POST",
        body: JSON.stringify({ rating, comment: comment.trim() || undefined }),
      });
      toast.success("Cảm ơn bạn đã gửi đánh giá!");
      await onChanged();
    } catch (err) {
      toast.error(authErrorMessage(err, "Chưa thể gửi đánh giá."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Star size={17} className="text-amber-500" />
          Đánh giá kết quả xử lý
        </CardTitle>
      </CardHeader>
      <CardContent>
        {item.feedback ? (
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star
                  key={n}
                  size={16}
                  className={n <= item.feedback!.rating ? "fill-amber-400 text-amber-400" : "text-[var(--muted-foreground)]/40"}
                />
              ))}
              <span className="ml-2 text-xs text-[var(--muted-foreground)]">
                {item.feedback.rating}/5 · {incidentDate(item.feedback.createdAt)}
              </span>
            </div>
            {item.feedback.comment && (
              <p className="text-xs leading-6 text-[var(--foreground)]">{item.feedback.comment}</p>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-label={`${n} sao`}
                  onClick={() => setRating(n)}
                  className="cursor-pointer p-0.5"
                >
                  <Star
                    size={22}
                    className={n <= rating ? "fill-amber-400 text-amber-400" : "text-[var(--muted-foreground)]/40"}
                  />
                </button>
              ))}
              <span className="ml-2 text-xs font-medium text-[var(--muted-foreground)]">{rating}/5 sao</span>
            </div>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={2}
              maxLength={1000}
              disabled={busy}
              placeholder="Chia sẻ thêm nhận xét về chất lượng xử lý (không bắt buộc)…"
              className="w-full rounded-xl border border-[var(--input)] bg-[var(--background)] px-3 py-2 text-sm outline-none focus:border-[var(--ring)]"
            />
            <Button type="submit" size="sm" disabled={busy}>
              {busy ? "Đang gửi…" : "Gửi đánh giá"}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
