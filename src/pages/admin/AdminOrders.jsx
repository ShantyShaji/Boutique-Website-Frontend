import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import { useAlert } from "../../context/AlertContext";

const orderStatuses = [
  "ALL",
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

const SAGE = "#7c9082";

const statusMeta = {
  PENDING: {
    dot: "bg-amber-500",
    pill: "bg-amber-50 text-amber-800 border-amber-200/70",
  },
  CONFIRMED: {
    dot: "bg-blue-500",
    pill: "bg-blue-50 text-blue-800 border-blue-200/70",
  },
  PROCESSING: {
    dot: "bg-purple-500",
    pill: "bg-purple-50 text-purple-800 border-purple-200/70",
  },
  SHIPPED: {
    dot: "bg-indigo-500",
    pill: "bg-indigo-50 text-indigo-800 border-indigo-200/70",
  },
  DELIVERED: {
    dot: "bg-emerald-500",
    pill: "bg-emerald-50 text-emerald-800 border-emerald-200/70",
  },
  CANCELLED: {
    dot: "bg-red-500",
    pill: "bg-red-50 text-red-700 border-red-200/70",
  },
};

function StatusPill({ status }) {
  const meta =
    statusMeta[status] || {
      dot: "bg-stone-400",
      pill: "bg-stone-100 text-stone-700 border-stone-200",
    };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10.5px] font-medium uppercase tracking-[0.16em] ${meta.pill}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
      {status}
    </span>
  );
}

