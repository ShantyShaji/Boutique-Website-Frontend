import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import { useAlert } from "../context/AlertContext";

const trackingSteps = [
  { status: "PENDING", label: "Order placed", description: "Your order has been received." },
  { status: "CONFIRMED", label: "Order confirmed", description: "Your order has been confirmed." },
  { status: "PROCESSING", label: "Processing", description: "Your order is being prepared." },
  { status: "SHIPPED", label: "Shipped", description: "Your package is on its way." },
  { status: "DELIVERED", label: "Delivered", description: "Your order has been delivered." },
];

const card = "rounded-[28px] border border-stone-200/80 bg-white p-6 shadow-sm sm:p-8";

function OrderDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const alert = useAlert();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrder = async () => {
      if (!localStorage.getItem("token")) {
        navigate("/login");
        return;
      }
      try {
        const response = await api.get(`/orders/${id}`);
        setOrder(response.data.order);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load order details.");
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id, navigate]);

  const handlePayment = async () => {
    if (!order || paying) return;

    const ok = await alert.confirm({
      title: "Complete online payment?",
      message: `You will be charged ₹${Number(order.total).toLocaleString("en-IN")} for this order.`,
      confirmText: "Pay now",
      cancelText: "Not yet",
    });
    if (!ok) return;

    setPaying(true);
    try {
      const response = await api.patch(`/orders/${id}/pay`);
      setOrder(response.data.order);
      alert.success(response.data.message || "Payment completed successfully!", {
        title: "Payment received",
      });
    } catch (err) {
      alert.error(err.response?.data?.message || "Payment failed. Please try again.");
    } finally {
      setPaying(false);
    }
  };

  /* Loading */
  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#f8f8f5]">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-stone-200 border-t-[#1f3a34]" />
        <p className="text-sm text-stone-500">Loading order…</p>
      </div>
    );
  }

  /* Error */
  if (error || !order) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#f8f8f5] px-6 text-center">
        <div
          role="alert"
          className="max-w-md rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700"
        >
          {error || "Order not found."}
        </div>
        <button
          onClick={() => navigate("/my-orders")}
          className="mt-6 rounded-full bg-[#1f3a34] px-6 py-3 text-sm font-medium text-white shadow-md shadow-[#1f3a34]/20 transition hover:bg-[#2a4d44] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1f3a34]/25"
        >
          Back to my orders
        </button>
      </div>
    );
  }

  const currentIndex = trackingSteps.findIndex((step) => step.status === order.status);
  const isCancelled = order.status === "CANCELLED";
  const address = order.shippingAddress || {};
  const fmt = (n) =>
    Number(n || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const canPayOnline =
    order.paymentMethod === "ONLINE" &&
    order.paymentStatus === "PENDING" &&
    order.status !== "CANCELLED";
  const isPaid = order.paymentStatus === "PAID";
  const isCOD = order.paymentMethod === "COD";
  const itemCount = order.items?.reduce((t, i) => t + i.quantity, 0) || 0;

  return (
    <div className="min-h-screen bg-[#f8f8f5] px-5 py-10 sm:px-8 lg:py-14">
      <div className="mx-auto max-w-6xl">
        <Link
          to="/my-orders"
          className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-600 transition hover:border-stone-300 hover:text-[#16201d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f3a34]/40"
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="m15 6-6 6 6 6" />
          </svg>
          My orders
        </Link>

        {/* Header */}
        <header className="mb-10 mt-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-serif text-4xl tracking-tight text-[#16201d] sm:text-5xl">
              Order #{order.orderNumber}
            </h1>
            <p className="mt-3 text-[15px] text-stone-500">
              Placed on{" "}
              {new Date(order.createdAt).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
              {itemCount > 0 && `, ${itemCount} ${itemCount === 1 ? "item" : "items"}`}
            </p>
          </div>
          <StatusPill status={order.status} />
        </header>

        <div className="grid gap-6 lg:grid-cols-[1fr_360px] lg:items-start">
          {/* Left column */}
          <div className="space-y-6">
            {/* Tracking */}
            <section className={card}>
              <h2 className="font-serif text-2xl text-[#16201d]">Tracking</h2>
              <p className="mt-1.5 text-[15px] text-stone-500">Where your order is right now.</p>

              {isCancelled ? (
                <div className="mt-6 flex items-start gap-3 rounded-2xl bg-red-50 p-5">
                  <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600">
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <circle cx="12" cy="12" r="10" />
                      <path strokeLinecap="round" d="M15 9l-6 6M9 9l6 6" />
                    </svg>
                  </span>
                  <div>
                    <p className="font-medium text-red-800">Order cancelled</p>
                    <p className="mt-1 text-sm leading-relaxed text-red-700">
                      If you were charged, the refund will be processed within 5 to 7 business days.
                    </p>
                  </div>
                </div>
              ) : (
                <ol className="mt-8">
                  {trackingSteps.map((step, index) => {
                    const completed = currentIndex >= 0 && index < currentIndex;
                    const current = index === currentIndex;
                    const isLast = index === trackingSteps.length - 1;

                    return (
                      <li
                        key={step.status}
                        className="relative flex gap-4 pb-6 last:pb-0"
                        aria-current={current ? "step" : undefined}
                      >
                        {!isLast && (
                          <span
                            className={`absolute left-[15px] top-8 h-[calc(100%-2rem)] w-0.5 rounded-full ${
                              completed ? "bg-[#1f3a34]" : "bg-stone-200"
                            }`}
                          />
                        )}

                        <span
                          className={`relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-medium ${
                            completed
                              ? "bg-[#1f3a34] text-white"
                              : current
                              ? "bg-[#1f3a34] text-white ring-4 ring-[#1f3a34]/15"
                              : "border border-stone-200 bg-white text-stone-400"
                          }`}
                        >
                          {completed ? (
                            <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                          ) : (
                            index + 1
                          )}
                        </span>

                        <div className="min-w-0 flex-1">
                          <div className="flex min-h-8 flex-wrap items-center gap-x-3 gap-y-1">
                            <p
                              className={`text-[15px] ${
                                current
                                  ? "font-medium text-[#16201d]"
                                  : completed
                                  ? "text-stone-700"
                                  : "text-stone-400"
                              }`}
                            >
                              {step.label}
                            </p>
                            {current && (
                              <span className="rounded-full bg-[#e6ece7] px-2.5 py-0.5 text-xs font-medium text-[#1f3a34]">
                                Current step
                              </span>
                            )}
                          </div>
                          {(current || completed) && (
                            <p className="text-sm text-stone-500">{step.description}</p>
                          )}
                        </div>
                      </li>
                    );
                  })}

                  {currentIndex === -1 && (
                    <li className="mt-6 rounded-2xl bg-amber-50 p-4 text-sm leading-relaxed text-amber-800">
                      This order has a status outside the usual flow ({order.status}). Please contact
                      the boutique for details.
                    </li>
                  )}
                </ol>
              )}
            </section>

            {/* Items */}
            <section className={card}>
              <h2 className="font-serif text-2xl text-[#16201d]">Items</h2>

              <ul className="mt-6 divide-y divide-stone-100">
                {order.items?.map((item) => (
                  <li key={item.id} className="flex gap-4 py-5 first:pt-0 last:pb-0">
                    {item.productImage ? (
                      <img
                        src={item.productImage}
                        alt={item.productName}
                        className="h-28 w-24 flex-shrink-0 rounded-2xl bg-[#e6ece7] object-cover"
                      />
                    ) : (
                      <div className="grid h-28 w-24 flex-shrink-0 place-items-center rounded-2xl bg-[#e6ece7] text-xs text-stone-400">
                        No image
                      </div>
                    )}

                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div>
                        <p className="line-clamp-1 text-base font-medium text-[#16201d]">
                          {item.productName}
                        </p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          <span className="rounded-full bg-stone-100 px-2.5 py-1 text-xs text-stone-600">
                            Qty {item.quantity}
                          </span>
                          {item.selectedSize && (
                            <span className="rounded-full bg-stone-100 px-2.5 py-1 text-xs text-stone-600">
                              Size {item.selectedSize}
                            </span>
                          )}
                          {item.selectedColor && (
                            <span className="rounded-full bg-stone-100 px-2.5 py-1 text-xs text-stone-600">
                              {item.selectedColor}
                            </span>
                          )}
                        </div>
                      </div>
                      <p className="mt-2 font-serif text-lg text-[#16201d]">
                        ₹{fmt(Number(item.price) * item.quantity)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {/* Right column */}
          <aside className="space-y-6 lg:sticky lg:top-32">
            {/* Payment — the one dark card */}
            <section className="rounded-[28px] bg-[#1f3a34] p-6 text-white shadow-xl shadow-[#1f3a34]/15 sm:p-8">
              <h2 className="font-serif text-2xl">Payment</h2>

              <p className="mt-6 text-sm text-white/60">Total</p>
              <p className="mt-1 font-serif text-4xl tracking-tight">₹{fmt(order.total)}</p>

              <dl className="mt-6 space-y-3 border-t border-white/10 pt-6 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-white/60">Subtotal</dt>
                  <dd>₹{fmt(order.subtotal)}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-white/60">Shipping</dt>
                  <dd>₹{fmt(order.shippingFee)}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-white/60">Method</dt>
                  <dd>{order.paymentMethod || "Not specified"}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-white/60">Status</dt>
                  <dd>
                    <PaymentPill status={order.paymentStatus} />
                  </dd>
                </div>
              </dl>

              {canPayOnline && (
                <div className="mt-6">
                  <p className="mb-3 text-sm text-white/70">
                    Complete your payment to confirm this online order.
                  </p>
                  <button
                    type="button"
                    onClick={handlePayment}
                    disabled={paying}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#e9d8a6] py-3.5 text-[15px] font-medium text-[#1f3a34] transition hover:bg-[#f1e3b8] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#e9d8a6]/40 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {paying ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#1f3a34]/30 border-t-[#1f3a34]" />
                        Processing…
                      </>
                    ) : (
                      `Pay ₹${fmt(order.total)}`
                    )}
                  </button>
                </div>
              )}

              {isPaid && (
                <div className="mt-6 flex items-start gap-3 rounded-2xl bg-white/10 p-4">
                  <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-[#e9d8a6] text-[#1f3a34]">
                    <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                  <div>
                    <p className="text-sm font-medium">Payment successful</p>
                    <p className="mt-0.5 text-sm text-white/65">Your full payment has been received.</p>
                  </div>
                </div>
              )}

              {isCOD && !isPaid && (
                <div className="mt-6 rounded-2xl bg-white/10 p-4">
                  <p className="text-sm font-medium">Cash on delivery</p>
                  <p className="mt-0.5 text-sm text-white/65">
                    Pay the order amount when your package arrives.
                  </p>
                </div>
              )}
            </section>

            {/* Delivery */}
            <section className="rounded-[28px] border border-stone-200/80 bg-white p-6 shadow-sm">
              <h2 className="font-serif text-xl text-[#16201d]">Delivery address</h2>

              <address className="mt-4 space-y-1 text-sm not-italic leading-relaxed text-stone-500">
                <p className="text-[15px] font-medium text-[#16201d]">{address.fullName || "—"}</p>
                <p>{address.address}</p>
                <p>
                  {address.city}, {address.state}
                </p>
                <p>PIN {address.pincode}</p>
              </address>

              {address.phone && (
                <p className="mt-4 flex items-center gap-2 border-t border-stone-100 pt-4 text-sm text-stone-600">
                  <svg className="h-4 w-4 text-stone-400" fill="none" stroke="currentColor" strokeWidth="1.7" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M2.5 5.5A2 2 0 0 1 4.5 4h3.4a1 1 0 0 1 .95.68l1.6 4.28a1 1 0 0 1-.25 1.07L8.7 11.4a13 13 0 0 0 4.9 4.9l1.38-1.5a1 1 0 0 1 1.07-.25l4.28 1.6a1 1 0 0 1 .68.95v3.4a2 2 0 0 1-2.18 2A17.5 17.5 0 0 1 2.5 5.5z"
                    />
                  </svg>
                  {address.phone}
                </p>
              )}
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}

/* ───────── Small components ───────── */
function StatusPill({ status }) {
  const map = {
    PENDING: { dot: "bg-amber-500", pill: "bg-amber-50 text-amber-800", label: "Pending" },
    CONFIRMED: { dot: "bg-[#1f3a34]", pill: "bg-[#e6ece7] text-[#1f3a34]", label: "Confirmed" },
    PROCESSING: { dot: "bg-sky-500", pill: "bg-sky-50 text-sky-800", label: "Processing" },
    SHIPPED: { dot: "bg-violet-500", pill: "bg-violet-50 text-violet-800", label: "Shipped" },
    DELIVERED: { dot: "bg-emerald-500", pill: "bg-emerald-50 text-emerald-800", label: "Delivered" },
    CANCELLED: { dot: "bg-red-500", pill: "bg-red-50 text-red-700", label: "Cancelled" },
  };
  const meta = map[status] || { dot: "bg-stone-400", pill: "bg-stone-100 text-stone-700", label: status };
  return (
    <span className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium ${meta.pill}`}>
      <span className={`h-2 w-2 rounded-full ${meta.dot}`} />
      {meta.label}
    </span>
  );
}

function PaymentPill({ status }) {
  const map = {
    PAID: { dot: "bg-emerald-400", label: "Paid" },
    PENDING: { dot: "bg-amber-400", label: "Pending" },
    FAILED: { dot: "bg-red-400", label: "Failed" },
    REFUNDED: { dot: "bg-sky-400", label: "Refunded" },
  };
  const meta = map[status] || { dot: "bg-stone-400", label: status || "—" };
  return (
    <span className="inline-flex items-center gap-2">
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
      {meta.label}
    </span>
  );
}

export default OrderDetails;