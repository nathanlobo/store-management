- [backend/server.js#L67]: SELECT employees used by ensureDefaultUsers (check existing roles)  
- [backend/server.js#L78]: INSERT EMPLOYEE (create default manager)  
- [backend/server.js#L86]: INSERT EMPLOYEE (create default cashier)  
- [backend/server.js#L94]: INSERT EMPLOYEE (create default accountant)  

- [backend/server.js#L103]: GET /api/employees — SELECT employee list for manager UI  
- [backend/server.js#L131]: POST /api/employees — check username uniqueness (SELECT)  
- [backend/server.js#L137]: POST /api/employees — INSERT employee  
- [backend/server.js#L165]: PUT /api/employees/:id — check username uniqueness (SELECT)  
- [backend/server.js#L172]: PUT /api/employees/:id — UPDATE employee (with password)  
- [backend/server.js#L174]: PUT /api/employees/:id — UPDATE employee (without password)  
- [backend/server.js#L193]: DELETE /api/employees/:id — DELETE employee  

- [backend/server.js#L204]: GET /api/accountant/sales — SELECT joined SALE / SALE_ITEM / PRODUCT / EMPLOYEE (full rows for accountant)  
- [backend/server.js#L221]: GET /api/accountant/summary — SUM total_revenue  
- [backend/server.js#L222]: GET /api/accountant/summary — COUNT total_sales  
- [backend/server.js#L223]: GET /api/accountant/summary — AVG avg_sale  
- [backend/server.js#L226]: GET /api/accountant/summary — SELECT top products (GROUP BY, ORDER BY, LIMIT 10)  

- [backend/server.js#L242]: GET /api/health — simple `SELECT 1` health check  

- [backend/server.js#L261]: POST /api/auth/login — SELECT employee by LOWER(username) (login by username)  
- [backend/server.js#L272]: POST /api/auth/login — SELECT employee by LOWER(name) (fallback login by name)  

- [backend/server.js#L314]: GET /api/products — SELECT product list  
- [backend/server.js#L332]: POST /api/products — INSERT product  
- [backend/server.js#L352]: PUT /api/products/:id — UPDATE product  
- [backend/server.js#L370]: DELETE /api/products/:id — DELETE product  

- [backend/server.js#L402]: POST /api/sales/process — SELECT PRODUCT ... FOR UPDATE (lock row during sale)  
- [backend/server.js#L429]: POST /api/sales/process — INSERT INTO SALE (create sale header)  
- [backend/server.js#L438]: POST /api/sales/process — INSERT INTO SALE_ITEM (bulk insert values)  
- [backend/server.js#L444]: POST /api/sales/process — UPDATE PRODUCT to decrement stock  
- (also `START TRANSACTION`, `COMMIT`, `ROLLBACK` used around these operations)  

- [backend/server.js#L473]: GET /api/sales/mine — SELECT sale + sale_item + product for current cashier (LIMIT 100)  
- [backend/server.js#L494]: GET /api/dashboard/revenue — SELECT DATE(sale_date) AS sale_day, daily totals GROUP BY DATE, filtered by INTERVAL ? DAY  
- [backend/server.js#L513]: GET /api/dashboard/logs — SELECT sale logs (joined with employee and sale_item, GROUP BY, LIMIT 100)  

- [backend/server.js#L539]: startServer check — `SELECT 1` before initializing server
