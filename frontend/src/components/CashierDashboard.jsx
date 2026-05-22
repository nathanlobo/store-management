import { useMemo, useState } from 'react';
import { formatRupees } from '../utils/currency.js';

function CashierDashboard({ user, products, onRefreshProducts, onProcessSale, loading, errorMessage }) {
  const [cart, setCart] = useState({});
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [qtyBuffer, setQtyBuffer] = useState('1');
  const [receipt, setReceipt] = useState(null);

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
    setQtyBuffer('1');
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
    setQtyBuffer('1');
    await onRefreshProducts();
  }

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
              onClick={() => setQtyBuffer('1')}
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
    </div>
  );
}

export default CashierDashboard;
