# MediCare – Hệ Thống Quản Lý Phòng Khám Và Quầy Thuốc (Microservices)

**Sinh viên thực hiện:** Nguyễn Thị Thúy Nga  
**MSSV:** 2124110081  
**Học phần:** Lập trình Web 3 – Spring Boot & Microservices (Lab 01 – Lab 04)

---

## 1. Giới thiệu đề tài & Mục tiêu hệ thống

**MediCare** là hệ thống quản lý phòng khám đa khoa kết hợp quầy thuốc được xây dựng theo kiến trúc **Microservices**, tách biệt độc lập cơ sở dữ liệu theo từng nghiệp vụ nhưng giao tiếp chặt chẽ qua **RESTful API (`RestClient` đồng bộ)** và **Message Broker (`RabbitMQ` bất đồng bộ)**.

Mục tiêu hệ thống:
- Tin học hóa toàn bộ quy trình phòng khám: tiếp nhận hồ sơ bệnh nhân, quản lý chuyên khoa/bác sĩ/ca trực, đặt lịch khám trực tuyến, tiếp nhận & khám bệnh, kê đơn thuốc, quản lý kho dược theo nguyên tắc **FEFO (First Expired, First Out)**, cấp phát thuốc và lập hóa đơn thanh toán.
- Minh họa rõ ràng giao tiếp đồng bộ (`RestClient`) và bất đồng bộ (`@Async`, `RabbitMQ`, Dead Letter Queue - DLQ, chống xử lý trùng Message - Idempotency).
- Cung cấp giao diện **Medical Premium** đồng bộ cho cả **Admin (Quản trị)** và **Client (Bệnh nhân)** trên cùng một ứng dụng ReactJS.

---

## 2. Công nghệ sử dụng

| Thành phần | Công nghệ / Phiên bản |
|---|---|
| Backend | Java 21, Spring Boot 4.1.2, Spring Data JPA, Spring Validation, Spring AMQP, RestClient |
| Database | MySQL 8.x (5 databases) & Microsoft SQL Server (1 database) |
| Message Broker | RabbitMQ 4.x & Erlang OTP 27 |
| Frontend | ReactJS, Vite, React Router, Axios, Lucide React |
| Kiểm thử API | Postman / Newman (Collection & Environment v2.1) |

---

## 3. Kiến trúc 6 Business Microservices

```mermaid
flowchart LR
    UI["Frontend ReactJS (5173)"] --> PS["Patient Service (8081)<br/>MySQL: patient_db"]
    UI --> AS["Appointment Service (8082)<br/>SQL Server: appointment_db"]
    UI --> DS["Doctor/Employee Service (8083)<br/>MySQL: doctor_db"]
    UI --> ES["Examination Service (8084)<br/>MySQL: examination_db"]
    UI --> PH["Pharmacy Service (8085)<br/>MySQL: pharmacy_db"]
    UI --> BS["Billing Service (8086)<br/>MySQL: billing_db"]

    AS -- "RestClient" --> PS
    AS -- "RestClient" --> DS
    AS -. "RabbitMQ (appointment.created)" .-> PS

    ES -- "RestClient" --> PS
    ES -- "RestClient" --> AS
    ES -- "RestClient" --> DS
    ES -- "RestClient" --> PH
    PH -- "RestClient" --> ES

    ES -. "RabbitMQ (prescription.created)" .-> PH
    ES -. "RabbitMQ (examination.completed)" .-> BS
    PH -. "RabbitMQ (medicine.dispensed)" .-> BS

    BS -- "RestClient" --> PS
    BS -- "RestClient" --> ES
    BS -- "RestClient" --> PH
```

### Danh sách Port & Cơ sở dữ liệu

