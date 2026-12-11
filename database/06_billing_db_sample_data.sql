-- ========================================================
-- DỮ LIỆU MẪU CHO BILLING SERVICE (MySQL - billing_db)
-- Đề tài: Quản lý phòng khám và quầy thuốc - MediCare
-- Không DROP dữ liệu cũ, an toàn khi chạy lại (INSERT IGNORE)
-- ========================================================

CREATE DATABASE IF NOT EXISTS `billing_db` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `billing_db`;
SET NAMES 'utf8mb4';

CREATE TABLE IF NOT EXISTS `payment_methods` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `code` VARCHAR(30) NOT NULL UNIQUE,
    `name` VARCHAR(120) NOT NULL,
    `description` VARCHAR(255),
    `is_active` BIT(1) NOT NULL DEFAULT b'1',
    `created_at` DATETIME(6) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `invoices` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `invoice_code` VARCHAR(40) NOT NULL UNIQUE,
    `invoice_type` VARCHAR(30) NOT NULL,
    `patient_id` BIGINT NOT NULL,
    `patient_name` VARCHAR(150) NOT NULL,
    `examination_id` BIGINT UNIQUE,
    `dispense_id` BIGINT UNIQUE,
    `subtotal_amount` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    `insurance_discount` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    `additional_discount` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    `total_amount` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    `paid_amount` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    `payment_status` VARCHAR(30) NOT NULL DEFAULT 'UNPAID',
    `notes` VARCHAR(500),
    `created_at` DATETIME(6) NOT NULL,
    `updated_at` DATETIME(6) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `invoice_items` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `invoice_id` BIGINT NOT NULL,
    `item_type` VARCHAR(30) NOT NULL,
    `reference_id` BIGINT,
    `description` VARCHAR(250) NOT NULL,
    `quantity` INT NOT NULL,
    `unit_price` DECIMAL(15,2) NOT NULL,
    `line_total` DECIMAL(15,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `payments` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `payment_code` VARCHAR(40) NOT NULL UNIQUE,
    `invoice_id` BIGINT NOT NULL,
    `patient_id` BIGINT NOT NULL,
    `payment_method_code` VARCHAR(30) NOT NULL,
    `payment_method_name` VARCHAR(120) NOT NULL,
    `amount` DECIMAL(15,2) NOT NULL,
    `status` VARCHAR(30) NOT NULL DEFAULT 'SUCCESS',
    `cashier_name` VARCHAR(120) NOT NULL,
    `note` VARCHAR(400),
    `paid_at` DATETIME(6) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `payment_transactions` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `payment_id` BIGINT NOT NULL,
    `invoice_id` BIGINT NOT NULL,
    `transaction_code` VARCHAR(50) NOT NULL UNIQUE,
    `transaction_type` VARCHAR(30) NOT NULL,
    `amount` DECIMAL(15,2) NOT NULL,
    `status` VARCHAR(30) NOT NULL,
    `details` VARCHAR(400),
    `created_at` DATETIME(6) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `invoice_status_histories` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `invoice_id` BIGINT NOT NULL,
    `previous_status` VARCHAR(30),
    `new_status` VARCHAR(30) NOT NULL,
    `changed_by` VARCHAR(120) NOT NULL,
    `reason` VARCHAR(350),
    `changed_at` DATETIME(6) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `payment_methods`  (`id`, `code`, `name`, `description`, `is_active`, `created_at`) VALUES
(1, 'CASH', 'Tiền mặt tại quầy', 'Thanh toán trực tiếp bằng tiền mặt tại quầy thu ngân MediCare', 1, NOW()),
(2, 'BANK_TRANSFER', 'Chuyển khoản ngân hàng (VietQR)', 'Quét mã QR chuyển khoản liên ngân hàng 24/7', 1, NOW()),
(3, 'CARD', 'Thẻ ATM / Visa / Mastercard', 'Thanh toán qua máy POS tại quầy lễ tân', 1, NOW()),
(4, 'VNPAY_MOCK', 'Ví VNPAY (Mô phỏng)', 'Xác nhận thanh toán mô phỏng qua cổng VNPAY trong phạm vi Lab', 1, NOW()),
(5, 'MOMO_MOCK', 'Ví MoMo (Mô phỏng)', 'Xác nhận thanh toán mô phỏng qua ví MoMo trong phạm vi Lab', 1, NOW())
ON DUPLICATE KEY UPDATE `code` = VALUES(`code`), `name` = VALUES(`name`), `description` = VALUES(`description`), `is_active` = VALUES(`is_active`), `created_at` = VALUES(`created_at`);

INSERT INTO `invoices`  (`id`, `invoice_code`, `invoice_type`, `patient_id`, `patient_name`, `examination_id`, `dispense_id`, `subtotal_amount`, `insurance_discount`, `additional_discount`, `total_amount`, `paid_amount`, `payment_status`, `notes`, `created_at`, `updated_at`) VALUES
(1, 'HDK-20261201-001', 'CLINIC', 10, 'Nguyễn Văn An', 1, NULL, 300000.00, 240000.00, 0.00, 60000.00, 60000.00, 'PAID', 'Hóa đơn khám tim mạch áp dụng BHYT 80%', NOW(), NOW()),
(2, 'HDT-20261201-001', 'PHARMACY', 10, 'Nguyễn Văn An', NULL, 1, 210000.00, 0.00, 0.00, 210000.00, 210000.00, 'PAID', 'Hóa đơn thuốc đơn #1', NOW(), NOW()),
(3, 'HDK-20261202-002', 'CLINIC', 12, 'Lê Hoàng Cường', 2, NULL, 280000.00, 0.00, 0.00, 280000.00, 280000.00, 'PAID', 'Hóa đơn khám tiêu hóa', NOW(), NOW()),
(4, 'HDT-20261202-002', 'PHARMACY', 12, 'Lê Hoàng Cường', NULL, 2, 231000.00, 0.00, 0.00, 231000.00, 0.00, 'UNPAID', 'Chờ bệnh nhân thanh toán tại quầy thuốc', NOW(), NOW()),
(5, 'HDK-20261203-003', 'CLINIC', 14, 'Hoàng Văn Em', 3, NULL, 400000.00, 380000.00, 0.00, 20000.00, 0.00, 'UNPAID', 'Hóa đơn khám nội tiết áp dụng BHYT 95%', NOW(), NOW())
ON DUPLICATE KEY UPDATE `invoice_code` = VALUES(`invoice_code`), `invoice_type` = VALUES(`invoice_type`), `patient_id` = VALUES(`patient_id`), `patient_name` = VALUES(`patient_name`), `examination_id` = VALUES(`examination_id`), `dispense_id` = VALUES(`dispense_id`), `subtotal_amount` = VALUES(`subtotal_amount`), `insurance_discount` = VALUES(`insurance_discount`), `additional_discount` = VALUES(`additional_discount`), `total_amount` = VALUES(`total_amount`), `paid_amount` = VALUES(`paid_amount`), `payment_status` = VALUES(`payment_status`), `notes` = VALUES(`notes`), `created_at` = VALUES(`created_at`), `updated_at` = VALUES(`updated_at`);

INSERT INTO `invoice_items`  (`id`, `invoice_id`, `item_type`, `reference_id`, `description`, `quantity`, `unit_price`, `line_total`) VALUES
(1, 1, 'CONSULTATION', 1, 'Phí khám Khoa Tim Mạch - BS.CKII Trần Văn Minh', 1, 300000.00, 300000.00),
(2, 2, 'MEDICINE', 3, 'Amlodipine 5mg Sanofi (Viên)', 30, 4500.00, 135000.00),
(3, 2, 'MEDICINE', 6, 'Losartan 50mg AstraZeneca (Viên)', 10, 7500.00, 75000.00),
(4, 3, 'CONSULTATION', 2, 'Phí khám Khoa Tiêu Hóa - BS.CKI Phạm Quốc Huy', 1, 280000.00, 280000.00),
(5, 4, 'MEDICINE', 4, 'Omeprazol 20mg DHG (Viên)', 28, 3500.00, 98000.00),
(6, 4, 'MEDICINE', 7, 'Enterogermina 2 tỷ bào tử (Ống)', 14, 9500.00, 133000.00),
(7, 5, 'CONSULTATION', 3, 'Phí khám Khoa Nội Tiết - PGS.TS Lê Quốc Cường', 1, 400000.00, 400000.00)
ON DUPLICATE KEY UPDATE `invoice_id` = VALUES(`invoice_id`), `item_type` = VALUES(`item_type`), `reference_id` = VALUES(`reference_id`), `description` = VALUES(`description`), `quantity` = VALUES(`quantity`), `unit_price` = VALUES(`unit_price`), `line_total` = VALUES(`line_total`);

INSERT INTO `payments`  (`id`, `payment_code`, `invoice_id`, `patient_id`, `payment_method_code`, `payment_method_name`, `amount`, `status`, `cashier_name`, `note`, `paid_at`) VALUES
(1, 'TT-20261201-001', 1, 10, 'CASH', 'Tiền mặt tại quầy', 60000.00, 'SUCCESS', 'Lê Hoàng Phương', 'Thu tiền khám sau BHYT', NOW()),
(2, 'TT-20261201-002', 2, 10, 'BANK_TRANSFER', 'Chuyển khoản ngân hàng (VietQR)', 210000.00, 'SUCCESS', 'Lê Hoàng Phương', 'Chuyển khoản QR thành công', NOW()),
(3, 'TT-20261202-003', 3, 12, 'CARD', 'Thẻ ATM / Visa / Mastercard', 280000.00, 'SUCCESS', 'Lê Hoàng Phương', 'Quẹt thẻ POS', NOW())
ON DUPLICATE KEY UPDATE `payment_code` = VALUES(`payment_code`), `invoice_id` = VALUES(`invoice_id`), `patient_id` = VALUES(`patient_id`), `payment_method_code` = VALUES(`payment_method_code`), `payment_method_name` = VALUES(`payment_method_name`), `amount` = VALUES(`amount`), `status` = VALUES(`status`), `cashier_name` = VALUES(`cashier_name`), `note` = VALUES(`note`), `paid_at` = VALUES(`paid_at`);

INSERT INTO `payment_transactions`  (`id`, `payment_id`, `invoice_id`, `transaction_code`, `transaction_type`, `amount`, `status`, `details`, `created_at`) VALUES
(1, 1, 1, 'TX-20261201-001', 'PAYMENT', 60000.00, 'SUCCESS', 'Thanh toán HDK-20261201-001 bằng tiền mặt', NOW()),
(2, 2, 2, 'TX-20261201-002', 'PAYMENT', 210000.00, 'SUCCESS', 'Thanh toán HDT-20261201-001 qua VietQR', NOW()),
(3, 3, 3, 'TX-20261202-003', 'PAYMENT', 280000.00, 'SUCCESS', 'Thanh toán HDK-20261202-002 qua thẻ POS', NOW())
ON DUPLICATE KEY UPDATE `payment_id` = VALUES(`payment_id`), `invoice_id` = VALUES(`invoice_id`), `transaction_code` = VALUES(`transaction_code`), `transaction_type` = VALUES(`transaction_type`), `amount` = VALUES(`amount`), `status` = VALUES(`status`), `details` = VALUES(`details`), `created_at` = VALUES(`created_at`);

INSERT INTO `invoice_status_histories`  (`id`, `invoice_id`, `previous_status`, `new_status`, `changed_by`, `reason`, `changed_at`) VALUES
(1, 1, NULL, 'UNPAID', 'Thu ngân', 'Khởi tạo hóa đơn khám bệnh', NOW()),
(2, 1, 'UNPAID', 'PAID', 'Lê Hoàng Phương', 'Xác nhận thanh toán tiền mặt', NOW()),
(3, 2, 'UNPAID', 'PAID', 'Lê Hoàng Phương', 'Xác nhận chuyển khoản thành công', NOW()),
(4, 3, 'UNPAID', 'PAID', 'Lê Hoàng Phương', 'Xác nhận thanh toán thẻ POS', NOW()),
(5, 4, NULL, 'UNPAID', 'Thu ngân', 'Khởi tạo hóa đơn quầy thuốc', NOW()),
(6, 5, NULL, 'UNPAID', 'Thu ngân', 'Khởi tạo hóa đơn khám nội tiết', NOW())
ON DUPLICATE KEY UPDATE `invoice_id` = VALUES(`invoice_id`), `previous_status` = VALUES(`previous_status`), `new_status` = VALUES(`new_status`), `changed_by` = VALUES(`changed_by`), `reason` = VALUES(`reason`), `changed_at` = VALUES(`changed_at`);
