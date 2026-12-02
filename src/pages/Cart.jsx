import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import { useCart } from "../context/CartContext";
import { useAlert } from "../context/AlertContext";

function Cart() {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyItemId, setBusyItemId] = useState(null);

  const { refreshCart } = useCart();
  const alert = useAlert();
  const navigate = useNavigate();

  const fetchCart = async () => {
    try {
      const response = await api.get("/cart");
      setCart(response.data.cart?.items || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load your cart."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const updateQuantity = async (itemId, quantity) => {
    setBusyItemId(itemId);
    try {
      await api.put(`/cart/items/${itemId}`, { quantity });
      await refreshCart();
      await fetchCart();
    } catch (err) {
      alert.error(
        err.response?.data?.message || "Unable to update quantity."
      );
    } finally {
      setBusyItemId(null);
    }
  };

  const removeItem = async (itemId, productName) => {
    const ok = await alert.confirm({
      title: `Remove "${productName}"?`,
      message: "This item will be removed from your bag.",
      confirmText: "Remove",
      cancelText: "Keep it",
      tone: "danger",
    });
    if (!ok) return;

    setBusyItemId(itemId);
    try {
      await api.delete(`/cart/items/${itemId}`);
      await refreshCart();
      await fetchCart();
      alert.success("Removed from your bag.", { title: "Removed" });
    } catch (err) {
      alert.error(
        err.response?.data?.message || "Unable to remove product."
      );
    } finally {
      setBusyItemId(null);
    }
  };

  const subtotal = cart.reduce(
    (total, item) => total + Number(item.product.price) * item.quantity,
    0
  );
  const totalItems = cart.reduce((t, i) => t + i.quantity, 0);

  /* ───── Loading ───── */
  if (loading)
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f3ee]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-stone-300 border-t-[#1f3a34]" />
          <p className="text-[11px] uppercase tracking-[0.28em] text-stone-500">
            Loading bag
          </p>
        </div>
      </div>
    );

  /* ───── Error ───── */
  if (error)
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f3ee] px-6">
        <div
          role="alert"
          className="max-w-md rounded-2xl border border-red-200/70 bg-red-50/70 px-5 py-4 text-center text-sm text-red-700"
        >
          {error}
        </div>
      </div>
    );

  /* ───── Empty ───── */
  if (cart.length === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f3ee] px-6 py-16">
        <div className="w-full max-w-md rounded-[32px] border border-[#eae5db] bg-[#fbfaf6] p-9 text-center shadow-[0_20px_60px_-20px_rgba(22,32,29,0.15)]">
          <div className="relative">
            <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#1f3a34]/25 to-transparent" />
          </div>

          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#e6ece7]">
            <svg
              className="h-6 w-6 text-[#1f3a34]"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M2.25 3h1.5l2.4 12.2a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L21 7H5"
              />
              <circle cx="9" cy="20" r="1" />
              <circle cx="18" cy="20" r="1" />
            </svg>
          </div>

          <p className="mt-5 text-[10.5px] font-medium uppercase tracking-[0.28em] text-[#1f3a34]/70">
            Empty bag
          </p>
          <h2 className="mt-3 font-serif text-[28px] leading-[1.1] tracking-tight text-[#16201d]">
            Your bag is{" "}
            <span className="italic text-[#1f3a34]/80">empty</span>.
          </h2>
          <p className="mt-2 text-[14.5px] leading-relaxed text-stone-500">
            Discover beautiful outfits curated just for you.
          </p>

          <Link
            to="/products"
            className="group mt-7 inline-flex items-center justify-center gap-2 rounded-full bg-[#1f3a34] px-6 py-3 text-[14px] font-medium tracking-wide text-white shadow-[0_14px_30px_-12px_rgba(31,58,52,0.5)] transition-all duration-300 hover:bg-[#16201d] active:scale-[0.99]"
          >
            Continue shopping
            <svg
              className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 12h14M13 6l6 6-6 6"
              />
            </svg>
          </Link>
        </div>
      </div>
    );
  }

  /* ───── Cart with items ───── */
  return (
    <div className="min-h-screen bg-[#f5f3ee] pb-16">
      <div className="mx-auto max-w-[1480px] px-5 pt-8 sm:px-10">

        {/* Breadcrumb */}
        <nav className="mb-8 flex items-center gap-2 text-[10.5px] uppercase tracking-[0.22em] text-stone-400">
          <Link to="/" className="transition hover:text-[#1f3a34]">Home</Link>
          <span>/</span>
          <Link to="/products" className="transition hover:text-[#1f3a34]">Shop</Link>
          <span>/</span>
          <span className="text-[#1f3a34]/80">Bag</span>
        </nav>

        {/* Header */}
        <header className="mb-10 flex items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-[#1f3a34]/40" />
              <p className="text-[10.5px] font-medium uppercase tracking-[0.28em] text-[#1f3a34]/70">
                Your selection
              </p>
            </div>
            <h1 className="mt-3 font-serif text-[40px] leading-[1.05] tracking-tight text-[#16201d] sm:text-[48px]">
              Shopping{" "}
              <span className="italic text-[#1f3a34]/80">bag</span>.
            </h1>
            <p className="mt-2 text-[14.5px] text-stone-500">
              {totalItems} {totalItems === 1 ? "piece" : "pieces"} in your bag.
            </p>
          </div>
        </header>

        {/* Grid: items + summary */}
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">

          {/* ── Left: items ── */}
          <div className="lg:col-span-8">
            <div className="overflow-hidden rounded-[28px] border border-[#eae5db] bg-[#fbfaf6] shadow-[0_20px_60px_-30px_rgba(22,32,29,0.2)]">
              {cart.map((item, idx) => {
                const busy = busyItemId === item.id;
                const lineTotal =
                  Number(item.product.price) * item.quantity;

                return (
                  <article
                    key={item.id}
                    className={`relative p-5 transition-opacity sm:p-6 ${
                      idx !== cart.length - 1
                        ? "border-b border-[#eae5db]"
                        : ""
                    } ${busy ? "opacity-60" : "opacity-100"}`}
                  >
                    <div className="flex gap-4 sm:gap-5">
                      {/* Image */}
                      <Link
                        to={`/products/${item.product.id}`}
                        className="group relative h-24 w-20 flex-shrink-0 overflow-hidden rounded-2xl border border-[#eae5db] bg-[#e6ece7] sm:h-28 sm:w-24"
                      >
                        <img
                          src={item.product.images?.[0] || "/placeholder.png"}
                          alt={item.product.name}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </Link>

                      {/* Details */}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-stone-400">
                              {item.product.category?.name || "Collection"}
                            </p>
                            <Link
                              to={`/products/${item.product.id}`}
                              className="mt-1 block"
                            >
                              <h3 className="line-clamp-1 font-serif text-[18px] leading-tight text-[#16201d] transition-colors hover:text-[#1f3a34]">
                                {item.product.name}
                              </h3>
                            </Link>
                          </div>

                          <p className="flex-shrink-0 font-serif text-[18px] text-[#16201d]">
                            ₹{lineTotal.toLocaleString("en-IN")}
                          </p>
                        </div>

                        {/* Meta: size / colour */}
                        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-stone-500">
                          {item.selectedSize && (
                            <span>
                              <span className="text-stone-400">Size · </span>
                              {item.selectedSize}
                            </span>
                          )}
                          {item.selectedColor && (
                            <span>
                              <span className="text-stone-400">Colour · </span>
                              {item.selectedColor}
                            </span>
                          )}
                          <span>
                            <span className="text-stone-400">Unit · </span>
                            ₹{Number(item.product.price).toLocaleString("en-IN")}
                          </span>
                        </div>

                        {/* Quantity + remove */}
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                          <div className="inline-flex items-center gap-0.5 rounded-full border border-[#eae5db] bg-white p-1">
                            <button
                              type="button"
                              disabled={item.quantity <= 1 || busy}
                              onClick={() =>
                                updateQuantity(item.id, item.quantity - 1)
                              }
                              className="flex h-7 w-7 items-center justify-center rounded-full text-[#16201d] transition hover:bg-[#e6ece7] disabled:cursor-not-allowed disabled:opacity-40"
                              aria-label="Decrease quantity"
                            >
                              <svg className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                                <path strokeLinecap="round" d="M5 12h14" />
                              </svg>
                            </button>
                            <span className="min-w-[1.75rem] text-center text-[13px] font-medium text-[#16201d]">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              disabled={
                                item.quantity >= item.product.stock || busy
                              }
                              onClick={() =>
                                updateQuantity(item.id, item.quantity + 1)
                              }
                              className="flex h-7 w-7 items-center justify-center rounded-full text-[#16201d] transition hover:bg-[#e6ece7] disabled:cursor-not-allowed disabled:opacity-40"
                              aria-label="Increase quantity"
                            >
                              <svg className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                                <path strokeLinecap="round" d="M12 5v14M5 12h14" />
                              </svg>
                            </button>
                          </div>

                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              removeItem(item.id, item.product.name)
                            }
                            className="text-[11px] font-medium uppercase tracking-[0.18em] text-stone-400 underline decoration-transparent underline-offset-4 transition hover:text-red-600 hover:decoration-red-600/40 disabled:cursor-not-allowed"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Continue shopping */}
            <Link
              to="/products"
              className="mt-6 inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.22em] text-[#1f3a34] transition hover:gap-3"
            >
              <svg className="h-3 w-3 rotate-180" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 6l6 6-6 6" />
              </svg>
              Continue shopping
            </Link>
          </div>

          {/* ── Right: summary (sticky) ── */}
          <aside className="lg:col-span-4">
            <div className="sticky top-24">
              <div className="relative rounded-[32px] border border-[#eae5db] bg-[#fbfaf6] p-7 shadow-[0_30px_80px_-30px_rgba(22,32,29,0.25)] sm:p-8">
                <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#1f3a34]/30 to-transparent" />

                <div className="flex items-center gap-3">
                  <span className="text-[10.5px] font-medium uppercase tracking-[0.28em] text-[#1f3a34]/70">
                    Order summary
                  </span>
                  <span className="h-px flex-1 bg-[#eae5db]" />
                  <span className="text-[10.5px] italic text-stone-400">
                    {String(cart.length).padStart(2, "0")}
                  </span>
                </div>

                <h2 className="mt-4 font-serif text-[26px] leading-[1.1] tracking-tight text-[#16201d]">
                  Everything in{" "}
                  <span className="italic text-[#1f3a34]/80">order</span>.
                </h2>

                <dl className="mt-6 space-y-3 text-[14px]">
                  <div className="flex items-center justify-between">
                    <dt className="text-stone-500">Subtotal</dt>
                    <dd className="font-medium text-[#16201d]">
                      ₹{subtotal.toLocaleString("en-IN")}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-stone-500">Shipping</dt>
                    <dd className="text-[13px] italic text-stone-400">
                      Calculated at checkout
                    </dd>
                  </div>
                </dl>

                <div className="my-5 h-px bg-[#eae5db]" />

                <div className="flex items-baseline justify-between">
                  <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-stone-500">
                    Total
                  </span>
                  <span className="font-serif text-[24px] leading-none text-[#16201d]">
                    ₹{subtotal.toLocaleString("en-IN")}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => navigate("/checkout")}
                  className="group mt-6 flex w-full items-center justify-center gap-2.5 rounded-full bg-[#1f3a34] py-3.5 text-[14px] font-medium tracking-wide text-white shadow-[0_14px_30px_-12px_rgba(31,58,52,0.5)] transition-all duration-300 hover:bg-[#16201d] hover:shadow-[0_18px_40px_-12px_rgba(31,58,52,0.55)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1f3a34]/25 active:scale-[0.99]"
                >
                  Proceed to checkout
                  <svg
                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </button>

                <p className="mt-4 text-center text-[10.5px] italic text-stone-400">
                  Free shipping over ₹2,000 · 7-day returns
                </p>
              </div>

              {/* Trust row */}
              <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl border border-[#eae5db] bg-[#fbfaf6]/60 px-4 py-3 text-center">
                {[
                  { label: "Secure", sub: "Payment" },
                  { label: "Free", sub: "Shipping" },
                  { label: "Easy", sub: "Returns" },
                ].map((t) => (
                  <div key={t.label}>
                    <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#1f3a34]/80">
                      {t.label}
                    </p>
                    <p className="mt-0.5 text-[9.5px] italic text-stone-400">
                      {t.sub}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>

        {/* Editorial closing line */}
        <div className="mt-16 flex items-center gap-4">
          <span className="h-px flex-1 bg-[#eae5db]" />
          <p className="text-[10.5px] uppercase tracking-[0.28em] text-stone-400">
            Your bag · {String(cart.length).padStart(2, "0")} items
          </p>
          <span className="h-px flex-1 bg-[#eae5db]" />
        </div>
      </div>
    </div>
  );
}

export default Cart;