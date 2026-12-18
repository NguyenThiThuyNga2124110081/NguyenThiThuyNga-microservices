# CHECKLIST TIẾN ĐỘ DỰ ÁN — HỆ THỐNG QUẢN LÝ PHÒNG KHÁM VÀ QUẦY THUỐC (MEDICARE)

**Sinh viên thực hiện:** Nguyễn Thị Thúy Nga  
**MSSV:** 2124110081  
**STT:** 15  
**Học phần:** Lập trình Web 3 – Spring Boot & Microservices  
**Giai đoạn hiện tại:** Hoàn thiện Giai đoạn 1 (Chuẩn bị chuyển sang Giai đoạn 2)

---

## 1. Đối chiếu 5 yêu cầu tối thiểu Giai đoạn 1

- [x] **Yêu cầu 1:** Hoàn thành chức năng CRUD cho từng Microservice (đã hoàn thành **6/6** Microservice trên 2 hệ quản trị CSDL MySQL & SQL Server, vượt mức tối thiểu 2 Microservice).
- [x] **Yêu cầu 2:** Có nghiệp vụ gọi API giữa các Microservice (`RestClient` đồng bộ có timeout & xử lý lỗi `404`/`502`/`503` giữa `Appointment`, `Examination`, `Pharmacy`, `Billing`).
- [x] **Yêu cầu 3:** Áp dụng Message Broker (**RabbitMQ**) vào các nghiệp vụ bất đồng bộ (đồng bộ lịch sử đặt lịch, hoàn thành khám bệnh, thông báo đơn thuốc mới, cấp phát thuốc tạo hóa đơn, thanh toán và 3 tác vụ định kỳ `@Scheduled`, kèm DLQ + chống xử lý trùng).
- [x] **Yêu cầu 4:** Xây dựng giao diện Frontend (ReactJS + Vite) đáp ứng đầy đủ các chức năng nghiệp vụ cho cả Khách hàng (Client) và Quản trị viên (Admin), kèm tài khoản giả lập tập trung (`authService.js`).
- [x] **Yêu cầu 5:** Lập Checklist theo dõi tiến độ các chức năng đã hoàn thành và chưa hoàn thành.

---

## 2. Chi tiết các chức năng ĐÃ HOÀN THÀNH (Giai đoạn 1)

### A. Backend — 6 Microservices (Spring Boot)
- [x] **Patient Service (`8081` — MySQL `patient_db`)**
  - [x] CRUD & tìm kiếm phân trang Bệnh nhân (`/api/patients`)
  - [x] CRUD Liên hệ khẩn cấp (`/api/patient-contacts`) & Địa chỉ bệnh nhân (`/api/patient-addresses`)
  - [x] CRUD Tiền sử bệnh lý (`/api/patient-medical-histories`) & Thẻ bảo hiểm y tế BHYT (`/api/patient-insurances`)
  - [x] Quản lý lịch sử đồng bộ đặt lịch (`/api/patient-appointment-histories`)
  - [x] Consumer RabbitMQ (`AppointmentHistoryConsumer`, `AppointmentReminderConsumer`) kèm cơ chế chống xử lý trùng lặp và DLQ
- [x] **Appointment Service (`8082` — SQL Server `appointment_db`)**
  - [x] CRUD, tìm kiếm phân trang, xác nhận / tiếp nhận / hủy lịch hẹn theo quy trình trạng thái (`/api/appointments`)
  - [x] CRUD Chi tiết dịch vụ lịch hẹn (`/api/appointment-details`), Ghi chú (`/api/appointment-notes`) và Lịch sử trạng thái (`/api/appointment-status-histories`)
  - [x] Gọi `RestClient` sang `patient-service` và `doctor-service` kiểm tra bệnh nhân, bác sĩ, giữ/trả slot ca trực
  - [x] Producer RabbitMQ (`AppointmentHistoryProducer`), API demo `@Async`/RabbitMQ (`/api/demo`) và `@Scheduled` nhắc lịch khám (`AppointmentReminderScheduler`)
