// Dữ liệu cấu hình và nội dung tĩnh cho trang chủ AptCare AI

export interface HomeMetric {
  value: string;
  label: string;
  detail: string;
}

export interface WorkflowStep {
  step: string;
  title: string;
  desc: string;
}

export interface DemoScenario {
  id: string;
  chip: string;
  apartment: string;
  report: string;
  category: string;
  confidence: number;
  secondary: { label: string; score: number };
  priority: string;
  sla: string;
  technician: {
    name: string;
    specialty: string;
    load: string;
    reason: string;
  };
  ragAnswer: string;
  ragSource: string;
}

export const HOME_METRICS: HomeMetric[] = [
  {
    value: "3 vai trò",
    label: "Đồng bộ xuyên suốt",
    detail: "Cư dân · Kỹ thuật viên · Quản trị viên",
  },
  {
    value: "ML tiếng Việt",
    label: "Gợi ý phân loại tự động",
    detail: "Điện, nước, thang máy, PCCC, vệ sinh…",
  },
  {
    value: "LLM + RAG",
    label: "Tra cứu quy trình có nguồn",
    detail: "Trích dẫn tài liệu phê duyệt, tóm tắt hồ sơ",
  },
  {
    value: "SLA & Chi phí",
    label: "Minh bạch từng hạng mục",
    detail: "Theo dõi hạn xử lý và nguồn chi rõ ràng",
  },
];

export const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    step: "01",
    title: "Cư dân gửi phản ánh",
    desc: "Nhập mô tả, chọn căn hộ hoặc khu vực chung và đính kèm ảnh hiện trường.",
  },
  {
    step: "02",
    title: "ML gợi ý nhóm sự cố",
    desc: "Mô hình học máy phân tích tiếng Việt, đề xuất danh mục và độ tin cậy.",
  },
  {
    step: "03",
    title: "BQL xác minh & phân công",
    desc: "Kiểm tra ưu tiên, hạn SLA và chọn kỹ thuật viên phù hợp theo chuyên môn.",
  },
  {
    step: "04",
    title: "Kỹ thuật viên xử lý",
    desc: "Nhận việc, cập nhật tiến độ, ghi chú nội bộ và tải ảnh bằng chứng hoàn thành.",
  },
  {
    step: "05",
    title: "Xác nhận & đánh giá",
    desc: "Cư dân nghiệm thu kết quả, đánh giá hài lòng và lưu toàn bộ lịch sử hồ sơ.",
  },
];

export const INCIDENT_STATUSES = [
  "Mới gửi",
  "Đã tiếp nhận",
  "Đã phân công",
  "Đang xử lý",
  "Chờ xác nhận",
  "Đã đóng",
];

export const AI_DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: "water",
    chip: "Rò rỉ nước bếp",
    apartment: "Tòa A · Căn A-1201",
    report:
      "Ống xả dưới chậu rửa bếp bị rỉ nước liên tục từ sáng nay, sàn gỗ khu bếp bắt đầu ẩm và có mùi nhẹ.",
    category: "Cấp thoát nước",
    confidence: 96,
    secondary: { label: "Hạ tầng căn hộ", score: 3 },
    priority: "Cao",
    sla: "Phản hồi < 30 phút · Xử lý < 4 giờ",
    technician: {
      name: "Nguyễn Minh Tuấn",
      specialty: "Kỹ thuật Cấp thoát nước",
      load: "Đang xử lý 1/5 phiếu",
      reason: "Đúng chuyên môn, đang trực tại Tòa A, tải công việc thấp nhất.",
    },
    ragAnswer:
      "Hướng dẫn cư dân khóa van cấp nước dưới bồn rửa. Kiểm tra gioăng cổ chữ P và chụp ảnh hiện trạng trước khi thay thế; thuộc phần sử dụng riêng trong căn hộ.",
    ragSource: "QT-KT-04 · Quy trình xử lý rò rỉ nước căn hộ (Mục 3.2)",
  },
  {
    id: "elevator",
    chip: "Thang máy rung lắc",
    apartment: "Tòa B · Sảnh tầng 10",
    report:
      "Thang máy số 2 tòa B khi chạy qua tầng 10 phát ra tiếng lạch cạch bất thường và cảm giác rung nhẹ khi dừng tầng.",
    category: "Thang máy",
    confidence: 98,
    secondary: { label: "Điện động lực", score: 2 },
    priority: "Khẩn cấp",
    sla: "Phản hồi < 15 phút · Cô lập an toàn ngay",
    technician: {
      name: "Trần Quốc Bảo",
      specialty: "Kỹ thuật Cơ điện & Thang máy",
      load: "Sẵn sàng nhận việc",
      reason: "Chứng chỉ kiểm tra thang máy, có mặt trực ca tại Tòa B.",
    },
    ragAnswer:
      "Cảnh báo dấu hiệu mất an toàn: tạm ngưng vận hành thang số 2, đặt biển cảnh báo và liên hệ đơn vị bảo trì thang máy theo hợp đồng bảo trì định kỳ (kinh phí bảo trì).",
    ragSource: "QT-AT-02 · Quy trình ứng phó sự cố thang máy (Mục 2.1)",
  },
  {
    id: "electric",
    chip: "Nhảy aptomat phòng khách",
    apartment: "Tòa C · Căn C-0804",
    report:
      "Cứ bật điều hòa phòng khách khoảng 5 phút là aptomat nhánh bị nhảy, các phòng ngủ khác vẫn có điện bình thường.",
    category: "Hệ thống điện",
    confidence: 94,
    secondary: { label: "Điều hòa & thông gió", score: 5 },
    priority: "Trung bình",
    sla: "Phản hồi < 1 giờ · Xử lý < 8 giờ",
    technician: {
      name: "Lê Hoàng Nam",
      specialty: "Kỹ thuật Điện dân dụng",
      load: "Đang xử lý 2/5 phiếu",
      reason: "Phụ trách tuyến điện Tòa C, có đồng hồ đo dòng rò chuyên dụng.",
    },
    ragAnswer:
      "Đo dòng tải nhánh điều hòa và kiểm tra tiếp điểm aptomat tại tủ điện căn hộ. Nếu quá tải do cục nóng điều hòa, ghi nhận đề xuất vệ sinh/sửa chữa và xác nhận nguồn chi với cư dân.",
    ragSource: "QT-KT-01 · Hướng dẫn kiểm tra sự cố điện căn hộ (Mục 4.1)",
  },
];
