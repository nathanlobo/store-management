import { useEffect, useMemo, useState } from 'react';
import LoginPortal from './components/LoginPortal.jsx';
import CashierDashboard from './components/CashierDashboard.jsx';
import ManagerDashboard from './components/ManagerDashboard.jsx';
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

function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  });
  const [products, setProducts] = useState([]);
  const [revenueData, setRevenueData] = useState([]);
  const [logs, setLogs] = useState([]);
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const isManager = useMemo(() => user?.role === 'MANAGER', [user]);
  const isCashier = useMemo(() => user?.role === 'CASHIER', [user]);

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
  }

  async function refreshAll() {
    setErrorMessage('');
    setLoading(true);

    try {
      await fetchProducts();
      if (isManager) {
        await fetchManagerData();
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

  async function handleLogin(name, password) {
    setLoading(true);
    setErrorMessage('');

    try {
      const data = await login(name, password);
      setToken(data.token);
      setUser(data.user);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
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

  if (!token || !user) {
    return <LoginPortal onLogin={handleLogin} errorMessage={errorMessage} loading={loading} />;
  }

  return (
    <main>
      <div className="fixed right-4 top-4 z-20 flex items-center gap-2">
        <span className="rounded-md border border-neonCyan/35 bg-[#0a1017]/90 px-3 py-1 text-xs uppercase tracking-widest text-neonCyan">
          {user.name} | {user.role}
        </span>
        <button
          onClick={handleLogout}
          className="rounded-md border border-neonPink/50 bg-neonPink/10 px-3 py-1 text-xs uppercase tracking-widest text-neonPink shadow-[0_0_10px_rgba(255,0,127,0.35)]"
        >
          Logout
        </button>
      </div>

      {isCashier ? (
        <CashierDashboard
          user={user}
          products={products}
          onRefreshProducts={fetchProducts}
          onProcessSale={handleProcessSale}
          loading={loading}
          errorMessage={errorMessage}
        />
      ) : null}

      {isManager ? (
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
        />
      ) : null}
    </main>
  );
}

export default App;
