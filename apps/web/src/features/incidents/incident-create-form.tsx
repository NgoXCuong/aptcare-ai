"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { authErrorMessage } from "@/features/auth/auth-error";
import { IncidentLocationFields, type ReportLocation } from "./incident-location-fields";
import { IncidentSelectField, IncidentTextField } from "./incident-fields";
import { createIncidentReport } from "./create-incident-report";
import type { BuildingOption, CategoryOption } from "./incidents.types";
interface Props {
  buildings: BuildingOption[];
  categories: CategoryOption[];
}
interface FieldsProps extends Props {
  location: ReportLocation;
  setLocation: (value: ReportLocation) => void;
  busy: boolean;
  submit: (event: FormEvent<HTMLFormElement>) => void;
}

// Quản lý form, ngăn gửi lặp và điều hướng tới phiếu đã tạo thành công.
export function IncidentCreateForm(props: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [location, setLocation] = useState<ReportLocation>({
    buildingId: "",
    locationType: "PRIVATE_UNIT",
    apartmentId: "",
  });
  // Tách tạo phiếu và gửi ảnh khỏi JSX để dễ kiểm soát lỗi và giữ dữ liệu nhập.
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    setBusy(true);
    try {
      const id = await createIncidentReport(data, location);
      router.push(`/dashboard/incidents/${id}`);
    } catch (err) {
      toast.error(authErrorMessage(err, err instanceof Error ? err.message : "Chưa thể tạo phiếu."));
      setBusy(false);
    }
  }
  return <IncidentCreateFields {...props} location={location} setLocation={setLocation} busy={busy} submit={submit} />;
}

// Hiển thị thông tin định vị và danh mục đề xuất của cư dân.
function CoreReportFields({ buildings, categories, location, setLocation, busy }: FieldsProps) {
  const options: [string, string][] = [
    ["unknown", "Chưa rõ — nhờ ban quản lý phân loại"],
    ...categories.filter((item) => item.isActive).map((item): [string, string] => [item.code, item.name]),
  ];
  return (
    <>
      <IncidentTextField
        label="Tiêu đề"
        id="incidentTitle"
        name="title"
        minLength={3}
        maxLength={200}
        required
        disabled={busy}
      />
      <IncidentLocationFields buildings={buildings} value={location} onChange={setLocation} busy={busy} />
      <IncidentTextField
        label="Vị trí cụ thể"
        id="incidentLocation"
        name="locationDescription"
        minLength={3}
        maxLength={500}
        required
        disabled={busy}
      />
      <IncidentSelectField
        label="Nhóm sự cố đề xuất"
        name="categoryCode"
        defaultValue="unknown"
        disabled={busy}
        options={options}
      />
    </>
  );
}

// Hiển thị hiện trạng và ảnh đính kèm tách biệt với thao tác chọn địa điểm.
function ReportEvidenceFields({ busy }: { busy: boolean }) {
  return (
    <>
      <IncidentTextField
        multiline
        label="Mô tả sự cố"
        id="incidentDescription"
        name="description"
        minLength={10}
        maxLength={10000}
        required
        disabled={busy}
      />
      <IncidentTextField
        label="Ảnh báo cáo (không bắt buộc)"
        id="reportImages"
        name="images"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        disabled={busy}
      />
      <p className="text-xs text-muted-foreground">
        Tối đa 5 ảnh JPEG/PNG/WebP, mỗi ảnh 5 MB. Ảnh chỉ hiển thị cho người được xem phiếu.
      </p>
    </>
  );
}

// Ghép các nhóm trường mà không trộn logic API với bố cục form.
function IncidentCreateFields(props: FieldsProps) {
  return (
    <form onSubmit={props.submit} className="space-y-5 rounded-2xl border bg-card p-5 sm:p-7" aria-busy={props.busy}>
      <CoreReportFields {...props} />
      <ReportEvidenceFields busy={props.busy} />
      <p className="text-sm text-muted-foreground">Ban quản lý sẽ xác nhận danh mục và mức ưu tiên khi tiếp nhận.</p>
      <Button type="submit" disabled={props.busy}>
        {props.busy ? "Đang gửi phiếu và ảnh…" : "Gửi phiếu sự cố"}
      </Button>
    </form>
  );
}