- [x] **Doctor / Employee Service (`8083` — MySQL `doctor_db`)**
  - [x] CRUD Chuyên khoa (`/api/specialties`) & kiểm tra ràng buộc xóa
  - [x] CRUD & tìm kiếm phân trang Bác sĩ (`/api/doctors`)
  - [x] CRUD Ca trực / Lịch làm việc bác sĩ (`/api/doctor-schedules`), chặn trùng ca và cập nhật số lượng đã đặt
  - [x] CRUD & phân trang Dịch vụ y tế (`/api/medical-services`)
  - [x] CRUD & phân trang Nhân viên & Chức vụ (`/api/employees`)
- [x] **Examination Service (`8084` — MySQL `examination_db`)**
  - [x] CRUD & phân trang Phiếu khám bệnh (`/api/examinations`), tự động đồng bộ trạng thái lịch hẹn (`CHECKED_IN` / `COMPLETED`)
  - [x] CRUD & phân trang Hồ sơ bệnh án (`/api/medical-records`), Chẩn đoán (`/api/diagnoses`), Ghi chú khám (`/api/examination-notes`)
  - [x] CRUD & phân trang Đơn thuốc (`/api/prescriptions`), kiểm tra thuốc & tồn kho qua `PharmacyClient`
  - [x] Producer RabbitMQ phát sự kiện `examination.completed` và `prescription.created` sau khi commit transaction
- [x] **Pharmacy Service (`8085` — MySQL `pharmacy_db`)**
  - [x] CRUD & phân trang Thuốc (`/api/medicines`), Danh mục (`/api/medicine-categories`), Đơn vị (`/api/medicine-units`), Nhà sản xuất (`/api/manufacturers`), Nhà cung cấp (`/api/suppliers`)
  - [x] Quản lý Lô thuốc (`/api/medicine-batches`), Nhập kho (`/api/medicine-imports`), Xuất kho (`/api/stock-exports`), Lịch sử giao dịch (`/api/inventory-transactions`)
  - [x] Cấp phát thuốc theo đơn chuẩn **FEFO** (`/api/medicine-dispenses`), chặn vượt tồn/hết hạn/cấp phát trùng đơn và gọi `ExaminationClient` đánh dấu `DISPENSED`
  - [x] Consumer `PrescriptionEventConsumer` (chống trùng lặp), Producer `PharmacyEventProducer` (`medicine.dispensed`) và `@Scheduled` cảnh báo thuốc sắp hết hàng/hết hạn (`PharmacyAlertScheduler`)
- [x] **Billing Service (`8086` — MySQL `billing_db`)**
  - [x] CRUD, phân trang & thống kê doanh thu Hóa đơn khám/thuốc (`/api/invoices`), tự động khấu trừ BHYT qua `PatientClient`
  - [x] Xác nhận thanh toán, lưu giao dịch & lịch sử trạng thái (`/api/payments`), quản lý Phương thức thanh toán (`/api/payment-methods`)
  - [x] Consumer `BillingEventConsumer` tự động lập hóa đơn nháp từ `examination.completed` & `medicine.dispensed` (chống tạo trùng) và `@Scheduled` tổng hợp doanh thu cuối ngày (`DailyRevenueScheduler`)

### B. Giao tiếp liên Microservice, Message Broker & Chất lượng API
- [x] **Synchronous `RestClient`:** `Appointment → Patient/Doctor`; `Examination → Patient/Appointment/Doctor/Pharmacy`; `Pharmacy → Examination`; `Billing → Patient/Examination/Pharmacy`.
- [x] **Asynchronous RabbitMQ:** `clinic.appointment.exchange`, `clinic.examination.exchange`, `clinic.pharmacy.exchange`, `clinic.billing.exchange` kèm Dead Letter Exchange/Queue (`DLX`/`DLQ`), JSON Message Converter và chống xử lý trùng lặp.
- [x] **Chuẩn hóa API & Logging:** Record DTO, Bean Validation tiếng Việt, `GlobalExceptionHandler` không rò rỉ thông tin nhạy cảm ở HTTP 500, SLF4J/Logback ghi log `logs/<service>.log` và bảo mật `.env` qua `.gitignore`.

