# AptCare AI

**Kỹ thuật viên & phân công:** đã bổ sung hồ sơ chuyên môn/sẵn sàng, gợi ý theo quy tắc, giao/chuyển người phụ trách, nhận việc và cập nhật xử lý tới bước cư dân xác nhận. Xem [hướng dẫn phân công](./docs/phan-cong-va-ky-thuat-vien.md).

**Tiếp nhận sự cố:** đã có API `/api/v1/incidents`, form cư dân, Kanban theo quyền, lịch sử, xác nhận danh mục/ưu tiên và ảnh báo cáo riêng tư. Xem [hướng dẫn tiếp nhận sự cố](./docs/tiep-nhan-su-co.md). Đã có quản lý tòa/căn hộ và danh mục sự cố; SLA, thông báo và AI là các bước tiếp theo.

**Đã triển khai bước 1 và 3:** Prisma/migration cho schema 16 bảng, đăng nhập, đăng ký/xác minh email, khôi phục/đổi mật khẩu, tiếp nhận cư dân và quản lý tài khoản theo vai trò. Xem [hướng dẫn Auth và phân quyền](./docs/auth-va-phan-quyen.md). Xem thêm [đăng ký cư dân và SMTP](./docs/dang-ky-cu-dan-va-smtp.md). Chạy `npm run setup:local`, `npm run db:up`, `npm run mail:up`, `npm run db:deploy`, `npm run admin:create` để cấp quản trị viên đầu tiên, rồi `npm run dev`.

**Thiết kế database:** [db.sql](./db.sql) và [hướng dẫn database](./docs/co-so-du-lieu.md). Schema nghiệp vụ đã được đưa vào Prisma và migration bổ sung; snapshot SQL chỉ dùng với database mới.

**Bắt đầu phát triển:** [Cài đặt môi trường và thư viện](./docs/cai-dat-va-thu-vien.md). Đã có bộ khởi tạo Next.js tại `apps/web`, NestJS tại `apps/api`, Prisma và Docker Compose cho database. Các module nghiệp vụ và AI bên dưới là phạm vi tiếp tục triển khai.

Môi trường hiện tại: **Node.js 26.13.1, npm 11.20.0**, npm workspaces. Chạy `npm run dev` để khởi động web/API; xem hướng dẫn để bật database và áp dụng migration.

Tài liệu chi tiết: [Kế hoạch triển khai](./docs/ke-hoach-trien-khai.md) · [Nhắn tin, chi phí và thanh toán](./docs/nhan-tin-va-thanh-toan.md) · [Cấu trúc dự án](./docs/cau-truc-du-an.md).

> **Đề tài:** Phát triển hệ thống Web quản lý và hỗ trợ điều phối xử lý sự cố chung cư ứng dụng Machine Learning và mô hình ngôn ngữ lớn (LLM).

Tài liệu này là đặc tả định hướng phát triển dự án. Các chức năng và cấu trúc bên dưới là phương án đề xuất, chưa thể hiện hệ thống đã được triển khai. Phạm vi, dữ liệu và chỉ tiêu nghiệm thu cần được thống nhất với giảng viên hướng dẫn và đơn vị khảo sát.

## 1. Tổng quan

### 1.1. Bối cảnh

Việc tiếp nhận sự cố chung cư qua điện thoại, tin nhắn và các nhóm trao đổi dễ dẫn đến thất lạc thông tin, phản ánh trùng lặp, phân công chậm và khó theo dõi trách nhiệm. Cư dân thiếu kênh theo dõi tiến độ; ban quản lý khó tổng hợp hiệu quả xử lý; kỹ thuật viên khó tra cứu lịch sử và quy trình liên quan.

AptCare AI cung cấp một hệ thống tập trung để tiếp nhận, phân loại, điều phối và theo dõi sự cố. Machine Learning hỗ trợ phân loại phản ánh tiếng Việt. LLM kết hợp RAG hỗ trợ tra cứu tài liệu có nguồn và tóm tắt hồ sơ sự cố.

### 1.2. Mục tiêu

- Số hóa quy trình từ báo sự cố đến xác nhận hoàn thành.
- Quản lý trách nhiệm, tiến độ và thời hạn xử lý.
- Gợi ý nhóm sự cố bằng mô hình ML được huấn luyện và đánh giá độc lập.
- Gợi ý nhân viên theo chuyên môn, trạng thái sẵn sàng và khối lượng công việc.
- Hỗ trợ hỏi đáp tài liệu được phê duyệt bằng RAG, kèm nguồn tham chiếu.
- Cung cấp báo cáo giúp ban quản lý theo dõi chất lượng vận hành.

### 1.3. Phạm vi phiên bản đầu

- Một khu chung cư có nhiều tòa nhà, tầng, căn hộ và khu vực chung.
- Bốn nhóm vai trò: cư dân, ban quản lý/điều phối, kỹ thuật viên và quản trị viên.
- Web đáp ứng trên máy tính và điện thoại.
- ML phân loại văn bản; ảnh là bằng chứng đính kèm, chưa dùng nhận diện hình ảnh.
- Điều phối theo quy tắc và xếp hạng; người có thẩm quyền xác nhận phân công.
- LLM sử dụng qua API; chưa yêu cầu huấn luyện hoặc fine-tune LLM.
- Ghi nhận chi phí dự kiến, thực tế, nguồn chi, bên chịu phí, người xác nhận và chứng từ theo sự cố.
- Quản lý số dư quỹ, thu phí định kỳ, kế toán, thanh toán online, đối soát tự động, kiểm soát ra vào và tích hợp IoT là phần mở rộng.

## 2. Công nghệ và kiến trúc

### 2.1. Phương án đã chọn

