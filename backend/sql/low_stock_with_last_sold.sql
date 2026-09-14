-- USE store_management;
SELECT product_id,
       name,
       stock_quantity
FROM PRODUCT
ORDER BY stock_quantity ASC
LIMIT 100;
