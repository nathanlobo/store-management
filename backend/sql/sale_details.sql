SELECT sale_item_id,
       sale_id,
       product_id,
       quantity,
       unit_price
FROM SALE_ITEM
ORDER BY sale_item_id DESC
LIMIT 100;
