import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import { useCart } from "../context/CartContext";
import { useAlert } from "../context/AlertContext";

function Checkout() {
  const navigate = useNavigate();
  const { refreshCart } = useCart();
  const alert = useAlert();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [error, setError] = useState("");
  const [placedOrder, setPlacedOrder] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("COD");

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    notes: "",
  });

  useEffect(() => {
    const fetchCart = async () => {
      if (!localStorage.getItem("token")) {
        navigate("/login");
        return;
      }
      try {
        const response = await api.get("/cart");
        const cartItems =
          response.data.cart?.items || response.data.items || [];
        setItems(cartItems);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load your cart.");
      } finally {
        setLoading(false);
      }
    };
    fetchCart();
  }, [navigate]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const subtotal = items.reduce(
    (total, item) => total + Number(item.product?.price || 0) * item.quantity,
    0
  );
  const totalItems = items.reduce((t, i) => t + i.quantity, 0);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError("");

    if (items.length === 0) {
      alert.warning("Your bag is empty.");
      return;
    }
    if (!/^[0-9]{10}$/.test(form.phone)) {
      alert.warning("Enter a valid 10-digit phone number.");
      return;
    }
    if (!/^[0-9]{6}$/.test(form.pincode)) {
      alert.warning("Enter a valid 6-digit PIN code.");
      return;
    }

    try {
      setPlacingOrder(true);

      const response = await api.post("/orders", {
        shippingAddress: {
          fullName: form.fullName,
          phone: form.phone,
          address: form.address,
          city: form.city,
          state: form.state,
          pincode: form.pincode,
        },
        paymentMethod,
        notes: form.notes,
      });

      if (response.data.success) {
        setPlacedOrder(response.data.order);
        setItems([]);
        await refreshCart();
        alert.success("Order placed successfully.", { title: "Thank you" });
      } else {
        alert.error(response.data.message || "Unable to place order.");
      }
    } catch (err) {
      alert.error(
        err.response?.data?.message ||
          "Something went wrong while placing your order."
      );
    } finally {
      setPlacingOrder(false);
    }
  };

  /* ───── Loading ───── */
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f3ee]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-stone-300 border-t-[#1f3a34]" />
          <p className="text-[11px] uppercase tracking-[0.28em] text-stone-500">
            Loading checkout
          </p>
        </div>
      </div>
    );
  }

  /* ───── Success screen ───── */
  if (placedOrder) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f3ee] px-5 py-12">
        <div className="relative w-full max-w-lg rounded-[32px] border border-[#eae5db] bg-[#fbfaf6] p-8 text-center shadow-[0_30px_80px_-30px_rgba(22,32,29,0.25)] sm:p-10">
          <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#1f3a34]/30 to-transparent" />

          <p className="text-[10.5px] font-medium uppercase tracking-[0.28em] text-[#1f3a34]/70">
            Order confirmed
          </p>

          <div className="mx-auto mt-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#1f3a34]/10 text-[#1f3a34]">
            <svg className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>

          <h1 className="mt-5 font-serif text-[34px] leading-[1.08] tracking-tight text-[#16201d] sm:text-[38px]">
            Thank you.
          </h1>
          <p className="mt-2 text-[14.5px] leading-relaxed text-stone-500">
            Your order has been placed successfully.
          </p>

          <dl className="mt-7 space-y-3 rounded-2xl border border-[#eae5db] bg-white/60 p-5 text-left">
            <div className="flex items-center justify-between">
              <dt className="text-[11px] uppercase tracking-[0.18em] text-stone-400">
                Order number
              </dt>
              <dd className="font-serif italic text-[15px] text-[#16201d]">
                #{placedOrder.orderNumber}
              </dd>
            </div>
            <div className="flex items-center justify-between border-t border-[#eae5db] pt-3">
              <dt className="text-[11px] uppercase tracking-[0.18em] text-stone-400">
                Total
              </dt>
              <dd className="font-serif text-[20px] text-[#16201d]">
                ₹{Number(placedOrder.total).toLocaleString("en-IN")}
              </dd>
            </div>
            <div className="flex items-center justify-between border-t border-[#eae5db] pt-3">
              <dt className="text-[11px] uppercase tracking-[0.18em] text-stone-400">
                Payment
              </dt>
              <dd className="text-[13.5px] text-stone-600">
               {placedOrder.paymentMethod === "ONLINE" ? "Online Payment" : "Cash on Delivery"}
              </dd>
            </div>
          </dl>

          <div className="mt-7 flex flex-col gap-2.5">
            <button
              onClick={() => navigate("/my-orders")}
              className="group flex w-full items-center justify-center gap-2 rounded-full bg-[#1f3a34] py-3.5 text-[14px] font-medium tracking-wide text-white shadow-[0_14px_30px_-12px_rgba(31,58,52,0.5)] transition-all duration-300 hover:bg-[#16201d] active:scale-[0.99]"
            >
              View my orders
              <svg className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </button>
            <button
              onClick={() => navigate("/products")}
              className="w-full rounded-full border border-[#eae5db] py-3 text-[13.5px] font-medium text-stone-700 transition-colors hover:border-stone-400 hover:text-[#16201d]"
            >
              Continue shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ───── Empty bag ───── */
  if (items.length === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f3ee] px-6 py-16">
        <div className="relative w-full max-w-md rounded-[32px] border border-[#eae5db] bg-[#fbfaf6] p-9 text-center shadow-[0_20px_60px_-20px_rgba(22,32,29,0.15)]">
          <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#1f3a34]/25 to-transparent" />

          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#e6ece7]">
            <svg className="h-6 w-6 text-[#1f3a34]" fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.5l2.4 12.2a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L21 7H5" />
              <circle cx="9" cy="20" r="1" />
              <circle cx="18" cy="20" r="1" />
            </svg>
          </div>

          <p className="mt-5 text-[10.5px] font-medium uppercase tracking-[0.28em] text-[#1f3a34]/70">
            Nothing to check out
          </p>
          <h2 className="mt-3 font-serif text-[28px] leading-[1.1] tracking-tight text-[#16201d]">
            Your bag is{" "}
            <span className="italic text-[#1f3a34]/80">empty</span>.
          </h2>
          <p className="mt-2 text-[14.5px] leading-relaxed text-stone-500">
            Add a few pieces before proceeding to checkout.
          </p>

          <button
            onClick={() => navigate("/products")}
            className="mt-7 inline-flex items-center justify-center gap-2 rounded-full bg-[#1f3a34] px-6 py-3 text-[14px] font-medium tracking-wide text-white shadow-[0_14px_30px_-12px_rgba(31,58,52,0.5)] transition-all hover:bg-[#16201d] active:scale-[0.99]"
          >
            Browse products
          </button>
        </div>
      </div>
    );
  }

  /* ───── Main checkout ───── */
  return (
    <div className="min-h-screen bg-[#f5f3ee] pb-16">
      <div className="mx-auto max-w-[1480px] px-5 pt-8 sm:px-10">

        {/* Breadcrumb */}
        <nav className="mb-8 flex items-center gap-2 text-[10.5px] uppercase tracking-[0.22em] text-stone-400">
          <Link to="/" className="transition hover:text-[#1f3a34]">Home</Link>
          <span>/</span>
          <Link to="/cart" className="transition hover:text-[#1f3a34]">Bag</Link>
          <span>/</span>
          <span className="text-[#1f3a34]/80">Checkout</span>
        </nav>

        {/* Header */}
        <header className="mb-10">
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-[#1f3a34]/40" />
            <p className="text-[10.5px] font-medium uppercase tracking-[0.28em] text-[#1f3a34]/70">
              Almost there
            </p>
          </div>
          <h1 className="mt-3 font-serif text-[40px] leading-[1.05] tracking-tight text-[#16201d] sm:text-[48px]">
            Checkout<span className="italic text-[#1f3a34]/80">.</span>
          </h1>
          <p className="mt-2 text-[14.5px] text-stone-500">
            {totalItems} {totalItems === 1 ? "piece" : "pieces"} · Choose your preferred payment method
          </p>
        </header>

        {/* Error banner */}
        {error && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-3 rounded-xl border border-red-200/70 bg-red-50/70 px-4 py-3 text-[13px] text-red-700"
          >
            <svg className="mt-0.5 h-4 w-4 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="10" />
              <path strokeLinecap="round" d="M12 8v4m0 4h.01" />
            </svg>
            <span>{error}</span>
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">

          {/* ── Left: form ── */}
          <form onSubmit={handlePlaceOrder} className="space-y-6 lg:col-span-8">

            {/* Delivery card */}
            <div className="relative rounded-[28px] border border-[#eae5db] bg-[#fbfaf6] p-6 shadow-[0_20px_60px_-30px_rgba(22,32,29,0.2)] sm:p-8">
              <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#1f3a34]/25 to-transparent" />

              <div className="flex items-center gap-3">
                <span className="text-[10.5px] italic text-stone-400">01</span>
                <span className="h-px flex-1 bg-[#eae5db]" />
                <span className="text-[10.5px] font-medium uppercase tracking-[0.28em] text-[#1f3a34]/70">
                  Delivery address
                </span>
              </div>

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                {/* Full name */}
                <div className="sm:col-span-2">
                  <label
                    htmlFor="fullName"
                    className="mb-2 block text-[10.5px] font-medium uppercase tracking-[0.22em] text-stone-500"
                  >
                    Full name
                  </label>
                  <input
                    id="fullName"
                    name="fullName"
                    value={form.fullName}
                    onChange={handleChange}
                    required
                    maxLength={100}
                    placeholder="Enter your full name"
                    className="w-full border-b border-stone-300 bg-transparent py-2.5 text-[15px] text-[#16201d] placeholder-stone-400 outline-none transition-colors focus:border-[#1f3a34]"
                  />
                </div>

                {/* Phone */}
                <div className="sm:col-span-2">
                  <label
                    htmlFor="phone"
                    className="mb-2 block text-[10.5px] font-medium uppercase tracking-[0.22em] text-stone-500"
                  >
                    Phone number
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    value={form.phone}
                    onChange={handleChange}
                    required
                    maxLength={10}
                    inputMode="numeric"
                    placeholder="10-digit mobile number"
                    className="w-full border-b border-stone-300 bg-transparent py-2.5 text-[15px] text-[#16201d] placeholder-stone-400 outline-none transition-colors focus:border-[#1f3a34]"
                  />
                </div>

                {/* Address */}
                <div className="sm:col-span-2">
                  <label
                    htmlFor="address"
                    className="mb-2 block text-[10.5px] font-medium uppercase tracking-[0.22em] text-stone-500"
                  >
                    Address
                  </label>
                  <textarea
                    id="address"
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    required
                    maxLength={500}
                    rows={2}
                    placeholder="House / street / area"
                    className="w-full resize-none border-b border-stone-300 bg-transparent py-2.5 text-[15px] text-[#16201d] placeholder-stone-400 outline-none transition-colors focus:border-[#1f3a34]"
                  />
                </div>

                {/* City */}
                <div>
                  <label
                    htmlFor="city"
                    className="mb-2 block text-[10.5px] font-medium uppercase tracking-[0.22em] text-stone-500"
                  >
                    City
                  </label>
                  <input
                    id="city"
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    required
                    maxLength={100}
                    placeholder="City"
                    className="w-full border-b border-stone-300 bg-transparent py-2.5 text-[15px] text-[#16201d] placeholder-stone-400 outline-none transition-colors focus:border-[#1f3a34]"
                  />
                </div>

                {/* State */}
                <div>
                  <label
                    htmlFor="state"
                    className="mb-2 block text-[10.5px] font-medium uppercase tracking-[0.22em] text-stone-500"
                  >
                    State
                  </label>
                  <input
                    id="state"
                    name="state"
                    value={form.state}
                    onChange={handleChange}
                    required
                    maxLength={100}
                    placeholder="State"
                    className="w-full border-b border-stone-300 bg-transparent py-2.5 text-[15px] text-[#16201d] placeholder-stone-400 outline-none transition-colors focus:border-[#1f3a34]"
                  />
                </div>

                {/* Pincode */}
                <div>
                  <label
                    htmlFor="pincode"
                    className="mb-2 block text-[10.5px] font-medium uppercase tracking-[0.22em] text-stone-500"
                  >
                    PIN code
                  </label>
                  <input
                    id="pincode"
                    name="pincode"
                    value={form.pincode}
                    onChange={handleChange}
                    required
                    maxLength={6}
                    inputMode="numeric"
                    placeholder="6-digit PIN"
                    className="w-full border-b border-stone-300 bg-transparent py-2.5 text-[15px] text-[#16201d] placeholder-stone-400 outline-none transition-colors focus:border-[#1f3a34]"
                  />
                </div>

                {/* Notes */}
                <div className="sm:col-span-2">
                  <label
                    htmlFor="notes"
                    className="mb-2 flex items-center justify-between text-[10.5px] font-medium uppercase tracking-[0.22em] text-stone-500"
                  >
                    <span>Order notes</span>
                    <span className="text-[10px] font-normal normal-case italic tracking-normal text-stone-400">
                      Optional
                    </span>
                  </label>
                  <textarea
                    id="notes"
                    name="notes"
                    value={form.notes}
                    onChange={handleChange}
                    maxLength={500}
                    rows={2}
                    placeholder="Any special instructions?"
                    className="w-full resize-none border-b border-stone-300 bg-transparent py-2.5 text-[15px] text-[#16201d] placeholder-stone-400 outline-none transition-colors focus:border-[#1f3a34]"
                  />
                </div>
              </div>
            </div>

            {/* Payment card */}
           {/* Payment card */}
<div className="relative rounded-[28px] border border-[#eae5db] bg-[#fbfaf6] p-6 shadow-[0_20px_60px_-30px_rgba(22,32,29,0.2)] sm:p-8">
  <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#1f3a34]/25 to-transparent" />

  <div className="flex items-center gap-3">
    <span className="text-[10.5px] italic text-stone-400">02</span>
    <span className="h-px flex-1 bg-[#eae5db]" />
    <span className="text-[10.5px] font-medium uppercase tracking-[0.28em] text-[#1f3a34]/70">
      Payment method
    </span>
  </div>

  <div className="mt-6 space-y-3">

    {/* Cash on Delivery */}
    <label className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${
      paymentMethod === "COD"
        ? "border-[#1f3a34] bg-[#1f3a34]/5"
        : "border-[#eae5db] hover:border-stone-400"
    }`}>
      <input
        type="radio"
        name="paymentMethod"
        value="COD"
        checked={paymentMethod === "COD"}
        onChange={(e) => setPaymentMethod(e.target.value)}
        className="mt-1 accent-[#1f3a34]"
      />

      <div>
        <p className="text-[14px] font-medium text-[#16201d]">
          Cash on Delivery
        </p>
        <p className="mt-0.5 text-[12.5px] leading-relaxed text-stone-500">
          Pay in cash or UPI when your order arrives.
        </p>
      </div>
    </label>

    {/* Online Payment */}
    <label className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${
      paymentMethod === "ONLINE"
        ? "border-[#1f3a34] bg-[#1f3a34]/5"
        : "border-[#eae5db] hover:border-stone-400"
    }`}>
      <input
        type="radio"
        name="paymentMethod"
        value="ONLINE"
        checked={paymentMethod === "ONLINE"}
        onChange={(e) => setPaymentMethod(e.target.value)}
        className="mt-1 accent-[#1f3a34]"
      />

      <div>
        <p className="text-[14px] font-medium text-[#16201d]">
          Online Payment
        </p>
        <p className="mt-0.5 text-[12.5px] leading-relaxed text-stone-500">
          Complete your full payment online.
        </p>
        <p className="mt-2 text-[11px] font-medium text-amber-800">
          Demo payment for testing
        </p>
      </div>
    </label>

  </div>
</div>

            {/* Submit */}
            <button
              type="submit"
              disabled={placingOrder || items.length === 0}
              className="group flex w-full items-center justify-center gap-2.5 rounded-full bg-[#1f3a34] py-4 text-[14.5px] font-medium tracking-wide text-white shadow-[0_14px_30px_-12px_rgba(31,58,52,0.5)] transition-all duration-300 hover:bg-[#16201d] hover:shadow-[0_18px_40px_-12px_rgba(31,58,52,0.55)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1f3a34]/25 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {placingOrder ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Placing order…
                </>
              ) : (
                <>
                  Place order · ₹{subtotal.toLocaleString("en-IN")}
                  <svg
                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </>
              )}
            </button>
          </form>

          {/* ── Right: order summary (sticky) ── */}
          <aside className="lg:col-span-4">
            <div className="sticky top-24">
              <div className="relative rounded-[32px] border border-[#eae5db] bg-[#fbfaf6] p-7 shadow-[0_30px_80px_-30px_rgba(22,32,29,0.25)] sm:p-8">
                <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#1f3a34]/30 to-transparent" />

                <div className="flex items-center gap-3">
                  <span className="text-[10.5px] font-medium uppercase tracking-[0.28em] text-[#1f3a34]/70">
                    Your order
                  </span>
                  <span className="h-px flex-1 bg-[#eae5db]" />
                  <span className="text-[10.5px] italic text-stone-400">
                    {String(items.length).padStart(2, "0")}
                  </span>
                </div>

                <h2 className="mt-4 font-serif text-[24px] leading-[1.1] tracking-tight text-[#16201d]">
                  In your{" "}
                  <span className="italic text-[#1f3a34]/80">bag</span>.
                </h2>

                <ul className="mt-5 space-y-4">
                  {items.map((item) => {
                    const product = item.product || {};
                    const lineTotal = Number(product.price || 0) * item.quantity;

                    return (
                      <li key={item.id} className="flex gap-3">
                        {product.images?.[0] ? (
                          <img
                            src={product.images[0]}
                            alt={product.name}
                            className="h-16 w-14 flex-shrink-0 rounded-xl border border-[#eae5db] object-cover"
                          />
                        ) : (
                          <div className="grid h-16 w-14 flex-shrink-0 place-items-center rounded-xl border border-[#eae5db] bg-[#e6ece7] text-[9px] uppercase tracking-wider text-stone-400">
                            No image
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-1 text-[13px] font-medium text-[#16201d]">
                            {product.name || "Product"}
                          </p>
                          <p className="mt-0.5 text-[11px] text-stone-500">
                            Qty {item.quantity}
                            {item.selectedSize ? ` · ${item.selectedSize}` : ""}
                            {item.selectedColor ? ` · ${item.selectedColor}` : ""}
                          </p>
                          <p className="mt-1 font-serif text-[14px] text-[#16201d]">
                            ₹{lineTotal.toLocaleString("en-IN")}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>

                <div className="my-5 h-px bg-[#eae5db]" />

                <dl className="space-y-2.5 text-[13.5px]">
                  <div className="flex items-center justify-between">
                    <dt className="text-stone-500">Subtotal</dt>
                    <dd className="font-medium text-[#16201d]">
                      ₹{subtotal.toLocaleString("en-IN")}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-stone-500">Shipping</dt>
                    <dd className="text-[12.5px] italic text-[#1f3a34]">Free</dd>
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

                <p className="mt-4 text-center text-[10.5px] italic text-stone-400">
                  Cash on delivery · 7-day returns
                </p>
              </div>

              {/* Trust badges */}
              <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl border border-[#eae5db] bg-[#fbfaf6]/60 px-4 py-3 text-center">
                {[
                  { label: "Secure", sub: "Checkout" },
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

        {/* Closing line */}
        <div className="mt-16 flex items-center gap-4">
          <span className="h-px flex-1 bg-[#eae5db]" />
          <p className="text-[10.5px] uppercase tracking-[0.28em] text-stone-400">
            Secure checkout · {String(items.length).padStart(2, "0")} items
          </p>
          <span className="h-px flex-1 bg-[#eae5db]" />
        </div>
      </div>
    </div>
  );
}

export default Checkout;