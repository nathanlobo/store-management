import { useMemo, useState } from 'react';
import { formatRupees } from '../utils/currency.js';
import FloatingField from './FloatingField.jsx';
import useSortableRows from '../hooks/useSortableRows.js';

const blankProduct = {
  name: '',
  category: '',
  price: '',
  stock_quantity: ''
};

function ManagerDashboard({
  user,
  products,
  revenueData,
  logs,
  loading,
  errorMessage,
  onRefreshAll,
  onCreateProduct,
  onUpdateProduct,
  onDeleteProduct,
  onManageEmployees
}) {
  const [form, setForm] = useState(blankProduct);
  const [editingId, setEditingId] = useState(null);

  const revenueSeries = useMemo(() => {
    const byDay = new Map(
      revenueData.map((day) => [String(day.sale_day).slice(0, 10), Number(day.daily_total || 0)])
    );

    const days = 14;
    const series = [];

    for (let offset = days - 1; offset >= 0; offset -= 1) {
      const date = new Date();
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - offset);

      const key = date.toISOString().slice(0, 10);
      series.push({
        sale_day: key,
        daily_total: byDay.get(key) || 0,
        total_sales: 0
      });
    }

    return series;
  }, [revenueData]);

  const maxRevenue = useMemo(() => {
    if (revenueSeries.length === 0) {
      return 1;
    }

    return Math.max(...revenueSeries.map((day) => Number(day.daily_total || 0)), 1);
  }, [revenueSeries]);

  const totalRevenue = useMemo(
    () => revenueSeries.reduce((sum, d) => sum + Number(d.daily_total || 0), 0),
    [revenueSeries]
  );

  const avgRevenue = useMemo(() => {
    if (revenueSeries.length === 0) {
      return 0;
    }

    return totalRevenue / revenueSeries.length;
  }, [revenueSeries.length, totalRevenue]);

  const { sortedRows: sortedProducts, sortConfig: productSort, handleSort: handleProductSort } = useSortableRows(
    products,
    {
      name: (product) => String(product.name || ''),
      category: (product) => String(product.category || ''),
      price: (product) => Number(product.price),
      stock_quantity: (product) => Number(product.stock_quantity)
    },
    'name',
    'asc'
  );

  const { sortedRows: sortedLogs, sortConfig: logSort, handleSort: handleLogSort } = useSortableRows(
    logs,
    {
      sale_id: (log) => Number(log.sale_id),
      sale_date: (log) => new Date(log.sale_date).getTime(),
      employee_name: (log) => String(log.employee_name || ''),
      role: (log) => String(log.role || ''),
      line_items: (log) => Number(log.line_items),
      total_amount: (log) => Number(log.total_amount)
    },
    'sale_date',
    'desc'
  );

  function loadProductIntoForm(product) {
    setEditingId(product.product_id);
    setForm({
      name: product.name,
      category: product.category,
      price: String(product.price),
      stock_quantity: String(product.stock_quantity)
    });
  }

  function clearForm() {
    setEditingId(null);
    setForm(blankProduct);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const payload = {
      name: form.name.trim(),
      category: form.category.trim(),
      price: Number(form.price),
      stock_quantity: Number(form.stock_quantity)
    };

    if (editingId) {
      await onUpdateProduct(editingId, payload);
    } else {
      await onCreateProduct(payload);
    }

    clearForm();
    await onRefreshAll();
  }

  return (
    <div className="neon-grid min-h-screen p-4 sm:p-7">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-title text-xs uppercase tracking-[0.4em] text-neonCyan">Manager Control Dash</p>
          <h1 className="font-title text-2xl uppercase text-white sm:text-3xl">Hello, {user.name}</h1>
        </div>
      </header>

      <div className="mb-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="panel rounded-xl p-4 shadow-[0_0_20px_rgba(0,240,255,0.18)]">
          <p className="text-xs uppercase tracking-[0.2em] text-cyan-100/70">Products</p>
          <p className="font-title text-3xl text-neonCyan">{products.length}</p>
        </div>
        <div className="panel rounded-xl p-4 shadow-[0_0_20px_rgba(57,255,20,0.18)]">
          <p className="text-xs uppercase tracking-[0.2em] text-cyan-100/70">Revenue</p>
          <p className="font-title text-3xl text-neonGreen">{formatRupees(totalRevenue)}</p>
        </div>
        <div className="panel rounded-xl p-4 shadow-[0_0_20px_rgba(255,0,127,0.18)]">
          <p className="text-xs uppercase tracking-[0.2em] text-cyan-100/70">Sales Logs</p>
          <p className="font-title text-3xl text-neonPink">{logs.length}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 2xl:grid-cols-12">
        <section className="panel rounded-xl p-4 2xl:col-span-5">
          <h2 className="mb-3 font-title text-lg uppercase text-neonCyan">Inventory Control</h2>

          <form onSubmit={handleSubmit} className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <FloatingField
              label="Product name"
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              required
            />
            <FloatingField
              label="Category"
              value={form.category}
              onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
              required
            />
            <FloatingField
              label="Price"
              value={form.price}
              onChange={(e) => setForm((prev) => ({ ...prev, price: e.target.value }))}
              type="number"
              step="0.01"
              min="0"
              required
            />
            <FloatingField
              label="Stock"
              value={form.stock_quantity}
              onChange={(e) => setForm((prev) => ({ ...prev, stock_quantity: e.target.value }))}
              type="number"
              min="0"
              required
            />

            <button
              type="submit"
              className="rounded-md border border-neonGreen/45 bg-neonGreen/10 px-4 py-2 text-sm uppercase tracking-widest text-neonGreen shadow-[0_0_12px_rgba(57,255,20,0.35)]"
            >
              {editingId ? 'Update Product' : 'Add Product'}
            </button>
            <button
              type="button"
              onClick={clearForm}
              className="rounded-md border border-neonPink/45 bg-neonPink/10 px-4 py-2 text-sm uppercase tracking-widest text-neonPink"
            >
              Clear
            </button>
          </form>

          <div className="neon-scroll max-h-[42vh] overflow-auto pr-1">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="text-left text-cyan-100/80">
                  <th className="pb-2">
                    <button type="button" onClick={() => handleProductSort('name')} className="flex items-center gap-1 uppercase tracking-wider hover:text-neonCyan">
                      Name
                      {productSort.key === 'name' ? <span>{productSort.direction === 'asc' ? '↑' : '↓'}</span> : null}
                    </button>
                  </th>
                  <th className="pb-2">
                    <button type="button" onClick={() => handleProductSort('price')} className="flex items-center gap-1 uppercase tracking-wider hover:text-neonCyan">
                      Price
                      {productSort.key === 'price' ? <span>{productSort.direction === 'asc' ? '↑' : '↓'}</span> : null}
                    </button>
                  </th>
                  <th className="pb-2">
                    <button type="button" onClick={() => handleProductSort('stock_quantity')} className="flex items-center gap-1 uppercase tracking-wider hover:text-neonCyan">
                      Stock
                      {productSort.key === 'stock_quantity' ? <span>{productSort.direction === 'asc' ? '↑' : '↓'}</span> : null}
                    </button>
                  </th>
                  <th className="pb-2">Action</th>
                </tr>
              </thead>
              <tbody>
                {sortedProducts.map((product) => (
                  <tr key={product.product_id} className="border-t border-neonCyan/15">
                    <td className="py-2">
                      <p className="font-title text-xs uppercase text-white">{product.name}</p>
                      <p className="text-xs text-cyan-100/60">{product.category}</p>
                    </td>
                    <td className="py-2 text-neonCyan">{formatRupees(product.price)}</td>
                    <td className={`py-2 ${product.stock_quantity < 5 ? 'text-neonPink' : 'text-neonGreen'}`}>
                      {product.stock_quantity}
                    </td>
                    <td className="py-2">
                      <div className="flex gap-2">
                        <button onClick={() => loadProductIntoForm(product)} className="text-xs text-neonCyan">
                          Edit
                        </button>
                        <button onClick={() => onDeleteProduct(product.product_id)} className="text-xs text-neonPink">
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="panel rounded-xl p-4 2xl:col-span-4">
          <h2 className="mb-3 font-title text-lg uppercase text-neonCyan">Revenue Pulse</h2>
          <div className="rounded-md border border-neonCyan/20 bg-[#081019] p-3">
            <div className="mb-3 flex items-center justify-between text-[11px] uppercase tracking-[0.22em] text-cyan-100/65">
              <span>14-day revenue trend</span>
              <span>{formatRupees(avgRevenue)} avg/day</span>
            </div>
            <div className="neon-scroll flex h-60 items-end gap-1.5 overflow-x-auto rounded-md bg-[#061018] px-2 py-3 shadow-[inset_0_0_0_1px_rgba(0,240,255,0.08)]">
              {revenueSeries.length === 0 ? (
                <p className="text-sm text-cyan-100/60">No sales yet.</p>
              ) : (
                revenueSeries.map((day) => {
                  const value = Number(day.daily_total || 0);
                  const heightPx = Math.max((value / maxRevenue) * 180, value > 0 ? 18 : 8);
                  const label = String(day.sale_day).slice(5).replace(/-/g, '/');

                  return (
                    <div key={day.sale_day} className="flex w-[44px] shrink-0 flex-col items-center gap-1.5 sm:w-[48px]">
                      <div
                        style={{ height: `${heightPx}px` }}
                        className={`w-full rounded-t-sm bg-gradient-to-t from-neonCyan/80 via-neonGreen/70 to-neonPink/90 shadow-[0_0_15px_rgba(0,240,255,0.45)] ${value === 0 ? 'opacity-35' : ''}`}
                        title={`${day.sale_day}: ${formatRupees(value)}`}
                      />
                      <div className="text-center leading-none">
                        <span className="block text-[9px] text-cyan-100/70">{label}</span>
                        <span className="mt-1 block text-[9px] text-neonCyan">{formatRupees(value)}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </section>

        <section className="panel rounded-xl p-4 2xl:col-span-3">
          <h2 className="mb-3 font-title text-lg uppercase text-neonCyan">Raw Sales Logs</h2>
          <div className="neon-scroll max-h-[56vh] space-y-2 overflow-auto pr-1">
            {sortedLogs.map((log) => (
              <article
                key={log.sale_id}
                className="rounded-md border border-neonCyan/25 bg-[#0a1119] p-2 shadow-[0_0_10px_rgba(0,240,255,0.2)]"
              >
                <p className="font-title text-xs uppercase text-white">Sale #{log.sale_id}</p>
                <p className="text-xs text-cyan-100/75">{new Date(log.sale_date).toLocaleString()}</p>
                <p className="text-sm text-neonGreen">{formatRupees(log.total_amount)}</p>
                <p className="text-xs text-cyan-100/70">
                  {log.employee_name} ({log.role}) | {log.line_items} line items
                </p>
              </article>
            ))}
          </div>
        </section>
        <section className="panel rounded-xl p-4 2xl:col-span-3">
          <h2 className="mb-3 font-title text-lg uppercase text-neonCyan">Employee Management</h2>
          <p className="mb-3 text-sm text-cyan-100/70">Manage employee accounts on a dedicated page.</p>
          <div>
            <button onClick={onManageEmployees} className="rounded-md border border-neonCyan/45 bg-neonCyan/10 px-3 py-2 text-sm uppercase tracking-widest text-neonCyan">
              Open Employees Page
            </button>
          </div>
        </section>
      </div>

      {errorMessage ? (
        <div className="mt-4 rounded-md border border-neonPink/55 bg-neonPink/10 px-3 py-2 text-sm text-neonPink">{errorMessage}</div>
      ) : null}

      {loading ? <p className="mt-2 text-xs text-cyan-100/70">Synchronizing data stream...</p> : null}
    </div>
  );
}

export default ManagerDashboard;
