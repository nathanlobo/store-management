USE store_management;

-- Reset sample data in key order.
-- These WHERE clauses work in safe update mode.
DELETE FROM SALE_ITEM WHERE sale_item_id > 0;
DELETE FROM SALE WHERE sale_id > 0;
DELETE FROM PRODUCT WHERE product_id > 0;
-- DELETE FROM EMPLOYEE WHERE employee_id > 0;
-- Optional but useful if you want ids to restart from 1 after a manual reset.
ALTER TABLE SALE_ITEM AUTO_INCREMENT = 1;
ALTER TABLE SALE AUTO_INCREMENT = 1;
ALTER TABLE PRODUCT AUTO_INCREMENT = 1;
-- ALTER TABLE EMPLOYEE AUTO_INCREMENT = 1;

-- Sample products
INSERT INTO PRODUCT (product_id, name, category, price, stock_quantity) VALUES
(1, 'Milk 1L', 'Dairy', 52.00, 120),
(2, 'Bread', 'Bakery', 35.00, 80),
(3, 'Eggs 12pc', 'Dairy', 96.00, 60),
(4, 'Rice 5kg', 'Staples', 410.00, 45),
(5, 'Cooking Oil 1L', 'Groceries', 155.00, 70),
(6, 'Soap Bar', 'Personal Care', 28.00, 150),
(7, 'Shampoo', 'Personal Care', 180.00, 50),
(8, 'Tea Pack', 'Beverages', 220.00, 40),
(9, 'Sugar 1kg', 'Staples', 62.00, 90),
(10, 'Biscuits', 'Snacks', 45.00, 100);

-- Sample sales across the last 14 days so Revenue Pulse shows a useful trend
INSERT INTO SALE (sale_id, sale_date, total_amount, employee_id) VALUES
(1, '2026-05-11 09:15:00', 96.00, 2),
(2, '2026-05-12 11:40:00', 131.00, 2),
(3, '2026-05-13 15:05:00', 183.00, 1),
(4, '2026-05-14 10:20:00', 220.00, 2),
(5, '2026-05-15 13:55:00', 248.00, 2),
(6, '2026-05-16 12:30:00', 282.00, 1),
(7, '2026-05-17 09:50:00', 307.00, 2),
(8, '2026-05-18 16:05:00', 335.00, 2),
(9, '2026-05-19 11:10:00', 375.00, 1),
(10, '2026-05-20 14:45:00', 293.00, 2),
(11, '2026-05-21 10:15:00', 410.00, 1),
(12, '2026-05-22 13:05:00', 462.00, 2),
(13, '2026-05-23 09:35:00', 507.00, 1),
(14, '2026-05-24 17:25:00', 565.00, 2);

-- Sample sale items
INSERT INTO SALE_ITEM (sale_id, product_id, quantity, unit_price) VALUES
(1, 3, 1, 96.00),
(2, 3, 1, 96.00),
(2, 2, 1, 35.00),
(3, 5, 1, 155.00),
(3, 6, 1, 28.00),
(4, 8, 1, 220.00),
(5, 8, 1, 220.00),
(5, 6, 1, 28.00),
(6, 8, 1, 220.00),
(6, 9, 1, 62.00),
(7, 8, 1, 220.00),
(7, 1, 1, 52.00),
(7, 2, 1, 35.00),
(8, 8, 1, 220.00),
(8, 1, 1, 52.00),
(8, 6, 1, 28.00),
(8, 2, 1, 35.00),
(9, 8, 1, 220.00),
(9, 5, 1, 155.00),
(10, 8, 1, 220.00),
(10, 10, 1, 45.00),
(10, 6, 1, 28.00),
(11, 4, 1, 410.00),
(12, 4, 1, 410.00),
(12, 1, 1, 52.00),
(13, 4, 1, 410.00),
(13, 1, 1, 52.00),
(13, 10, 1, 45.00),
(14, 4, 1, 410.00),
(14, 5, 1, 155.00);