export default function AdminOrders() {
  const alert = useAlert();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [updatingId, setUpdatingId] = useState(null);

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const response = await api.get("/admin/orders", {
        params: {
          search: search.trim() || undefined,
          status: statusFilter,
        },
      });
      setOrders(response.data.orders || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load orders.");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const updateStatus = async (orderId, status) => {
    const ok = await alert.confirm({
      title: `Change order status to ${status}?`,
      message: "The customer will be notified of this change.",
      confirmText: "Update status",
      cancelText: "Cancel",
    });
    if (!ok) return;

    try {
      setUpdatingId(orderId);
      await api.patch(`/admin/orders/${orderId}/status`, { status });
      await fetchOrders();
      alert.success(`Order updated to ${status}.`, { title: "Saved" });
    } catch (err) {
      alert.error(err.response?.data?.message || "Unable to update order status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const updatePayment = async (orderId, paymentStatus) => {
    const ok = await alert.confirm({
      title: `Change payment to ${paymentStatus}?`,
      message: "This updates the payment record for this order.",
      confirmText: "Update payment",
      cancelText: "Cancel",
    });
    if (!ok) return;

    try {
      setUpdatingId(orderId);
      await api.patch(`/admin/orders/${orderId}/payment`, { paymentStatus });
      await fetchOrders();
      alert.success(`Payment marked as ${paymentStatus}.`, { title: "Saved" });
    } catch (err) {
      alert.error(err.response?.data?.message || "Unable to update payment status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const formatPrice = (price) =>
    Number(price || 0).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    });

  const stats = {
    total: orders.length,
    pending: orders.filter((o) => o.status === "PENDING").length,
    delivered: orders.filter((o) => o.status === "DELIVERED").length,
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#faf9f4] via-white to-[#f1f6f3] pb-16">
      {/* ambient washes */}
      <div className="pointer-events-none absolute -right-32 -top-32 h-[28rem] w-[28rem] rounded-full bg-[#7c9082]/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -left-32 h-[26rem] w-[26rem] rounded-full bg-[#e9d8a6]/20 blur-3xl" />

      <div className="relative mx-auto max-w-[1480px] px-5 pt-8 sm:px-6 lg:px-8">

        {/* Breadcrumb */}
        <nav className="mb-8 flex items-center gap-2 text-[10.5px] uppercase tracking-[0.22em] text-stone-400">
          <Link to="/admin" className="transition hover:text-[#7c9082]">
            Admin
          </Link>
          <span>/</span>
          <span className="text-[#7c9082]">Orders</span>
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
                Administration · Orders
              </p>
            </div>
            <h1 className="mt-3 font-serif text-[40px] leading-[1.05] tracking-tight text-[#2f3a35] sm:text-[48px]">
              Manage orders
              <span className="italic" style={{ color: SAGE }}>.</span>
            </h1>
            <p className="mt-2 text-[14.5px] text-stone-500">
              View customer orders and manage their progress.
            </p>
          </div>

          <p className="text-[10.5px] uppercase tracking-[0.22em] text-stone-400">
            {orders.length} {orders.length === 1 ? "order" : "orders"} shown
          </p>
        </header>

        {/* ───── 01 Summary ───── */}
        <section className="mb-6">
          <div className="mb-4 flex items-center gap-3">
            <span className="text-[10.5px] italic text-stone-400">01</span>
            <span className="h-px w-8 bg-stone-200" />
            <span
              className="text-[10.5px] font-medium uppercase tracking-[0.28em]"
              style={{ color: SAGE }}
            >
              Summary
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              { label: "Orders displayed", value: stats.total, color: "#2f3a35" },
              { label: "Pending", value: stats.pending, color: "#b45309" },
              { label: "Delivered", value: stats.delivered, color: "#047857" },
            ].map((card) => (
              <div
                key={card.label}
                className="relative overflow-hidden rounded-2xl border border-white bg-white/80 p-5 shadow-[0_20px_50px_-30px_rgba(47,58,53,0.18)] backdrop-blur-sm"
              >
                <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-stone-400">
                  {card.label}
                </p>
                <p
                  className="mt-2 font-serif text-[28px] leading-none"
                  style={{ color: card.color }}
                >
                  {card.value}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ───── 02 Orders ───── */}
        <section>
          <div className="mb-4 flex items-center gap-3">
            <span className="text-[10.5px] italic text-stone-400">02</span>
            <span className="h-px w-8 bg-stone-200" />
            <span
              className="text-[10.5px] font-medium uppercase tracking-[0.28em]"
              style={{ color: SAGE }}
            >
              Orders
            </span>
          </div>

          <div className="overflow-hidden rounded-[24px] border border-white bg-white/80 shadow-[0_20px_50px_-30px_rgba(47,58,53,0.18)] backdrop-blur-sm">
            {/* Filter bar */}
            <div className="flex flex-col gap-3 border-b border-stone-100 p-5 md:flex-row md:items-center">
              <div className="relative flex-1">
                <svg
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z"
                  />
                </svg>
                <input
                  type="text"
                  placeholder="Search order number or customer…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 bg-white py-2.5 pl-10 pr-4 text-[13.5px] text-[#2f3a35] placeholder-stone-400 outline-none transition focus:border-[#7c9082] focus:ring-2 focus:ring-[#7c9082]/15"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-[13px] text-[#2f3a35] outline-none transition focus:border-[#7c9082] focus:ring-2 focus:ring-[#7c9082]/15 md:min-w-[200px]"
              >
                {orderStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status === "ALL" ? "All statuses" : status}
                  </option>
                ))}
              </select>

              <button
                onClick={fetchOrders}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#7c9082] px-5 py-2.5 text-[12.5px] font-medium tracking-wide text-white shadow-[0_10px_24px_-10px_rgba(124,144,130,0.5)] transition-all hover:bg-[#6b7e72] active:scale-[0.99]"
              >
                <svg
                  className="h-3.5 w-3.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 4v6h6M20 20v-6h-6M4 10a8 8 0 0 1 14.9-3M20 14a8 8 0 0 1-14.9 3"
                  />
                </svg>
                Refresh
              </button>
            </div>

            {/* Error */}
            {error && (
              <div className="m-5 flex items-start gap-3 rounded-xl border border-red-200/70 bg-red-50/70 px-4 py-3 text-[13px] text-red-700">
                <svg className="mt-0.5 h-4 w-4 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="10" />
                  <path strokeLinecap="round" d="M12 8v4m0 4h.01" />
                </svg>
                <span>{error}</span>
              </div>
            )}

            {/* Loading / empty / table */}
            {loading ? (
              <div className="flex flex-col items-center justify-center gap-3 py-16">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-stone-200 border-t-[#7c9082]" />
                <p className="text-[10.5px] uppercase tracking-[0.28em] text-stone-400">
                  Loading orders
                </p>
              </div>
            ) : orders.length === 0 ? (
              <div className="py-16 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#7c9082]/10 text-[#7c9082]">
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                </div>
                <p className="mt-3 font-serif text-[18px] text-[#2f3a35]">
                  No orders found
                </p>
                <p className="mt-1 text-[12.5px] text-stone-500">
                  Try a different search or status.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] text-left">
                  <thead>
                    <tr className="border-b border-stone-200/70 bg-stone-50/40">
                      {[
                        "Order",
                        "Customer",
                        "Date",
                        "Total",
                        "Status",
                        "Payment",
                        "Actions",
                      ].map((th) => (
                        <th
                          key={th}
                          className="px-4 py-3 text-[10px] font-medium uppercase tracking-[0.22em] text-stone-500"
                        >
                          {th}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-stone-100">
                    {orders.map((order) => {
                      const busy = updatingId === order.id;
                      const locked =
                        order.status === "CANCELLED" ||
                        order.status === "DELIVERED";

                      return (
                        <tr
                          key={order.id}
                          className={`transition-colors hover:bg-[#faf9f4]/70 ${
                            busy ? "opacity-60" : ""
                          }`}
                        >
                          <td className="px-4 py-4">
                            <Link
                              to={`/admin/orders/${order.id}`}
                              className="font-serif italic text-[14px] text-[#2f3a35] transition-colors hover:text-[#7c9082]"
                            >
                              #{order.orderNumber}
                            </Link>
                          </td>

                          <td className="px-4 py-4">
                            <p className="text-[13.5px] font-medium text-[#2f3a35]">
                              {order.user?.name || "Customer"}
                            </p>
                            <p className="mt-0.5 text-[11.5px] text-stone-500">
                              {order.user?.email || ""}
                            </p>
                          </td>

                          <td className="px-4 py-4 text-[12.5px] text-stone-500">
                            {new Date(order.createdAt).toLocaleDateString(
                              "en-IN",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              }
                            )}
                          </td>

                          <td className="px-4 py-4 font-serif text-[15px] text-[#2f3a35]">
                            {formatPrice(order.total)}
                          </td>

                          <td className="px-4 py-4">
                            <StatusPill status={order.status} />
                          </td>

                          <td className="px-4 py-4">
                            <p className="text-[12px] font-medium text-[#2f3a35]">
                              {order.paymentMethod || "—"}
                            </p>
                            <p className="mt-0.5 text-[10px] uppercase tracking-[0.18em] text-stone-400">
                              {order.paymentStatus}
                            </p>
                          </td>

                          <td className="px-4 py-4">
                            <div className="flex flex-col gap-2">
                              <Link
                                to={`/admin/orders/${order.id}`}
                                className="inline-flex items-center gap-1 text-[11px] font-medium uppercase tracking-[0.18em] text-[#7c9082] transition-colors hover:text-[#5f7468]"
                              >
                                View details
                                <svg
                                  className="h-3 w-3"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M5 12h14M13 6l6 6-6 6"
                                  />
                                </svg>
                              </Link>

                              {!locked && (
                                <select
                                  value={order.status}
                                  disabled={busy}
                                  onChange={(e) =>
                                    updateStatus(order.id, e.target.value)
                                  }
                                  className="rounded-lg border border-stone-200 bg-white px-2 py-1.5 text-[11px] text-[#2f3a35] outline-none transition focus:border-[#7c9082] disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  {orderStatuses
                                    .filter((s) => s !== "ALL")
                                    .map((status) => (
                                      <option key={status} value={status}>
                                        {status}
                                      </option>
                                    ))}
                                </select>
                              )}

                              <select
                                value={order.paymentStatus}
                                disabled={busy}
                                onChange={(e) =>
                                  updatePayment(order.id, e.target.value)
                                }
                                className="rounded-lg border border-stone-200 bg-white px-2 py-1.5 text-[11px] text-[#2f3a35] outline-none transition focus:border-[#7c9082] disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {["PENDING", "PAID", "FAILED", "REFUNDED"].map(
                                  (status) => (
                                    <option key={status} value={status}>
                                      {status}
                                    </option>
                                  )
                                )}
                              </select>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>

        {/* Closing line */}
        <div className="mt-14 flex items-center gap-4">
          <span className="h-px flex-1 bg-stone-200" />
          <p className="text-[10px] uppercase tracking-[0.28em] text-stone-400">
            {orders.length} orders · Admin workspace
          </p>
          <span className="h-px flex-1 bg-stone-200" />
        </div>
      </div>
    </div>
  );
}