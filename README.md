# Store Management System (Neon Cyberpunk)

Full-stack Store Management System built with:

- React (frontend)
- Node.js + Express (backend)
- MySQL + mysql2 raw SQL queries only

## 1. Project Structure

- `schema.sql` - MySQL database schema (EMPLOYEE, PRODUCT, SALE, SALE_ITEM)
- `backend/server.js` - Express API with JWT auth, RBAC, raw SQL routes, and transaction-safe sale processing
- `frontend/src/App.jsx` - Role-based router and app shell
- `frontend/src/components/LoginPortal.jsx` - Unified neon login portal
- `frontend/src/components/CashierDashboard.jsx` - Fast cashier interface + keypad/cart/checkout
- `frontend/src/components/ManagerDashboard.jsx` - Inventory CRUD + sales analytics + logs
- `frontend/src/components/EmployeeManager.jsx` - Dedicated employee details page for add/edit/delete
- `frontend/src/components/AccountantDashboard.jsx` - Professional accounting dashboard (sales listing, summaries, top products)

## 2. Setup

### Database

1. Create your MySQL database and tables:
   - Run `schema.sql` in MySQL.

### Backend

1. Copy `backend/.env.example` to `backend/.env` and fill values.
2. Install dependencies:
   - `cd backend`
   - `npm install`
3. Start server:
   - `npm run dev`

Backend will auto-create one default manager and one default cashier user if missing.
Credentials are defined in `backend/.env`.

### Frontend

1. Copy `frontend/.env.example` to `frontend/.env`.
2. Install dependencies:
   - `cd frontend`
   - `npm install`
3. Start frontend:
   - `npm run dev`

## 3. Core API Endpoints

- `POST /api/auth/login` - authenticate employee
- `GET /api/products` - list products (manager/cashier)
- `POST /api/products` - create product (manager)
- `GET /api/employees` - list employees (manager)
- `POST /api/employees` - create employee (manager)
- `PUT /api/employees/:id` - update employee (manager)
- `DELETE /api/employees/:id` - delete employee (manager)
- `PUT /api/products/:id` - update product (manager)
- `DELETE /api/products/:id` - delete product (manager)
- `POST /api/sales/process` - process transaction with SQL transaction (cashier/manager)
- `GET /api/dashboard/revenue?days=14` - revenue grouped by day (manager)
- `GET /api/dashboard/logs` - recent sales logs (manager)
- `GET /api/accountant/sales` - detailed sales (accountant/manager)
- `GET /api/accountant/summary` - sales summary and top products (accountant/manager)

## 4. Routes

- `/login` - login screen
- `/admin` - manager dashboard
- `/employees` - dedicated employee management page
- `/cashier-panel` - cashier dashboard
- `/accounts` - accountant dashboard

## 5. Notes

- All DB interactions in backend use explicit raw SQL strings with `mysql2`.
- No ORM or query builder is used.
- Frontend is mobile-responsive and styled with Tailwind neon effects.
- All visible currency in the frontend is formatted in Indian Rupees (INR).
