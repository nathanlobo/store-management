SELECT employee_id,
       COUNT(*) AS sales_count,
       ROUND(SUM(total_amount), 2) AS total_revenue
FROM SALE
GROUP BY employee_id
ORDER BY total_revenue DESC;
