import { useMemo, useState } from 'react';
import { formatRupees } from '../utils/currency.js';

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
  onDeleteProduct
}) {
  const [form, setForm] = useState(blankProduct);
  const [editingId, setEditingId] = useState(null);

  const maxRevenue = useMemo(() => {
    if (revenueData.length === 0) {
      return 1;
    }

    return Math.max(...revenueData.map((day) => Number(day.daily_total || 0)), 1);
  }, [revenueData]);

  const totalRevenue = useMemo(
    () => revenueData.reduce((sum, d) => sum + Number(d.daily_total || 0), 0),
    [revenueData]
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
        <button
          onClick={onRefreshAll}
          className="rounded-md border border-neonCyan/55 bg-neonCyan/10 px-4 py-2 text-sm uppercase tracking-widest text-neonCyan shadow-[0_0_15px_rgba(0,240,255,0.45)]"
        >
          Refresh Analytics
        </button>
      </header>

      <div className="mb-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="panel rounded-xl p-4 shadow-[0_0_20px_rgba(0,240,255,0.18)]">
          <p className="text-xs uppercase tracking-[0.2em] text-cyan-100/70">Products</p>
          <p className="font-title text-3xl text-neonCyan">{products.length}</p>
        </div>
        <div className="panel rounded-xl p-4 shadow-[0_0_20px_rgba(57,255,20,0.18)]">
          <p className="text-xs uppercase tracking-[0.2em] text-cyan-100/70">Revenue (Selected Window)</p>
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
            <input
              className="rounded-md border border-neonCyan/35 bg-[#091019] px-3 py-2 text-cyan-100 outline-none focus:border-neonCyan"
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="Product name"
              required
            />
            <input
              className="rounded-md border border-neonCyan/35 bg-[#091019] px-3 py-2 text-cyan-100 outline-none focus:border-neonCyan"
              value={form.category}
              onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
              placeholder="Category"
              required
            />
            <input
              className="rounded-md border border-neonCyan/35 bg-[#091019] px-3 py-2 text-cyan-100 outline-none focus:border-neonCyan"
              value={form.price}
              onChange={(e) => setForm((prev) => ({ ...prev, price: e.target.value }))}
              placeholder="Price"
              type="number"
              step="0.01"
              min="0"
              required
            />
            <input
              className="rounded-md border border-neonCyan/35 bg-[#091019] px-3 py-2 text-cyan-100 outline-none focus:border-neonCyan"
              value={form.stock_quantity}
              onChange={(e) => setForm((prev) => ({ ...prev, stock_quantity: e.target.value }))}
              placeholder="Stock"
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
                  <th className="pb-2">Name</th>
                  <th className="pb-2">Price</th>
                  <th className="pb-2">Stock</th>
                  <th className="pb-2">Action</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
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
            <div className="flex h-56 items-end gap-2">
              {revenueData.length === 0 ? (
                <p className="text-sm text-cyan-100/60">No sales yet.</p>
              ) : (
                revenueData.map((day) => {
                  const value = Number(day.daily_total || 0);
                  const pct = Math.max((value / maxRevenue) * 100, 4);

                  return (
                    <div key={day.sale_day} className="flex flex-1 flex-col items-center gap-1">
                      <div
                        style={{ height: `${pct}%` }}
                        className="w-full rounded-t-sm bg-gradient-to-t from-neonCyan/70 to-neonPink/80 shadow-[0_0_15px_rgba(0,240,255,0.45)]"
                        title={`${day.sale_day}: ${formatRupees(value)}`}
                      />
                      <span className="text-[10px] text-cyan-100/70">{String(day.sale_day).slice(5)}</span>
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
            {logs.map((log) => (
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
      </div>

      {errorMessage ? (
        <div className="mt-4 rounded-md border border-neonPink/55 bg-neonPink/10 px-3 py-2 text-sm text-neonPink">{errorMessage}</div>
      ) : null}

      {loading ? <p className="mt-2 text-xs text-cyan-100/70">Synchronizing data stream...</p> : null}
    </div>
  );
}

export default ManagerDashboard;
