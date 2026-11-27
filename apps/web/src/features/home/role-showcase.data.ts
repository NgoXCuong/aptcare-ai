import { Building2, ShieldCheck, Wrench } from "lucide-react";

export interface RoleItem {
  id: string;
  label: string;
  icon: typeof Building2;
  headline: string;
  summary: string;
  highlights: string[];
  ctaLabel: string;
  ctaHref: string;
}

export const ROLES: RoleItem[] = [
  {
    id: "resident",
    label: "Cư dân",
    icon: Building2,
    headline: "Báo sự cố trong 30 giây, theo dõi tiến độ minh bạch",
    summary:
      "Không còn gửi tin nhắn rời rạc vào nhóm chat. Mọi phản ánh đều có mã phiếu, trạng thái rõ ràng và kênh trao đổi trực tiếp với ban quản lý.",
    highlights: [
      "Gửi phản ánh kèm hình ảnh và vị trí căn hộ / khu vực chung",
      "Theo dõi toàn bộ trạng thái từ lúc tiếp nhận đến hoàn thành",
      "Xác nhận kết quả sửa chữa và đánh giá chất lượng phục vụ",
      "Xem chi phí công bố liên quan đến căn hộ một cách rõ ràng",
    ],
    ctaLabel: "Đăng ký tài khoản cư dân",
    ctaHref: "/register",
  },
  {
    id: "technician",
    label: "Kỹ thuật viên",
    icon: Wrench,
    headline: "Nhận việc rõ ràng, tra cứu quy trình ngay tại hiện trường",
    summary:
      "Danh sách công việc ưu tiên rõ ràng, đầy đủ lịch sử xử lý và ảnh hiện trường giúp kỹ thuật viên xử lý nhanh gọn và chuyên nghiệp.",
    highlights: [
      "Nhận việc, cập nhật tiến độ và trạng thái chờ vật tư",
      "Trao đổi ghi chú nội bộ riêng biệt với ban quản lý",
      "Đính kèm ảnh bằng chứng hoàn thành trước khi bàn giao",
      "Hỏi đáp nhanh quy trình kỹ thuật đã phê duyệt qua trợ lý AI",
    ],
    ctaLabel: "Đăng nhập Kỹ thuật viên",
    ctaHref: "/login",
  },
  {
    id: "admin",
    label: "Quản trị viên",
    icon: ShieldCheck,
    headline: "Quản trị và điều phối vận hành chung cư trên một không gian",
    summary:
      "Quản lý tài khoản, tòa nhà và cư trú; tiếp nhận sự cố, phân loại và giao việc cho kỹ thuật viên trên toàn hệ thống.",
    highlights: [
      "Quản lý tài khoản, tòa nhà, căn hộ và danh mục sự cố",
      "Duyệt hồ sơ cư trú và mời cư dân hàng loạt bằng CSV",
      "Tiếp nhận, xác nhận ưu tiên và phân công kỹ thuật viên",
      "Theo dõi xử lý, lịch sử bàn giao và trạng thái gửi email",
    ],
    ctaLabel: "Vào khu vực quản trị",
    ctaHref: "/login",
  },
];

