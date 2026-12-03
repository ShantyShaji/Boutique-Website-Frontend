import { useEffect, useState } from "react";
import {
  LoaderCircle,
  RefreshCw,
  CheckCircle,
  XCircle,
  ImageIcon,
  Eye,
  X,
  Calendar,
} from "lucide-react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import { useAlert } from "../../context/AlertContext";

const SAGE = "#7c9082";

const PRODUCTION_STAGES = [
  { value: "DESIGN_APPROVED", label: "Design Approved" },
  { value: "MEASUREMENTS_VERIFIED", label: "Measurements Verified" },
  { value: "FABRIC_PREPARATION", label: "Fabric Preparation" },
  { value: "CUTTING", label: "Cutting" },
  { value: "STITCHING", label: "Stitching" },
  { value: "QUALITY_CHECKING", label: "Quality Checking" },
  { value: "READY_FOR_DELIVERY", label: "Ready for Delivery" },
  { value: "SHIPPED", label: "Shipped" },
  { value: "DELIVERED", label: "Delivered" },
];

const statusMeta = {
  PENDING: { dot: "bg-amber-500", pill: "bg-amber-50 text-amber-800 border-amber-200/70" },
  APPROVED: { dot: "bg-emerald-500", pill: "bg-emerald-50 text-emerald-800 border-emerald-200/70" },
  REJECTED: { dot: "bg-red-500", pill: "bg-red-50 text-red-700 border-red-200/70" },
  CANCELLED: { dot: "bg-stone-400", pill: "bg-stone-100 text-stone-700 border-stone-200" },
};

