import { useMemo, useState, useEffect } from 'react';
import { formatRupees } from '../utils/currency.js';
import { getMySales } from '../api.js';
import useSortableRows from '../hooks/useSortableRows.js';

function CashierDashboard({ user, products, onRefreshProducts, onProcessSale, loading, errorMessage }) {
  const [cart, setCart] = useState({});
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [qtyBuffer, setQtyBuffer] = useState('0');
  const [receipt, setReceipt] = useState(null);
  const [salesHistory, setSalesHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const cartItems = useMemo(() => {
    return Object.entries(cart)
      .map(([productId, quantity]) => {
        const product = products.find((p) => p.product_id === Number(productId));

        if (!product) {
          return null;
        }

        return {
          product_id: product.product_id,
          name: product.name,
          unit_price: Number(product.price),
          quantity,
          line_total: Number(product.price) * quantity
        };
      })
      .filter(Boolean);
  }, [cart, products]);

  const total = useMemo(() => cartItems.reduce((sum, item) => sum + item.line_total, 0), [cartItems]);
  const { sortedRows: sortedSalesHistory, sortConfig: historySort, handleSort: handleSortHistory } = useSortableRows(
    // will pass filtered rows below
    salesHistory,
    {
      sale_id: (row) => Number(row.sale_id),
      sale_date: (row) => new Date(row.sale_date).getTime(),
      product_name: (row) => String(row.product_name || ''),
      quantity: (row) => Number(row.quantity),
      unit_price: (row) => Number(row.unit_price),
      line_total: (row) => Number(row.unit_price) * Number(row.quantity)
    },
    'sale_date',
    'desc'
  );

  // filter state for cashier history
  const [historyFilterOpen, setHistoryFilterOpen] = useState(false);
  const [historyRangeType, setHistoryRangeType] = useState('month');
  const [historyStart, setHistoryStart] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10);
  });
  const [historyEnd, setHistoryEnd] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().slice(0, 10);
  });

  const filteredHistory = useMemo(() => {
    if (!salesHistory || salesHistory.length === 0) return [];
    const s = new Date(historyStart + 'T00:00:00');
    const e = new Date(historyEnd + 'T23:59:59');
    return salesHistory.filter((r) => {
      const d = new Date(r.sale_date);
      return d >= s && d <= e;
    });
  }, [salesHistory, historyStart, historyEnd]);

  // re-run sortable hook on filtered history
  const { sortedRows: finalSortedHistory, sortConfig: finalHistorySort, handleSort: finalHandleSort } = useSortableRows(
    filteredHistory,
    {
      sale_id: (row) => Number(row.sale_id),
      sale_date: (row) => new Date(row.sale_date).getTime(),
      product_name: (row) => String(row.product_name || ''),
      quantity: (row) => Number(row.quantity),
      unit_price: (row) => Number(row.unit_price),
      line_total: (row) => Number(row.unit_price) * Number(row.quantity)
    },
    'sale_date',
    'desc'
  );

  function downloadCSV(filename, rows, headers) {
    const cols = headers;
    const csv = [cols.map((c) => c.label).join(',')]
      .concat(rows.map((r) => cols.map((c) => {
        const v = typeof c.key === 'function' ? c.key(r) : r[c.key];
        const s = v == null ? '' : String(v).replace(/"/g, '""');
        return '"' + s + '"';
      }).join(',')))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function exportMySales() {
    const headers = [
      { key: 'sale_id', label: 'Sale ID' },
      { key: (r) => new Date(r.sale_date).toLocaleString(), label: 'Date' },
      { key: 'product_name', label: 'Product' },
      { key: 'quantity', label: 'Qty' },
      { key: (r) => formatRupees(r.unit_price), label: 'Unit' },
      { key: (r) => formatRupees(r.unit_price * r.quantity), label: 'Line Total' }
    ];
    downloadCSV(`my_sales_${historyStart}_${historyEnd}.csv`, finalSortedHistory, headers);
  }

  const keypadNumbers = ['7', '8', '9', '4', '5', '6', '1', '2', '3', '0'];

  function addSelectedToCart() {
    if (!selectedProductId) {
      return;
    }

    const qty = Number(qtyBuffer || '1');

    if (!Number.isFinite(qty) || qty <= 0) {
      return;
    }

    setCart((prev) => ({
      ...prev,
      [selectedProductId]: (prev[selectedProductId] || 0) + qty
    }));
    setQtyBuffer('0');
  }

  function removeItem(productId) {
    setCart((prev) => {
      const next = { ...prev };
      delete next[productId];
      return next;
    });
  }

  async function handleCheckout() {
    if (cartItems.length === 0) {
      return;
    }

    const payload = cartItems.map((item) => ({
      product_id: item.product_id,
      quantity: item.quantity
    }));

    const result = await onProcessSale(payload);
    setReceipt(result.receipt || null);
    setCart({});
    setQtyBuffer('0');
    await fetchMySales();
    await onRefreshProducts();
  }

  async function fetchMySales() {
    setHistoryLoading(true);
    try {
      const token = localStorage.getItem('token');
      const rows = await getMySales(token);
      setSalesHistory(rows || []);
    } catch (err) {
      // ignore - UI shows general error banner
    } finally {
      setHistoryLoading(false);
    }
  }

  useEffect(() => {
    fetchMySales();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="neon-grid min-h-screen p-4 sm:p-7">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-title text-xs uppercase tracking-[0.35em] text-neonCyan">Cashier Velocity Mode</p>
          <h1 className="font-title text-2xl uppercase text-white sm:text-3xl">Welcome, {user.name}</h1>
        </div>
        <button
          onClick={onRefreshProducts}
          className="rounded-md border border-neonCyan/50 bg-neonCyan/10 px-4 py-2 text-sm uppercase tracking-widest text-neonCyan shadow-[0_0_12px_rgba(0,240,255,0.5)]"
        >
          Sync Inventory
        </button>
      </header>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <section className="panel rounded-xl p-4 shadow-[0_0_20px_rgba(0,240,255,0.22)] xl:col-span-5">
          <h2 className="mb-3 font-title text-lg uppercase text-neonCyan">Quick Catalog</h2>
          <div className="neon-scroll grid max-h-[56vh] grid-cols-2 gap-3 overflow-auto pr-1 sm:grid-cols-3">
            {products.map((product) => {
              const lowStock = product.stock_quantity <= 5;

              return (
                <button
                  key={product.product_id}
                  onClick={() => setSelectedProductId(product.product_id)}
                  className={`rounded-lg border p-3 text-left transition ${
                    selectedProductId === product.product_id
                      ? 'border-neonGreen bg-neonGreen/10 shadow-[0_0_15px_rgba(57,255,20,0.45)]'
                      : 'border-neonCyan/35 bg-[#0b1219] hover:border-neonCyan/70'
                  }`}
                >
                  <p className="truncate font-title text-xs uppercase tracking-wider text-white">{product.name}</p>
                  <p className="text-sm text-neonCyan">{formatRupees(product.price)}</p>
                  <p className={`text-xs ${lowStock ? 'text-neonPink' : 'text-cyan-100/70'}`}>
                    Stock: {product.stock_quantity}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        <section className="panel rounded-xl p-4 shadow-[0_0_20px_rgba(255,0,127,0.16)] xl:col-span-3">
          <h2 className="mb-3 font-title text-lg uppercase text-neonCyan">Quantity Keypad</h2>
          <div className="mb-3 rounded-md border border-neonCyan/35 bg-[#0a131b] p-3 text-center font-title text-4xl text-neonCyan shadow-[0_0_15px_rgba(0,240,255,0.3)]">
            {qtyBuffer}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {keypadNumbers.map((num) => (
              <button
                key={num}
                onClick={() => setQtyBuffer((prev) => (prev === '0' ? num : `${prev}${num}`).slice(0, 3))}
                className="rounded-md border border-neonCyan/35 bg-[#0c1520] py-3 font-title text-lg text-neonCyan shadow-[0_0_10px_rgba(0,240,255,0.2)] transition hover:bg-neonCyan/15"
              >
                {num}
              </button>
            ))}
            <button
              onClick={() => setQtyBuffer('0')}
              className="col-span-1 rounded-md border border-neonPink/40 bg-neonPink/10 py-3 text-neonPink"
            >
              C
            </button>
            <button
              onClick={addSelectedToCart}
              className="col-span-2 rounded-md border border-neonGreen/40 bg-neonGreen/10 py-3 font-title uppercase tracking-wider text-neonGreen shadow-[0_0_12px_rgba(57,255,20,0.35)]"
            >
              Add To Cart
            </button>
          </div>
        </section>

        <section className="panel rounded-xl p-4 xl:col-span-4">
          <h2 className="mb-3 font-title text-lg uppercase text-neonCyan">Live Cart</h2>
          <div className="neon-scroll max-h-[44vh] overflow-auto pr-1">
            {cartItems.length === 0 ? (
              <p className="text-sm text-cyan-100/60">Cart is empty.</p>
            ) : (
              <div className="space-y-2">
                {cartItems.map((item) => (
                  <article key={item.product_id} className="rounded-md border border-neonCyan/25 bg-[#0a1118] p-2">
                    <p className="font-title text-sm uppercase text-white">{item.name}</p>
                    <div className="mt-1 flex items-center justify-between text-sm text-neonCyan">
                      <span>
                        {item.quantity} x {formatRupees(item.unit_price)}
                      </span>
                      <span>{formatRupees(item.line_total)}</span>
                    </div>
                    <button onClick={() => removeItem(item.product_id)} className="mt-1 text-xs uppercase tracking-wider text-neonPink">
                      Remove
                    </button>
                  </article>
                ))}
              </div>
            )}
          </div>

          <div className="mt-4 rounded-md border border-neonGreen/40 bg-neonGreen/10 p-3 text-neonGreen shadow-[0_0_12px_rgba(57,255,20,0.35)]">
            <p className="text-xs uppercase tracking-widest">Total</p>
            <p className="font-title text-2xl">{formatRupees(total)}</p>
          </div>

          <button
            onClick={handleCheckout}
            disabled={loading || cartItems.length === 0}
            className="mt-3 w-full rounded-md border border-neonCyan bg-neonCyan/10 py-3 font-title text-sm uppercase tracking-[0.2em] text-neonCyan shadow-[0_0_15px_rgba(0,240,255,0.45)] transition hover:bg-neonCyan/20 disabled:opacity-40"
          >
            {loading ? 'Processing...' : 'Confirm Sale'}
          </button>

          {errorMessage ? (
            <div className="mt-3 rounded-md border border-neonPink/50 bg-neonPink/10 px-3 py-2 text-sm text-neonPink">{errorMessage}</div>
          ) : null}

          {receipt ? (
            <div className="mt-3 rounded-md border border-neonGreen/45 bg-[#07150a] p-3 text-xs text-cyan-100 shadow-[0_0_15px_rgba(57,255,20,0.35)]">
              <p className="font-title text-neonGreen">Receipt #{receipt.sale_id}</p>
              <p>Cashier: {receipt.cashier}</p>
              <p>Total: {formatRupees(receipt.total_amount)}</p>
            </div>
          ) : null}
        </section>
      </div>

      <section className="mt-6 panel rounded-xl p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-title text-lg uppercase text-neonCyan">Your Recent Sales</h2>
          <div className="flex items-center gap-2">
            <button onClick={() => setHistoryFilterOpen(true)} className="rounded-md border border-neonCyan/40 bg-transparent px-3 py-1 text-sm text-neonCyan">Filter</button>
            <button onClick={exportMySales} className="rounded-md border border-neonCyan/40 bg-neonCyan/8 px-3 py-1 text-sm text-neonCyan">Export CSV</button>
            <button onClick={fetchMySales} className="rounded-md border border-neonCyan/40 bg-neonCyan/8 px-3 py-1 text-sm text-neonCyan">Refresh</button>
            {historyLoading ? <span className="text-xs text-cyan-100/60">Loading...</span> : null}
          </div>
        </div>

        <div className="neon-scroll max-h-[32vh] overflow-auto">
          <table className="w-full text-sm table-auto border-collapse">
            <thead>
              <tr className="text-left text-cyan-100/80">
                <th className="pb-2">
                  <button type="button" onClick={() => finalHandleSort('sale_id')} className="flex items-center gap-1 uppercase tracking-wider hover:text-neonCyan">
                    Sale ID
                    {finalHistorySort.key === 'sale_id' ? <span>{finalHistorySort.direction === 'asc' ? '↑' : '↓'}</span> : null}
                  </button>
                </th>
                <th className="pb-2">
                  <button type="button" onClick={() => finalHandleSort('sale_date')} className="flex items-center gap-1 uppercase tracking-wider hover:text-neonCyan">
                    Date
                    {finalHistorySort.key === 'sale_date' ? <span>{finalHistorySort.direction === 'asc' ? '↑' : '↓'}</span> : null}
                  </button>
                </th>
                <th className="pb-2">
                  <button type="button" onClick={() => finalHandleSort('product_name')} className="flex items-center gap-1 uppercase tracking-wider hover:text-neonCyan">
                    Product
                    {finalHistorySort.key === 'product_name' ? <span>{finalHistorySort.direction === 'asc' ? '↑' : '↓'}</span> : null}
                  </button>
                </th>
                <th className="pb-2">
                  <button type="button" onClick={() => finalHandleSort('quantity')} className="flex items-center gap-1 uppercase tracking-wider hover:text-neonCyan">
                    Qty
                    {finalHistorySort.key === 'quantity' ? <span>{finalHistorySort.direction === 'asc' ? '↑' : '↓'}</span> : null}
                  </button>
                </th>
                <th className="pb-2">
                  <button type="button" onClick={() => finalHandleSort('unit_price')} className="flex items-center gap-1 uppercase tracking-wider hover:text-neonCyan">
                    Unit
                    {finalHistorySort.key === 'unit_price' ? <span>{finalHistorySort.direction === 'asc' ? '↑' : '↓'}</span> : null}
                  </button>
                </th>
                <th className="pb-2">
                  <button type="button" onClick={() => finalHandleSort('line_total')} className="flex items-center gap-1 uppercase tracking-wider hover:text-neonCyan">
                    Line Total
                    {finalHistorySort.key === 'line_total' ? <span>{finalHistorySort.direction === 'asc' ? '↑' : '↓'}</span> : null}
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              {finalSortedHistory.map((row) => (
                <tr key={`${row.sale_item_id}-${row.sale_id}`} className="border-t border-neonCyan/12">
                  <td className="py-2">{row.sale_id}</td>
                  <td className="py-2">{new Date(row.sale_date).toLocaleString()}</td>
                  <td className="py-2">{row.product_name}</td>
                  <td className="py-2">{row.quantity}</td>
                  <td className="py-2">{formatRupees(row.unit_price)}</td>
                  <td className="py-2">{formatRupees(row.unit_price * row.quantity)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {historyFilterOpen ? (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-black/60" onClick={() => setHistoryFilterOpen(false)} />
            <div className="relative z-10 w-full max-w-md rounded-md border border-neonCyan/30 bg-[#071018] p-4">
              <h4 className="font-title text-neonCyan mb-2">Filter Your Sales</h4>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2"><input type="radio" checked={historyRangeType === 'week'} onChange={() => setHistoryRangeType('week')} /> This Week</label>
                  <label className="flex items-center gap-2"><input type="radio" checked={historyRangeType === 'month'} onChange={() => setHistoryRangeType('month')} /> This Month</label>
                  <label className="flex items-center gap-2"><input type="radio" checked={historyRangeType === 'custom'} onChange={() => setHistoryRangeType('custom')} /> Custom</label>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-xs text-cyan-100/70">Start</label>
                    <input value={historyStart} onChange={(e) => setHistoryStart(e.target.value)} className="mt-1 w-full rounded-md bg-[#021018] px-2 py-1 text-sm" type="date" />
                  </div>
                  <div>
                    <label className="text-xs text-cyan-100/70">End</label>
                    <input value={historyEnd} onChange={(e) => setHistoryEnd(e.target.value)} className="mt-1 w-full rounded-md bg-[#021018] px-2 py-1 text-sm" type="date" />
                  </div>
                </div>

                <div className="flex justify-end gap-2">
                  <button onClick={() => { setHistoryFilterOpen(false); }} className="rounded-md border border-neonCyan/30 px-3 py-1 text-sm text-cyan-100/80">Cancel</button>
                  <button onClick={() => { if (historyRangeType === 'month') { const now = new Date(); setHistoryStart(new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0,10)); setHistoryEnd(new Date(now.getFullYear(), now.getMonth()+1, 0).toISOString().slice(0,10)); } if (historyRangeType === 'week') { const now = new Date(); const first = new Date(now); first.setDate(now.getDate() - 6); setHistoryStart(first.toISOString().slice(0,10)); setHistoryEnd(now.toISOString().slice(0,10)); } setHistoryFilterOpen(false); }} className="rounded-md border border-neonCyan/50 bg-neonCyan/10 px-3 py-1 text-sm text-neonCyan">Apply</button>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}

export default CashierDashboard;