| Thành phần | Công nghệ đề xuất | Trách nhiệm |
|---|---|---|
| Frontend | Next.js App Router, TypeScript, Tailwind CSS | Giao diện theo vai trò |
| Backend nghiệp vụ | NestJS, TypeScript | API, xác thực, phân quyền, sự cố, phân công, báo cáo, tích hợp AI |
| Cơ sở dữ liệu | PostgreSQL | Dữ liệu nghiệp vụ và lịch sử |
| ORM | Prisma | Schema, migration và truy vấn |
| Tìm kiếm ngữ nghĩa | pgvector trong PostgreSQL | Lưu embedding và tìm đoạn tài liệu liên quan |
| Huấn luyện ML | Google Colab, Python, scikit-learn | Chuẩn bị dữ liệu, huấn luyện, đánh giá, xuất mô hình |
| Dịch vụ AI | FastAPI, Python | Nạp pipeline ML, tích hợp LLM/RAG và cung cấp API nội bộ |
| LLM và embedding | API nhà cung cấp được lựa chọn | Sinh câu trả lời, tóm tắt, tạo embedding |
| Lưu tệp | Object storage tương thích S3 | Ảnh, bằng chứng và tài liệu |
| Tác vụ nền | Worker; Redis/hàng đợi khi cần | Nạp tài liệu, embedding, thông báo và nhắc hạn |
| Triển khai | Docker Compose trên VPS | Chạy ứng dụng và các dịch vụ phụ trợ |

NestJS là backend chính của hệ thống; Next.js đảm nhiệm giao diện và gọi API NestJS. FastAPI trong `apps/ai-service` phục vụ suy luận ML, tích hợp LLM và RAG; không đảm nhiệm các nghiệp vụ quản lý chung cư. NestJS quản lý xác thực và kiểm tra quyền trên từng thao tác. Dữ liệu nghiệp vụ được truy cập qua lớp service của NestJS, không xây dựng một bộ nghiệp vụ song song trong Next.js.

### 2.2. Sơ đồ tổng thể

```mermaid
flowchart TD
    U[Người dùng] --> WEB[Next.js: giao diện]
    WEB --> API[NestJS: API và nghiệp vụ]
    API --> DB[(PostgreSQL và pgvector)]
    API --> FILES[Object storage]
    API --> ML[FastAPI: ML, LLM và RAG]
    ML --> AI[API LLM và embedding]
    API --> JOBS[Hàng đợi tác vụ]
    JOBS --> WORKER[Worker]
    WORKER --> DB
    WORKER --> FILES
    WORKER --> AI
    COLAB[Google Colab: huấn luyện và đánh giá] --> ARTIFACT[Pipeline ML đã xuất]
    ARTIFACT --> ML
```

### 2.3. Nguyên tắc triển khai

- Huấn luyện trên Colab; dự đoán trên dịch vụ được triển khai ổn định.
- Không phụ thuộc phiên Colab đang mở để vận hành website.
- Nghiệp vụ chính vẫn hoạt động khi ML hoặc LLM không sẵn sàng.
- Khóa API và thông tin kết nối chỉ được sử dụng ở server.
- Tổ chức NestJS thành module, controller, DTO/validation, guard/policy, service và lớp truy cập dữ liệu.
- Bắt đầu với một ứng dụng NestJS chia module; chưa cần tách nghiệp vụ thành microservices.
- Cấu hình CORS theo origin được phép nếu frontend và API khác origin; kiểm tra quyền tại NestJS dù request đến từ trình duyệt hay server Next.js.
- Xử lý nạp tài liệu dài bằng worker, tránh gắn tác vụ kéo dài vào một HTTP request.
- Khi cập nhật trạng thái, lưu trạng thái và lịch sử trong cùng giao dịch.

### 2.4. Module backend NestJS

| Module | Trách nhiệm |
|---|---|
| `AuthModule`, `UsersModule` | Xác thực, tài khoản, vai trò và phạm vi truy cập |
| `BuildingsModule`, `ResidentsModule` | Tòa nhà, tầng, căn hộ, vị trí và cư dân |
| `StaffModule` | Nhân viên, chuyên môn và trạng thái sẵn sàng |
| `IncidentCategoriesModule`, `IncidentsModule` | Danh mục, hồ sơ, trạng thái, trao đổi, lịch sử và ghi nhận chi phí cơ bản |
| `AssignmentsModule` | Phân công và gợi ý nhân viên |
| `SlaModule`, `NotificationsModule` | Theo dõi hạn và thông báo |
| `FeedbackModule` | Đánh giá kết quả xử lý |
| `DocumentsModule`, `AssistantModule`, `MlModule` | Quản lý tài liệu, kiểm tra quyền và gọi dịch vụ AI Python |
| `ReportsModule`, `AuditModule` | Báo cáo và nhật ký thao tác |
| `PrismaModule`, `StorageModule` | Truy cập cơ sở dữ liệu và lưu tệp |

Controller tiếp nhận request; DTO kiểm tra dữ liệu; guard/policy kiểm tra quyền; service thực thi nghiệp vụ. Các tác vụ nền dùng chung quy tắc nghiệp vụ phù hợp và phải có cơ chế tránh thực hiện trùng khi chạy nhiều instance.

## 3. Vai trò và quyền hạn

