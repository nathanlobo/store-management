require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = Number(process.env.PORT || 5000);
const JWT_SECRET = process.env.JWT_SECRET || 'change_this_secret';

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'store_management',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

app.use(cors());
app.use(helmet());
app.use(morgan('dev'));
app.use(express.json());

function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Missing or invalid authorization header' });
  }

  const token = authHeader.slice(7);

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    return next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden for this role' });
    }

    return next();
  };
}

async function ensureDefaultUsers() {
  const managerName = process.env.DEFAULT_MANAGER_NAME || 'manager';
  const managerPassword = process.env.DEFAULT_MANAGER_PASSWORD || 'Manager@123';
  const cashierName = process.env.DEFAULT_CASHIER_NAME || 'cashier';
  const cashierPassword = process.env.DEFAULT_CASHIER_PASSWORD || 'Cashier@123';

  const [existingUsers] = await pool.query(
    'SELECT employee_id, name, role FROM EMPLOYEE WHERE role IN (?, ?)',
    ['MANAGER', 'CASHIER']
  );

  const hasManager = existingUsers.some((u) => u.role === 'MANAGER');
  const hasCashier = existingUsers.some((u) => u.role === 'CASHIER');

  if (!hasManager) {
    const managerHash = await bcrypt.hash(managerPassword, 10);
    await pool.query(
      'INSERT INTO EMPLOYEE (name, role, password) VALUES (?, ?, ?)',
      [managerName, 'MANAGER', managerHash]
    );
  }

  if (!hasCashier) {
    const cashierHash = await bcrypt.hash(cashierPassword, 10);
    await pool.query(
      'INSERT INTO EMPLOYEE (name, role, password) VALUES (?, ?, ?)',
      [cashierName, 'CASHIER', cashierHash]
    );
  }
}

