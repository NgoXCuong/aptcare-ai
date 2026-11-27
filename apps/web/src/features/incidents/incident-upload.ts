import { ApiError } from "@/lib/api/client";

const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api/v1";

// Tạo URL tải ảnh riêng tư; backend vẫn kiểm tra cookie và phạm vi mỗi request.
export function incidentImageUrl(incidentId: string, imageId: string) {
  return `${baseUrl}/incidents/${incidentId}/attachments/${imageId}`;
}

// Gửi multipart mà không tự gán Content-Type để trình duyệt sinh boundary chính xác.
export async function uploadIncidentImage(incidentId: string, file: File) {
  const body = new FormData();
  body.set("file", file);
  const response = await fetch(`${baseUrl}/incidents/${incidentId}/attachments`, {
    method: "POST",
    body,
    credentials: "include",
    signal: AbortSignal.timeout(30000),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok)
    throw new ApiError(response.status, typeof result?.message === "string" ? result.message : "Chưa thể tải ảnh.");
}

// Chặn số lượng và kích thước sai trước khi tạo phiếu để tránh lỗi có thể dự đoán.
export function validateReportImages(files: File[]) {
  if (files.length > 5) throw new Error("Chọn tối đa 5 ảnh.");
  if (
    files.some((file) => file.size > 5 * 1024 * 1024 || !["image/jpeg", "image/png", "image/webp"].includes(file.type))
  )
    throw new Error("Mỗi ảnh cần là JPEG/PNG/WebP và không quá 5 MB.");
}
