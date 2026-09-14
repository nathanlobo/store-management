CREATE DATABASE IF NOT EXISTS store_management;
USE store_management;

CREATE TABLE IF NOT EXISTS EMPLOYEE (
  employee_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  username VARCHAR(120) NOT NULL UNIQUE,
  role ENUM('MANAGER', 'CASHIER', 'ACCOUNTANT') NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS PRODUCT (
  product_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  category VARCHAR(120) NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  stock_quantity INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_product_category (category),
  INDEX idx_product_name (name)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS SALE (
  sale_id INT AUTO_INCREMENT PRIMARY KEY,
  sale_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  total_amount DECIMAL(12, 2) NOT NULL,
  employee_id INT NOT NULL,
  CONSTRAINT fk_sale_employee
    FOREIGN KEY (employee_id)
    REFERENCES EMPLOYEE(employee_id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  INDEX idx_sale_date (sale_date),
  INDEX idx_sale_employee (employee_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS SALE_ITEM (
  sale_item_id INT AUTO_INCREMENT PRIMARY KEY,
  sale_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL,
  unit_price DECIMAL(10, 2) NOT NULL,
  CONSTRAINT fk_sale_item_sale
    FOREIGN KEY (sale_id)
    REFERENCES SALE(sale_id)
    ON UPDATE CASCADE
    ON DELETE CASCADE,
  CONSTRAINT fk_sale_item_product
    FOREIGN KEY (product_id)
    REFERENCES PRODUCT(product_id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  INDEX idx_sale_item_sale (sale_id),
  INDEX idx_sale_item_product (product_id)
) ENGINE=InnoDB;

DELIMITER //

CREATE TRIGGER after_sale_item_insert
AFTER INSERT ON SALE_ITEM
FOR EACH ROW
BEGIN
    UPDATE PRODUCT 
    SET stock_quantity = stock_quantity - NEW.quantity 
    WHERE product_id = NEW.product_id;
END;
//

DELIMITER ;