| STT | Service | Thư mục mã nguồn | Port | CSDL | Tên Database |
|---|---|---|---|---|---|
| 1 | Patient Service | `backend/patient-service` | `8081` | MySQL | `patient_db` |
| 2 | Appointment Service | `backend/appointment-service` | `8082` | SQL Server | `appointment_db` |
| 3 | Doctor / Employee Service | `backend/doctor-service` | `8083` | MySQL | `doctor_db` |
| 4 | Examination Service | `backend/examination-service` | `8084` | MySQL | `examination_db` |
| 5 | Pharmacy Service | `backend/pharmacy-service` | `8085` | MySQL | `pharmacy_db` |
| 6 | Billing Service | `backend/billing-service` | `8086` | MySQL | `billing_db` |
| 7 | Frontend ReactJS | `frontend` | `5173` | — | SPA Client & Admin |

---

## 4. Biến môi trường & Bảo mật cấu hình

Mỗi Service đều có file `.env.example` (lưu mẫu cấu hình không chứa mật khẩu thật) và `.env` (được loại trừ bởi `.gitignore` không đẩy lên GitHub).

Các biến môi trường chính:
- `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_DATABASE`, `MYSQL_USERNAME`, `MYSQL_PASSWORD`
- `SQLSERVER_HOST`, `SQLSERVER_PORT`, `SQLSERVER_DATABASE`, `SQLSERVER_USERNAME`, `SQLSERVER_PASSWORD`
- `RABBITMQ_HOST`, `RABBITMQ_PORT`, `RABBITMQ_USERNAME`, `RABBITMQ_PASSWORD`
- `SERVICES_PATIENT_URL`, `SERVICES_APPOINTMENT_URL`, `SERVICES_DOCTOR_URL`, `SERVICES_EXAMINATION_URL`, `SERVICES_PHARMACY_URL`
- `CORS_ALLOWED_ORIGINS=http://localhost:5173`
- Frontend (`frontend/.env`): `VITE_PATIENT_API_URL`, `VITE_APPOINTMENT_API_URL`, `VITE_DOCTOR_API_URL`, `VITE_EXAMINATION_API_URL`, `VITE_PHARMACY_API_URL`, `VITE_BILLING_API_URL`

---

## 5. Hướng dẫn cài đặt & Khởi chạy hệ thống

### 5.1. Yêu cầu môi trường
1. **JDK 21** (kiểm tra `java -version`).
2. **MySQL Server** chạy tại `localhost:3306`.
3. **SQL Server** chạy tại `localhost:1433` (bật TCP/IP & SQL Server Authentication `sa`).
4. **RabbitMQ Server + Erlang OTP** chạy tại cổng AMQP `5672` và Management UI `15672` (`http://localhost:15672`, tài khoản mặc định `guest / guest`).
5. **Node.js 18+ / npm**.

### 5.2. Tạo Database & Import dữ liệu mẫu
Các script SQL đều được thiết kế an toàn (**không `DROP DATABASE`**, sử dụng `INSERT IGNORE` / `ON DUPLICATE KEY UPDATE`):
- MySQL: chạy tuần tự các file:
  - `database/01_patient_db_sample_data.sql`
  - `database/03_doctor_db_sample_data.sql`
  - `database/04_examination_db_sample_data.sql`
  - `database/05_pharmacy_db_sample_data.sql`
  - `database/06_billing_db_sample_data.sql`
- SQL Server: chạy file `database/02_appointment_db_sample_data.sql` trong SSMS hoặc `sqlcmd`.

### 5.3. Cấu hình `.env` và chạy từng Microservice
Sao chép `.env.example` thành `.env` tại từng thư mục service và cập nhật mật khẩu DB cục bộ, sau đó chạy từng terminal:

```powershell
# Terminal 1 - Patient Service (8081)
cd backend\patient-service
.\mvnw.cmd spring-boot:run

# Terminal 2 - Doctor / Employee Service (8083)
cd backend\doctor-service
.\mvnw.cmd spring-boot:run

# Terminal 3 - Appointment Service (8082)
cd backend\appointment-service
.\mvnw.cmd spring-boot:run

# Terminal 4 - Examination Service (8084)
cd backend\examination-service
.\mvnw.cmd spring-boot:run

# Terminal 5 - Pharmacy Service (8085)
cd backend\pharmacy-service
.\mvnw.cmd spring-boot:run

# Terminal 6 - Billing Service (8086)
cd backend\billing-service
.\mvnw.cmd spring-boot:run
```

