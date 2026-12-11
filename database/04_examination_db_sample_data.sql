-- ========================================================
-- DỮ LIỆU MẪU CHO EXAMINATION SERVICE (MySQL - examination_db)
-- Đề tài: Quản lý phòng khám và quầy thuốc - MediCare
-- Không DROP dữ liệu cũ, an toàn khi chạy lại (INSERT IGNORE)
-- ========================================================

CREATE DATABASE IF NOT EXISTS `examination_db` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `examination_db`;
SET NAMES 'utf8mb4';

CREATE TABLE IF NOT EXISTS `examinations` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `appointment_id` BIGINT UNIQUE,
    `patient_id` BIGINT NOT NULL,
    `patient_name` VARCHAR(150) NOT NULL,
    `doctor_id` BIGINT NOT NULL,
    `doctor_name` VARCHAR(150) NOT NULL,
    `department` VARCHAR(100),
    `examination_date` DATETIME(6) NOT NULL,
    `symptoms` VARCHAR(600),
    `diagnosis` VARCHAR(500),
    `conclusion` VARCHAR(600),
    `treatment_plan` VARCHAR(600),
    `consultation_fee` DECIMAL(15,2) DEFAULT 0.00,
    `status` VARCHAR(30) NOT NULL DEFAULT 'IN_PROGRESS',
    `created_at` DATETIME(6) NOT NULL,
    `updated_at` DATETIME(6) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `medical_records` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `record_code` VARCHAR(40) NOT NULL UNIQUE,
    `patient_id` BIGINT NOT NULL,
    `patient_name` VARCHAR(150) NOT NULL,
    `examination_id` BIGINT,
    `chief_complaint` VARCHAR(400),
    `vital_signs` VARCHAR(300),
    `summary` VARCHAR(1000) NOT NULL,
    `recommendations` VARCHAR(600),
    `follow_up_date` DATE,
    `created_at` DATETIME(6) NOT NULL,
    `updated_at` DATETIME(6) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `diagnoses` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `examination_id` BIGINT NOT NULL,
    `icd_code` VARCHAR(30),
    `disease_name` VARCHAR(250) NOT NULL,
    `diagnosis_type` VARCHAR(30) NOT NULL DEFAULT 'PRIMARY',
    `notes` VARCHAR(500),
    `created_at` DATETIME(6) NOT NULL,
    CONSTRAINT `fk_diag_exam` FOREIGN KEY (`examination_id`) REFERENCES `examinations`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `prescriptions` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `examination_id` BIGINT NOT NULL,
    `patient_id` BIGINT NOT NULL,
    `patient_name` VARCHAR(150) NOT NULL,
    `doctor_id` BIGINT NOT NULL,
    `doctor_name` VARCHAR(150) NOT NULL,
    `follow_up_date` DATE,
    `notes` VARCHAR(500),
    `status` VARCHAR(30) NOT NULL DEFAULT 'PENDING_DISPENSE',
    `created_at` DATETIME(6) NOT NULL,
    `updated_at` DATETIME(6) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `prescription_items` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `prescription_id` BIGINT NOT NULL,
    `medicine_id` BIGINT NOT NULL,
    `medicine_name` VARCHAR(200) NOT NULL,
    `unit` VARCHAR(50),
    `quantity` INT NOT NULL,
    `dosage` VARCHAR(150) NOT NULL,
    `usage_instructions` VARCHAR(350),
    `unit_price` DECIMAL(15,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `examination_notes` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `examination_id` BIGINT NOT NULL,
    `author_name` VARCHAR(120) NOT NULL,
    `note_content` VARCHAR(600) NOT NULL,
    `created_at` DATETIME(6) NOT NULL,
    CONSTRAINT `fk_note_exam` FOREIGN KEY (`examination_id`) REFERENCES `examinations`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `examinations`  (`id`, `appointment_id`, `patient_id`, `patient_name`, `doctor_id`, `doctor_name`, `department`, `examination_date`, `symptoms`, `diagnosis`, `conclusion`, `treatment_plan`, `consultation_fee`, `status`, `created_at`, `updated_at`) VALUES
(1, 1, 10, 'Nguyễn Văn An', 1, 'BS.CKII Trần Văn Minh', 'Khoa Tim Mạch', NOW(), 'Tức ngực nhẹ, huyết áp 150/95 mmHg', 'Tăng huyết áp độ 1 (I10)', 'Huyết áp chưa ổn định, cần duy trì thuốc hạ áp hằng ngày', 'Dùng Amlodipine 5mg kết hợp giảm muối và tái khám sau 30 ngày', 300000.00, 'COMPLETED', NOW(), NOW()),
(2, 3, 12, 'Lê Hoàng Cường', 3, 'BS.CKI Phạm Quốc Huy', 'Khoa Tiêu Hóa', NOW(), 'Đau thượng vị âm ỉ, ợ chua sau ăn', 'Viêm dạ dày trào ngược (K21)', 'Niêm mạc dạ dày xung huyết nhẹ', 'Điều trị Omeprazol 20mg và men vi sinh đường ruột 14 ngày', 280000.00, 'COMPLETED', NOW(), NOW()),
(3, 5, 14, 'Hoàng Văn Em', 7, 'PGS.TS Lê Quốc Cường', 'Khoa Nội Tiết', NOW(), 'Khát nước nhiều, kiểm tra đường huyết định kỳ', 'Đái tháo đường type 2 ổn định (E11)', 'Chỉ số HbA1c 6.8%, tiếp tục phác đồ', 'Theo dõi đường huyết mao mạch buổi sáng', 400000.00, 'COMPLETED', NOW(), NOW()),
(4, 10, 19, 'Nguyễn Mai Linh', 5, 'ThS.BS Nguyễn Văn Đạt', 'Khoa Tai Mũi Họng', NOW(), 'Đau họng, nghẹt mũi khi thay đổi thời tiết', 'Viêm mũi họng cấp (J00)', 'Viêm nhẹ niêm mạc mũi họng', 'Uống thuốc hạ sốt khi cần và súc họng nước muối sinh lý', 250000.00, 'COMPLETED', NOW(), NOW()),
(5, NULL, 11, 'Trần Thị Bích', 2, 'ThS.BS Lê Thị Lan', 'Khoa Da Liễu', NOW(), 'Nổi mẩn đỏ ngứa vùng cổ tay', 'Viêm da tiếp xúc dị ứng (L23)', 'Đang theo dõi đáp ứng thuốc kháng histamin', 'Tránh hóa chất tẩy rửa, uống Cetirizin 10mg buổi tối', 250000.00, 'IN_PROGRESS', NOW(), NOW())
ON DUPLICATE KEY UPDATE `appointment_id` = VALUES(`appointment_id`), `patient_id` = VALUES(`patient_id`), `patient_name` = VALUES(`patient_name`), `doctor_id` = VALUES(`doctor_id`), `doctor_name` = VALUES(`doctor_name`), `department` = VALUES(`department`), `examination_date` = VALUES(`examination_date`), `symptoms` = VALUES(`symptoms`), `diagnosis` = VALUES(`diagnosis`), `conclusion` = VALUES(`conclusion`), `treatment_plan` = VALUES(`treatment_plan`), `consultation_fee` = VALUES(`consultation_fee`), `status` = VALUES(`status`), `created_at` = VALUES(`created_at`), `updated_at` = VALUES(`updated_at`);

INSERT INTO `medical_records`  (`id`, `record_code`, `patient_id`, `patient_name`, `examination_id`, `chief_complaint`, `vital_signs`, `summary`, `recommendations`, `follow_up_date`, `created_at`, `updated_at`) VALUES
(1, 'HSBA-2026-001', 10, 'Nguyễn Văn An', 1, 'Khám định kỳ huyết áp', 'HA: 150/95 mmHg, Mạch: 78 l/p, Nhiệt độ: 36.7°C', 'Bệnh nhân tăng huyết áp độ 1, đáp ứng tốt với nhóm chẹn kênh canxi', 'Đo huyết áp sáng chiều, hạn chế đồ mặn', '2027-01-10', NOW(), NOW()),
(2, 'HSBA-2026-002', 12, 'Lê Hoàng Cường', 2, 'Đau thượng vị và ợ chua', 'HA: 120/80 mmHg, Mạch: 74 l/p, Nhiệt độ: 36.6°C', 'Viêm dạ dày trào ngược mức độ nhẹ', 'Ăn đúng giờ, kiêng cay nóng và cà phê', '2026-12-28', NOW(), NOW()),
(3, 'HSBA-2026-003', 14, 'Hoàng Văn Em', 3, 'Theo dõi đường huyết', 'HA: 130/80 mmHg, Đường huyết đói: 6.4 mmol/L', 'Kiểm soát đường huyết đạt mục tiêu điều trị', 'Duy trì chế độ ăn giảm tinh bột và vận động 30 phút/ngày', '2027-01-15', NOW(), NOW())
ON DUPLICATE KEY UPDATE `record_code` = VALUES(`record_code`), `patient_id` = VALUES(`patient_id`), `patient_name` = VALUES(`patient_name`), `examination_id` = VALUES(`examination_id`), `chief_complaint` = VALUES(`chief_complaint`), `vital_signs` = VALUES(`vital_signs`), `summary` = VALUES(`summary`), `recommendations` = VALUES(`recommendations`), `follow_up_date` = VALUES(`follow_up_date`), `created_at` = VALUES(`created_at`), `updated_at` = VALUES(`updated_at`);

INSERT INTO `diagnoses`  (`id`, `examination_id`, `icd_code`, `disease_name`, `diagnosis_type`, `notes`, `created_at`) VALUES
(1, 1, 'I10', 'Tăng huyết áp vô căn (nguyên phát)', 'PRIMARY', 'Theo dõi huyết áp tại nhà', NOW()),
(2, 2, 'K21.9', 'Bệnh trào ngược dạ dày - thực quản', 'PRIMARY', 'Không ghi nhận xuất huyết tiêu hóa', NOW()),
(3, 3, 'E11', 'Đái tháo đường không phụ thuộc insulin', 'PRIMARY', 'HbA1c 6.8%', NOW()),
(4, 4, 'J00', 'Viêm mũi họng cấp (cảm lạnh thông thường)', 'PRIMARY', 'Không sốt cao', NOW())
ON DUPLICATE KEY UPDATE `examination_id` = VALUES(`examination_id`), `icd_code` = VALUES(`icd_code`), `disease_name` = VALUES(`disease_name`), `diagnosis_type` = VALUES(`diagnosis_type`), `notes` = VALUES(`notes`), `created_at` = VALUES(`created_at`);

INSERT INTO `prescriptions`  (`id`, `examination_id`, `patient_id`, `patient_name`, `doctor_id`, `doctor_name`, `follow_up_date`, `notes`, `status`, `created_at`, `updated_at`) VALUES
(1, 1, 10, 'Nguyễn Văn An', 1, 'BS.CKII Trần Văn Minh', '2027-01-10', 'Uống thuốc đều vào buổi sáng', 'DISPENSED', NOW(), NOW()),
(2, 2, 12, 'Lê Hoàng Cường', 3, 'BS.CKI Phạm Quốc Huy', '2026-12-28', 'Uống Omeprazol trước ăn sáng 30 phút', 'DISPENSED', NOW(), NOW()),
(3, 4, 19, 'Nguyễn Mai Linh', 5, 'ThS.BS Nguyễn Văn Đạt', '2026-12-20', 'Đơn chờ cấp phát tại quầy thuốc', 'PENDING_DISPENSE', NOW(), NOW())
ON DUPLICATE KEY UPDATE `examination_id` = VALUES(`examination_id`), `patient_id` = VALUES(`patient_id`), `patient_name` = VALUES(`patient_name`), `doctor_id` = VALUES(`doctor_id`), `doctor_name` = VALUES(`doctor_name`), `follow_up_date` = VALUES(`follow_up_date`), `notes` = VALUES(`notes`), `status` = VALUES(`status`), `created_at` = VALUES(`created_at`), `updated_at` = VALUES(`updated_at`);

INSERT INTO `prescription_items`  (`id`, `prescription_id`, `medicine_id`, `medicine_name`, `unit`, `quantity`, `dosage`, `usage_instructions`, `unit_price`) VALUES
(1, 1, 3, 'Amlodipine 5mg Sanofi', 'Viên', 30, '1 viên/ngày', 'Uống buổi sáng sau ăn', 4500.00),
(2, 1, 6, 'Losartan 50mg AstraZeneca', 'Viên', 10, '1/2 - 1 viên/ngày', 'Uống theo chỉ định theo dõi huyết áp', 7500.00),
(3, 2, 4, 'Omeprazol 20mg DHG', 'Viên', 28, '2 viên/ngày chia 2 lần', 'Uống trước bữa ăn 30 phút', 3500.00),
(4, 2, 7, 'Enterogermina 2 tỷ bào tử', 'Ống', 14, '2 ống/ngày', 'Lắc đều trước khi uống', 9500.00),
(5, 3, 2, 'Augmentin 625mg GSK', 'Viên', 14, '2 viên/ngày chia 2 lần', 'Uống ngay đầu bữa ăn, đủ 7 ngày', 18000.00),
(6, 3, 1, 'Paracetamol 500mg DHG', 'Viên', 10, '1 viên khi sốt >= 38.5°C', 'Mỗi lần cách nhau ít nhất 4-6 giờ', 2500.00)
ON DUPLICATE KEY UPDATE `prescription_id` = VALUES(`prescription_id`), `medicine_id` = VALUES(`medicine_id`), `medicine_name` = VALUES(`medicine_name`), `unit` = VALUES(`unit`), `quantity` = VALUES(`quantity`), `dosage` = VALUES(`dosage`), `usage_instructions` = VALUES(`usage_instructions`), `unit_price` = VALUES(`unit_price`);

INSERT INTO `examination_notes`  (`id`, `examination_id`, `author_name`, `note_content`, `created_at`) VALUES
(1, 1, 'BS.CKII Trần Văn Minh', 'Bệnh nhân hợp tác tốt, đã hướng dẫn ghi nhật ký huyết áp', NOW()),
(2, 2, 'BS.CKI Phạm Quốc Huy', 'Hẹn kiểm tra lại sau 2 tuần nếu còn ợ chua', NOW())
ON DUPLICATE KEY UPDATE `examination_id` = VALUES(`examination_id`), `author_name` = VALUES(`author_name`), `note_content` = VALUES(`note_content`), `created_at` = VALUES(`created_at`);