Hệ thống sử dụng đúng 3 vai trò: `ADMIN`, `TECHNICIAN`, `RESIDENT`. ADMIN hợp nhất quản trị và điều phối; xem [hướng dẫn chuyển dữ liệu](./docs/auth-va-phan-quyen.md#hợp-nhất-quản-trị-và-điều-phối).

| Vai trò | Quyền chính |
|---|---|
| Cư dân | Tạo sự cố, xem hồ sơ thuộc phạm vi được phép, trao đổi, xác nhận kết quả, đánh giá |
| Kỹ thuật viên | Xem công việc được giao, nhận việc, cập nhật xử lý và bằng chứng hoàn thành |
| Quản trị viên (ADMIN) | Quản lý tài khoản, cư trú, danh mục/cấu hình; tiếp nhận, phân loại, phân công và theo dõi sự cố toàn hệ thống |

Quyền truy cập phải kết hợp vai trò với phạm vi tòa nhà, căn hộ và quan hệ phân công. Không suy ra quyền chỉ từ việc người dùng biết mã sự cố. Ghi chú nội bộ phải được phân biệt với nội dung hiển thị cho cư dân.

## 4. Yêu cầu chức năng

### 4.1. Tài khoản và dữ liệu chung cư

- Đăng nhập, đăng xuất và quản lý phiên.
- Quản lý người dùng, vai trò, trạng thái tài khoản và phạm vi phụ trách.
- Quản lý tòa nhà, tầng, căn hộ và khu vực chung.
- Liên kết cư dân với căn hộ, có thời gian hiệu lực khi cần.
- Quản lý nhân viên, chuyên môn, trạng thái sẵn sàng và khả năng nhận việc.

### 4.2. Tiếp nhận sự cố

- Nhập tiêu đề, mô tả, vị trí và thông tin bổ sung.
- Đính kèm ảnh hoặc tài liệu theo giới hạn cấu hình.
- Cấp mã sự cố duy nhất và ghi thời điểm gửi.
- Hiển thị nhãn ML gợi ý để người điều phối kiểm tra.
- Hỗ trợ yêu cầu cư dân bổ sung thông tin.
- Ghi nhận người tạo, người tiếp nhận và toàn bộ lịch sử thay đổi.

### 4.3. Điều phối và xử lý

- Ban quản lý xác minh nhóm sự cố và mức ưu tiên.
- Cấu hình mục tiêu thời gian phản hồi và xử lý theo nhóm, mức ưu tiên.
- Gợi ý nhân viên phù hợp, hiển thị lý do gợi ý.
- Phân công, chuyển người phụ trách, lưu người thực hiện và lý do.
- Kỹ thuật viên nhận việc, cập nhật tiến độ, nguyên nhân và biện pháp đã thực hiện.
- Ghi nhận chờ vật tư hoặc chờ đơn vị bên ngoài.
- Bổ sung bằng chứng hoàn thành; chuyển sang chờ xác nhận.
- Cư dân hoặc ban quản lý xác nhận theo chính sách đã thống nhất.
- Cho phép mở lại khi kết quả chưa đạt yêu cầu và lưu lý do.

### 4.4. Thông báo và trao đổi

- Thông báo trong ứng dụng khi tiếp nhận, phân công, thay đổi trạng thái và hoàn thành.
- Bình luận theo từng sự cố; hỗ trợ ghi chú nội bộ theo quyền.
- Nhắc việc sắp đến hạn và cảnh báo quá hạn bằng tác vụ nền.
- Email là chức năng mở rộng, triển khai khi có cấu hình gửi thư phù hợp.

Trao đổi gắn với phiếu giữa người báo, điều phối viên có quyền và kỹ thuật viên phụ trách. Ghi chú nội bộ không hiển thị cho cư dân. Chat tự do, hộp hỗ trợ riêng và realtime là phần mở rộng.

| Kênh | Người tham gia | Nội dung và giới hạn |
|---|---|---|
| Trao đổi theo phiếu | Người báo, điều phối viên có quyền, kỹ thuật viên phụ trách | Bổ sung thông tin, hẹn lịch, ảnh và tiến độ; kiểm tra quyền theo phiếu |
| Ghi chú nội bộ | Điều phối viên và kỹ thuật viên có quyền | Chẩn đoán, vật tư, bàn giao; không trả nội dung qua API cho cư dân |
| Trợ lý AI | Người dùng và trợ lý | Tra cứu tài liệu, tóm tắt theo quyền; tách khỏi trao đổi giữa con người |
| Hộp hỗ trợ riêng | Cư dân và bộ phận tiếp nhận | Phần mở rộng; có thể chuyển hội thoại thành phiếu |

Giai đoạn đầu dùng API bình luận có phân trang và thông báo. Khi chuyển người phụ trách, phải cập nhật quyền truy cập lịch sử; phiếu đã đóng mặc định chỉ đọc. Khi bổ sung realtime, vẫn lưu tin trong database và kiểm tra quyền khi tham gia phòng, gửi tin và sau khi quyền thay đổi. Không mở chat cư dân với cư dân trong phạm vi chính.

### 4.5. Ghi nhận chi phí và nguồn chi

- Quản lý ngay trong `IncidentsModule`, chưa tách module tài chính riêng.
- Ghi chi phí dự kiến, chi phí thực tế bằng số nguyên VND; cho phép chưa xác định, phân biệt với số tiền bằng 0.
- Nguồn chi: chờ xác định, kinh phí bảo trì, kinh phí vận hành, chủ sở hữu/người sử dụng, bảo hành hoặc nguồn khác.
- Ghi bên chịu phí, căn cứ xác định, người và thời điểm xác nhận, chứng từ liên quan.
- Điều phối viên/nhân sự được cấp quyền nhập và xác nhận; kỹ thuật viên có thể đề xuất; mọi thay đổi quan trọng có lịch sử.
- Không mặc định người báo phải trả; không để ML/LLM tự xác định nghĩa vụ chi trả.
- Đây là ghi nhận nghiệp vụ, không phải phê duyệt giải ngân, quản lý số dư quỹ hoặc xác nhận giao dịch thanh toán.
- Cư dân chỉ xem phần chi phí được công bố và liên quan đến mình; không mặc định xem chứng từ nội bộ.

Quy trình duyệt chi nhiều cấp, phân bổ nhiều bên, báo giá nhiều phiên bản, công nợ, thu/chi và cổng thanh toán được để phần mở rộng. Chi tiết nguồn chi tại [tài liệu phạm vi](./docs/nhan-tin-va-thanh-toan.md).

| Nguồn chi | Cách ghi nhận trong phiên bản chính |
|---|---|
| Chờ xác định | Lưu lý do thiếu căn cứ; không tạo nghĩa vụ thanh toán |
| Kinh phí bảo trì | Ghi căn cứ về hạng mục chung và hồ sơ xác nhận phù hợp |
| Kinh phí vận hành | Ghi căn cứ thuộc công việc vận hành |
| Chủ sở hữu/người sử dụng | Xác định rõ bên chịu phí và căn cứ thỏa thuận |
| Bảo hành | Ghi đơn vị chịu trách nhiệm và căn cứ bảo hành |
| Khác | Bắt buộc mô tả nguồn và bên chịu phí |

Không suy ra bên trả chỉ từ nơi xảy ra sự cố. Nguồn chi khác với phương thức thanh toán: ví dụ một khoản được xác nhận từ kinh phí bảo trì không đồng nghĩa tiền đã được chuyển. Xác nhận trên phần mềm không thay thế thủ tục phê duyệt sử dụng kinh phí thực tế.

Nếu phát triển phần thanh toán, có thể chọn ghi nhận tiền mặt, chuyển khoản/QR đối soát thủ công, hoặc một nhà cung cấp như payOS, VNPAY, MoMo tùy điều kiện tích hợp. Đây là phạm vi tương lai; chưa tạo khoản thu, quản lý số dư hoặc giao dịch online trong phiên bản chính. Thanh toán tự động cần xác minh webhook/IPN, chống ghi nhận trùng và đối soát; không dựa riêng vào ảnh chuyển khoản hoặc trang chuyển hướng.

### 4.6. Báo cáo

- Số lượng sự cố theo thời gian, tòa nhà, nhóm và trạng thái.
- Thời gian phản hồi đầu tiên và thời gian xử lý.
- Tỷ lệ quá hạn, mở lại và mức hài lòng.
- Khối lượng công việc theo nhân viên.
- Tỷ lệ nhãn ML được chấp nhận và các nhóm thường bị sửa.

### 4.7. Kho tài liệu và trợ lý LLM

- Người được cấp quyền tải lên, cập nhật, vô hiệu hóa tài liệu.
- Quản lý file hiện hành, trạng thái phê duyệt và phạm vi truy cập tài liệu.
- Hỏi đáp dựa trên tài liệu đang có hiệu lực, kèm nguồn tham chiếu.
- Thông báo khi thiếu tài liệu hoặc câu hỏi nằm ngoài phạm vi.
- Tóm tắt diễn biến sự cố theo dữ liệu mà người dùng được phép xem.
- Soạn nháp phản hồi để nhân viên duyệt trước khi gửi.

## 5. Quy trình nghiệp vụ

### 5.1. Luồng chính

```mermaid
flowchart LR
    A[Mới gửi] --> B[Đã tiếp nhận]
    B --> C[Đã phân công]
    C --> D[Đang xử lý]
    D --> E[Chờ xác nhận]
    E --> F[Đã đóng]
    E --> G[Mở lại]
    F --> G
    G --> B
    D --> H[Chờ vật tư hoặc đơn vị ngoài]
    H --> D
```

Các trạng thái bổ sung gồm từ chối và hủy. Cần quy định rõ điều kiện chuyển trạng thái, quyền thực hiện và lý do bắt buộc. Sơ đồ thể hiện luồng nghiệp vụ; kiểm tra chuyển trạng thái phải được thực hiện tại backend.

### 5.2. Quy tắc quan trọng

- Chỉ nhân sự có quyền mới được xác nhận mức ưu tiên và phân công.
- Không cho đóng sự cố khi thiếu thông tin hoàn thành bắt buộc.
- Phân biệt thời điểm hoàn thành kỹ thuật với thời điểm đóng hồ sơ.
- Quy định rõ thời gian chờ có được tạm dừng hạn xử lý hay không; mọi lần tạm dừng phải có lý do.
- Chống cập nhật xung đột khi nhiều nhân viên thao tác cùng lúc.
- Kết quả AI là gợi ý; lưu riêng kết quả dự đoán và nhãn được xác nhận.
- Các dấu hiệu nguy hiểm cần chuyển đến người phụ trách theo quy trình được phê duyệt; không chờ AI quyết định mới cảnh báo.

## 6. Machine Learning

### 6.1. Bài toán chính

Phân loại mô tả sự cố tiếng Việt vào các nhóm ban đầu:

1. Điện và chiếu sáng.
2. Cấp thoát nước.
3. Thang máy.
4. Vệ sinh và môi trường.
5. An ninh và trật tự.
6. Xây dựng và hạ tầng.
7. Khác hoặc cần xác minh.

Danh mục cần được rà soát qua khảo sát nghiệp vụ. Với phản ánh chứa nhiều vấn đề, phiên bản đầu có thể chọn nhóm chính và cho phép điều phối tách thành các phiếu liên quan.

### 6.2. Dữ liệu

| Trường | Ý nghĩa |
|---|---|
| `sample_id` | Mã mẫu |
| `title` | Tiêu đề phản ánh |
| `description` | Mô tả sự cố |
| `category` | Nhãn đã được kiểm tra |
| `source` | Nguồn: thực tế, mô phỏng, con người biên soạn |
| `group_id` | Nhóm các mẫu cùng nguồn hoặc cùng một sự cố |
| `created_at` | Thời điểm ghi nhận, nếu có |

Mục tiêu thu thập ban đầu có thể là 1.000–3.000 mẫu cho 5–7 nhóm, điều chỉnh theo điều kiện thực tế. Số lượng này không bảo đảm chất lượng mô hình. Cần đánh giá độ đa dạng, mất cân bằng và tính nhất quán của nhãn.

Ẩn danh dữ liệu trước khi đưa lên Colab. Ghi rõ quyền sử dụng và nguồn dữ liệu. Nếu dùng dữ liệu mô phỏng hoặc do LLM tạo, phải công bố giới hạn và chuẩn bị tập đánh giá độc lập do con người rà soát.

### 6.3. Quy trình trên Google Colab

1. Khảo sát phân bố nhóm và chất lượng nhãn.
2. Loại bản sao, chuẩn hóa dữ liệu và ẩn danh thông tin cá nhân.
3. Chia train/validation/test; có thể bắt đầu với tỷ lệ 70/15/15 nếu lượng dữ liệu phù hợp.
4. Giữ các mẫu có cùng `group_id` trong cùng một tập; ưu tiên kiểm thử theo thời gian khi có lịch sử đủ tốt.
5. Chỉ fit TF-IDF và các bước học từ dữ liệu trên tập train.
6. Huấn luyện mô hình cơ sở và phương án so sánh.
7. Chọn tham số, ngưỡng chuyển duyệt thủ công trên validation.
8. Đánh giá cuối cùng trên tập test chưa dùng để chọn mô hình.
9. Xuất pipeline, nhãn, metadata, phiên bản thư viện và kết quả đánh giá.
10. Kiểm tra dự đoán sau khi triển khai khớp với kết quả trong notebook.

### 6.4. Mô hình đề xuất

- Cơ sở đơn giản: dự đoán lớp phổ biến nhất để làm mốc so sánh.
- TF-IDF từ/ký tự + Logistic Regression.
- TF-IDF từ/ký tự + Linear SVM.
- Embedding + bộ phân loại là phương án mở rộng khi đủ thời gian.

Đánh giá Macro-F1, precision/recall từng nhóm, ma trận nhầm lẫn và độ trễ dự đoán. Không chỉ báo cáo accuracy.

Điểm quyết định của SVM không phải xác suất. Nếu cần trả về confidence dưới dạng xác suất, phải có bước hiệu chỉnh và đánh giá phù hợp. Nếu chưa hiệu chỉnh, chỉ trả về điểm mô hình với ý nghĩa được mô tả rõ.

### 6.5. Đóng gói và chạy dự đoán

```text
apps/ai-service/models/<model-version>/
├── pipeline.joblib
├── labels.json
├── metadata.json
└── metrics.json
```

- Pipeline chứa đầy đủ các bước tiền xử lý cần thiết và bộ phân loại.
- Metadata ghi phiên bản mô hình, dữ liệu, mã nguồn và thư viện.
- Dịch vụ FastAPI nạp mô hình một lần khi khởi động.
- Chỉ nạp artifact được tạo từ quy trình tin cậy; không nhận tệp mô hình do người dùng tải lên để thực thi.
- Nhãn do điều phối sửa được lưu để rà soát và tạo dữ liệu cho lần huấn luyện sau; không tự động đưa mọi chỉnh sửa vào train.

### 6.6. API ML nội bộ dự kiến

```http
POST /predict/category
Content-Type: application/json
```

```json
{
  "title": "Rò nước hành lang tầng 5",
  "description": "Nước rò từ đường ống xuống sàn gần khu cầu thang."
}
```

Ví dụ cấu trúc phản hồi, không phải kết quả thực nghiệm:

```json
{
  "category": "WATER",
  "modelVersion": "category-v1",
  "needsReview": true
}
```

API ML chỉ được NestJS hoặc worker được cấp quyền gọi qua mạng nội bộ hoặc có xác thực giữa các dịch vụ. Khi timeout hoặc lỗi, NestJS vẫn lưu phiếu với trạng thái chờ phân loại và trả kết quả tiếp nhận cho giao diện Next.js.

## 7. Gợi ý điều phối

Phiên bản đầu sử dụng quy tắc có thể giải thích:

1. Lọc nhân viên theo chuyên môn và phạm vi phụ trách.
2. Lọc theo trạng thái sẵn sàng, trạng thái sẵn sàng và giới hạn nhận việc.
3. Xếp hạng theo tải công việc, khu vực và các ưu tiên nghiệp vụ.
4. Hiển thị danh sách cùng lý do gợi ý.
5. Điều phối viên xác nhận hoặc chọn nhân viên khác.

Các trọng số cần cấu hình và đánh giá trên kịch bản thực tế. Nếu không có nhân viên phù hợp, chuyển hàng chờ để ban quản lý xử lý. Không gọi cơ chế này là mô hình ML đã huấn luyện khi chưa có dữ liệu và quá trình học tương ứng.

## 8. LLM và RAG

### 8.1. Nguồn tri thức

- Nội quy chung cư.
- Quy trình tiếp nhận và xử lý sự cố.
- Quy định trách nhiệm, liên hệ và thời gian phục vụ.
- Hướng dẫn vận hành đã được phê duyệt.
- Câu hỏi thường gặp.

### 8.2. Quy trình nạp tài liệu

```text
Tải lên → Kiểm tra quyền và tệp → Trích xuất nội dung
→ Chia đoạn → Gắn metadata và quyền → Tạo embedding
→ Lưu PostgreSQL/pgvector → Đánh dấu sẵn sàng
```

Mỗi đoạn liên kết với tài liệu hiện hành, mục hoặc trang nếu trích xuất được; quyền lấy theo tài liệu. Khi tài liệu bị thu hồi hoặc thay phiên bản, phải loại nội dung cũ khỏi truy hồi.

### 8.3. Quy trình hỏi đáp

```text
Câu hỏi → Xác thực và xác định quyền
→ Tìm đoạn liên quan trong phạm vi được phép
→ Cung cấp ngữ cảnh cho LLM
→ Kiểm tra cấu trúc và nguồn tham chiếu
→ Hiển thị câu trả lời và tài liệu gốc
```

- Nguồn trích dẫn phải khớp với các đoạn được truy hồi; không chấp nhận đường dẫn do mô hình tự tạo.
- Khi không có căn cứ phù hợp, trả lời chưa đủ thông tin và đề nghị liên hệ bộ phận phụ trách.
- Trạng thái sự cố, người phụ trách và hạn xử lý lấy từ API nghiệp vụ có kiểm tra quyền.
- Không đưa toàn bộ dữ liệu cá nhân hoặc lịch sử sự cố vào prompt khi không cần thiết.
- Xem tài liệu và nội dung người dùng là dữ liệu không tin cậy; kiểm soát prompt injection và quyền công cụ ở server.
- Không cho LLM tự phân công, đóng phiếu hoặc thay đổi mức ưu tiên trong phiên bản đầu.

### 8.4. Đánh giá

Chuẩn bị bộ câu hỏi có đáp án và nguồn chuẩn, bao gồm câu hỏi có đáp án, thiếu thông tin, ngoài phạm vi, tài liệu xung đột và truy cập trái quyền. Đo độ đúng, mức hỗ trợ của nguồn, khả năng từ chối, độ trễ và chi phí. So sánh LLM có RAG và không có RAG trên cùng bộ câu hỏi.

## 9. Thiết kế dữ liệu sơ bộ

| Bảng/thực thể | Nội dung chính |
|---|---|
| `users` | Tài khoản, một vai trò, tòa phụ trách nhân viên và thông tin kỹ thuật viên |
| `apartment_memberships` | Cư dân–căn hộ, loại quan hệ và thời gian hiệu lực; chống chồng lấn cùng người/căn hộ |
| `buildings`, `apartments` | Tòa nhà, căn hộ; tầng là trường dữ liệu |
| `incidents`, `incident_categories` | Hồ sơ sự cố và danh mục |
| `incident_assignments` | Lịch sử phân công |
| `incident_history` | Lịch sử trạng thái, nhóm sự cố và chi phí |
| `incident_comments`, `incident_attachments` | Trao đổi, ghi chú, ảnh và chứng từ |
| `notifications`, `feedback` | Thông báo và đánh giá |
| `documents`, `document_chunks` | File tài liệu hiện hành, đoạn và embedding |
| `ml_predictions` | Dự đoán, chuỗi phiên bản mô hình và kết quả xác nhận |
| `chat_messages` | Lịch sử hỏi đáp với trợ lý AI |

Schema gọn có 16 bảng. Cư dân có thể liên kết nhiều căn hộ qua `apartment_memberships`; `users.building_id` chỉ là tòa phụ trách của nhân viên. Phiếu có loại vị trí PRIVATE_UNIT/COMMON_AREA/UNKNOWN và kiểm tra căn hộ đúng tòa. Chi phí và nguồn chi, hạn phản hồi/xử lý nằm ngay trong `incidents`; không có bảng tài chính/SLA riêng. Dataset và metadata mô hình lưu ở Colab/kho tệp. Phạm vi tại [thiết kế database gọn](./docs/co-so-du-lieu.md); ca làm, nhiều vai trò, nhân viên nhiều tòa và quản lý phiên bản tài liệu là mở rộng.

## 10. API nghiệp vụ dự kiến

Các đường dẫn dưới đây do NestJS cung cấp với tiền tố `/api`; tất cả đều cần xác thực, kiểm tra quyền và kiểm tra dữ liệu phù hợp. Next.js sử dụng các API này để hiển thị và cập nhật dữ liệu.

| Phương thức | Đường dẫn | Chức năng |
|---|---|---|
| GET | `/api/me` | Thông tin và quyền người dùng hiện tại |
| GET, POST | `/api/incidents` | Danh sách và tạo sự cố |
| GET, PATCH | `/api/incidents/:id` | Chi tiết và sửa trường được phép |
| POST | `/api/incidents/:id/transitions` | Chuyển trạng thái có kiểm tra quy tắc |
| GET, POST | `/api/incidents/:id/assignments` | Lịch sử và thao tác phân công |
| GET | `/api/incidents/:id/assignment-suggestions` | Gợi ý nhân viên |
| GET, POST | `/api/incidents/:id/comments` | Trao đổi và ghi chú |
| GET, PATCH | `/api/incidents/:id/costs` | Xem/cập nhật các trường chi phí trên phiếu theo quyền |
| POST | `/api/incidents/:id/costs/confirm` | Xác nhận thông tin chi phí, lưu lịch sử |
| POST | `/api/incidents/:id/feedback` | Đánh giá xử lý |
| POST | `/api/uploads` | Khởi tạo tải tệp có kiểm soát |
| GET | `/api/dashboard` | Thống kê theo quyền |
| GET | `/api/notifications` | Danh sách thông báo |
| GET, POST | `/api/documents` | Danh sách và tiếp nhận tài liệu |
| POST | `/api/assistant/chat` | Hỏi đáp và tóm tắt theo quyền |

API danh sách cần phân trang, lọc và sắp xếp. Không cho phép sửa trạng thái, người phụ trách hoặc quyền bằng endpoint cập nhật chung để bỏ qua quy trình chuyên biệt.

## 11. Cấu trúc mã nguồn đề xuất

### 11.1. Tách ứng dụng, giữ chung repository

Chọn một repository chứa các ứng dụng độc lập: `apps/web` là frontend Next.js, `apps/api` là backend NestJS. Đây đã là tách frontend/backend về mã nguồn, cấu hình, tiến trình chạy và triển khai; không cần tách thành hai repository để đạt sự độc lập đó.

- Web và API có `package.json`; dịch vụ Python có `requirements.txt`. Mỗi ứng dụng quản lý cấu hình và tiến trình riêng.
- Có thể phát triển và triển khai web/API độc lập; chỉ build lại thành phần thay đổi và các thành phần phụ thuộc liên quan.
- NestJS sở hữu nghiệp vụ, phân quyền và schema/migration; Next.js gọi API, không truy cập Prisma hoặc database nghiệp vụ trực tiếp.
- Hợp đồng HTTP/API là ranh giới giữa hai bên; chỉ chia sẻ kiểu dữ liệu công khai khi cần, không chia sẻ secret hoặc module server vào frontend.
- Giữ chung repository giúp đồng bộ thay đổi API và màn hình trong một lần review, phù hợp quy mô đồ án.
- Chỉ cân nhắc hai repository khi có nhóm phát triển, quyền truy cập hoặc quy trình phát hành khác nhau rõ rệt.

### 11.2. Cây thư mục

```text
aptcare-ai/
├── apps/
│   ├── web/                         # Next.js
│   ├── api/                         # NestJS, Prisma, nghiệp vụ và phân quyền
│   └── ai-service/                  # Dự kiến Python FastAPI; hiện để trống
├── docs/                           # Tài liệu cục bộ, hiện bỏ qua bởi Git
├── scripts/                        # Script hỗ trợ cục bộ, hiện bỏ qua bởi Git
├── infra/
│   └── compose.yaml
├── .gitignore
├── package.json                    # npm workspaces: web, api
├── package-lock.json
└── README.md
```

`apps/ai-service` hiện là thư mục rỗng dành cho phần AI sẽ phát triển sau; chưa có code hoặc thư mục con. Thư mục trống chỉ tồn tại cục bộ, Git không lưu chúng. Không commit dữ liệu cá nhân, khóa bí mật hoặc artifact lớn vào Git; lưu notebook và metadata để tái lập thí nghiệm.

### 11.3. Tổ chức bên trong và thứ tự khởi tạo

- Frontend: `app/` khai báo route; `components/` chứa UI dùng chung; `features/` chứa form, màn hình và hooks theo nghiệp vụ; `lib/api/` gọi NestJS.
- Backend: `common/` chứa guard/policy/filter dùng chung; `infrastructure/` chứa Prisma, storage, queue; `modules/` chứa các module nghiệp vụ ở mục 2.4.
- Trong một module: controller nhận request, DTO kiểm tra dữ liệu, policy kiểm tra quyền và service xử lý nghiệp vụ. Bình luận và chi phí cơ bản thuộc `IncidentsModule`.
- Schema và migration nằm tại `apps/api/prisma`; worker không tạo một bộ schema độc lập.
- Worker xử lý nhắc hạn và nạp tài liệu; chỉ tạo tiến trình riêng khi có tác vụ nền thực tế. Mã backend cần dùng chung được tổ chức thành package server khi cần.
- Dành `apps/ai-service` cho dịch vụ Python FastAPI, ML, LLM và RAG; hiện để trống, sẽ bổ sung cấu trúc khi bắt đầu lập trình.
- Khởi tạo web, API, database và auth trước; tiếp theo luồng sự cố, điều phối, trao đổi, chi phí; sau đó worker, ML và RAG. Chưa cần tạo module thanh toán hoặc chat riêng.

Xem [cấu trúc dự án chi tiết](./docs/cau-truc-du-an.md) nếu cần cây thư mục đầy đủ hơn. Nội dung cốt lõi về cấu trúc và trách nhiệm đã được trình bày ngay trong README này.

## 12. Yêu cầu phi chức năng và bảo mật

- Kiểm tra quyền ở server trên từng hồ sơ, tài liệu và tệp.
- Bảo vệ phiên đăng nhập, chống CSRF khi dùng cookie và giới hạn tần suất các endpoint nhạy cảm.
- Kiểm tra dữ liệu đầu vào; giới hạn nội dung, dung lượng và định dạng tệp.
- Dùng HTTPS, quản lý secret ngoài mã nguồn và giới hạn kết nối nội bộ.
- Ghi nhật ký thay đổi nghiệp vụ, hạn chế ghi thông tin cá nhân và nội dung nhạy cảm vào log.
- Có timeout, giới hạn retry và thông báo phù hợp khi dịch vụ AI lỗi.
- Có chính sách lưu giữ, xóa dữ liệu, sao lưu và kiểm tra phục hồi.
- Dùng timestamp nhất quán; hiển thị thời gian theo `Asia/Ho_Chi_Minh`.
- Thiết kế giao diện dùng được trên điện thoại, trạng thái tải/lỗi rõ ràng.
- Đo hiệu năng với dữ liệu và tải thử nghiệm được mô tả; chốt ngưỡng nghiệm thu sau khi có phiên bản cơ sở.

## 13. Kế hoạch triển khai tham khảo: 6 tháng

Kế hoạch có thể rút gọn theo thời hạn thực tế bằng cách giảm chức năng mở rộng.

| Giai đoạn | Công việc | Đầu ra |
|---|---|---|
| Tháng 1 | Khảo sát, chốt quy trình, dữ liệu, phân quyền; thiết kế UI, ERD và API | Đặc tả yêu cầu, prototype, kế hoạch dữ liệu |
| Tháng 2 | Dựng Next.js frontend, NestJS backend và PostgreSQL; xác thực; quản lý chung cư; tiếp nhận sự cố | Luồng tạo và theo dõi sự cố |
| Tháng 3 | Phân công, cập nhật tiến độ, xác nhận, mở lại, trao đổi, chi phí/nguồn chi cơ bản, thông báo và theo dõi hạn | Nghiệp vụ hoàn chỉnh trước tích hợp ML |
| Tháng 4 | Chuẩn bị dữ liệu; train trên Colab; đánh giá; đóng gói và tích hợp API ML | Notebook, báo cáo ML, phân loại trên web |
| Tháng 5 | Kho tài liệu, worker nạp dữ liệu, RAG, tóm tắt và kiểm tra quyền AI | Trợ lý có nguồn và bộ đánh giá |
| Tháng 6 | Dashboard, kiểm thử, triển khai, đánh giá tổng thể và hoàn thiện báo cáo | Demo ổn định, tài liệu và kịch bản bảo vệ |

### Ưu tiên

- **Bắt buộc:** xác thực và phân quyền; luồng xử lý sự cố; phân công; trao đổi theo phiếu; ghi nhận chi phí/nguồn chi; lịch sử; ML phân loại; RAG có nguồn; đánh giá thực nghiệm.
- **Nên có:** cảnh báo hạn xử lý; gợi ý nhân viên; dashboard; tóm tắt hồ sơ.
- **Mở rộng:** quản lý quỹ, thanh toán online, đối soát, chat riêng/realtime, phát hiện phản ánh trùng, dự báo quá hạn, ước lượng thời gian xử lý, nhận diện ảnh, tích hợp ứng dụng di động.

## 14. Kiểm thử và tiêu chí nghiệm thu

### 14.1. Nghiệp vụ

- Hoàn thành kịch bản từ cư dân gửi phiếu đến xác nhận và đóng.
- Kiểm tra chuyển người phụ trách, chờ vật tư, mở lại và quá hạn.
- Người dùng không xem hoặc thay đổi được dữ liệu ngoài phạm vi.
- Không mất phiếu khi ML/LLM lỗi.
- Trạng thái, phân công và lịch sử nhất quán khi có thao tác đồng thời.
- Ghi nhận được chi phí, nguồn chi, căn cứ và người xác nhận; không tạo nghĩa vụ thanh toán tự động hoặc lộ chứng từ nội bộ cho cư dân.

### 14.2. ML

- Có dữ liệu được mô tả nguồn, quy tắc gán nhãn và cách chia tập.
- Có mô hình cơ sở và ít nhất hai phương án phân loại để so sánh.
- Báo cáo Macro-F1, kết quả từng lớp và ví dụ dự đoán sai.
- Không có rò rỉ dữ liệu giữa train và test.
- Dự đoán tại dịch vụ khớp với pipeline trong notebook trên bộ mẫu kiểm tra.
- Chỉ tiêu định lượng được thống nhất sau đánh giá cơ sở; không ghi kết quả kỳ vọng thành kết quả đã đạt.

### 14.3. RAG và LLM

- Câu trả lời có nguồn thực sự hỗ trợ nội dung.
- Không truy hồi tài liệu ngoài quyền người dùng.
- Có xử lý câu hỏi thiếu căn cứ, ngoài phạm vi và nội dung chèn chỉ dẫn độc hại.
- Đo và báo cáo độ trễ, chi phí, lỗi và chất lượng trên bộ câu hỏi cố định.
- Tóm tắt không tự bổ sung các sự kiện không có trong hồ sơ.

### 14.4. Triển khai

- Có hướng dẫn cấu hình môi trường, migration và dữ liệu demo.
- Có health check cho web và dịch vụ ML.
- Có thể sao lưu và phục hồi dữ liệu thử nghiệm.
- Không chứa secret trong Git hoặc bundle phía trình duyệt.

## 15. Sản phẩm bàn giao

1. Mã nguồn Next.js frontend, NestJS backend và dịch vụ ML/worker.
2. Schema, migration và dữ liệu demo đã ẩn danh.
3. Notebook Colab và hướng dẫn tái lập huấn luyện.
4. Pipeline mô hình, metadata và báo cáo đánh giá.
5. Bộ tài liệu RAG được phép sử dụng và bộ câu hỏi đánh giá.
6. Tài liệu yêu cầu, use case, ERD, kiến trúc và đặc tả API.
7. Cấu hình triển khai, hướng dẫn cài đặt và vận hành.
8. Báo cáo đồ án, slide và kịch bản demo.

## 16. Rủi ro và hướng xử lý

| Rủi ro | Hướng xử lý |
|---|---|
| Thiếu dữ liệu sự cố thật | Khảo sát sớm; dùng dữ liệu mô phỏng có công bố giới hạn; có tập đánh giá độc lập |
| Nhãn không nhất quán | Có hướng dẫn gán nhãn và bước rà soát bất đồng |
| Mô hình sai với câu ngắn hoặc nhiều vấn đề | Cho phép sửa nhãn, duyệt thủ công và tách phiếu |
| Colab ngắt phiên | Lưu checkpoint/artifact; giữ notebook và phiên bản thư viện |
| LLM bịa thông tin | Truy hồi có nguồn, kiểm tra trích dẫn và từ chối khi thiếu căn cứ |
| Chi phí LLM tăng | Giới hạn ngữ cảnh, số lượt gọi, theo dõi token và quota |
| Trễ tiến độ | Ưu tiên luồng nghiệp vụ và hai chức năng AI chính trước phần mở rộng |

## 17. Tài liệu kỹ thuật tham khảo

- [Next.js App Router](https://nextjs.org/docs/app)
- [NestJS Documentation](https://docs.nestjs.com/)
- [NestJS Guards](https://docs.nestjs.com/guards)
- [NestJS Task Scheduling](https://docs.nestjs.com/techniques/task-scheduling)
- [Google Colab FAQ](https://research.google.com/colaboratory/faq.html)
- [scikit-learn: F1 score](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.f1_score.html)
- [pgvector](https://github.com/pgvector/pgvector)
- [OWASP: RAG Security](https://cheatsheetseries.owasp.org/cheatsheets/RAG_Security_Cheat_Sheet.html)
- [OWASP: LLM Prompt Injection Prevention](https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html)
