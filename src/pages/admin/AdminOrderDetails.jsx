import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../../services/api";
import { useAlert } from "../../context/AlertContext";

const orderStatuses = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

const paymentStatuses = ["PENDING", "PAID", "FAILED", "REFUNDED"];

const SAGE = "#7c9082";

const statusMeta = {
  PENDING: { dot: "bg-amber-500", pill: "bg-amber-50 text-amber-800 border-amber-200/70" },
  CONFIRMED: { dot: "bg-blue-500", pill: "bg-blue-50 text-blue-800 border-blue-200/70" },
  PROCESSING: { dot: "bg-purple-500", pill: "bg-purple-50 text-purple-800 border-purple-200/70" },
  SHIPPED: { dot: "bg-indigo-500", pill: "bg-indigo-50 text-indigo-800 border-indigo-200/70" },
  DELIVERED: { dot: "bg-emerald-500", pill: "bg-emerald-50 text-emerald-800 border-emerald-200/70" },
  CANCELLED: { dot: "bg-red-500", pill: "bg-red-50 text-red-700 border-red-200/70" },
};

function StatusPill({ status }) {
  const meta = statusMeta[status] || {
    dot: "bg-stone-400",
    pill: "bg-stone-100 text-stone-700 border-stone-200",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[10.5px] font-medium uppercase tracking-[0.18em] ${meta.pill}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
      {status}
    </span>
  );
}

