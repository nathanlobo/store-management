import { useEffect, useMemo, useState } from 'react';
import { formatRupees } from '../utils/currency.js';
import useSortableRows from '../hooks/useSortableRows.js';

function AccountantDashboard({ user, sales = [], summary = {}, onRefresh, loading, errorMessage }) {
  const [filterOpen, setFilterOpen] = useState(false);
  const [rangeType, setRangeType] = useState('month');
  const [startDate, setStartDate] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10);
  });
  const [endDate, setEndDate] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().slice(0, 10);
  });

  // CSV export helper
  function downloadCSV(filename, rows, headers) {
    const cols = headers;
    const csv = [cols.map((c) => c.label).join(',')]
      .concat(
        rows.map((r) => cols.map((c) => {
          const v = typeof c.key === 'function' ? c.key(r) : r[c.key];
          // escape quotes
          const s = v == null ? '' : String(v).replace(/"/g, '""');
          return '"' + s + '"';
        }).join(','))
      )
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

  useEffect(() => {
    if (onRefresh) onRefresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // compute filtered sales by date range
  const filteredSales = useMemo(() => {
    if (!sales || sales.length === 0) return [];
    const s = new Date(startDate + 'T00:00:00');
    const e = new Date(endDate + 'T23:59:59');
    return sales.filter((row) => {
      const d = new Date(row.sale_date);
      return d >= s && d <= e;
    });
  }, [sales, startDate, endDate]);

  const { sortedRows: sortedSales, sortConfig: salesSort, handleSort: handleSalesSort } = useSortableRows(
    filteredSales,
    {
      sale_id: (row) => Number(row.sale_id),
      sale_date: (row) => new Date(row.sale_date).getTime(),
      employee_name: (row) => String(row.employee_name || ''),
      product_name: (row) => String(row.product_name || ''),
      quantity: (row) => Number(row.quantity),
      unit_price: (row) => Number(row.unit_price),
      line_total: (row) => Number(row.unit_price) * Number(row.quantity)
    },
    'sale_date',
    'desc'
  );

  function applyRange(type) {
    const now = new Date();
    if (type === 'week') {
      const first = new Date(now);
      first.setDate(now.getDate() - 6);
      setStartDate(first.toISOString().slice(0, 10));
      setEndDate(now.toISOString().slice(0, 10));
    } else if (type === 'month') {
      setStartDate(new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10));
      setEndDate(new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().slice(0, 10));
    }
    setRangeType(type);
  }

  function handleExportSales() {
    const headers = [
      { key: 'sale_id', label: 'Sale ID' },
      { key: (r) => new Date(r.sale_date).toLocaleString(), label: 'Date' },
      { key: 'employee_name', label: 'Employee' },
      { key: 'product_name', label: 'Product' },
      { key: 'quantity', label: 'Qty' },
      { key: (r) => formatRupees(r.unit_price), label: 'Unit' },
      { key: (r) => formatRupees(r.unit_price * r.quantity), label: 'Line Total' }
    ];
    downloadCSV(`sales_${startDate}_${endDate}.csv`, sortedSales, headers);
  }

  function handleExportTopProducts() {
    const headers = [
      { key: 'product_id', label: 'Product ID' },
      { key: 'name', label: 'Name' },
      { key: 'units_sold', label: 'Units Sold' },
      { key: (r) => formatRupees(r.revenue), label: 'Revenue' }
    ];
    downloadCSV(`top_products_${startDate}_${endDate}.csv`, summary.topProducts || [], headers);
  }

  // provide sortedSales via hook by re-invoking useSortableRows on filteredSales
  // Note: to keep hook usage stable we won't re-declare it; instead we will rely on sorting being applied to provided `sales` prop above and then filter after sorting below.

  return (
    <div className="neon-grid min-h-screen p-6">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <p className="font-title text-xs uppercase tracking-[0.35em] text-neonCyan">Accounting Console</p>
          <h1 className="font-title text-2xl uppercase text-white">Welcome, {user.name}</h1>
        </div>
        <div className="flex gap-2">
          <button onClick={onRefresh} className="mr-14 rounded-md border border-neonCyan/55 bg-neonCyan/10 px-4 py-2 text-sm text-neonCyan sm:mr-20">Refresh</button>
        </div>
      </header>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-4 mb-6">
        <div className="panel p-4">
          <p className="text-xs uppercase text-cyan-100/70">Total Revenue</p>
          <p className="font-title text-2xl text-neonGreen">{formatRupees(summary.total_revenue || 0)}</p>
        </div>
        <div className="panel p-4">
          <p className="text-xs uppercase text-cyan-100/70">Total Sales</p>
          <p className="font-title text-2xl text-neonCyan">{summary.total_sales || 0}</p>
        </div>
        <div className="panel p-4">
          <p className="text-xs uppercase text-cyan-100/70">Avg Sale</p>
          <p className="font-title text-2xl text-neonGreen">{formatRupees(summary.avg_sale || 0)}</p>
        </div>
        <div className="panel p-4">
          <p className="text-xs uppercase text-cyan-100/70">Top Product</p>
          <p className="font-title text-lg text-neonCyan">{(summary.topProducts && summary.topProducts[0]) ? summary.topProducts[0].name : '—'}</p>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="panel p-4 lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-title text-lg text-neonCyan">Recent Sales</h2>
            <div className="flex items-center gap-2">
              <button onClick={() => setFilterOpen(true)} className="rounded-md border border-neonCyan/50 bg-transparent px-3 py-1 text-xs text-neonCyan">Filter</button>
              <button onClick={handleExportSales} className="rounded-md border border-neonCyan/50 bg-neonCyan/10 px-3 py-1 text-xs text-neonCyan">Export CSV</button>
            </div>
          </div>
          <div className="neon-scroll max-h-[60vh] overflow-auto">
            <table className="w-full text-sm table-auto border-collapse">
              <thead>
                <tr className="text-left text-cyan-100/80">
                  <th className="pb-2">
                    <button type="button" onClick={() => handleSalesSort('sale_id')} className="flex items-center gap-1 uppercase tracking-wider hover:text-neonCyan">
                      Sale ID
                      {salesSort.key === 'sale_id' ? <span>{salesSort.direction === 'asc' ? '↑' : '↓'}</span> : null}
                    </button>
                  </th>
                  <th className="pb-2">
                    <button type="button" onClick={() => handleSalesSort('sale_date')} className="flex items-center gap-1 uppercase tracking-wider hover:text-neonCyan">
                      Date
                      {salesSort.key === 'sale_date' ? <span>{salesSort.direction === 'asc' ? '↑' : '↓'}</span> : null}
                    </button>
                  </th>
                  <th className="pb-2">
                    <button type="button" onClick={() => handleSalesSort('employee_name')} className="flex items-center gap-1 uppercase tracking-wider hover:text-neonCyan">
                      Employee
                      {salesSort.key === 'employee_name' ? <span>{salesSort.direction === 'asc' ? '↑' : '↓'}</span> : null}
                    </button>
                  </th>
                  <th className="pb-2">
                    <button type="button" onClick={() => handleSalesSort('product_name')} className="flex items-center gap-1 uppercase tracking-wider hover:text-neonCyan">
                      Product
                      {salesSort.key === 'product_name' ? <span>{salesSort.direction === 'asc' ? '↑' : '↓'}</span> : null}
                    </button>
                  </th>
                  <th className="pb-2">
                    <button type="button" onClick={() => handleSalesSort('quantity')} className="flex items-center gap-1 uppercase tracking-wider hover:text-neonCyan">
                      Qty
                      {salesSort.key === 'quantity' ? <span>{salesSort.direction === 'asc' ? '↑' : '↓'}</span> : null}
                    </button>
                  </th>
                  <th className="pb-2">
                    <button type="button" onClick={() => handleSalesSort('unit_price')} className="flex items-center gap-1 uppercase tracking-wider hover:text-neonCyan">
                      Unit
                      {salesSort.key === 'unit_price' ? <span>{salesSort.direction === 'asc' ? '↑' : '↓'}</span> : null}
                    </button>
                  </th>
                  <th className="pb-2">
                    <button type="button" onClick={() => handleSalesSort('line_total')} className="flex items-center gap-1 uppercase tracking-wider hover:text-neonCyan">
                      Line Total
                      {salesSort.key === 'line_total' ? <span>{salesSort.direction === 'asc' ? '↑' : '↓'}</span> : null}
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody>
                {sortedSales.map((row) => (
                  <tr key={`${row.sale_item_id}-${row.sale_id}`} className="border-t border-neonCyan/12">
                    <td className="py-2">{row.sale_id}</td>
                    <td className="py-2">{new Date(row.sale_date).toLocaleString()}</td>
                    <td className="py-2">{row.employee_name}</td>
                    <td className="py-2">{row.product_name}</td>
                    <td className="py-2">{row.quantity}</td>
                    <td className="py-2">{formatRupees(row.unit_price)}</td>
                    <td className="py-2">{formatRupees(row.unit_price * row.quantity)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <aside className="panel p-4">
          <h3 className="font-title text-lg text-neonCyan mb-3">Top Products</h3>
          <div className="space-y-2">
            {(summary.topProducts || []).map((p) => (
              <div key={p.product_id} className="flex items-center justify-between">
                <div>
                  <p className="font-title text-sm text-white">{p.name}</p>
                  <p className="text-xs text-cyan-100/70">{p.units_sold} units</p>
                </div>
                <div className="text-neonGreen">{formatRupees(p.revenue)}</div>
              </div>
            ))}
          </div>
          <div className="mt-4">
            <button onClick={handleExportTopProducts} className="rounded-md border border-neonCyan/50 bg-neonCyan/10 px-3 py-2 text-sm text-neonCyan">Export CSV</button>
          </div>
        </aside>
      </section>

      {errorMessage ? (
        <div className="mt-4 rounded-md border border-neonPink/55 bg-neonPink/10 px-3 py-2 text-sm text-neonPink">{errorMessage}</div>
      ) : null}
      {loading ? <p className="mt-2 text-xs text-cyan-100/70">Refreshing accounting data...</p> : null}
      {filterOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/60" onClick={() => setFilterOpen(false)} />
          <div className="relative z-10 w-full max-w-md rounded-md border border-neonCyan/30 bg-[#071018] p-4">
            <h4 className="font-title text-neonCyan mb-2">Filter Sales</h4>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2"><input type="radio" checked={rangeType === 'week'} onChange={() => setRangeType('week')} /> This Week</label>
                <label className="flex items-center gap-2"><input type="radio" checked={rangeType === 'month'} onChange={() => setRangeType('month')} /> This Month</label>
                <label className="flex items-center gap-2"><input type="radio" checked={rangeType === 'custom'} onChange={() => setRangeType('custom')} /> Custom</label>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs text-cyan-100/70">Start</label>
                  <input value={startDate} onChange={(e) => setStartDate(e.target.value)} className="mt-1 w-full rounded-md bg-[#021018] px-2 py-1 text-sm" type="date" />
                </div>
                <div>
                  <label className="text-xs text-cyan-100/70">End</label>
                  <input value={endDate} onChange={(e) => setEndDate(e.target.value)} className="mt-1 w-full rounded-md bg-[#021018] px-2 py-1 text-sm" type="date" />
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <button onClick={() => { setFilterOpen(false); }} className="rounded-md border border-neonCyan/30 px-3 py-1 text-sm text-cyan-100/80">Cancel</button>
                <button onClick={() => { if (rangeType === 'month' || rangeType === 'week') applyRange(rangeType); setFilterOpen(false); }} className="rounded-md border border-neonCyan/50 bg-neonCyan/10 px-3 py-1 text-sm text-neonCyan">Apply</button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default AccountantDashboard;