function StatusPill({ status }) {
  const meta = statusMeta[status] || {
    dot: "bg-blue-500",
    pill: "bg-blue-50 text-blue-800 border-blue-200/70",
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

export default function AdminCustomRequests() {
  const alert = useAlert();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [filter, setFilter] = useState("ALL");
  const [quotedPrice, setQuotedPrice] = useState("");
  const [advanceAmount, setAdvanceAmount] = useState("");
  const [sendingQuote, setSendingQuote] = useState(false);
  const [productionStatus, setProductionStatus] = useState("DESIGN_APPROVED");
  const [productionNotes, setProductionNotes] = useState("");
  const [updatingProduction, setUpdatingProduction] = useState(false);

  const fetchRequests = async () => {
    try {
      const response = await api.get("/admin/custom-design-requests");
      setRequests(response.data.requests || []);
    } catch (error) {
      console.error("Failed to fetch custom requests:", error);
      alert.error(
        error.response?.data?.message ||
          "Failed to load custom design requests."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateStatus = async (id, status) => {
    const action = status === "APPROVED" ? "approve" : "reject";
    const ok = await alert.confirm({
      title: `${action === "approve" ? "Approve" : "Reject"} this request?`,
      message:
        action === "approve"
          ? "The customer will be notified and can proceed to quotation."
          : "The request will be rejected and the customer notified.",
      confirmText: action === "approve" ? "Approve" : "Reject",
      cancelText: "Cancel",
      tone: action === "approve" ? "default" : "danger",
    });
    if (!ok) return;

    setUpdatingId(id);
    try {
      const response = await api.patch(
        `/admin/custom-design-requests/${id}/status`,
        { status }
      );
      setRequests((previous) =>
        previous.map((request) =>
          request.id === id ? { ...request, status } : request
        )
      );
      if (selectedRequest?.id === id) {
        setSelectedRequest((previous) => ({ ...previous, status }));
      }
      alert.success(response.data.message || "Request updated successfully.");
    } catch (error) {
      alert.error(
        error.response?.data?.message || "Failed to update request."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const sendQuotation = async (id) => {
    const price = Number(quotedPrice);
    const advance = Number(advanceAmount);

    if (
      !Number.isFinite(price) ||
      !Number.isFinite(advance) ||
      price <= 0 ||
      advance < 0 ||
      advance > price
    ) {
      alert.warning("Enter a valid total price and advance amount.");
      return;
    }

    const ok = await alert.confirm({
      title: "Send this quotation?",
      message: `Total ₹${price.toLocaleString("en-IN")} · Advance ₹${advance.toLocaleString("en-IN")}. The customer will be notified.`,
      confirmText: "Send quotation",
      cancelText: "Cancel",
    });
    if (!ok) return;

    setSendingQuote(true);
    try {
      const response = await api.patch(
        `/admin/custom-design-requests/${id}/quotation`,
        { quotedPrice: price, advanceAmount: advance }
      );
      const updatedRequest = response.data.request;
      setRequests((previous) =>
        previous.map((request) =>
          request.id === id ? updatedRequest : request
        )
      );
      setSelectedRequest(updatedRequest);
      alert.success("Quotation sent successfully!", { title: "Sent" });
    } catch (error) {
      alert.error(
        error.response?.data?.message || "Failed to send quotation."
      );
    } finally {
      setSendingQuote(false);
    }
  };

  const updateProduction = async () => {
    if (!selectedRequest || updatingProduction) return;
    setUpdatingProduction(true);
    try {
      const response = await api.patch(
        `/admin/custom-design-requests/${selectedRequest.id}/production`,
        { productionStatus, productionNotes }
      );
      const updatedRequest = response.data.request;
      setRequests((previous) =>
        previous.map((request) =>
          request.id === updatedRequest.id ? updatedRequest : request
        )
      );
      setSelectedRequest(updatedRequest);
      alert.success("Production status updated successfully!", {
        title: "Saved",
      });
    } catch (error) {
      console.error("Production update error:", error);
      alert.error(
        error.response?.data?.message ||
          "Failed to update production status."
      );
    } finally {
      setUpdatingProduction(false);
    }
  };

  const filteredRequests =
    filter === "ALL"
      ? requests
      : requests.filter((request) => request.status === filter);

  const stats = {
    total: requests.length,
    pending: requests.filter((r) => r.status === "PENDING").length,
    approved: requests.filter((r) => r.status === "APPROVED").length,
    rejected: requests.filter((r) => r.status === "REJECTED").length,
  };

  const filters = ["ALL", "PENDING", "APPROVED", "REJECTED", "CANCELLED"];

  /* ───── Loading ───── */
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f3ee]">
        <div className="flex flex-col items-center gap-3">
          <LoaderCircle
            className="h-8 w-8 animate-spin"
            style={{ color: SAGE }}
          />
          <p className="text-[10.5px] uppercase tracking-[0.28em] text-stone-400">
            Loading requests
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#faf9f4] via-white to-[#f1f6f3] pb-16">
      <div className="pointer-events-none absolute -right-32 -top-32 h-[28rem] w-[28rem] rounded-full bg-[#7c9082]/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -left-32 h-[26rem] w-[26rem] rounded-full bg-[#e9d8a6]/20 blur-3xl" />

      <div className="relative mx-auto max-w-[1480px] px-5 pt-8 sm:px-6 lg:px-8">

        {/* Breadcrumb */}
        <nav className="mb-8 flex items-center gap-2 text-[10.5px] uppercase tracking-[0.22em] text-stone-400">
          <Link to="/admin" className="transition hover:text-[#7c9082]">
            Admin
          </Link>
          <span>/</span>
          <span className="text-[#7c9082]">Custom requests</span>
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
                Administration · Custom requests
              </p>
            </div>
            <h1 className="mt-3 font-serif text-[40px] leading-[1.05] tracking-tight text-[#2f3a35] sm:text-[48px]">
              Custom outfit{" "}
              <span className="italic" style={{ color: SAGE }}>requests</span>.
            </h1>
            <p className="mt-2 text-[14.5px] text-stone-500">
              Review and manage customer tailoring requests.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <p className="text-[10.5px] uppercase tracking-[0.22em] text-stone-400">
              {requests.length} total
            </p>
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                fetchRequests();
              }}
              className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-white/60 px-4 py-2.5 text-[12px] font-medium text-stone-600 backdrop-blur-sm transition hover:border-[#7c9082]/40 hover:text-[#7c9082]"
            >
              <RefreshCw size={13} />
              Refresh
            </button>
          </div>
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

          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { label: "All requests", value: stats.total, accent: "#2f3a35" },
              { label: "Pending", value: stats.pending, accent: "#b45309" },
              { label: "Approved", value: stats.approved, accent: "#047857" },
              { label: "Rejected", value: stats.rejected, accent: "#b91c1c" },
            ].map((item) => (
              <div
                key={item.label}
                className="relative overflow-hidden rounded-2xl border border-white bg-white/80 p-5 shadow-[0_20px_50px_-30px_rgba(47,58,53,0.18)] backdrop-blur-sm"
              >
                <div className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-[#7c9082]/30 to-transparent" />
                <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-stone-400">
                  {item.label}
                </p>
                <p
                  className="mt-2 font-serif text-[26px] leading-none"
                  style={{ color: item.accent }}
                >
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ───── 02 Requests ───── */}
        <section>
          <div className="mb-4 flex items-center gap-3">
            <span className="text-[10.5px] italic text-stone-400">02</span>
            <span className="h-px w-8 bg-stone-200" />
            <span
              className="text-[10.5px] font-medium uppercase tracking-[0.28em]"
              style={{ color: SAGE }}
            >
              Requests · {filteredRequests.length}
            </span>
          </div>

          {/* Filter pills */}
          <div className="mb-5 flex flex-wrap gap-2">
            {filters.map((status) => {
              const active = filter === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setFilter(status)}
                  className={`rounded-full border px-4 py-2 text-[11.5px] font-medium uppercase tracking-[0.18em] transition-all duration-200 ${
                    active
                      ? "border-[#7c9082] bg-[#7c9082] text-white shadow-sm shadow-[#7c9082]/25"
                      : "border-stone-200 bg-white/60 text-stone-500 backdrop-blur-sm hover:border-[#7c9082]/40 hover:text-[#7c9082]"
                  }`}
                >
                  {status}
                </button>
              );
            })}
          </div>

          {/* Cards */}
          {filteredRequests.length === 0 ? (
            <div className="rounded-[24px] border border-white bg-white/80 p-10 text-center shadow-[0_20px_50px_-30px_rgba(47,58,53,0.18)] backdrop-blur-sm">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#7c9082]/10 text-[#7c9082]">
                <ImageIcon size={24} />
              </div>
              <p className="mt-4 font-serif text-[20px] text-[#2f3a35]">
                Nothing here
              </p>
              <p className="mt-1 text-[13px] text-stone-500">
                There are no requests in this category.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredRequests.map((request) => (
                <article
                  key={request.id}
                  className="relative overflow-hidden rounded-[24px] border border-white bg-white/80 shadow-[0_20px_50px_-30px_rgba(47,58,53,0.18)] backdrop-blur-sm transition-shadow duration-300 hover:shadow-[0_28px_70px_-30px_rgba(47,58,53,0.26)]"
                >
                  <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#7c9082]/25 to-transparent" />

                  <div className="flex flex-col gap-5 p-5 sm:flex-row sm:p-6">
                    {/* Image */}
                    <div className="h-52 w-full flex-shrink-0 overflow-hidden rounded-2xl border border-stone-100 bg-[#eef4ee] sm:h-auto sm:w-40">
                      <img
                        src={request.savedDesign?.imageUrl}
                        alt={request.savedDesign?.title || "Outfit"}
                        className="h-full w-full object-contain"
                      />
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-stone-400">
                            Request · #{String(request.id).padStart(4, "0")}
                          </p>
                          <h2 className="mt-1 font-serif text-[20px] leading-tight text-[#2f3a35]">
                            {request.savedDesign?.title || "Custom outfit"}
                          </h2>
                          <p className="mt-1.5 text-[12.5px] text-stone-500">
                            <span className="text-stone-400">Customer · </span>
                            {request.user?.name || "Unknown"}
                            {request.user?.email && (
                              <span className="text-stone-400">
                                {" "}
                                · {request.user.email}
                              </span>
                            )}
                          </p>
                          <p className="mt-1 flex items-center gap-1.5 text-[11px] text-stone-400">
                            <Calendar size={11} />
                            Requested{" "}
                            {new Date(request.createdAt).toLocaleDateString(
                              "en-IN",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              }
                            )}
                          </p>
                        </div>
                        <StatusPill status={request.status} />
                      </div>

                      {request.notes && (
                        <div className="mt-4 rounded-xl border border-stone-100 bg-[#faf9f4]/60 p-3">
                          <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-stone-400">
                            Instructions
                          </p>
                          <p className="mt-1 whitespace-pre-wrap text-[12.5px] leading-relaxed text-[#2f3a35]">
                            {request.notes}
                          </p>
                        </div>
                      )}

                      {/* Actions */}
                      <div className="mt-5 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedRequest(request);
                            setQuotedPrice(request.quotedPrice ?? "");
                            setAdvanceAmount(request.advanceAmount ?? "");
                            setProductionStatus(
                              request.productionStatus || "DESIGN_APPROVED"
                            );
                            setProductionNotes(request.productionNotes || "");
                          }}
                          className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-4 py-2 text-[11.5px] font-medium text-stone-700 transition-colors hover:border-[#7c9082]/40 hover:text-[#7c9082]"
                        >
                          <Eye size={13} />
                          View details
                        </button>

                        {request.status === "PENDING" && (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                updateStatus(request.id, "APPROVED")
                              }
                              disabled={updatingId === request.id}
                              className="inline-flex items-center gap-1.5 rounded-full bg-[#7c9082] px-4 py-2 text-[11.5px] font-medium text-white shadow-[0_8px_20px_-8px_rgba(124,144,130,0.5)] transition-all hover:bg-[#6b7e72] disabled:opacity-50"
                            >
                              <CheckCircle size={13} />
                              Approve
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                updateStatus(request.id, "REJECTED")
                              }
                              disabled={updatingId === request.id}
                              className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50/60 px-4 py-2 text-[11.5px] font-medium text-red-700 transition-colors hover:border-red-300 hover:bg-red-100/70 disabled:opacity-50"
                            >
                              <XCircle size={13} />
                              Reject
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Closing line */}
        <div className="mt-14 flex items-center gap-4">
          <span className="h-px flex-1 bg-stone-200" />
          <p className="text-[10px] uppercase tracking-[0.28em] text-stone-400">
            {filteredRequests.length} requests · Admin workspace
          </p>
          <span className="h-px flex-1 bg-stone-200" />
        </div>
      </div>

      {/* ═══════════════════════════════════════════
          Details Modal
      ═══════════════════════════════════════════ */}
      {selectedRequest && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#16201d]/60 p-4 backdrop-blur-sm"
          onClick={() => setSelectedRequest(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-[28px] border border-white bg-[#fbfaf6] shadow-[0_40px_100px_-30px_rgba(0,0,0,0.5)]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#7c9082]/40 to-transparent" />

            <button
              type="button"
              onClick={() => setSelectedRequest(null)}
              aria-label="Close"
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#2f3a35] shadow-sm transition-colors hover:bg-stone-100"
            >
              <X size={18} />
            </button>

            <div className="p-6 sm:p-8">
              {/* Modal header */}
              <p className="text-[10.5px] font-medium uppercase tracking-[0.28em]" style={{ color: SAGE }}>
                Custom request · #{String(selectedRequest.id).padStart(4, "0")}
              </p>
              <h2 className="mt-2 font-serif text-[28px] leading-tight tracking-tight text-[#2f3a35]">
                {selectedRequest.savedDesign?.title || "Custom outfit"}
              </h2>

              <div className="mt-5 overflow-hidden rounded-2xl border border-stone-100 bg-[#eef4ee]">
                <img
                  src={selectedRequest.savedDesign?.imageUrl}
                  alt="Custom outfit"
                  className="max-h-80 w-full object-contain"
                />
              </div>

              <dl className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <dt className="text-[10px] font-medium uppercase tracking-[0.22em] text-stone-400">
                    Customer
                  </dt>
                  <dd className="mt-1 text-[13.5px] text-[#2f3a35]">
                    {selectedRequest.user?.name || "Unknown"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-medium uppercase tracking-[0.22em] text-stone-400">
                    Email
                  </dt>
                  <dd className="mt-1 break-all text-[13.5px] text-[#2f3a35]">
                    {selectedRequest.user?.email || "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-medium uppercase tracking-[0.22em] text-stone-400">
                    Status
                  </dt>
                  <dd className="mt-1">
                    <StatusPill status={selectedRequest.status} />
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-medium uppercase tracking-[0.22em] text-stone-400">
                    Requested
                  </dt>
                  <dd className="mt-1 text-[13.5px] text-[#2f3a35]">
                    {new Date(selectedRequest.createdAt).toLocaleDateString(
                      "en-IN",
                      { day: "numeric", month: "long", year: "numeric" }
                    )}
                  </dd>
                </div>
              </dl>

              {selectedRequest.notes && (
                <div className="mt-5 rounded-2xl border border-stone-100 bg-[#faf9f4]/60 p-4">
                  <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-stone-400">
                    Customer instructions
                  </p>
                  <p className="mt-1 whitespace-pre-wrap text-[13px] leading-relaxed text-[#2f3a35]">
                    {selectedRequest.notes}
                  </p>
                </div>
              )}

              {/* Advance payment details */}
              {selectedRequest.quoteStatus &&
                selectedRequest.quoteStatus !== "NOT_SENT" && (
                  <div className="mt-6 rounded-2xl border border-stone-100 bg-white/70 p-5">
                    <div className="flex items-center gap-3">
                      <span className="text-[10.5px] italic text-stone-400">01</span>
                      <span className="h-px flex-1 bg-stone-100" />
                      <span
                        className="text-[10.5px] font-medium uppercase tracking-[0.28em]"
                        style={{ color: SAGE }}
                      >
                        Payment
                      </span>
                    </div>

                    <dl className="mt-4 space-y-3 text-[13px]">
                      <div className="flex items-center justify-between">
                        <dt className="text-stone-500">Payment status</dt>
                        <dd>
                          <span
                            className={`inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.15em] ${
                              selectedRequest.paymentStatus === "ADVANCE_PAID" ||
                              selectedRequest.paymentStatus === "FULLY_PAID"
                                ? "text-emerald-700"
                                : "text-amber-700"
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                selectedRequest.paymentStatus === "ADVANCE_PAID" ||
                                selectedRequest.paymentStatus === "FULLY_PAID"
                                  ? "bg-emerald-500"
                                  : "bg-amber-500"
                              }`}
                            />
                            {selectedRequest.paymentStatus || "PENDING"}
                          </span>
                        </dd>
                      </div>
                      <div className="flex items-center justify-between">
                        <dt className="text-stone-500">Advance amount</dt>
                        <dd className="font-serif text-[#2f3a35]">
                          ₹
                          {Number(
                            selectedRequest.advanceAmount || 0
                          ).toLocaleString("en-IN")}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between">
                        <dt className="text-stone-500">Amount paid</dt>
                        <dd className="font-serif text-emerald-700">
                          ₹
                          {Number(
                            selectedRequest.paidAdvance || 0
                          ).toLocaleString("en-IN")}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between border-t border-stone-100 pt-3">
                        <dt className="text-stone-500">Remaining</dt>
                        <dd className="font-serif text-[#2f3a35]">
                          ₹
                          {(
                            Number(selectedRequest.quotedPrice || 0) -
                            Number(selectedRequest.paidAdvance || 0)
                          ).toLocaleString("en-IN")}
                        </dd>
                      </div>
                      {selectedRequest.paymentDate && (
                        <div className="flex items-center justify-between border-t border-stone-100 pt-3">
                          <dt className="text-stone-500">Payment date</dt>
                          <dd className="text-[12.5px] text-[#2f3a35]">
                            {new Date(
                              selectedRequest.paymentDate
                            ).toLocaleString("en-IN")}
                          </dd>
                        </div>
                      )}
                    </dl>
                  </div>
                )}

              {/* Production tracking */}
              {selectedRequest.paymentStatus === "ADVANCE_PAID" && (
                <div className="mt-6 rounded-2xl border border-stone-100 bg-white/70 p-5">
                  <div className="flex items-center gap-3">
                    <span className="text-[10.5px] italic text-stone-400">02</span>
                    <span className="h-px flex-1 bg-stone-100" />
                    <span
                      className="text-[10.5px] font-medium uppercase tracking-[0.28em]"
                      style={{ color: SAGE }}
                    >
                      Production
                    </span>
                  </div>

                  <p className="mt-4 text-[12.5px] text-stone-600">
                    Current stage:{" "}
                    <span className="font-medium" style={{ color: SAGE }}>
                      {selectedRequest.productionStatus || "NOT_STARTED"}
                    </span>
                  </p>

                  <label className="mb-1.5 mt-4 block text-[10px] font-medium uppercase tracking-[0.22em] text-stone-500">
                    Update stage
                  </label>
                  <select
                    value={productionStatus}
                    onChange={(e) => setProductionStatus(e.target.value)}
                    className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-[13px] text-[#2f3a35] outline-none transition focus:border-[#7c9082] focus:ring-2 focus:ring-[#7c9082]/15"
                  >
                    {PRODUCTION_STAGES.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>

                  <label className="mb-1.5 mt-3 block text-[10px] font-medium uppercase tracking-[0.22em] text-stone-500">
                    Notes
                  </label>
                  <textarea
                    value={productionNotes}
                    onChange={(e) => setProductionNotes(e.target.value)}
                    placeholder="Example: Stitching complete. Final finishing in progress…"
                    rows={3}
                    className="w-full resize-none rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-[13px] text-[#2f3a35] placeholder-stone-400 outline-none transition focus:border-[#7c9082] focus:ring-2 focus:ring-[#7c9082]/15"
                  />

                  <button
                    type="button"
                    onClick={updateProduction}
                    disabled={updatingProduction}
                    className="mt-4 inline-flex items-center justify-center gap-2 rounded-full bg-[#7c9082] px-5 py-2.5 text-[12px] font-medium tracking-wide text-white shadow-[0_10px_24px_-10px_rgba(124,144,130,0.5)] transition-all hover:bg-[#6b7e72] active:scale-[0.99] disabled:opacity-50"
                  >
                    {updatingProduction ? (
                      <>
                        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                        Updating…
                      </>
                    ) : (
                      "Update production"
                    )}
                  </button>
                </div>
              )}

              {/* Quotation */}
              {selectedRequest.status === "APPROVED" && (
                <div className="mt-6 rounded-2xl border p-5" style={{ borderColor: SAGE + "40", backgroundColor: "rgba(124,144,130,0.06)" }}>
                  <div className="flex items-center gap-3">
                    <span className="text-[10.5px] italic text-stone-400">03</span>
                    <span className="h-px flex-1" style={{ backgroundColor: "rgba(124,144,130,0.2)" }} />
                    <span
                      className="text-[10.5px] font-medium uppercase tracking-[0.28em]"
                      style={{ color: SAGE }}
                    >
                      Quotation
                    </span>
                  </div>

                  {selectedRequest.quoteStatus === "SENT" && (
                    <p className="mt-3 text-[11.5px] font-medium uppercase tracking-[0.18em] text-emerald-700">
                      ✓ Quotation already sent
                    </p>
                  )}

                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-[10px] font-medium uppercase tracking-[0.22em] text-stone-500">
                        Total outfit price (₹)
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={quotedPrice}
                        onChange={(e) => setQuotedPrice(e.target.value)}
                        placeholder="Enter total price"
                        className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-[13px] text-[#2f3a35] placeholder-stone-400 outline-none transition focus:border-[#7c9082] focus:ring-2 focus:ring-[#7c9082]/15"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-[10px] font-medium uppercase tracking-[0.22em] text-stone-500">
                        Advance payment (₹)
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={advanceAmount}
                        onChange={(e) => setAdvanceAmount(e.target.value)}
                        placeholder="Enter advance amount"
                        className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-[13px] text-[#2f3a35] placeholder-stone-400 outline-none transition focus:border-[#7c9082] focus:ring-2 focus:ring-[#7c9082]/15"
                      />
                    </div>
                  </div>

                  <p className="mt-3 text-[12px] text-stone-600">
                    Remaining balance:{" "}
                    <span className="font-serif text-[#2f3a35]">
                      ₹
                      {Math.max(
                        0,
                        Number(quotedPrice || 0) - Number(advanceAmount || 0)
                      ).toLocaleString("en-IN")}
                    </span>
                  </p>

                  <button
                    type="button"
                    onClick={() => sendQuotation(selectedRequest.id)}
                    disabled={sendingQuote}
                    className="mt-4 inline-flex items-center justify-center gap-2 rounded-full bg-[#7c9082] px-5 py-2.5 text-[12px] font-medium tracking-wide text-white shadow-[0_10px_24px_-10px_rgba(124,144,130,0.5)] transition-all hover:bg-[#6b7e72] active:scale-[0.99] disabled:opacity-50"
                  >
                    {sendingQuote ? (
                      <>
                        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                        Sending…
                      </>
                    ) : selectedRequest.quoteStatus === "SENT" ? (
                      "Update quotation"
                    ) : (
                      "Send quotation"
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}