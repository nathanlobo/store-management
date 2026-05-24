# Test Guide: Neon Store Management System

This guide outlines the steps to verify the functionality of your full-stack Store Management System.

## Phase 1: Environment Setup
1.  **Database**: Execute the [schema.sql](schema.sql) script in your MySQL instance.
2.  **Backend Config**:
    - Navigate to `backend/`.
    - Create a `.env` file based on `.env.example`.
    - Ensure `DB_PASSWORD` matches your local MySQL password.
3.  **Start Backend**: `npm run dev` (Look for "Backend listening on port 5000").
4.  **Start Frontend**: `npm run dev` from the `frontend/` folder.

---

## Phase 2: Authentication & RBAC
### Test 1: Manager Login
- **Action**: Go to the login portal. Enter `manager` and `Manager@123`.
- **Expected**: Dashboard title should say "Manager Control Matrix". You should see "Inventory Control", "Revenue Pulse", and "Raw Sales Logs".

### Test 2: Cashier Login
- **Action**: Logout and login with `cashier` and `Cashier@123`.
- **Expected**: Dashboard should say "Cashier Velocity Mode". You should see a product catalog, a numeric keypad, and a cart.
- **Verification**: Ensure the "Inventory Control" and "Revenue Pulse" sections are **not** visible.

### Test 3: Password Toggle
- **Action**: Click the "eye" icon in the password field during login.
- **Expected**: Password should toggle between dots and plain text.

---

## Phase 3: Inventory Management (Manager Only)
### Test 4: Add New Product
- **Action**: Log in as Manager. In "Inventory Control", add a product:
    - Name: `Neon Energy Drink`
    - Category: `Beverages`
    - Price: `₹4.50`
    - Stock: `50`
- **Expected**: Product should appear in the table below.

### Test 4b: Create Employee (Manager Only)
- **Action**: While logged in as Manager, open "Employee Management". Create a new employee:
    - Name: `alice`
    - Role: `ACCOUNTANT`
    - Password: `Alice@123`
- **Expected**: Employee should appear in the list and be able to login separately.

### Test 5: Update Product
- **Action**: Click "Edit" on the product you just created. Change stock to `100`. Click "Update Product".
- **Expected**: Table should immediately reflect `100` stock.

---

## Phase 4: Sales & Transactions (Cashier/Manager)
### Test 6: Process a Sale
- **Action**: Log in as Cashier.
- **Action**: Click a product in the catalog.
- **Action**: Use the keypad to enter `2`. Click "Add To Cart".
- **Action**: Click "Confirm Sale".
- **Expected**: A "Receipt" should appear at the bottom of the cart. The shelf stock in "Quick Catalog" should automatically decrement by 2.

### Test 7: Insufficient Stock Prevention
- **Action**: Try to add `999` quantity of an item to the cart and confirm sale.
- **Expected**: An error message "Insufficient stock for [Product Name]" should appear.

---

## Phase 5: Analytics & Logs (Manager Only)
### Test 8: Revenue Pulse
- **Action**: After making a sale, log in as Manager.
- **Expected**: The "Revenue Pulse" chart should show a bar for today. The "Total Revenue" card should reflect the sale value.

### Test 9: Raw Sales Logs
- **Action**: Look at the "Raw Sales Logs" section.
- **Expected**: Your recent sale should appear with the correct ID, Timestamp, Total, and Employee Name.

---

## Phase 6: Code Audit (Compliance Check)
- **Check**: Open [backend/server.js](backend/server.js).
- **Verification**: Search for keywords like `SELECT`, `INSERT`, `UPDATE`, `START TRANSACTION`. Use `Ctrl+F` to search for `prisma` or `sequelize`.
- **Expected**: You should find many raw SQL strings and **zero** instances of ORMs or Query Builders.
