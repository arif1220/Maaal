-- Mall of Qadirabad by Riwaj — MySQL 8.0 / MariaDB Schema for Hostinger VIP Shared Hosting
-- Charset: utf8mb4 for full English & Urdu support

CREATE DATABASE IF NOT EXISTS `mall_qadirabad` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `mall_qadirabad`;

CREATE TABLE IF NOT EXISTS `users` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(160) NOT NULL,
  `email` VARCHAR(190) NOT NULL UNIQUE,
  `phone` VARCHAR(40) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `account_type` ENUM('customer', 'staff') NOT NULL DEFAULT 'customer',
  `role` ENUM('admin', 'manager', 'sales_staff', 'inventory_staff', 'accounts_staff') NULL DEFAULT NULL,
  `permissions_json` JSON NULL,
  `status` ENUM('active', 'disabled') NOT NULL DEFAULT 'active',
  `city` VARCHAR(100) NOT NULL DEFAULT '',
  `address` VARCHAR(255) NOT NULL DEFAULT '',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `products` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `sku` VARCHAR(64) NOT NULL UNIQUE,
  `article_number` VARCHAR(64) NOT NULL,
  `name` VARCHAR(200) NOT NULL,
  `name_ur` VARCHAR(200) NOT NULL DEFAULT '',
  `category` VARCHAR(100) NOT NULL,
  `subcategory` VARCHAR(100) NOT NULL DEFAULT '',
  `brand` VARCHAR(100) NOT NULL DEFAULT 'Riwaj',
  `store_type` ENUM('fashion', 'prime_mart') NOT NULL DEFAULT 'fashion',
  `purchase_price` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `selling_price` DECIMAL(12,2) NOT NULL,
  `discount_price` DECIMAL(12,2) NULL DEFAULT NULL,
  `sizes_json` JSON NOT NULL,
  `colors_json` JSON NOT NULL,
  `stock_qty` INT NOT NULL DEFAULT 0,
  `low_stock_threshold` INT NOT NULL DEFAULT 5,
  `is_featured` TINYINT(1) NOT NULL DEFAULT 0,
  `is_bestseller` TINYINT(1) NOT NULL DEFAULT 0,
  `is_new_arrival` TINYINT(1) NOT NULL DEFAULT 0,
  `is_available` TINYINT(1) NOT NULL DEFAULT 1,
  `images_json` JSON NOT NULL,
  `description` TEXT NOT NULL,
  `description_ur` TEXT NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_products_store_cat` (`store_type`, `category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `customer_addresses` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT UNSIGNED NOT NULL,
  `label` VARCHAR(60) NOT NULL,
  `recipient_name` VARCHAR(160) NOT NULL,
  `phone` VARCHAR(40) NOT NULL,
  `city` VARCHAR(100) NOT NULL,
  `address_line` VARCHAR(255) NOT NULL,
  `postal_code` VARCHAR(20) NOT NULL DEFAULT '',
  `is_default` TINYINT(1) NOT NULL DEFAULT 0,
  CONSTRAINT `fk_addr_user` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `customer_favorites` (
  `user_id` INT UNSIGNED NOT NULL,
  `product_id` INT UNSIGNED NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`, `product_id`),
  CONSTRAINT `fk_fav_user` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_fav_prod` FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `coupons` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `code` VARCHAR(40) NOT NULL UNIQUE,
  `discount_type` ENUM('percentage', 'fixed') NOT NULL,
  `discount_value` DECIMAL(10,2) NOT NULL,
  `min_order_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `max_uses` INT NOT NULL DEFAULT 100,
  `used_count` INT NOT NULL DEFAULT 0,
  `expires_at` DATETIME NOT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `orders` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `order_number` VARCHAR(40) NOT NULL UNIQUE,
  `customer_id` INT UNSIGNED NULL DEFAULT NULL,
  `customer_name` VARCHAR(160) NOT NULL,
  `customer_email` VARCHAR(190) NOT NULL DEFAULT '',
  `customer_phone` VARCHAR(40) NOT NULL,
  `shipping_address` VARCHAR(255) NOT NULL,
  `city` VARCHAR(100) NOT NULL,
  `postal_code` VARCHAR(20) NOT NULL DEFAULT '',
  `payment_method` ENUM('Cash on Delivery', 'Bank Transfer', 'Easypaisa', 'JazzCash') NOT NULL,
  `payment_status` ENUM('Unpaid', 'Pending Verification', 'Paid', 'Refunded') NOT NULL DEFAULT 'Unpaid',
  `order_status` ENUM('Pending', 'Confirmed', 'Processing', 'Dispatched', 'Delivered', 'Cancelled', 'Returned') NOT NULL DEFAULT 'Pending',
  `subtotal` DECIMAL(12,2) NOT NULL,
  `delivery_charge` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `discount_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `coupon_code` VARCHAR(40) NULL DEFAULT NULL,
  `total_amount` DECIMAL(12,2) NOT NULL,
  `notes` TEXT NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_order_customer` FOREIGN KEY (`customer_id`) REFERENCES `users`(`id`) ON DELETE SET NULL,
  INDEX `idx_orders_phone` (`customer_phone`),
  INDEX `idx_orders_status` (`order_status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `order_items` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `order_id` INT UNSIGNED NOT NULL,
  `product_id` INT UNSIGNED NOT NULL,
  `sku` VARCHAR(64) NOT NULL,
  `product_name` VARCHAR(200) NOT NULL,
  `size` VARCHAR(40) NOT NULL DEFAULT 'Standard',
  `color` VARCHAR(40) NOT NULL DEFAULT 'Default',
  `quantity` INT NOT NULL,
  `unit_price` DECIMAL(12,2) NOT NULL,
  `line_total` DECIMAL(12,2) NOT NULL,
  CONSTRAINT `fk_item_order` FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `stock_logs` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `product_id` INT UNSIGNED NOT NULL,
  `product_name` VARCHAR(200) NOT NULL,
  `sku` VARCHAR(64) NOT NULL,
  `change_type` ENUM('in', 'out', 'order', 'return') NOT NULL,
  `quantity_change` INT NOT NULL,
  `balance_after` INT NOT NULL,
  `note` VARCHAR(255) NOT NULL DEFAULT '',
  `actor_name` VARCHAR(160) NOT NULL DEFAULT 'System',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_stock_prod` FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `notifications` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `target_scope` ENUM('admin', 'staff', 'customer') NOT NULL,
  `target_user_id` INT UNSIGNED NULL DEFAULT NULL,
  `type` VARCHAR(40) NOT NULL,
  `title` VARCHAR(180) NOT NULL,
  `message` TEXT NOT NULL,
  `is_read` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `activity_logs` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `actor_name` VARCHAR(160) NOT NULL,
  `actor_role` VARCHAR(40) NOT NULL,
  `action` VARCHAR(120) NOT NULL,
  `details` TEXT NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `joyland_rides` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(160) NOT NULL,
  `name_ur` VARCHAR(160) NOT NULL DEFAULT '',
  `description` TEXT NOT NULL,
  `age_group` VARCHAR(60) NOT NULL DEFAULT 'All Ages',
  `duration_minutes` INT NOT NULL DEFAULT 10,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `joyland_bookings` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `booking_ref` VARCHAR(24) NOT NULL UNIQUE,
  `customer_id` INT UNSIGNED NULL DEFAULT NULL,
  `visitor_name` VARCHAR(160) NOT NULL,
  `visitor_phone` VARCHAR(40) NOT NULL,
  `visitor_email` VARCHAR(190) NOT NULL DEFAULT '',
  `visit_date` DATE NOT NULL,
  `ticket_count` INT NOT NULL,
  `price_per_ticket` DECIMAL(10,2) NOT NULL,
  `total_amount` DECIMAL(12,2) NOT NULL,
  `payment_method` VARCHAR(50) NOT NULL,
  `booking_status` ENUM('Confirmed', 'Used', 'Cancelled') NOT NULL DEFAULT 'Confirmed',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `mall_shops` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(160) NOT NULL,
  `category` VARCHAR(100) NOT NULL,
  `floor` VARCHAR(60) NOT NULL,
  `unit_number` VARCHAR(40) NOT NULL,
  `description` TEXT NOT NULL,
  `phone` VARCHAR(40) NOT NULL DEFAULT '',
  `image` VARCHAR(255) NOT NULL DEFAULT '',
  `is_open` TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `cms_settings` (
  `setting_key` VARCHAR(80) PRIMARY KEY,
  `setting_value` JSON NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `inquiries` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(160) NOT NULL,
  `phone` VARCHAR(40) NOT NULL,
  `email` VARCHAR(190) NOT NULL DEFAULT '',
  `subject` VARCHAR(180) NOT NULL,
  `message` TEXT NOT NULL,
  `status` ENUM('New', 'Reviewed', 'Resolved') NOT NULL DEFAULT 'New',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Initial seed coupons & Joyland Park rides
INSERT IGNORE INTO `coupons` (`code`, `discount_type`, `discount_value`, `min_order_amount`, `max_uses`, `expires_at`, `is_active`) VALUES
  ('RIWAJ10', 'percentage', 10.00, 5000.00, 500, '2028-12-31 23:59:59', 1),
  ('PRIME300', 'fixed', 300.00, 4000.00, 300, '2028-12-31 23:59:59', 1);

INSERT INTO `joyland_rides` (`name`, `name_ur`, `description`, `age_group`, `duration_minutes`, `is_active`) VALUES
  ('Grand Imperial Carousel', 'گرینڈ امپیریل کیروسل', 'Two-tier illuminated golden carousel with handcrafted horses.', 'All Ages', 8, 1),
  ('Qadirabad VR Coaster Arena', 'قادر آباد وی آر کوسٹر ایرینا', '360-degree motion simulator pods with 4K roller coaster experiences.', '8+ Years', 10, 1),
  ('Neon Drift Bumper Cars', 'نیون ڈرفٹ بمپر کارز', 'High-torque cushioned electric bumper track for families.', '6+ Years', 12, 1),
  ('Royal Soft-Play Kingdom', 'رائل سافٹ پلے کنگڈم', 'Supervised padded obstacle castle and slides for toddlers.', '2-7 Years', 30, 1);
