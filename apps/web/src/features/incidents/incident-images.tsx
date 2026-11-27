"use client";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { authErrorMessage } from "@/features/auth/auth-error";
import { incidentImageUrl, uploadIncidentImage, validateReportImages } from "./incident-upload";
import type { IncidentImage } from "./incidents.types";

// Cho phép bổ sung từng ảnh; giữ thông tin ảnh lỗi để cư dân chủ động thử lại.
function ImageUpload({ id, count, onChanged }: { id: string; count: number; onChanged: () => Promise<void> }) {
  const [busy, setBusy] = useState(false);
  // Kiểm tra ảnh và giới hạn tổng số trước khi gửi multipart vào API riêng tư.
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const file = new FormData(form).get("file");
    if (!(file instanceof File) || !file.size) return;
    setBusy(true);
    try {
      validateReportImages([file]);
      await uploadIncidentImage(id, file);
      toast.success("Đã thêm ảnh báo cáo.");
      form.reset();
      await onChanged();
    } catch (err) {
      toast.error(authErrorMessage(err, "Chưa thể gửi ảnh."));
    } finally {
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit} className="space-y-3">
      <Label htmlFor="extraReportImage">Bổ sung ảnh ({count}/5)</Label>
      <Input
        id="extraReportImage"
        name="file"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        required
        disabled={busy || count >= 5}
      />
      <p className="text-xs text-muted-foreground">
        JPEG/PNG/WebP, tối đa 5 MB/ảnh. Ảnh được chuẩn hóa và loại bỏ metadata.
      </p>
      <Button type="submit" variant="outline" disabled={busy || count >= 5}>
        {busy ? "Đang gửi ảnh…" : "Thêm ảnh báo cáo"}
      </Button>
    </form>
  );
}

// Tải ảnh trực tiếp kèm cookie, không qua bộ tối ưu ảnh không có phiên người dùng.
function ReportImage({ id, image }: { id: string; image: IncidentImage }) {
  return (
    <a className="min-w-0 space-y-1" href={incidentImageUrl(id, image.id)} target="_blank" rel="noreferrer">
      {/* Ảnh riêng tư phải được trình duyệt tải kèm cookie, không qua Next image optimizer. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={incidentImageUrl(id, image.id)}
        alt={image.name}
        loading="lazy"
        width={320}
        height={200}
        className="aspect-[1.6] w-full rounded-lg border object-cover"
      />
      <span className="block truncate text-xs text-muted-foreground">{image.name}</span>
    </a>
  );
}

// Dùng ảnh trực tiếp để cookie HttpOnly đến API; tránh bộ tối ưu ảnh server làm mất phiên.
export function IncidentImages({
  id,
  items,
  canUpload,
  onChanged,
}: {
  id: string;
  items: IncidentImage[];
  canUpload: boolean;
  onChanged: () => Promise<void>;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Ảnh báo cáo</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        {!items.length ? (
          <p className="text-sm text-muted-foreground">Chưa có ảnh báo cáo.</p>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {items.map((image) => (
              <ReportImage key={image.id} id={id} image={image} />
            ))}
          </div>
        )}
        {canUpload && <ImageUpload id={id} count={items.length} onChanged={onChanged} />}
      </CardContent>
    </Card>
  );
}