export default function AdminOrderDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const alert = useAlert();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState(false);

  const fetchOrder = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const response = await api.get(`/admin/orders/${id}`);
      setOrder(response.data.order);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load order details.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  const formatPrice = (price) =>
    Number(price || 0).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    });

  const updateOrderStatus = async (status) => {
    if (status === order.status) return;

    const ok = await alert.confirm({
      title: `Change order to ${status}?`,
      message: "The customer will be notified of this change.",
      confirmText: "Update status",
      cancelText: "Cancel",
    });
    if (!ok) return;

    try {
      setUpdating(true);
      const response = await api.patch(`/admin/orders/${id}/status`, { status });
      setOrder(response.data.order);
      alert.success(`Order marked as ${status}.`, { title: "Saved" });
    } catch (err) {
      alert.error(err.response?.data?.message || "Unable to update order status.");
    } finally {
      setUpdating(false);
    }
  };

  const updatePaymentStatus = async (paymentStatus) => {
    if (paymentStatus === order.paymentStatus) return;

    const ok = await alert.confirm({
      title: `Change payment to ${paymentStatus}?`,
      message: "This updates the payment record for this order.",
      confirmText: "Update payment",
      cancelText: "Cancel",
    });
    if (!ok) return;

    try {
      setUpdating(true);
      const response = await api.patch(`/admin/orders/${id}/payment`, {
        paymentStatus,
      });
      setOrder((previous) => ({
        ...previous,
        paymentStatus: response.data.order.paymentStatus,
      }));
      alert.success(`Payment marked as ${paymentStatus}.`, { title: "Saved" });
    } catch (err) {
      alert.error(err.response?.data?.message || "Unable to update payment status.");
    } finally {
      setUpdating(false);
    }
  };

  /* ───── Loading ───── */
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f3ee]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-stone-300 border-t-[#7c9082]" />
          <p className="text-[11px] uppercase tracking-[0.28em] text-stone-500">
            Loading order
          </p>
        </div>
      </div>
    );
  }

  /* ───── Error ───── */
  if (error || !order) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f3ee] px-6">
        <div className="max-w-md rounded-[28px] border border-red-200/70 bg-red-50/70 p-8 text-center">
          <p className="text-[10.5px] font-medium uppercase tracking-[0.28em] text-red-600/80">
            Error
          </p>
          <h2 className="mt-2 font-serif text-[22px] leading-tight text-red-900">
            {error || "Order not found."}
          </h2>
          <Link
            to="/admin/orders"
            className="mt-5 inline-flex items-center justify-center gap-2 rounded-full bg-[#7c9082] px-6 py-2.5 text-[13px] font-medium tracking-wide text-white shadow-[0_10px_24px_-10px_rgba(124,144,130,0.5)] transition hover:bg-[#6b7e72] active:scale-[0.99]"
          >
            Back to orders
          </Link>
        </div>
      </div>
    );
  }

  const address = order.shippingAddress || {};
  const cannotChangeOrder =
    order.status === "CANCELLED" || order.status === "DELIVERED";

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#faf9f4] via-white to-[#f1f6f3] pb-16">
      {/* ambient washes */}
      <div className="pointer-events-none absolute -right-32 -top-32 h-[28rem] w-[28rem] rounded-full bg-[#7c9082]/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -left-32 h-[26rem] w-[26rem] rounded-full bg-[#e9d8a6]/20 blur-3xl" />

      <div className="relative mx-auto max-w-[1480px] px-5 pt-8 sm:px-6 lg:px-8">

        {/* Breadcrumb */}
        <nav className="mb-8 flex items-center gap-2 text-[10.5px] uppercase tracking-[0.22em] text-stone-400">
          <Link to="/admin" className="transition hover:text-[#7c9082]">Admin</Link>
          <span>/</span>
          <Link to="/admin/orders" className="transition hover:text-[#7c9082]">Orders</Link>
          <span>/</span>
          <span className="text-[#7c9082]">#{order.orderNumber}</span>
        </nav>

        {/* Header */}
        <header className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <span className="h-px w-8" style={{ backgroundColor: SAGE }} />
              <p
                className="text-[10.5px] font-medium uppercase tracking-[0.3em]"
                style={{ color: SAGE }}
              >
                Order · Details
              </p>
            </div>
            <h1 className="mt-3 font-serif text-[40px] leading-[1.05] tracking-tight text-[#2f3a35] sm:text-[48px]">
              Order <span className="italic" style={{ color: SAGE }}>#{order.orderNumber}</span>
            </h1>
            <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-stone-500">
              <span>
                Placed{" "}
                {new Date(order.createdAt).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </span>
              {order.items?.length > 0 && (
                <>
                  <span className="text-stone-300">·</span>
                  <span>
                    {order.items.reduce((t, i) => t + i.quantity, 0)}{" "}
                    {order.items.reduce((t, i) => t + i.quantity, 0) === 1 ? "item" : "items"}
                  </span>
                </>
              )}
            </p>
          </div>

          <StatusPill status={order.status} />
        </header>

        <div className="grid gap-6 lg:grid-cols-3 lg:gap-8">

          {/* ═══════════════════════════════════════
              Left: main content
          ═══════════════════════════════════════ */}
          <div className="space-y-6 lg:col-span-2">

            {/* 01 — Customer */}
            <section className="relative overflow-hidden rounded-[28px] border border-white bg-white/80 p-6 shadow-[0_20px_50px_-30px_rgba(47,58,53,0.18)] backdrop-blur-sm sm:p-7">
              <div className="flex items-center gap-3">
                <span className="text-[10.5px] italic text-stone-400">01</span>
                <span className="h-px flex-1 bg-stone-200" />
                <span
                  className="text-[10.5px] font-medium uppercase tracking-[0.28em]"
                  style={{ color: SAGE }}
                >
                  Customer
                </span>
              </div>

              <h2 className="mt-3 font-serif text-[22px] leading-tight text-[#2f3a35]">
                Who placed this{" "}
                <span className="italic" style={{ color: SAGE }}>order</span>.
              </h2>

              <dl className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <dt className="text-[10px] font-medium uppercase tracking-[0.22em] text-stone-400">
                    Name
                  </dt>
                  <dd className="mt-1 text-[14px] font-medium text-[#2f3a35]">
                    {order.user?.name || "Customer"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-medium uppercase tracking-[0.22em] text-stone-400">
                    Email
                  </dt>
                  <dd className="mt-1 break-all text-[14px] text-[#2f3a35]">
                    {order.user?.email || "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-medium uppercase tracking-[0.22em] text-stone-400">
                    Customer ID
                  </dt>
                  <dd className="mt-1 font-serif italic text-[14px] text-[#2f3a35]">
                    #{order.user?.id || "N/A"}
                  </dd>
                </div>
              </dl>
            </section>

            {/* 02 — Delivery */}
            <section className="relative overflow-hidden rounded-[28px] border border-white bg-white/80 p-6 shadow-[0_20px_50px_-30px_rgba(47,58,53,0.18)] backdrop-blur-sm sm:p-7">
              <div className="flex items-center gap-3">
                <span className="text-[10.5px] italic text-stone-400">02</span>
                <span className="h-px flex-1 bg-stone-200" />
                <span
                  className="text-[10.5px] font-medium uppercase tracking-[0.28em]"
                  style={{ color: SAGE }}
                >
                  Delivery
                </span>
              </div>

              <h2 className="mt-3 font-serif text-[22px] leading-tight text-[#2f3a35]">
                Ship to{" "}
                <span className="italic" style={{ color: SAGE }}>address</span>.
              </h2>

              <div className="mt-5 rounded-2xl bg-[#faf9f4]/60 p-4">
                <p className="text-[14px] font-medium text-[#2f3a35]">
                  {address.fullName || "—"}
                </p>
                <p className="mt-1 text-[12.5px] text-stone-500">{address.phone || "—"}</p>
                <p className="mt-2 text-[13px] leading-relaxed text-stone-600">
                  {address.address || "Address not available"}
                  <br />
                  {[address.city, address.state, address.pincode].filter(Boolean).join(", ") || ""}
                </p>
              </div>

              {order.notes && (
                <div className="mt-4 rounded-2xl border border-[#e9d8a6]/40 bg-[#e9d8a6]/10 p-4">
                  <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#7a5f2c]/70">
                    Customer notes
                  </p>
                  <p className="mt-1 text-[13px] leading-relaxed text-[#2f3a35]">
                    {order.notes}
                  </p>
                </div>
              )}
            </section>

            {/* 03 — Items */}
            <section className="relative overflow-hidden rounded-[28px] border border-white bg-white/80 p-6 shadow-[0_20px_50px_-30px_rgba(47,58,53,0.18)] backdrop-blur-sm sm:p-7">
              <div className="flex items-center gap-3">
                <span className="text-[10.5px] italic text-stone-400">03</span>
                <span className="h-px flex-1 bg-stone-200" />
                <span
                  className="text-[10.5px] font-medium uppercase tracking-[0.28em]"
                  style={{ color: SAGE }}
                >
                  Items
                </span>
              </div>

              <h2 className="mt-3 font-serif text-[22px] leading-tight text-[#2f3a35]">
                In this{" "}
                <span className="italic" style={{ color: SAGE }}>order</span>.
              </h2>

              <ul className="mt-5 divide-y divide-stone-100">
                {order.items?.map((item) => (
                  <li key={item.id} className="flex flex-col gap-4 py-4 first:pt-0 last:pb-0 sm:flex-row">
                    {item.productImage ? (
                      <img
                        src={item.productImage}
                        alt={item.productName}
                        className="h-24 w-20 flex-shrink-0 rounded-2xl border border-stone-100 object-cover"
                      />
                    ) : (
                      <div className="grid h-24 w-20 flex-shrink-0 place-items-center rounded-2xl border border-stone-100 bg-[#eef4ee] text-[20px]">
                        👗
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <p className="line-clamp-1 font-serif text-[16px] leading-tight text-[#2f3a35]">
                          {item.productName}
                        </p>
                        <p className="flex-shrink-0 font-serif text-[15px] text-[#2f3a35]">
                          {formatPrice(Number(item.price) * item.quantity)}
                        </p>
                      </div>

                      <p className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[11.5px] text-stone-500">
                        <span>
                          <span className="text-stone-400">Qty · </span>
                          {item.quantity}
                        </span>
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
                          {formatPrice(item.price)}
                        </span>
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {/* ═══════════════════════════════════════
              Right: sidebar
          ═══════════════════════════════════════ */}
          <aside className="space-y-6 lg:col-span-1">

            {/* 04 — Summary */}
            <section className="relative overflow-hidden rounded-[28px] border border-white bg-white/80 p-6 shadow-[0_20px_50px_-30px_rgba(47,58,53,0.18)] backdrop-blur-sm">
              <div className="flex items-center gap-3">
                <span className="text-[10.5px] italic text-stone-400">04</span>
                <span className="h-px flex-1 bg-stone-200" />
                <span
                  className="text-[10.5px] font-medium uppercase tracking-[0.28em]"
                  style={{ color: SAGE }}
                >
                  Summary
                </span>
              </div>

              <h3 className="mt-3 font-serif text-[18px] leading-tight text-[#2f3a35]">
                Order total
              </h3>

              <dl className="mt-4 space-y-2.5 text-[13px]">
                <div className="flex items-center justify-between">
                  <dt className="text-stone-500">Subtotal</dt>
                  <dd className="text-[#2f3a35]">{formatPrice(order.subtotal)}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-stone-500">Shipping</dt>
                  <dd className="text-[#2f3a35]">{formatPrice(order.shippingFee)}</dd>
                </div>
              </dl>

              <div className="mt-4 flex items-baseline justify-between border-t border-stone-200 pt-4">
                <span className="text-[10.5px] font-medium uppercase tracking-[0.22em] text-stone-500">
                  Total
                </span>
                <span className="font-serif text-[22px] leading-none" style={{ color: SAGE }}>
                  {formatPrice(order.total)}
                </span>
              </div>

              <div className="mt-4 border-t border-stone-200 pt-4">
                <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-stone-400">
                  Placed on
                </p>
                <p className="mt-1 text-[12.5px] text-[#2f3a35]">
                  {new Date(order.createdAt).toLocaleString("en-IN")}
                </p>
              </div>
            </section>

            {/* 05 — Order status */}
            <section className="relative overflow-hidden rounded-[28px] border border-white bg-white/80 p-6 shadow-[0_20px_50px_-30px_rgba(47,58,53,0.18)] backdrop-blur-sm">
              <div className="flex items-center gap-3">
                <span className="text-[10.5px] italic text-stone-400">05</span>
                <span className="h-px flex-1 bg-stone-200" />
                <span
                  className="text-[10.5px] font-medium uppercase tracking-[0.28em]"
                  style={{ color: SAGE }}
                >
                  Status
                </span>
              </div>

              <h3 className="mt-3 font-serif text-[18px] leading-tight text-[#2f3a35]">
                Order status
              </h3>

              {cannotChangeOrder ? (
                <div className="mt-4 rounded-2xl bg-stone-100/80 p-3.5 text-[12.5px] leading-relaxed text-stone-600">
                  This order is{" "}
                  <span className="font-medium uppercase tracking-[0.18em] text-stone-700">
                    {order.status.toLowerCase()}
                  </span>{" "}
                  and cannot be changed.
                </div>
              ) : (
                <select
                  value={order.status}
                  disabled={updating}
                  onChange={(e) => updateOrderStatus(e.target.value)}
                  className="mt-4 w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-[13px] text-[#2f3a35] outline-none transition focus:border-[#7c9082] focus:ring-2 focus:ring-[#7c9082]/15 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {orderStatuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              )}

              {updating && (
                <div className="mt-2 flex items-center gap-2 text-[10.5px] uppercase tracking-[0.18em] text-stone-400">
                  <span className="h-3 w-3 animate-spin rounded-full border border-stone-300 border-t-[#7c9082]" />
                  Updating
                </div>
              )}
            </section>

            {/* 06 — Payment */}
            <section className="relative overflow-hidden rounded-[28px] border border-white bg-white/80 p-6 shadow-[0_20px_50px_-30px_rgba(47,58,53,0.18)] backdrop-blur-sm">
              <div className="flex items-center gap-3">
                <span className="text-[10.5px] italic text-stone-400">06</span>
                <span className="h-px flex-1 bg-stone-200" />
                <span
                  className="text-[10.5px] font-medium uppercase tracking-[0.28em]"
                  style={{ color: SAGE }}
                >
                  Payment
                </span>
              </div>

              <h3 className="mt-3 font-serif text-[18px] leading-tight text-[#2f3a35]">
                Payment info
              </h3>

              <div className="mt-4 space-y-1">
                <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-stone-400">
                  Method
                </p>
                <p className="text-[13.5px] font-medium text-[#2f3a35]">
                  {order.paymentMethod || "Not specified"}
                </p>
              </div>

              <div className="mt-4 space-y-1">
                <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-stone-400">
                  Status
                </p>
                <select
                  value={order.paymentStatus}
                  disabled={updating}
                  onChange={(e) => updatePaymentStatus(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-[13px] text-[#2f3a35] outline-none transition focus:border-[#7c9082] focus:ring-2 focus:ring-[#7c9082]/15 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {paymentStatuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
            </section>
          </aside>
        </div>

        {/* Closing line */}
        <div className="mt-14 flex items-center gap-4">
          <span className="h-px flex-1 bg-stone-200" />
          <p className="text-[10px] uppercase tracking-[0.28em] text-stone-400">
            Order · {order.orderNumber} · Admin workspace
          </p>
          <span className="h-px flex-1 bg-stone-200" />
        </div>
      </div>
    </div>
  );
}