app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    return res.json({ status: 'ok' });
  } catch (error) {
    return res.status(500).json({ status: 'error', message: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { name, password } = req.body;

  if (!name || !password) {
    return res.status(400).json({ message: 'Name and password are required' });
  }

  try {
    const [rows] = await pool.query(
      'SELECT employee_id, name, role, password FROM EMPLOYEE WHERE name = ? LIMIT 1',
      [name]
    );

    if (rows.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const employee = rows[0];
    const passwordValid = await bcrypt.compare(password, employee.password);

    if (!passwordValid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      {
        employee_id: employee.employee_id,
        name: employee.name,
        role: employee.role
      },
      JWT_SECRET,
      { expiresIn: '8h' }
    );

    return res.json({
      token,
      user: {
        employee_id: employee.employee_id,
        name: employee.name,
        role: employee.role
      }
    });
  } catch (error) {
    return res.status(500).json({ message: 'Login failed', error: error.message });
  }
});

app.get('/api/products', authenticateToken, async (_req, res) => {
  try {
    const [products] = await pool.query(
      'SELECT product_id, name, category, price, stock_quantity FROM PRODUCT ORDER BY name ASC'
    );

    return res.json(products);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch products', error: error.message });
  }
});

app.post('/api/products', authenticateToken, authorizeRoles('MANAGER'), async (req, res) => {
  const { name, category, price, stock_quantity } = req.body;

  if (!name || !category || price == null || stock_quantity == null) {
    return res.status(400).json({ message: 'name, category, price and stock_quantity are required' });
  }

  try {
    const [result] = await pool.query(
      'INSERT INTO PRODUCT (name, category, price, stock_quantity) VALUES (?, ?, ?, ?)',
      [name, category, Number(price), Number(stock_quantity)]
    );

    return res.status(201).json({ product_id: result.insertId, message: 'Product created' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to create product', error: error.message });
  }
});

app.put('/api/products/:id', authenticateToken, authorizeRoles('MANAGER'), async (req, res) => {
  const { id } = req.params;
  const { name, category, price, stock_quantity } = req.body;

  if (!name || !category || price == null || stock_quantity == null) {
    return res.status(400).json({ message: 'name, category, price and stock_quantity are required' });
  }

  try {
    const [result] = await pool.query(
      'UPDATE PRODUCT SET name = ?, category = ?, price = ?, stock_quantity = ? WHERE product_id = ?',
      [name, category, Number(price), Number(stock_quantity), Number(id)]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }

    return res.json({ message: 'Product updated' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update product', error: error.message });
  }
});

app.delete('/api/products/:id', authenticateToken, authorizeRoles('MANAGER'), async (req, res) => {
  const { id } = req.params;

  try {
    const [result] = await pool.query('DELETE FROM PRODUCT WHERE product_id = ?', [Number(id)]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }

    return res.json({ message: 'Product deleted' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to delete product', error: error.message });
  }
});

app.post('/api/sales/process', authenticateToken, authorizeRoles('CASHIER', 'MANAGER'), async (req, res) => {
  const { items } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: 'items[] is required and must be non-empty' });
  }

  const connection = await pool.getConnection();

  try {
    await connection.query('START TRANSACTION');

    const normalizedItems = [];

    for (const item of items) {
      if (!item.product_id || !item.quantity || Number(item.quantity) <= 0) {
        throw new Error('Each item must include valid product_id and quantity > 0');
      }

      const [productRows] = await connection.query(
        'SELECT product_id, name, price, stock_quantity FROM PRODUCT WHERE product_id = ? FOR UPDATE',
        [Number(item.product_id)]
      );

      if (productRows.length === 0) {
        throw new Error(`Product ${item.product_id} not found`);
      }

      const product = productRows[0];
      const qty = Number(item.quantity);

      if (product.stock_quantity < qty) {
        throw new Error(`Insufficient stock for ${product.name}`);
      }

      normalizedItems.push({
        product_id: product.product_id,
        name: product.name,
        quantity: qty,
        unit_price: Number(product.price),
        line_total: Number(product.price) * qty
      });
    }

    const totalAmount = normalizedItems.reduce((sum, item) => sum + item.line_total, 0);

    const [saleInsertResult] = await connection.query(
      'INSERT INTO SALE (sale_date, total_amount, employee_id) VALUES (NOW(), ?, ?)',
      [totalAmount, req.user.employee_id]
    );

    const saleId = saleInsertResult.insertId;

    const saleItemValues = normalizedItems.map((item) => [saleId, item.product_id, item.quantity, item.unit_price]);

    await connection.query(
      'INSERT INTO SALE_ITEM (sale_id, product_id, quantity, unit_price) VALUES ?',
      [saleItemValues]
    );

    for (const item of normalizedItems) {
      await connection.query(
        'UPDATE PRODUCT SET stock_quantity = stock_quantity - ? WHERE product_id = ?',
        [item.quantity, item.product_id]
      );
    }

    await connection.query('COMMIT');

    return res.status(201).json({
      message: 'Sale processed successfully',
      receipt: {
        sale_id: saleId,
        cashier: req.user.name,
        sale_date: new Date().toISOString(),
        items: normalizedItems,
        total_amount: Number(totalAmount.toFixed(2))
      }
    });
  } catch (error) {
    await connection.query('ROLLBACK');
    return res.status(400).json({ message: 'Sale failed', error: error.message });
  } finally {
    connection.release();
  }
});

app.get('/api/dashboard/revenue', authenticateToken, authorizeRoles('MANAGER'), async (req, res) => {
  const days = Number(req.query.days || 14);

  try {
    const [rows] = await pool.query(
      `SELECT DATE(sale_date) AS sale_day,
              ROUND(SUM(total_amount), 2) AS daily_total,
              COUNT(*) AS total_sales
       FROM SALE
       WHERE sale_date >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
       GROUP BY DATE(sale_date)
       ORDER BY sale_day ASC`,
      [days]
    );

    return res.json(rows);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch revenue data', error: error.message });
  }
});

app.get('/api/dashboard/logs', authenticateToken, authorizeRoles('MANAGER'), async (_req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT s.sale_id,
              s.sale_date,
              s.total_amount,
              e.name AS employee_name,
              e.role,
              COUNT(si.sale_item_id) AS line_items
       FROM SALE s
       INNER JOIN EMPLOYEE e ON s.employee_id = e.employee_id
       LEFT JOIN SALE_ITEM si ON s.sale_id = si.sale_id
       GROUP BY s.sale_id, s.sale_date, s.total_amount, e.name, e.role
       ORDER BY s.sale_date DESC
       LIMIT 100`
    );

    return res.json(rows);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch logs', error: error.message });
  }
});

app.use((err, _req, res, _next) => {
  return res.status(500).json({ message: 'Unexpected server error', error: err.message });
});

async function startServer() {
  try {
    await pool.query('SELECT 1');
    await ensureDefaultUsers();

    app.listen(PORT, () => {
      console.log(`Backend listening on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
}

startServer();