### C. Frontend — ReactJS + Vite (`5173`)
- [x] **Giao diện Khách hàng (Client):**
  - [x] Trang chủ Medical Premium (`HomePage`), Giới thiệu (`AboutPage`), Liên hệ (`ContactPage`)
  - [x] Danh sách & chi tiết Chuyên khoa (`SpecialtiesPage`, `SpecialtyDetailPage`)
  - [x] Danh sách & chi tiết Bác sĩ kèm ca trực (`DoctorsPage`, `DoctorDetailPage`)
  - [x] Danh sách & chi tiết Dịch vụ y tế (`ServicesPage`, `ServiceDetailPage`)
  - [x] Trang Quầy thuốc công khai (`PharmacyPage`)
  - [x] Đặt lịch khám nhiều bước (`BookingPage`) & trang xác nhận thành công (`BookingSuccessPage`)
  - [x] Tra cứu, đổi/hủy lịch hẹn (`MyAppointmentsPage`) & Hồ sơ khám, đơn thuốc, hóa đơn, thanh toán mô phỏng (`PatientRecordsPage`)
- [x] **Giao diện Quản trị (Admin):**
  - [x] Tài khoản giả lập tập trung (`src/services/authService.js`) cho phép chuyển vai trò kiểm thử (`Admin`, `Bác sĩ`, `Dược sĩ`, `Lễ tân`, `Thu ngân`, `Bệnh nhân`)
  - [x] Dashboard tổng quan thống kê dữ liệu thật từ 6 Microservices (`DashboardPage`)
  - [x] Đầy đủ các trang CRUD & nghiệp vụ chuyên biệt: Bệnh nhân, Liên hệ & Địa chỉ, Tiền sử bệnh, Lịch sử đồng bộ khám, Chuyên khoa, Bác sĩ, Ca trực, Dịch vụ, Nhân viên, Lịch hẹn (kèm chi tiết/ghi chú/lịch sử), Khám bệnh & Kê đơn, Quầy thuốc & Kho FEFO, Hóa đơn & Thanh toán, Báo cáo thống kê
  - [x] Nút chuyển bước liền mạch End-to-End từ Lịch hẹn → Khám bệnh → Cấp phát thuốc → Hóa đơn & Thanh toán, giao diện Responsive trên Mobile/Tablet

---

## 3. Các chức năng CHƯA HOÀN THÀNH (Dự kiến triển khai Giai đoạn 2)

### A. Kiến trúc hệ thống & Hạ tầng Microservices
- [ ] **API Gateway** (Spring Cloud Gateway) để tập trung toàn bộ request qua một cổng duy nhất thay vì gọi trực tiếp từng port `8081–8086`.
- [ ] **Service Discovery** (Netflix Eureka Server) để các service tự đăng ký và tìm nhau theo tên thay vì cấu hình URL từng service qua biến môi trường.
- [ ] **Docker & Docker Compose** để đóng gói 6 Microservices + MySQL + SQL Server + RabbitMQ + Frontend chạy đồng bộ bằng một lệnh.

### B. Nghiệp vụ Backend cần hoàn thiện thêm
- [ ] **Xác thực & Phân quyền thực ở Backend (Auth Service / Spring Security / JWT):** Hiện đăng nhập mới dùng Mock Authentication phía Frontend (`authService.js`), chưa có Auth Service, token JWT và bảo vệ endpoint theo vai trò ở Backend.
- [ ] **Thanh toán trực tuyến thực tế (VNPay / MoMo):** Hiện mới hỗ trợ xác nhận thanh toán tại quầy và thanh toán mô phỏng trên giao diện.
- [ ] **Gửi Email / SMS thực tế cho bệnh nhân:** Hiện nhắc lịch khám và xác nhận lịch mới dừng ở mức đẩy Message RabbitMQ và ghi nhận log hệ thống, chưa tích hợp SMTP / SMS Gateway thật.
- [ ] **Xuất báo cáo & in hóa đơn/đơn thuốc PDF chuyên sâu:** Hiện mới hiển thị thống kê trên giao diện và in trình duyệt, chưa xuất file Excel/PDF báo cáo doanh thu hoặc đơn thuốc từ Backend.
