import { useEffect, useMemo, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import LoginPortal from './components/LoginPortal.jsx';
import CashierDashboard from './components/CashierDashboard.jsx';
import ManagerDashboard from './components/ManagerDashboard.jsx';
import EmployeeManager from './components/EmployeeManager.jsx';
import {
  createProduct,
  deleteProduct,
  getLogs,
  getProducts,
  getRevenue,
  login,
  processSale,
  updateProduct
} from './api.js';
import { getEmployees, getAccountantSales, getAccountantSummary } from './api.js';
import AccountantDashboard from './components/AccountantDashboard.jsx';

const roleHomePath = {
  MANAGER: '/admin',
  CASHIER: '/cashier-panel',
  ACCOUNTANT: '/accounts'
};

function RequireAuth({ token, user, children }) {
  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function RequireRole({ user, roles, children }) {
  if (!user || !roles.includes(user.role)) {
    return <Navigate to={roleHomePath[user?.role] || '/login'} replace />;
  }

  return children;
}

function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem('user');
      return raw && raw !== 'undefined' ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [products, setProducts] = useState([]);
  const [revenueData, setRevenueData] = useState([]);
  const [logs, setLogs] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [accountantSales, setAccountantSales] = useState([]);
  const [accountantSummary, setAccountantSummary] = useState({ total_revenue: 0, total_sales: 0, avg_sale: 0, topProducts: [] });
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const isManager = useMemo(() => user?.role === 'MANAGER', [user]);
  const isCashier = useMemo(() => user?.role === 'CASHIER', [user]);
  const isAccountant = useMemo(() => user?.role === 'ACCOUNTANT', [user]);
  const adminSelected = location.pathname === '/admin' || location.pathname.startsWith('/admin');
  const employeesSelected = location.pathname === '/employees';
  const defaultHomePath = roleHomePath[user?.role] || '/login';

  async function fetchProducts() {
    if (!token) {
      return;
    }

    const data = await getProducts(token);
    setProducts(data);
  }

  async function fetchManagerData() {
    if (!token || !isManager) {
      return;
    }

    const [revenue, logsData] = await Promise.all([getRevenue(token, 14), getLogs(token)]);
    setRevenueData(revenue);
    setLogs(logsData);
    // also fetch employees for manager
    try {
      const emps = await getEmployees(token);
      setEmployees(emps);
    } catch (err) {
      // ignore here - handled by UI
    }
  }

  async function fetchAccountantData() {
    if (!token || !isAccountant) return;

    try {
      const [sales, summary] = await Promise.all([getAccountantSales(token), getAccountantSummary(token)]);
      setAccountantSales(sales);
      setAccountantSummary(summary);
    } catch (err) {
      setErrorMessage(err.message);
    }
  }

  async function refreshAll() {
    setErrorMessage('');
    setLoading(true);

    try {
      await fetchProducts();
      if (isManager) {
        await fetchManagerData();
      }
      if (isAccountant) {
        await fetchAccountantData();
      }
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!token || !user) {
      return;
    }

    refreshAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, user?.role]);

  useEffect(() => {
    if (!token || !user) {
      if (location.pathname !== '/login') {
        navigate('/login', { replace: true });
      }
      return;
    }

    if (location.pathname === '/' || location.pathname === '/login') {
      navigate(defaultHomePath, { replace: true });
    }
  }, [defaultHomePath, location.pathname, navigate, token, user]);

  async function handleLogin(name, password) {
    setLoading(true);
    setErrorMessage('');

    try {
      const data = await login(name, password);
      setToken(data.token);
      setUser(data.user);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      navigate(roleHomePath[data.user.role] || '/login', { replace: true });
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  function handleLogout() {
    setToken('');
    setUser(null);
    setProducts([]);
    setRevenueData([]);
    setLogs([]);
    setErrorMessage('');
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login', { replace: true });
  }

  async function handleCreateProduct(product) {
    setLoading(true);
    setErrorMessage('');

    try {
      await createProduct(token, product);
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdateProduct(id, product) {
    setLoading(true);
    setErrorMessage('');

    try {
      await updateProduct(token, id, product);
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleDeleteProduct(id) {
    setLoading(true);
    setErrorMessage('');

    try {
      await deleteProduct(token, id);
      await refreshAll();
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleProcessSale(items) {
    setLoading(true);
    setErrorMessage('');

    try {
      const result = await processSale(token, items);
      if (isManager) {
        await fetchManagerData();
      }
      return result;
    } catch (error) {
      setErrorMessage(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  }

  // show the top-right shell (tabs + logout) on all pages except login
  const shellVisible = location.pathname !== '/login';

  return (
    <main>

      {shellVisible && token && user ? (
        <div className="fixed right-4 top-4 z-20 flex items-center gap-2">
          {isManager ? (
            <>
              <button
                onClick={() => refreshAll()}
                title="Refresh"
                className="px-3 py-1 text-xs uppercase tracking-widest font-medium text-neonGreen/60 hover:bg-white/2"
              >
                Refresh
              </button>
              <div className="inline-flex rounded-md border border-neonCyan/20 bg-transparent overflow-hidden">
                <button
                  onClick={() => navigate('/admin')}
                  className={`px-3 py-1 text-xs uppercase tracking-widest font-medium ${adminSelected ? 'bg-neonCyan/20 text-neonCyan shadow-[inset_0_0_8px_rgba(0,240,255,0.06)]' : 'text-neonCyan/60 hover:bg-white/2'}`}
                >
                  Admin
                </button>
                <button
                  onClick={() => navigate('/employees')}
                  className={`px-3 py-1 text-xs uppercase tracking-widest font-medium ${employeesSelected ? 'bg-neonGreen/20 text-neonGreen shadow-[inset_0_0_8px_rgba(57,255,20,0.06)]' : 'text-neonGreen/60 hover:bg-white/2'}`}
                >
                  Employees
                </button>
              </div>
            </>
          ) : null}

          <div className="ml-3">
            <button
              onClick={handleLogout}
              className="rounded-md border border-neonPink/50 bg-neonPink/10 px-3 py-1 text-xs uppercase tracking-widest text-neonPink shadow-[0_0_10px_rgba(255,0,127,0.35)]"
            >
              Logout
            </button>
          </div>
        </div>
      ) : null}

      <Routes>
        <Route
          path="/login"
          element={
            token && user ? (
              <Navigate to={defaultHomePath} replace />
            ) : (
              <LoginPortal onLogin={handleLogin} errorMessage={errorMessage} loading={loading} />
            )
          }
        />

        <Route path="/" element={<Navigate to={token && user ? defaultHomePath : '/login'} replace />} />

        <Route
          path="/admin"
          element={
            <RequireAuth token={token} user={user}>
              <RequireRole user={user} roles={['MANAGER']}>
                <ManagerDashboard
                  user={user}
                  products={products}
                  revenueData={revenueData}
                  logs={logs}
                  loading={loading}
                  errorMessage={errorMessage}
                  onRefreshAll={refreshAll}
                  onCreateProduct={handleCreateProduct}
                  onUpdateProduct={handleUpdateProduct}
                  onDeleteProduct={handleDeleteProduct}
                  onManageEmployees={() => navigate('/employees')}
                />
              </RequireRole>
            </RequireAuth>
          }
        />

        <Route
          path="/employees"
          element={
            <RequireAuth token={token} user={user}>
              <RequireRole user={user} roles={['MANAGER']}>
                <EmployeeManager
                  token={token}
                  user={user}
                  initialEmployees={employees}
                  onRefreshAll={refreshAll}
                  onBackToAdmin={() => navigate('/admin')}
                  onLogout={handleLogout}
                />
              </RequireRole>
            </RequireAuth>
          }
        />

        <Route
          path="/cashier-panel"
          element={
            <RequireAuth token={token} user={user}>
              <RequireRole user={user} roles={['CASHIER']}>
                <CashierDashboard
                  user={user}
                  products={products}
                  onRefreshProducts={fetchProducts}
                  onProcessSale={handleProcessSale}
                  loading={loading}
                  errorMessage={errorMessage}
                />
              </RequireRole>
            </RequireAuth>
          }
        />

        <Route
          path="/accounts"
          element={
            <RequireAuth token={token} user={user}>
              <RequireRole user={user} roles={['ACCOUNTANT']}>
                <AccountantDashboard
                  user={user}
                  sales={accountantSales}
                  summary={accountantSummary}
                  onRefresh={fetchAccountantData}
                  loading={loading}
                  errorMessage={errorMessage}
                />
              </RequireRole>
            </RequireAuth>
          }
        />

        <Route path="*" element={<Navigate to={token && user ? defaultHomePath : '/login'} replace />} />
      </Routes>
    </main>
  );
}

export default App;
