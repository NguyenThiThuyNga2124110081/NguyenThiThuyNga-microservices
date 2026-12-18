# HỆ THỐNG QUẢN LÝ PHÒNG KHÁM VÀ QUẦY THUỐC — MEDICARE

- **Sinh viên thực hiện:** Nguyễn Thị Thúy Nga
- **Mã số sinh viên:** `2124110081`
- **STT:** `15`
- **Học phần:** Lập trình Web 3 – Spring Boot & Microservices
- **Theo dõi tiến độ chi tiết:** Xem [CHECKLIST.md](./CHECKLIST.md)
- **Tài liệu thiết kế & kiến trúc (V2):** [15_NguyenThiThuyNga_MS_V2.docx](./15_NguyenThiThuyNga_MS_V2.docx)

---

## 1. Cấu trúc thư mục đồ án

```text
NguyenThiThuyNga-microservices/
├── backend/
│   ├── patient-service/      # Service 1: Bệnh nhân, liên hệ, BHYT & lịch sử khám (MySQL - Port 8081)
│   ├── appointment-service/  # Service 2: Đặt lịch hẹn, RestClient & RabbitMQ Producer (SQL Server - Port 8082)
│   ├── doctor-service/       # Service 3: Bác sĩ, chuyên khoa, ca trực, dịch vụ & nhân viên (MySQL - Port 8083)
│   ├── examination-service/  # Service 4: Khám bệnh, hồ sơ bệnh án & kê đơn thuốc (MySQL - Port 8084)
│   ├── pharmacy-service/     # Service 5: Quầy thuốc, nhập/xuất lô & cấp phát FEFO (MySQL - Port 8085)
│   └── billing-service/      # Service 6: Hóa đơn khám/thuốc, BHYT, thanh toán & thống kê (MySQL - Port 8086)
├── frontend/                 # Giao diện ReactJS + Vite (Client & Admin - Port 5173)
├── database/                 # Script SQL khởi tạo & dữ liệu mẫu cho 6 Database (01..06)
├── docs/                     # Tài liệu phân tích, sơ đồ kiến trúc V2 & kiểm thử hệ thống
├── 15_NguyenThiThuyNga_MS_V2.docx
├── CHECKLIST.md              # Checklist các chức năng đã hoàn thành & chưa hoàn thành
└── README.md
```

---

## 2. Danh sách 6 Business Microservices & Công nghệ sử dụng

- **Patient Service (`Port 8081`, MySQL `patient_db`):** Quản lý hồ sơ bệnh nhân, liên hệ khẩn cấp, địa chỉ, tiền sử bệnh lý và thẻ bảo hiểm y tế; lắng nghe RabbitMQ để ghi nhận lịch sử đặt lịch và nhắc lịch khám.
- **Appointment Service (`Port 8082`, SQL Server `appointment_db`):** Quản lý đặt lịch khám, chi tiết dịch vụ, ghi chú và lịch sử thay đổi trạng thái; gọi RestClient kiểm tra bệnh nhân/bác sĩ/ca trực, phát sự kiện RabbitMQ và chạy `@Scheduled` nhắc lịch khám.
- **Doctor / Employee Service (`Port 8083`, MySQL `doctor_db`):** Quản lý chuyên khoa, thông tin bác sĩ, lịch trực/ca khám (giữ & trả slot), dịch vụ y tế và nhân viên phòng khám.
- **Examination Service (`Port 8084`, MySQL `examination_db`):** Quản lý phiếu khám bệnh, chẩn đoán, hồ sơ bệnh án và đơn thuốc; gọi RestClient xác thực bệnh nhân/bác sĩ/lịch hẹn/tồn kho thuốc và phát sự kiện hoàn thành khám + đơn thuốc mới qua RabbitMQ.
- **Pharmacy Service (`Port 8085`, MySQL `pharmacy_db`):** Quản lý thuốc, danh mục, đơn vị tính, nhà sản xuất, nhà cung cấp, lô thuốc, nhập/xuất kho và cấp phát theo đơn chuẩn **FEFO**; chạy `@Scheduled` cảnh báo thuốc sắp hết hàng/hết hạn qua RabbitMQ.
- **Billing Service (`Port 8086`, MySQL `billing_db`):** Quản lý hóa đơn khám bệnh, hóa đơn thuốc (tự động áp dụng BHYT), xác nhận thanh toán, lịch sử giao dịch và thống kê doanh thu; chạy `@Scheduled` tổng hợp doanh thu cuối ngày.
- **Công nghệ sử dụng:** Java, Spring Boot, Spring Data JPA, Jakarta Bean Validation, RestClient, RabbitMQ (Spring AMQP + DLQ), `@Async` & `@Scheduled`, SLF4J/Logback, ReactJS, Vite, Axios, React Router, MySQL, Microsoft SQL Server.

---

## 3. Luồng liên kết & Quy trình nghiệp vụ chính (Giai đoạn 1)

- **Giao tiếp đồng bộ (REST — RestClient):**
  - `appointment-service (8082)` → `patient-service (8081)` & `doctor-service (8083)`: kiểm tra bệnh nhân, bác sĩ, giữ/trả slot ca trực.
  - `examination-service (8084)` → `patient-service (8081)`, `appointment-service (8082)`, `doctor-service (8083)`, `pharmacy-service (8085)`: kiểm tra hồ sơ, đồng bộ trạng thái lịch hẹn và kiểm tra tồn kho thuốc khi kê đơn.
  - `pharmacy-service (8085)` → `examination-service (8084)`: đọc chi tiết đơn thuốc và cập nhật trạng thái đã cấp phát (`DISPENSED`).
  - `billing-service (8086)` → `patient-service (8081)`, `examination-service (8084)`, `pharmacy-service (8085)`: kiểm tra thông tin BHYT, phiếu khám và phiếu xuất thuốc.
- **Giao tiếp bất đồng bộ (Message Broker — RabbitMQ):**
  - `appointment-service` → `clinic.appointment.exchange` (`appointment.created`, `appointment.reminder`) → `patient-service` (lưu lịch sử & nhắc lịch, chống trùng lặp + DLQ).
  - `examination-service` → `clinic.examination.exchange` (`prescription.created`, `examination.completed`) → `pharmacy-service` & `billing-service`.
  - `pharmacy-service` → `clinic.pharmacy.exchange` (`medicine.dispensed`, `pharmacy.stock.alert`) → `billing-service` & cảnh báo kho.
  - `billing-service` → `clinic.billing.exchange` (`payment.completed`, `billing.daily.summary`).
- **Quy trình End-to-End đã hoàn thiện:**
  `Đặt lịch khám (Client/Admin)` → `Xác nhận & Tiếp nhận (CHECKED_IN)` → `Khám bệnh & Kê đơn (COMPLETED)` → `Cấp phát thuốc FEFO (DISPENSED)` → `Lập hóa đơn & Thanh toán BHYT (PAID)`.

---

## 4. Hướng dẫn chạy nhanh

1. Bật sẵn **MySQL** (XAMPP cổng `3306`), **SQL Server** (cổng `1433`) và **RabbitMQ** (cổng `5672` / Management `15672`).
2. Import các file SQL dữ liệu mẫu trong `database/` (`01`..`06`) và cấu hình file `.env` từ `.env.example` tại mỗi service.
3. Khởi động 6 Microservices Backend trong từng thư mục `backend/<service>`:
   ```powershell
   .\mvnw.cmd spring-boot:run
   ```
4. Chạy Frontend:
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```
5. Truy cập trình duyệt:
   - **Trang Khách hàng:** `http://localhost:5173`
   - **Trang Quản trị:** `http://localhost:5173/admin`