### 5.4. Khởi chạy Frontend ReactJS

```powershell
cd frontend
copy .env.example .env
npm install
npm run dev
```
Truy cập trình duyệt:
- **Client:** `http://localhost:5173/`
- **Admin:** `http://localhost:5173/admin`

---

## 6. Hướng dẫn kiểm thử Postman, Newman & RabbitMQ

### 6.1. Import Postman
1. Mở Postman → **Import**.
2. Chọn 2 file trong thư mục `postman/`:
   - `postman/MediCare_Microservices.postman_collection.json`
   - `postman/MediCare_Local.postman_environment.json`
3. Chọn Environment **MediCare Local** ở góc phải trên và thực hiện các thư mục test: CRUD, RestClient (`404`/`503`/`502`), Lab 04 `@Async` (`/api/demo/order/sync`, `/async`, `/rabbitmq`), RabbitMQ String/JSON/DLQ, và các quy trình liên Microservices.

### 6.2. Chạy Newman CLI (tùy chọn)
```powershell
npx newman run postman/MediCare_Microservices.postman_collection.json -e postman/MediCare_Local.postman_environment.json --reporters cli,html,json --reporter-html-export postman/newman-report.html --reporter-json-export postman/newman-report.json
```

### 6.3. Kiểm tra RabbitMQ Management UI
Truy cập `http://localhost:15672` (`guest`/`guest`) → mục **Exchanges** & **Queues**:
- `email.queue` (Lab 04 Email thông báo)
- `demo.string.queue` (Lab 04 Câu C String)
- `patient.appointment.history.queue` + `patient.appointment.history.dlq`
- `pharmacy.prescription.queue` + `pharmacy.prescription.dlq`
- `billing.examination.queue` + `billing.examination.dlq`
- `billing.pharmacy.queue` + `billing.pharmacy.dlq`

---

## 7. Xử lý các lỗi thường gặp

| Hiện tượng | Nguyên nhân | Cách khắc phục |
|---|---|---|
| `HTTP 503 Không thể kết nối đến Service phụ thuộc` | Service đích chưa khởi động hoặc sai URL/Port trong `.env` | Kiểm tra tất cả 6 service đã chạy đúng cổng `8081`–`8086` |
| `Access denied for user 'root'@'localhost'` | Sai `MYSQL_PASSWORD` | Cập nhật đúng `MYSQL_PASSWORD` trong `.env` của từng service |
| Lỗi kết nối SQL Server cổng `1433` | Chưa bật TCP/IP hoặc sai `SQLSERVER_PASSWORD` | Mở SQL Server Configuration Manager bật TCP/IP `1433` và cập nhật `.env` |
| RabbitMQ `Connection refused: 5672` | Dịch vụ Windows RabbitMQ chưa chạy | Chạy `rabbitmq-service start` với quyền Administrator |
| CORS blocked trên trình duyệt | Frontend chạy khác port `5173` | Kiểm tra `CORS_ALLOWED_ORIGINS` trong `.env` và `application.properties` |

---

## 8. Phạm vi hiện tại & Giai đoạn phát triển tiếp theo

- **Đã triển khai:** Toàn bộ 6 Business Microservices (`Patient`, `Appointment`, `Doctor/Employee`, `Examination`, `Pharmacy`, `Billing`), Giao tiếp đồng bộ `RestClient`, Bất đồng bộ `@Async` & `RabbitMQ` (+ DLQ + Idempotency), giao diện **Admin** & **Client** đầy đủ trên dữ liệu API thật, Postman Collection & SQL seed.
- **Ngoài phạm vi Lab 03–04 (giai đoạn tiếp theo):** Đăng ký tài khoản, Đăng nhập, JWT Authentication, Spring Security phân quyền RBAC chi tiết, API Gateway, Eureka Discovery.
