-- ========================================================
-- DỮ LIỆU MẪU CHO PHARMACY SERVICE (MySQL - pharmacy_db)
-- Đề tài: Quản lý phòng khám và quầy thuốc - MediCare
-- Không DROP dữ liệu cũ, an toàn khi chạy lại (INSERT IGNORE)
-- ========================================================

CREATE DATABASE IF NOT EXISTS `pharmacy_db` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `pharmacy_db`;
SET NAMES 'utf8mb4';

CREATE TABLE IF NOT EXISTS `medicine_categories` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(150) NOT NULL UNIQUE,
    `description` VARCHAR(400),
    `is_active` BIT(1) NOT NULL DEFAULT b'1',
    `created_at` DATETIME(6) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `medicine_units` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(50) NOT NULL UNIQUE,
    `description` VARCHAR(255),
    `is_active` BIT(1) NOT NULL DEFAULT b'1',
    `created_at` DATETIME(6) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `manufacturers` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(150) NOT NULL UNIQUE,
    `country` VARCHAR(100),
    `phone_number` VARCHAR(30),
    `address` VARCHAR(255),
    `is_active` BIT(1) NOT NULL DEFAULT b'1',
    `created_at` DATETIME(6) NOT NULL,
    `updated_at` DATETIME(6) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `suppliers` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(150) NOT NULL UNIQUE,
    `contact_person` VARCHAR(100),
    `phone_number` VARCHAR(30),
    `email` VARCHAR(100),
    `address` VARCHAR(255),
    `is_active` BIT(1) NOT NULL DEFAULT b'1',
    `created_at` DATETIME(6) NOT NULL,
    `updated_at` DATETIME(6) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `medicines` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `code` VARCHAR(40) NOT NULL UNIQUE,
    `name` VARCHAR(200) NOT NULL,
    `category_id` BIGINT,
    `active_ingredient` VARCHAR(200),
    `unit` VARCHAR(50) NOT NULL,
    `manufacturer` VARCHAR(150),
    `price` DECIMAL(15,2) NOT NULL,
    `stock_quantity` INT NOT NULL DEFAULT 0,
    `expiry_date` DATE,
    `prescription_required` BIT(1) NOT NULL DEFAULT b'0',
    `description` VARCHAR(500),
    `is_active` BIT(1) NOT NULL DEFAULT b'1',
    `created_at` DATETIME(6) NOT NULL,
    `updated_at` DATETIME(6) NOT NULL,
    CONSTRAINT `fk_med_cat` FOREIGN KEY (`category_id`) REFERENCES `medicine_categories`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `medicine_batches` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `medicine_id` BIGINT NOT NULL,
    `batch_number` VARCHAR(60) NOT NULL,
    `import_price` DECIMAL(15,2) NOT NULL,
    `quantity_initial` INT NOT NULL,
    `quantity_remaining` INT NOT NULL,
    `expiry_date` DATE NOT NULL,
    `supplier_name` VARCHAR(150),
    `status` VARCHAR(25) NOT NULL DEFAULT 'ACTIVE',
    `created_at` DATETIME(6) NOT NULL,
    `updated_at` DATETIME(6) NOT NULL,
    CONSTRAINT `fk_batch_med` FOREIGN KEY (`medicine_id`) REFERENCES `medicines`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `medicine_imports` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `medicine_id` BIGINT NOT NULL,
    `batch_number` VARCHAR(60) NOT NULL,
    `quantity_imported` INT NOT NULL,
    `import_price` DECIMAL(15,2) NOT NULL,
    `expiry_date` DATE NOT NULL,
    `supplier_name` VARCHAR(150),
    `imported_by` VARCHAR(100),
    `imported_at` DATETIME(6) NOT NULL,
    CONSTRAINT `fk_imp_med` FOREIGN KEY (`medicine_id`) REFERENCES `medicines`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `stock_exports` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `export_code` VARCHAR(40) NOT NULL UNIQUE,
    `export_type` VARCHAR(30) NOT NULL,
    `medicine_id` BIGINT NOT NULL,
    `medicine_name` VARCHAR(200) NOT NULL,
    `batch_id` BIGINT,
    `batch_number` VARCHAR(60),
    `quantity` INT NOT NULL,
    `reason` VARCHAR(400),
    `exported_by` VARCHAR(100) NOT NULL,
    `exported_at` DATETIME(6) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `medicine_dispensings` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `prescription_id` BIGINT,
    `examination_id` BIGINT,
    `patient_id` BIGINT,
    `patient_name` VARCHAR(150) NOT NULL,
    `pharmacist_name` VARCHAR(100) NOT NULL,
    `total_amount` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    `status` VARCHAR(30) NOT NULL DEFAULT 'DISPENSED',
    `notes` VARCHAR(500),
    `dispensed_at` DATETIME(6) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `medicine_dispense_items` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `dispense_id` BIGINT NOT NULL,
    `medicine_id` BIGINT NOT NULL,
    `medicine_name` VARCHAR(200) NOT NULL,
    `unit` VARCHAR(50) NOT NULL,
    `quantity` INT NOT NULL,
    `unit_price` DECIMAL(15,2) NOT NULL,
    `line_total` DECIMAL(15,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `inventory_transactions` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `medicine_id` BIGINT NOT NULL,
    `medicine_name` VARCHAR(200) NOT NULL,
    `batch_id` BIGINT,
    `batch_number` VARCHAR(60),
    `transaction_type` VARCHAR(20) NOT NULL,
    `quantity_change` INT NOT NULL,
    `balance_after` INT NOT NULL,
    `reference_type` VARCHAR(40),
    `reference_id` BIGINT,
    `note` VARCHAR(400),
    `performed_by` VARCHAR(100),
    `created_at` DATETIME(6) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `medicine_categories`  (`id`, `name`, `description`, `is_active`, `created_at`) VALUES
(1, 'Giảm đau - Hạ sốt', 'Thuốc điều trị triệu chứng đau nhức, sốt nhẹ đến vừa', 1, NOW()),
(2, 'Kháng sinh - Kháng khuẩn', 'Thuốc kê đơn điều trị nhiễm khuẩn đường hô hấp, tiêu hóa', 1, NOW()),
(3, 'Tim mạch - Huyết áp', 'Thuốc kiểm soát huyết áp, nhịp tim và tuần hoàn', 1, NOW()),
(4, 'Tiêu hóa - Dạ dày', 'Thuốc ức chế tiết acid, bảo vệ niêm mạc dạ dày', 1, NOW()),
(5, 'Hô hấp - Dị ứng', 'Thuốc kháng histamin, giảm ho, giãn phế quản', 1, NOW()),
(6, 'Vitamin & Khoáng chất', 'Bổ sung vitamin và tăng cường đề kháng', 1, NOW())
ON DUPLICATE KEY UPDATE `name` = VALUES(`name`), `description` = VALUES(`description`), `is_active` = VALUES(`is_active`), `created_at` = VALUES(`created_at`);

INSERT INTO `medicine_units`  (`id`, `name`, `description`, `is_active`, `created_at`) VALUES
(1, 'Viên', 'Đơn vị viên nén / viên nang', 1, NOW()),
(2, 'Hộp', 'Đơn vị hộp quy cách chuẩn nhà sản xuất', 1, NOW()),
(3, 'Vỉ', 'Vỉ 10 viên', 1, NOW()),
(4, 'Chai', 'Dung dịch siro / thuốc nhỏ', 1, NOW()),
(5, 'Gói', 'Thuốc bột pha hỗn dịch uống', 1, NOW()),
(6, 'Ống', 'Thuốc ống uống / tiêm', 1, NOW())
ON DUPLICATE KEY UPDATE `name` = VALUES(`name`), `description` = VALUES(`description`), `is_active` = VALUES(`is_active`), `created_at` = VALUES(`created_at`);

INSERT INTO `manufacturers`  (`id`, `name`, `country`, `phone_number`, `address`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 'Dược Hậu Giang (DHG Pharma)', 'Việt Nam', '02923891433', '288Bis Nguyễn Văn Cừ, Cần Thơ', 1, NOW(), NOW()),
(2, 'Traphaco', 'Việt Nam', '18006612', '75 Yên Ninh, Ba Đình, Hà Nội', 1, NOW(), NOW()),
(3, 'Sanofi Việt Nam', 'Pháp / Việt Nam', '02838298526', 'Khu Công nghệ cao TP.HCM', 1, NOW(), NOW()),
(4, 'GSK Pharma', 'Anh', '02838248744', 'Tòa nhà Metropolitan, Quận 1, TP.HCM', 1, NOW(), NOW()),
(5, 'AstraZeneca', 'Thụy Điển - Anh', '02838247560', 'Quận 1, TP.HCM', 1, NOW(), NOW())
ON DUPLICATE KEY UPDATE `name` = VALUES(`name`), `country` = VALUES(`country`), `phone_number` = VALUES(`phone_number`), `address` = VALUES(`address`), `is_active` = VALUES(`is_active`), `created_at` = VALUES(`created_at`), `updated_at` = VALUES(`updated_at`);

INSERT INTO `suppliers`  (`id`, `name`, `contact_person`, `phone_number`, `email`, `address`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 'Công ty Dược phẩm Trung Ương 2 (Codupha)', 'Nguyễn Minh Tuấn', '02838651935', 'sales@codupha.vn', '509 Tô Hiến Thành, Q.10, TP.HCM', 1, NOW(), NOW()),
(2, 'Công ty CP Dược Liệu TW2 (Phytopharma)', 'Lê Thị Thu Hà', '02838324941', 'contact@phytopharma.vn', '24 Nguyễn Thị Nghĩa, Q.1, TP.HCM', 1, NOW(), NOW()),
(3, 'Công ty TNHH Dược phẩm Sapharco', 'Trần Quang Khải', '02838368582', 'info@sapharco.com', '18-20 Nguyễn Trường Tộ, Q.4, TP.HCM', 1, NOW(), NOW()),
(4, 'Zuellig Pharma Việt Nam', 'Phạm Quốc Hưng', '02839102650', 'orders@zuelligpharma.com', 'Quận 7, TP.HCM', 1, NOW(), NOW()),
(5, 'Công ty Dược Medipharco', 'Võ Thị Ngọc Anh', '02838441234', 'sales@medipharco.vn', 'Quận Tân Bình, TP.HCM', 1, NOW(), NOW())
ON DUPLICATE KEY UPDATE `name` = VALUES(`name`), `contact_person` = VALUES(`contact_person`), `phone_number` = VALUES(`phone_number`), `email` = VALUES(`email`), `address` = VALUES(`address`), `is_active` = VALUES(`is_active`), `created_at` = VALUES(`created_at`), `updated_at` = VALUES(`updated_at`);

INSERT INTO `medicines`  (`id`, `code`, `name`, `category_id`, `active_ingredient`, `unit`, `manufacturer`, `price`, `stock_quantity`, `expiry_date`, `prescription_required`, `description`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 'MED-001', 'Paracetamol 500mg DHG', 1, 'Paracetamol 500mg', 'Viên', 'Dược Hậu Giang (DHG Pharma)', 2500.00, 320, '2028-06-30', 0, 'Hạ sốt, giảm đau đầu, đau cơ khớp nhẹ', 1, NOW(), NOW()),
(2, 'MED-002', 'Augmentin 625mg GSK', 2, 'Amoxicillin + Acid Clavulanic', 'Viên', 'GSK Pharma', 18000.00, 140, '2027-11-30', 1, 'Kháng sinh phổ rộng điều trị nhiễm khuẩn hô hấp và tai mũi họng', 1, NOW(), NOW()),
(3, 'MED-003', 'Amlodipine 5mg Sanofi', 3, 'Amlodipine besilat 5mg', 'Viên', 'Sanofi Việt Nam', 4500.00, 180, '2027-09-15', 1, 'Điều trị tăng huyết áp và dự phòng đau thắt ngực', 1, NOW(), NOW()),
(4, 'MED-004', 'Omeprazol 20mg DHG', 4, 'Omeprazol 20mg', 'Viên', 'Dược Hậu Giang (DHG Pharma)', 3500.00, 210, '2027-08-20', 1, 'Điều trị trào ngược dạ dày thực quản và loét dạ dày tá tràng', 1, NOW(), NOW()),
(5, 'MED-005', 'Cetirizin 10mg Traphaco', 5, 'Cetirizin hydroclorid 10mg', 'Viên', 'Traphaco', 3000.00, 15, '2027-05-10', 0, 'Giảm triệu chứng viêm mũi dị ứng, nổi mề đay', 1, NOW(), NOW()),
(6, 'MED-006', 'Losartan 50mg AstraZeneca', 3, 'Losartan kali 50mg', 'Viên', 'AstraZeneca', 7500.00, 95, '2027-02-01', 1, 'Kiểm soát huyết áp và bảo vệ thận ở bệnh nhân tiểu đường', 1, NOW(), NOW()),
(7, 'MED-007', 'Enterogermina 2 tỷ bào tử', 4, 'Bacillus clausii', 'Ống', 'Sanofi Việt Nam', 9500.00, 120, '2028-01-31', 0, 'Cân bằng hệ vi sinh đường ruột, hỗ trợ rối loạn tiêu hóa', 1, NOW(), NOW()),
(8, 'MED-008', 'Vitamin C 500mg DHG', 6, 'Acid ascorbic 500mg', 'Viên', 'Dược Hậu Giang (DHG Pharma)', 2000.00, 400, '2028-10-15', 0, 'Tăng cường sức đề kháng, phòng ngừa thiếu vitamin C', 1, NOW(), NOW())
ON DUPLICATE KEY UPDATE `code` = VALUES(`code`), `name` = VALUES(`name`), `category_id` = VALUES(`category_id`), `active_ingredient` = VALUES(`active_ingredient`), `unit` = VALUES(`unit`), `manufacturer` = VALUES(`manufacturer`), `price` = VALUES(`price`), `stock_quantity` = VALUES(`stock_quantity`), `expiry_date` = VALUES(`expiry_date`), `prescription_required` = VALUES(`prescription_required`), `description` = VALUES(`description`), `is_active` = VALUES(`is_active`), `created_at` = VALUES(`created_at`), `updated_at` = VALUES(`updated_at`);

INSERT INTO `medicine_batches`  (`id`, `medicine_id`, `batch_number`, `import_price`, `quantity_initial`, `quantity_remaining`, `expiry_date`, `supplier_name`, `status`, `created_at`, `updated_at`) VALUES
(1, 1, 'LOT-PARA-2601', 1500.00, 200, 120, '2027-12-31', 'Công ty Dược phẩm Trung Ương 2 (Codupha)', 'ACTIVE', NOW(), NOW()),
(2, 1, 'LOT-PARA-2605', 1550.00, 200, 200, '2028-06-30', 'Công ty Dược phẩm Trung Ương 2 (Codupha)', 'ACTIVE', NOW(), NOW()),
(3, 2, 'LOT-AUG-2602', 13000.00, 140, 140, '2027-11-30', 'Zuellig Pharma Việt Nam', 'ACTIVE', NOW(), NOW()),
(4, 3, 'LOT-AML-2603', 3100.00, 180, 180, '2027-09-15', 'Công ty CP Dược Liệu TW2 (Phytopharma)', 'ACTIVE', NOW(), NOW()),
(5, 4, 'LOT-OME-2601', 2200.00, 210, 210, '2027-08-20', 'Công ty TNHH Dược phẩm Sapharco', 'ACTIVE', NOW(), NOW()),
(6, 5, 'LOT-CET-2601', 1800.00, 60, 15, '2027-05-10', 'Công ty Dược Medipharco', 'ACTIVE', NOW(), NOW()),
(7, 6, 'LOT-LOS-2601', 5200.00, 95, 95, '2027-02-01', 'Zuellig Pharma Việt Nam', 'ACTIVE', NOW(), NOW())
ON DUPLICATE KEY UPDATE `medicine_id` = VALUES(`medicine_id`), `batch_number` = VALUES(`batch_number`), `import_price` = VALUES(`import_price`), `quantity_initial` = VALUES(`quantity_initial`), `quantity_remaining` = VALUES(`quantity_remaining`), `expiry_date` = VALUES(`expiry_date`), `supplier_name` = VALUES(`supplier_name`), `status` = VALUES(`status`), `created_at` = VALUES(`created_at`), `updated_at` = VALUES(`updated_at`);

INSERT INTO `medicine_imports`  (`id`, `medicine_id`, `batch_number`, `quantity_imported`, `import_price`, `expiry_date`, `supplier_name`, `imported_by`, `imported_at`) VALUES
(1, 1, 'LOT-PARA-2601', 200, 1500.00, '2027-12-31', 'Công ty Dược phẩm Trung Ương 2 (Codupha)', 'DS. Nguyễn Ngọc Thảo', NOW()),
(2, 2, 'LOT-AUG-2602', 140, 13000.00, '2027-11-30', 'Zuellig Pharma Việt Nam', 'DS. Nguyễn Ngọc Thảo', NOW()),
(3, 3, 'LOT-AML-2603', 180, 3100.00, '2027-09-15', 'Công ty CP Dược Liệu TW2 (Phytopharma)', 'DS. Phạm Quốc Bảo', NOW()),
(4, 4, 'LOT-OME-2601', 210, 2200.00, '2027-08-20', 'Công ty TNHH Dược phẩm Sapharco', 'DS. Phạm Quốc Bảo', NOW()),
(5, 5, 'LOT-CET-2601', 60, 1800.00, '2027-05-10', 'Công ty Dược Medipharco', 'DS. Nguyễn Ngọc Thảo', NOW())
ON DUPLICATE KEY UPDATE `medicine_id` = VALUES(`medicine_id`), `batch_number` = VALUES(`batch_number`), `quantity_imported` = VALUES(`quantity_imported`), `import_price` = VALUES(`import_price`), `expiry_date` = VALUES(`expiry_date`), `supplier_name` = VALUES(`supplier_name`), `imported_by` = VALUES(`imported_by`), `imported_at` = VALUES(`imported_at`);

INSERT INTO `medicine_dispensings`  (`id`, `prescription_id`, `examination_id`, `patient_id`, `patient_name`, `pharmacist_name`, `total_amount`, `status`, `notes`, `dispensed_at`) VALUES
(1, 1, 1, 10, 'Nguyễn Văn An', 'DS. Nguyễn Ngọc Thảo', 210000.00, 'DISPENSED', 'Cấp phát theo đơn khám tim mạch', NOW()),
(2, 2, 2, 12, 'Lê Hoàng Cường', 'DS. Phạm Quốc Bảo', 238000.00, 'DISPENSED', 'Cấp phát đơn thuốc dạ dày 14 ngày', NOW()),
(3, NULL, NULL, 11, 'Trần Thị Bích', 'DS. Nguyễn Ngọc Thảo', 85000.00, 'DISPENSED', 'Mua lẻ thuốc dị ứng và vitamin C', NOW())
ON DUPLICATE KEY UPDATE `prescription_id` = VALUES(`prescription_id`), `examination_id` = VALUES(`examination_id`), `patient_id` = VALUES(`patient_id`), `patient_name` = VALUES(`patient_name`), `pharmacist_name` = VALUES(`pharmacist_name`), `total_amount` = VALUES(`total_amount`), `status` = VALUES(`status`), `notes` = VALUES(`notes`), `dispensed_at` = VALUES(`dispensed_at`);

INSERT INTO `medicine_dispense_items`  (`id`, `dispense_id`, `medicine_id`, `medicine_name`, `unit`, `quantity`, `unit_price`, `line_total`) VALUES
(1, 1, 3, 'Amlodipine 5mg Sanofi', 'Viên', 30, 4500.00, 135000.00),
(2, 1, 6, 'Losartan 50mg AstraZeneca', 'Viên', 10, 7500.00, 75000.00),
(3, 2, 4, 'Omeprazol 20mg DHG', 'Viên', 28, 3500.00, 98000.00),
(4, 2, 7, 'Enterogermina 2 tỷ bào tử', 'Ống', 14, 9500.00, 133000.00),
(5, 3, 5, 'Cetirizin 10mg Traphaco', 'Viên', 15, 3000.00, 45000.00),
(6, 3, 8, 'Vitamin C 500mg DHG', 'Viên', 20, 2000.00, 40000.00)
ON DUPLICATE KEY UPDATE `dispense_id` = VALUES(`dispense_id`), `medicine_id` = VALUES(`medicine_id`), `medicine_name` = VALUES(`medicine_name`), `unit` = VALUES(`unit`), `quantity` = VALUES(`quantity`), `unit_price` = VALUES(`unit_price`), `line_total` = VALUES(`line_total`);

INSERT INTO `stock_exports` (`id`, `export_code`, `export_type`, `medicine_id`, `medicine_name`, `batch_id`, `batch_number`, `quantity`, `reason`, `exported_by`, `exported_at`) VALUES
(1, 'EXP-2026-001', 'MANUAL_ADJUST', 1, 'Paracetamol 500mg DHG', 1, 'LOT-PARA-2601', 10, 'Xuất điều chuyển nội bộ cho phòng cấp cứu ban đầu', 'DS. Nguyễn Ngọc Thảo', NOW()),
(2, 'EXP-2026-002', 'RETURN_SUPPLIER', 5, 'Cetirizin 10mg Traphaco', 6, 'LOT-CET-2601', 5, 'Hoàn trả nhà cung cấp do hộp móp nhẹ khi vận chuyển', 'DS. Phạm Quốc Bảo', NOW()),
(3, 'EXP-2026-003', 'MANUAL_ADJUST', 2, 'Augmentin 625mg GSK', 3, 'LOT-AUG-2602', 8, 'Xuất kiểm nghiệm chất lượng định kỳ tại phòng khám', 'DS. Nguyễn Ngọc Thảo', NOW()),
(4, 'EXP-2026-004', 'EXPIRED_DISPOSAL', 6, 'Losartan 50mg AstraZeneca', 7, 'LOT-LOS-2601', 5, 'Xuất hủy mẫu bao bì ẩm mốc theo quy trình kho dược', 'DS. Phạm Quốc Bảo', NOW()),
(5, 'EXP-2026-005', 'MANUAL_ADJUST', 4, 'Omeprazol 20mg DHG', 5, 'LOT-OME-2601', 12, 'Điều chỉnh kiểm kê cuối kỳ quầy thuốc', 'DS. Nguyễn Ngọc Thảo', NOW())
ON DUPLICATE KEY UPDATE `export_code` = VALUES(`export_code`), `export_type` = VALUES(`export_type`), `medicine_id` = VALUES(`medicine_id`), `medicine_name` = VALUES(`medicine_name`), `batch_id` = VALUES(`batch_id`), `batch_number` = VALUES(`batch_number`), `quantity` = VALUES(`quantity`), `reason` = VALUES(`reason`), `exported_by` = VALUES(`exported_by`), `exported_at` = VALUES(`exported_at`);

INSERT INTO `inventory_transactions` (`id`, `medicine_id`, `medicine_name`, `batch_id`, `batch_number`, `transaction_type`, `quantity_change`, `balance_after`, `reference_type`, `reference_id`, `note`, `performed_by`, `created_at`) VALUES
(1, 1, 'Paracetamol 500mg DHG', 1, 'LOT-PARA-2601', 'IMPORT', 200, 320, 'MEDICINE_IMPORT', 1, 'Nhập kho lô Paracetamol 500mg từ Codupha', 'DS. Nguyễn Ngọc Thảo', NOW()),
(2, 3, 'Amlodipine 5mg Sanofi', 4, 'LOT-AML-2603', 'DISPENSE', -30, 180, 'DISPENSE', 1, 'Cấp phát theo đơn khám tim mạch #1', 'DS. Nguyễn Ngọc Thảo', NOW()),
(3, 4, 'Omeprazol 20mg DHG', 5, 'LOT-OME-2601', 'DISPENSE', -28, 210, 'DISPENSE', 2, 'Cấp phát đơn thuốc dạ dày #2', 'DS. Phạm Quốc Bảo', NOW()),
(4, 1, 'Paracetamol 500mg DHG', 1, 'LOT-PARA-2601', 'EXPORT', -10, 310, 'STOCK_EXPORT', 1, 'Xuất điều chuyển nội bộ phòng cấp cứu', 'DS. Nguyễn Ngọc Thảo', NOW()),
(5, 5, 'Cetirizin 10mg Traphaco', 6, 'LOT-CET-2601', 'EXPORT', -5, 15, 'STOCK_EXPORT', 2, 'Xuất trả nhà cung cấp do hư hỏng bao bì', 'DS. Phạm Quốc Bảo', NOW())
ON DUPLICATE KEY UPDATE `medicine_id` = VALUES(`medicine_id`), `medicine_name` = VALUES(`medicine_name`), `batch_id` = VALUES(`batch_id`), `batch_number` = VALUES(`batch_number`), `transaction_type` = VALUES(`transaction_type`), `quantity_change` = VALUES(`quantity_change`), `balance_after` = VALUES(`balance_after`), `reference_type` = VALUES(`reference_type`), `reference_id` = VALUES(`reference_id`), `note` = VALUES(`note`), `performed_by` = VALUES(`performed_by`), `created_at` = VALUES(`created_at`);
