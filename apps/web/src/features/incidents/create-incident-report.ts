import { toast } from "sonner";
import { api } from "@/lib/api/client";
import { uploadIncidentImage, validateReportImages } from "./incident-upload";
import type { IncidentDetail } from "./incidents.types";
import type { ReportLocation } from "./incident-location-fields";

// Tải ảnh sau khi tạo phiếu; lỗi một ảnh không được tạo lại hồ sơ sự cố.
async function uploadCreatedImages(id: string, files: File[]) {
  let failed = 0;
  for (const file of files) {
    try {
      await uploadIncidentImage(id, file);
    } catch {
      failed++;
    }
  }
  if (failed)
    toast.error(`Phiếu đã tạo, còn ${failed} ảnh chưa gửi. Bạn có thể gửi lại tại chi tiết phiếu.`, {
      duration: 10000,
    });
}

// Kiểm tra đầu vào rồi tạo phiếu, nhận ID thật và gắn ảnh vào đúng phiếu đó.
export async function createIncidentReport(data: FormData, location: ReportLocation) {
  const files = data.getAll("images").filter((file): file is File => file instanceof File && file.size > 0);
  validateReportImages(files);
  if (!location.buildingId || (location.locationType === "PRIVATE_UNIT" && !location.apartmentId))
    throw new Error("Hãy chọn tòa và căn hộ hợp lệ.");
  const payload = {
    ...location,
    apartmentId: location.locationType === "PRIVATE_UNIT" ? location.apartmentId : undefined,
    title: data.get("title"),
    description: data.get("description"),
    locationDescription: data.get("locationDescription"),
    categoryCode: data.get("categoryCode") === "unknown" ? undefined : data.get("categoryCode"),
  };
  const item = await api<IncidentDetail>("/incidents", { method: "POST", body: JSON.stringify(payload) });
  toast.success(`Đã tạo phiếu #${item.ticketNo}.`);
  await uploadCreatedImages(item.id, files);
  return item.id;
}
