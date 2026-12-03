import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

const ROSE = "#9d4e5f";

function MyOrders() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [customOrders, setCustomOrders] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      if (!localStorage.getItem("token")) {
        navigate("/login");
        return;
      }
      try {
        const [ordersResponse, customResponse] = await Promise.all([
          api.get("/orders"),
          api.get("/custom-design-requests/my-requests"),
        ]);
        setOrders(ordersResponse.data.orders || []);
        const eligibleCustomOrders = (
          customResponse.data.requests || []
        ).filter(
          (request) =>
            request.quoteStatus === "ACCEPTED" &&
            ["ADVANCE_PAID", "FULLY_PAID"].includes(request.paymentStatus)
        );
        setCustomOrders(eligibleCustomOrders);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load your orders."
        );
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [navigate]);

  /* ─── Order status pill ─── */
  const getStatusMeta = (status) => {
    const map = {
      PENDING: {
        dot: "bg-amber-500",
        pill: "bg-amber-50 text-amber-800 border-amber-200/70",
        label: "Pending",
      },
      CONFIRMED: {
        dot: "bg-[#1f3a34]",
        pill: "bg-[#1f3a34]/8 text-[#1f3a34] border-[#1f3a34]/20",
        label: "Confirmed",
      },
      PROCESSING: {
        dot: "bg-indigo-500",
        pill: "bg-indigo-50 text-indigo-800 border-indigo-200/70",
        label: "Processing",
      },
      SHIPPED: {
        dot: "bg-purple-500",
        pill: "bg-purple-50 text-purple-800 border-purple-200/70",
        label: "Shipped",
      },
      DELIVERED: {
        dot: "bg-emerald-500",
        pill: "bg-emerald-50 text-emerald-800 border-emerald-200/70",
        label: "Delivered",
      },
      CANCELLED: {
        dot: "bg-red-500",
        pill: "bg-red-50 text-red-700 border-red-200/70",
        label: "Cancelled",
      },
    };
    return (
      map[status] || {
        dot: "bg-stone-400",
        pill: "bg-stone-100 text-stone-700 border-stone-200",
        label: status,
      }
    );
  };

  const formatDate = (iso) =>
    new Date(iso).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  const totalCount = orders.length + customOrders.length;

  /* ───── Loading ───── */
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f3ee]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-stone-300 border-t-[#1f3a34]" />
          <p className="text-[11px] uppercase tracking-[0.28em] text-stone-500">
            Loading orders
          </p>
        </div>
      </div>
    );
  }

  /* ───── Error ───── */
  if (error) {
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
  }

  /* ───── Empty ───── */
  if (totalCount === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f3ee] px-6 py-16">
        <div className="relative w-full max-w-md rounded-[32px] border border-[#eae5db] bg-[#fbfaf6] p-9 text-center shadow-[0_20px_60px_-20px_rgba(22,32,29,0.15)]">
          <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#1f3a34]/25 to-transparent" />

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
                d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
              />
            </svg>
          </div>

          <p className="mt-5 text-[10.5px] font-medium uppercase tracking-[0.28em] text-[#1f3a34]/70">
            No orders yet
          </p>
          <h2 className="mt-3 font-serif text-[28px] leading-[1.1] tracking-tight text-[#16201d]">
            Nothing{" "}
            <span className="italic text-[#1f3a34]/80">yet</span>.
          </h2>
          <p className="mt-2 text-[14.5px] leading-relaxed text-stone-500">
            You haven't placed any orders with us — your first piece is waiting.
          </p>

          <Link
            to="/products"
            className="group mt-7 inline-flex items-center justify-center gap-2 rounded-full bg-[#1f3a34] px-6 py-3 text-[14px] font-medium tracking-wide text-white shadow-[0_14px_30px_-12px_rgba(31,58,52,0.5)] transition-all duration-300 hover:bg-[#16201d] active:scale-[0.99]"
          >
            Start shopping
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

  /* ───── Orders list ───── */
  return (
    <div className="min-h-screen bg-[#f5f3ee] pb-16">
      <div className="mx-auto max-w-[1120px] px-5 pt-8 sm:px-10">

        {/* Breadcrumb */}
        <nav className="mb-8 flex items-center gap-2 text-[10.5px] uppercase tracking-[0.22em] text-stone-400">
          <Link to="/" className="transition hover:text-[#1f3a34]">Home</Link>
          <span>/</span>
          <span className="text-[#1f3a34]/80">My orders</span>
        </nav>

        {/* Header */}
        <header className="mb-10">
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-[#1f3a34]/40" />
            <p className="text-[10.5px] font-medium uppercase tracking-[0.28em] text-[#1f3a34]/70">
              Purchase history
            </p>
          </div>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="font-serif text-[40px] leading-[1.05] tracking-tight text-[#16201d] sm:text-[48px]">
                My orders<span className="italic text-[#1f3a34]/80">.</span>
              </h1>
              <p className="mt-2 text-[14.5px] text-stone-500">
                View your purchases and track your orders.
              </p>
            </div>
            <p className="text-[10.5px] uppercase tracking-[0.22em] text-stone-400">
              {totalCount} {totalCount === 1 ? "order" : "orders"}
            </p>
          </div>
        </header>

        {/* ───── Regular orders ───── */}
        {orders.length > 0 && (
          <section>
            <div className="mb-4 flex items-center gap-3">
              <span className="text-[10.5px] italic text-stone-400">01</span>
              <span className="h-px w-8 bg-stone-200" />
              <span className="text-[10.5px] font-medium uppercase tracking-[0.28em] text-[#1f3a34]/70">
                Boutique purchases · {orders.length}
              </span>
            </div>

            <div className="space-y-5">
              {orders.map((order) => {
                const meta = getStatusMeta(order.status);
                const itemCount =
                  order.items?.reduce((t, i) => t + i.quantity, 0) || 0;

                return (
                  <article
                    key={order.id}
                    className="relative overflow-hidden rounded-[28px] border border-[#eae5db] bg-[#fbfaf6] shadow-[0_20px_60px_-30px_rgba(22,32,29,0.18)] transition-shadow duration-300 hover:shadow-[0_28px_70px_-30px_rgba(22,32,29,0.24)]"
                  >
                    <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#1f3a34]/25 to-transparent" />

                    {/* Header */}
                    <div className="flex flex-col gap-4 border-b border-[#eae5db] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                      <div className="min-w-0">
                        <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-stone-400">
                          Order number
                        </p>
                        <p className="mt-1 font-serif italic text-[18px] text-[#16201d]">
                          #{order.orderNumber}
                        </p>
                        <p className="mt-2 flex items-center gap-2 text-[12px] text-stone-500">
                          <svg className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                            <rect x="3" y="5" width="18" height="16" rx="2" />
                            <path d="M16 3v4M8 3v4M3 11h18" />
                          </svg>
                          {formatDate(order.createdAt)}
                          <span className="text-stone-300">·</span>
                          {itemCount} {itemCount === 1 ? "item" : "items"}
                        </p>
                      </div>

                      <div className="flex flex-col items-start gap-2 sm:items-end">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10.5px] font-medium uppercase tracking-[0.18em] ${meta.pill}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
                          {meta.label}
                        </span>
                        <p className="font-serif text-[22px] leading-none text-[#16201d]">
                          ₹{Number(order.total).toLocaleString("en-IN")}
                        </p>
                      </div>
                    </div>

                    {/* Items */}
                    <div className="divide-y divide-[#eae5db]">
                      {order.items?.map((item) => (
                        <div key={item.id} className="flex gap-4 p-5 sm:p-6">
                          {item.productImage ? (
                            <img
                              src={item.productImage}
                              alt={item.productName}
                              className="h-20 w-16 flex-shrink-0 rounded-xl border border-[#eae5db] object-cover"
                            />
                          ) : (
                            <div className="grid h-20 w-16 flex-shrink-0 place-items-center rounded-xl border border-[#eae5db] bg-[#e6ece7] text-[9px] uppercase tracking-wider text-stone-400">
                              No image
                            </div>
                          )}

                          <div className="flex min-w-0 flex-1 flex-col justify-between">
                            <div>
                              <p className="line-clamp-1 font-serif text-[16px] leading-tight text-[#16201d]">
                                {item.productName}
                              </p>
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
                              </p>
                            </div>
                            <p className="mt-2 font-serif text-[15px] text-[#16201d]">
                              ₹{Number(item.price).toLocaleString("en-IN")}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Footer */}
                    <div className="flex flex-col gap-4 border-t border-[#eae5db] bg-white/40 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                      <dl className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px]">
                        <div className="flex items-center gap-2">
                          <dt className="uppercase tracking-[0.18em] text-stone-400">
                            Payment
                          </dt>
                          <dd className="text-stone-700">
                            {order.paymentMethod || "—"}
                          </dd>
                        </div>
                        <span className="hidden h-3 w-px bg-[#eae5db] sm:block" />
                        <div className="flex items-center gap-2">
                          <dt className="uppercase tracking-[0.18em] text-stone-400">
                            Status
                          </dt>
                          <dd className="text-stone-700">
                            {order.paymentStatus || "—"}
                          </dd>
                        </div>
                      </dl>

                      <Link
                        to={`/my-orders/${order.id}`}
                        className="group inline-flex items-center justify-center gap-2 rounded-full border border-[#1f3a34]/30 px-5 py-2.5 text-[12px] font-medium tracking-wide text-[#1f3a34] transition-all duration-300 hover:border-[#1f3a34] hover:bg-[#1f3a34] hover:text-white"
                      >
                        View details
                        <svg
                          className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          viewBox="0 0 24 24"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 6l6 6-6 6" />
                        </svg>
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* ───── Custom outfit orders ───── */}
        {customOrders.length > 0 && (
          <section className="mt-12">
            <div className="mb-4 flex items-center gap-3">
              <span className="text-[10.5px] italic text-stone-400">
                {orders.length > 0 ? "02" : "01"}
              </span>
              <span className="h-px w-8 bg-stone-200" />
              <span
                className="text-[10.5px] font-medium uppercase tracking-[0.28em]"
                style={{ color: ROSE }}
              >
                Made for you · {customOrders.length}
              </span>
            </div>

            <div className="space-y-5">
              {customOrders.map((request) => {
                const isFullyPaid = request.paymentStatus === "FULLY_PAID";
                const remaining =
                  Number(request.quotedPrice || 0) -
                  Number(request.paidAdvance || 0);

                return (
                  <article
                    key={request.id}
                    className="relative overflow-hidden rounded-[28px] border border-[#eae5db] bg-[#fbfaf6] shadow-[0_20px_60px_-30px_rgba(22,32,29,0.18)] transition-shadow duration-300 hover:shadow-[0_28px_70px_-30px_rgba(22,32,29,0.24)]"
                  >
                    <div
                      className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent to-transparent"
                      style={{ backgroundColor: ROSE + "30" }}
                    />

                    {/* Header — same structure as regular orders */}
                    <div className="flex flex-col gap-4 border-b border-[#eae5db] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                      <div className="min-w-0">
                        <p
                          className="text-[10px] font-medium uppercase tracking-[0.22em]"
                          style={{ color: ROSE }}
                        >
                          Custom outfit
                        </p>
                        <p className="mt-1 font-serif text-[18px] text-[#16201d]">
                          {request.savedDesign?.title || "Custom outfit"}
                        </p>
                        <p className="mt-2 flex items-center gap-2 text-[12px] text-stone-500">
                          <svg className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                            <rect x="3" y="5" width="18" height="16" rx="2" />
                            <path d="M16 3v4M8 3v4M3 11h18" />
                          </svg>
                          {formatDate(request.createdAt)}
                          <span className="text-stone-300">·</span>
                          <span className="font-serif italic">
                            #{String(request.id).slice(0, 6).toUpperCase()}
                          </span>
                        </p>
                      </div>

                      <div className="flex flex-col items-start gap-2 sm:items-end">
                        {isFullyPaid ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/70 bg-emerald-50 px-3 py-1 text-[10.5px] font-medium uppercase tracking-[0.18em] text-emerald-800">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            Fully paid
                          </span>
                        ) : (
                          <span
                            className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10.5px] font-medium uppercase tracking-[0.18em]"
                            style={{
                              color: ROSE,
                              borderColor: ROSE + "30",
                              backgroundColor: "rgba(157,78,95,0.06)",
                            }}
                          >
                            <span
                              className="h-1.5 w-1.5 rounded-full"
                              style={{ backgroundColor: ROSE }}
                            />
                            Advance paid
                          </span>
                        )}
                        <p className="font-serif text-[22px] leading-none text-[#16201d]">
                          ₹{Number(request.quotedPrice || 0).toLocaleString("en-IN")}
                        </p>
                      </div>
                    </div>

                    {/* Item row — same structure as regular order items */}
                    <div className="flex gap-4 p-5 sm:p-6">
                      {request.savedDesign?.imageUrl ? (
                        <img
                          src={request.savedDesign.imageUrl}
                          alt={request.savedDesign.title}
                          className="h-24 w-20 flex-shrink-0 rounded-xl border border-[#eae5db] object-cover"
                        />
                      ) : (
                        <div className="grid h-24 w-20 flex-shrink-0 place-items-center rounded-xl border border-[#eae5db] bg-[#e6ece7] text-[9px] uppercase tracking-wider text-stone-400">
                          No image
                        </div>
                      )}

                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div>
                          <p className="line-clamp-1 font-serif text-[16px] leading-tight text-[#16201d]">
                            {request.savedDesign?.title || "Custom outfit"}
                          </p>
                          <p className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[11.5px] text-stone-500">
                            <span>
                              <span className="text-stone-400">Tailored · </span>
                              {request.productionStatus
                                ? request.productionStatus.replaceAll("_", " ").toLowerCase()
                                : "in progress"}
                            </span>
                            {request.productionNotes && (
                              <span className="line-clamp-1">
                                <span className="text-stone-400">Note · </span>
                                {request.productionNotes}
                              </span>
                            )}
                          </p>
                        </div>
                        <p
                          className="mt-2 text-[12px] font-medium uppercase tracking-[0.18em]"
                          style={{ color: isFullyPaid ? "#047857" : ROSE }}
                        >
                          {isFullyPaid
                            ? "✓ Full payment complete"
                            : `Advance paid · ₹${Number(request.paidAdvance || 0).toLocaleString("en-IN")} · ₹${remaining.toLocaleString("en-IN")} due`}
                        </p>
                      </div>
                    </div>

                    {/* Footer — same structure */}
                    <div className="flex flex-col gap-4 border-t border-[#eae5db] bg-white/40 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                      <dl className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px]">
                        <div className="flex items-center gap-2">
                          <dt className="uppercase tracking-[0.18em] text-stone-400">
                            Quote
                          </dt>
                          <dd className="text-stone-700">
                            {request.quoteStatus || "—"}
                          </dd>
                        </div>
                        <span className="hidden h-3 w-px bg-[#eae5db] sm:block" />
                        <div className="flex items-center gap-2">
                          <dt className="uppercase tracking-[0.18em] text-stone-400">
                            Payment
                          </dt>
                          <dd className="text-stone-700">
                            {request.paymentStatus?.replaceAll("_", " ").toLowerCase() || "—"}
                          </dd>
                        </div>
                      </dl>

                      <Link
                        to={`/my-orders/custom/${request.id}`}
                        className="group inline-flex items-center justify-center gap-2 rounded-full border px-5 py-2.5 text-[12px] font-medium tracking-wide transition-all duration-300 hover:bg-[#1f3a34] hover:text-white"
                        style={{ color: "#1f3a34", borderColor: "#1f3a34" + "50" }}
                      >
                        View details
                        <svg
                          className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          viewBox="0 0 24 24"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 6l6 6-6 6" />
                        </svg>
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* Closing line */}
        <div className="mt-16 flex items-center gap-4">
          <span className="h-px flex-1 bg-[#eae5db]" />
          <p className="text-[10px] uppercase tracking-[0.28em] text-stone-400">
            End of history · {String(totalCount).padStart(2, "0")} orders
          </p>
          <span className="h-px flex-1 bg-[#eae5db]" />
        </div>
      </div>
    </div>
  );
}

export default MyOrders;