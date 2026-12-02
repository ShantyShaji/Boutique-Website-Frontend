import { useEffect, useState } from "react";
import {
  Trash2,
  ImageIcon,
  LoaderCircle,
  X,
  XCircle,
  RefreshCw,
  Sparkles,
  Calendar,
  Check,
} from "lucide-react";
import api from "../services/api";
import { useAlert } from "../context/AlertContext";

/* ─────────────────────────────────────────────
   Accent — rose/mauve (harmonized with forest theme)
   Swap to #1f3a34 for full forest consistency.
──────────────────────────────────────────────*/
const ACCENT = "#9d4e5f";
const ACCENT_SOFT = "rgba(157, 78, 95, 0.08)";

const productionStages = [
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

/* ─────────────────────────────────────────────
   Production tracker — editorial timeline
──────────────────────────────────────────────*/
function ProductionTracker({ request }) {
  const currentIndex = productionStages.findIndex(
    (stage) => stage.value === request.productionStatus
  );

  if (currentIndex === -1) return null;

  return (
    <div className="mt-6 rounded-2xl border border-[#eae5db] bg-[#f5f3ee]/50 p-5">
      <div className="flex items-center gap-3">
        <span className="text-[10.5px] font-medium uppercase tracking-[0.28em]" style={{ color: ACCENT }}>
          Production
        </span>
        <span className="h-px flex-1 bg-[#eae5db]" />
        <span className="text-[10.5px] italic text-stone-400">
          Step {currentIndex + 1}/{productionStages.length}
        </span>
      </div>

      <h3 className="mt-3 font-serif text-[18px] leading-tight text-[#16201d]">
        Outfit{" "}
        <span className="italic" style={{ color: ACCENT }}>
          progress
        </span>
      </h3>

      <ol className="mt-5 space-y-3">
        {productionStages.map((stage, index) => {
          const completed = index <= currentIndex;
          const current = index === currentIndex;

          return (
            <li key={stage.value} className="flex items-center gap-3">
              <div
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold transition-colors ${
                  completed ? "text-white" : "border border-stone-300 bg-white text-stone-400"
                }`}
                style={completed ? { backgroundColor: ACCENT } : {}}
              >
                {completed ? <Check size={11} strokeWidth={3} /> : index + 1}
              </div>

              <span
                className={`text-[13px] ${
                  current
                    ? "font-semibold"
                    : completed
                    ? "font-medium text-[#16201d]"
                    : "text-stone-400"
                }`}
                style={current ? { color: ACCENT } : {}}
              >
                {stage.label}
                {current && (
                  <span className="ml-2 text-[10px] italic opacity-70">— current</span>
                )}
              </span>
            </li>
          );
        })}
      </ol>

      {request.productionNotes && (
        <div className="mt-5 rounded-xl border border-[#eae5db] bg-white/60 p-3.5">
          <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-stone-400">
            Latest update
          </p>
          <p className="mt-1 text-[13px] leading-relaxed text-[#16201d]">
            {request.productionNotes}
          </p>
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────
   Status pill helper
──────────────────────────────────────────────*/
function StatusPill({ status }) {
  const map = {
    PENDING: { dot: "bg-amber-500", pill: "bg-amber-50 text-amber-800 border-amber-200/70", label: "Pending" },
    APPROVED: { dot: "bg-emerald-500", pill: "bg-emerald-50 text-emerald-800 border-emerald-200/70", label: "Approved" },
    REJECTED: { dot: "bg-red-500", pill: "bg-red-50 text-red-700 border-red-200/70", label: "Rejected" },
    CANCELLED: { dot: "bg-stone-400", pill: "bg-stone-100 text-stone-700 border-stone-200", label: "Cancelled" },
  };
  const meta = map[status] || { dot: "bg-blue-500", pill: "bg-blue-50 text-blue-800 border-blue-200/70", label: status };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10.5px] font-medium uppercase tracking-[0.18em] ${meta.pill}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
      {meta.label}
    </span>
  );
}

/* ─────────────────────────────────────────────
   Main component
──────────────────────────────────────────────*/
function SavedDesigns() {
  const alert = useAlert();

  const [activeTab, setActiveTab] = useState("designs");

  const [designs, setDesigns] = useState([]);
  const [requests, setRequests] = useState([]);

  const [loading, setLoading] = useState(true);
  const [selectedDesign, setSelectedDesign] = useState(null);

  const [requestDesign, setRequestDesign] = useState(null);
  const [requestNotes, setRequestNotes] = useState("");
  const [submittingRequest, setSubmittingRequest] = useState(false);
  const [cancellingId, setCancellingId] = useState(null);
  const [respondingId, setRespondingId] = useState(null);
  const [payingId, setPayingId] = useState(null);
  const [payingBalanceId, setPayingBalanceId] = useState(null);

  const fetchDesigns = async () => {
    try {
      const response = await api.get("/saved-designs");
      setDesigns(response.data.designs || []);
    } catch (error) {
      console.error("Failed to load saved designs:", error);
    }
  };

  const fetchRequests = async () => {
    try {
      const response = await api.get("/custom-design-requests/my-requests");
      setRequests(response.data.requests || []);
    } catch (error) {
      console.error("Failed to load custom requests:", error);
    }
  };

  const fetchAllData = async () => {
    setLoading(true);
    await Promise.all([fetchDesigns(), fetchRequests()]);
    setLoading(false);
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  /* ───── Actions (all use useAlert) ───── */

  const deleteDesign = async (id, title) => {
    const ok = await alert.confirm({
      title: `Delete "${title}"?`,
      message: "This design will be permanently removed from your saved collection.",
      confirmText: "Delete",
      cancelText: "Keep it",
      tone: "danger",
    });
    if (!ok) return;

    try {
      await api.delete(`/saved-designs/${id}`);
      setDesigns((previous) => previous.filter((design) => design.id !== id));
      if (selectedDesign?.id === id) setSelectedDesign(null);
      alert.success("Design removed.", { title: "Deleted" });
    } catch (error) {
      alert.error(error.response?.data?.message || "Could not delete this design.");
    }
  };

  const submitCustomRequest = async (e) => {
    e.preventDefault();
    if (!requestDesign || submittingRequest) return;

    setSubmittingRequest(true);
    try {
      const response = await api.post("/custom-design-requests", {
        savedDesignId: requestDesign.id,
        notes: requestNotes,
      });
      alert.success(response.data.message || "Request submitted successfully!", {
        title: "Request sent",
      });
      setRequestDesign(null);
      setRequestNotes("");
      await fetchRequests();
      setActiveTab("requests");
    } catch (error) {
      alert.error(
        error.response?.data?.message || "Failed to submit your custom outfit request."
      );
    } finally {
      setSubmittingRequest(false);
    }
  };

  const cancelRequest = async (id) => {
    const ok = await alert.confirm({
      title: "Cancel this request?",
      message: "Your tailoring request will be cancelled. This cannot be undone.",
      confirmText: "Cancel request",
      cancelText: "Keep it",
      tone: "danger",
    });
    if (!ok) return;

    setCancellingId(id);
    try {
      const response = await api.patch(`/custom-design-requests/${id}/cancel`);
      setRequests((previous) =>
        previous.map((request) =>
          request.id === id ? { ...request, status: "CANCELLED" } : request
        )
      );
      alert.success(response.data.message || "Request cancelled successfully.");
    } catch (error) {
      alert.error(error.response?.data?.message || "Failed to cancel your request.");
    } finally {
      setCancellingId(null);
    }
  };

  const respondToQuotation = async (id, response) => {
    const action = response === "ACCEPTED" ? "accept" : "decline";

    const ok = await alert.confirm({
      title: `${action === "accept" ? "Accept" : "Decline"} this quotation?`,
      message:
        action === "accept"
          ? "You will be asked to pay the advance amount to begin production."
          : "You will not be able to change this decision later.",
      confirmText: action === "accept" ? "Accept quotation" : "Decline",
      cancelText: "Go back",
      tone: action === "accept" ? "default" : "danger",
    });
    if (!ok) return;

    setRespondingId(id);
    try {
      const result = await api.patch(
        `/custom-design-requests/${id}/quotation-response`,
        { response }
      );
      const updatedRequest = result.data.request;
      setRequests((previous) =>
        previous.map((request) => (request.id === id ? updatedRequest : request))
      );
      alert.success(result.data.message || "Your response has been saved.");
    } catch (error) {
      alert.error(
        error.response?.data?.message || "Failed to submit your quotation response."
      );
    } finally {
      setRespondingId(null);
    }
  };

  const simulateAdvancePayment = async (id, amount) => {
    const ok = await alert.confirm({
      title: "Pay advance now?",
      message: `Advance amount: ₹${Number(amount || 0).toLocaleString("en-IN")}. This is a simulated payment for testing.`,
      confirmText: "Pay advance",
      cancelText: "Later",
    });
    if (!ok) return;

    setPayingId(id);
    try {
      const result = await api.patch(
        `/custom-design-requests/${id}/dummy-advance-payment`
      );
      const updatedRequest = result.data.request;
      setRequests((previous) =>
        previous.map((request) => (request.id === id ? updatedRequest : request))
      );
      alert.success(result.data.message || "Advance payment successful.");
    } catch (error) {
      alert.error(
        error.response?.data?.message || "Failed to simulate advance payment."
      );
    } finally {
      setPayingId(null);
    }
  };

  const simulateBalancePayment = async (request) => {
    if (!request?.id || payingBalanceId) return;

    const ok = await alert.confirm({
      title: "Pay remaining balance?",
      message: `Remaining amount: ₹${(
        Number(request.quotedPrice || 0) - Number(request.paidAdvance || 0)
      ).toLocaleString("en-IN")}. This is a simulated payment for testing.`,
      confirmText: "Pay balance",
      cancelText: "Later",
    });
    if (!ok) return;

    setPayingBalanceId(request.id);
    try {
      const response = await api.patch(
        `/custom-design-requests/${request.id}/dummy-balance-payment`
      );
      setRequests((previous) =>
        previous.map((item) =>
          item.id === request.id ? response.data.request : item
        )
      );
      alert.success("Remaining balance paid successfully.", { title: "Paid" });
    } catch (error) {
      alert.error(
        error.response?.data?.message || "Failed to process remaining balance payment."
      );
    } finally {
      setPayingBalanceId(null);
    }
  };

  /* ───── Loading ───── */
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f3ee]">
        <div className="flex flex-col items-center gap-3">
          <LoaderCircle className="h-9 w-9 animate-spin" style={{ color: ACCENT }} />
          <p className="text-[11px] uppercase tracking-[0.28em] text-stone-500">
            Loading designs
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f3ee] pb-16">
      <div className="mx-auto max-w-[1280px] px-5 pt-8 sm:px-10">

        {/* Header */}
        <header className="mb-10">
          <div className="flex items-center gap-3">
            <span className="h-px w-8" style={{ backgroundColor: ACCENT }} />
            <p className="text-[10.5px] font-medium uppercase tracking-[0.28em]" style={{ color: ACCENT }}>
              Atelier · Studio
            </p>
          </div>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="font-serif text-[40px] leading-[1.05] tracking-tight text-[#16201d] sm:text-[48px]">
                My designs<span className="italic" style={{ color: ACCENT }}>.</span>
              </h1>
              <p className="mt-2 text-[14.5px] text-stone-500">
                Manage your saved outfits and custom tailoring requests.
              </p>
            </div>

            {activeTab === "requests" && (
              <button
                type="button"
                onClick={fetchAllData}
                className="inline-flex items-center gap-2 rounded-full border border-[#eae5db] bg-white/60 px-4 py-2 text-[12px] font-medium text-stone-600 backdrop-blur-sm transition hover:border-stone-400 hover:text-[#16201d]"
              >
                <RefreshCw size={13} />
                Refresh
              </button>
            )}
          </div>
        </header>

        {/* Tabs */}
        <div className="mb-8 flex gap-1 rounded-full border border-[#eae5db] bg-white/60 p-1 backdrop-blur-sm sm:w-fit">
          <button
            type="button"
            onClick={() => setActiveTab("designs")}
            className={`flex-1 rounded-full px-5 py-2.5 text-[12.5px] font-medium tracking-wide transition-all duration-300 sm:flex-none ${
              activeTab === "designs"
                ? "bg-[#1f3a34] text-white shadow-sm shadow-[#1f3a34]/25"
                : "text-stone-600 hover:text-[#16201d]"
            }`}
          >
            Saved designs
            <span className={`ml-2 rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
              activeTab === "designs"
                ? "bg-white/20 text-white"
                : "bg-stone-200 text-stone-600"
            }`}>
              {designs.length}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("requests")}
            className={`flex-1 rounded-full px-5 py-2.5 text-[12.5px] font-medium tracking-wide transition-all duration-300 sm:flex-none ${
              activeTab === "requests"
                ? "bg-[#1f3a34] text-white shadow-sm shadow-[#1f3a34]/25"
                : "text-stone-600 hover:text-[#16201d]"
            }`}
          >
            Custom requests
            <span className={`ml-2 rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
              activeTab === "requests"
                ? "bg-white/20 text-white"
                : "bg-stone-200 text-stone-600"
            }`}>
              {requests.length}
            </span>
          </button>
        </div>

        {/* ─────────── Saved Designs Tab ─────────── */}
        {activeTab === "designs" && (
          <>
            {designs.length === 0 ? (
              <div className="relative mx-auto max-w-md rounded-[32px] border border-[#eae5db] bg-[#fbfaf6] p-9 text-center shadow-[0_20px_60px_-20px_rgba(22,32,29,0.15)]">
                <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#1f3a34]/25 to-transparent" />
                <div
                  className="mx-auto flex h-14 w-14 items-center justify-center rounded-full"
                  style={{ backgroundColor: ACCENT_SOFT }}
                >
                  <ImageIcon size={24} style={{ color: ACCENT }} />
                </div>
                <p className="mt-5 text-[10.5px] font-medium uppercase tracking-[0.28em]" style={{ color: ACCENT }}>
                  Nothing saved
                </p>
                <h2 className="mt-3 font-serif text-[28px] leading-[1.1] tracking-tight text-[#16201d]">
                  Your collection is{" "}
                  <span className="italic" style={{ color: ACCENT }}>empty</span>.
                </h2>
                <p className="mt-2 text-[14.5px] leading-relaxed text-stone-500">
                  Generate an outfit in the AI Designer and save it to see it here.
                </p>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {designs.map((design) => (
                  <article
                    key={design.id}
                    className="group overflow-hidden rounded-[24px] border border-[#eae5db] bg-[#fbfaf6] shadow-[0_20px_60px_-30px_rgba(22,32,29,0.15)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_28px_70px_-30px_rgba(22,32,29,0.22)]"
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedDesign(design)}
                      className="block w-full text-left"
                    >
                      <div className="relative h-72 overflow-hidden bg-[#e6ece7]">
                        <img
                          src={design.imageUrl}
                          alt={design.title}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                      </div>

                      <div className="p-5">
                        <h2 className="line-clamp-1 font-serif text-[18px] text-[#16201d]">
                          {design.title}
                        </h2>
                        <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-stone-500">
                          {design.description}
                        </p>
                        <span
                          className="mt-3 inline-flex items-center gap-1 text-[11px] font-medium uppercase tracking-[0.18em] transition-all"
                          style={{ color: ACCENT }}
                        >
                          View design
                          <svg className="h-3 w-3 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 6l6 6-6 6" />
                          </svg>
                        </span>
                      </div>
                    </button>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#eae5db] px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => {
                          setRequestDesign(design);
                          setRequestNotes("");
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[12px] font-medium tracking-wide text-white shadow-sm transition-all hover:opacity-90 active:scale-[0.98]"
                        style={{ backgroundColor: ACCENT }}
                      >
                        <Sparkles size={13} />
                        Request this outfit
                      </button>

                      <button
                        type="button"
                        onClick={() => deleteDesign(design.id, design.title)}
                        className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-stone-400 transition hover:text-red-600"
                      >
                        <Trash2 size={13} />
                        Delete
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}

        {/* ─────────── Custom Requests Tab ─────────── */}
        {activeTab === "requests" && (
          <>
            {requests.length === 0 ? (
              <div className="relative mx-auto max-w-md rounded-[32px] border border-[#eae5db] bg-[#fbfaf6] p-9 text-center shadow-[0_20px_60px_-20px_rgba(22,32,29,0.15)]">
                <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#1f3a34]/25 to-transparent" />
                <div
                  className="mx-auto flex h-14 w-14 items-center justify-center rounded-full"
                  style={{ backgroundColor: ACCENT_SOFT }}
                >
                  <Sparkles size={24} style={{ color: ACCENT }} />
                </div>
                <p className="mt-5 text-[10.5px] font-medium uppercase tracking-[0.28em]" style={{ color: ACCENT }}>
                  No requests yet
                </p>
                <h2 className="mt-3 font-serif text-[28px] leading-[1.1] tracking-tight text-[#16201d]">
                  Nothing{" "}
                  <span className="italic" style={{ color: ACCENT }}>tailored</span> yet.
                </h2>
                <p className="mt-2 text-[14.5px] leading-relaxed text-stone-500">
                  Select an outfit from Saved Designs to request custom tailoring.
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                {requests.map((request) => {
                  const remaining =
                    Number(request.quotedPrice || 0) - Number(request.paidAdvance || 0);

                  return (
                    <article
                      key={request.id}
                      className="relative overflow-hidden rounded-[28px] border border-[#eae5db] bg-[#fbfaf6] shadow-[0_20px_60px_-30px_rgba(22,32,29,0.18)]"
                    >
                      <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#1f3a34]/25 to-transparent" />

                      <div className="flex flex-col gap-5 p-5 sm:flex-row sm:p-6">
                        {/* Image */}
                        <div className="h-56 w-full flex-shrink-0 overflow-hidden rounded-2xl border border-[#eae5db] bg-[#e6ece7] sm:h-auto sm:w-44">
                          <img
                            src={request.savedDesign?.imageUrl}
                            alt={request.savedDesign?.title || "Custom outfit"}
                            className="h-full w-full object-contain"
                          />
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-stone-400">
                                Custom request · #{String(request.id).padStart(4, "0")}
                              </p>
                              <h2 className="mt-1 font-serif text-[22px] leading-tight text-[#16201d]">
                                {request.savedDesign?.title || "Custom outfit"}
                              </h2>
                              <p className="mt-1.5 flex items-center gap-1.5 text-[11.5px] text-stone-500">
                                <Calendar size={12} />
                                Requested{" "}
                                {new Date(request.createdAt).toLocaleDateString("en-IN", {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                })}
                              </p>
                            </div>
                            <StatusPill status={request.status} />
                          </div>

                          {request.notes && (
                            <div className="mt-4 rounded-xl border border-[#eae5db] bg-white/60 p-3.5">
                              <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-stone-400">
                                Tailoring instructions
                              </p>
                              <p className="mt-1 whitespace-pre-wrap text-[13px] leading-relaxed text-[#16201d]">
                                {request.notes}
                              </p>
                            </div>
                          )}

                          {["ADVANCE_PAID", "FULLY_PAID"].includes(request.paymentStatus) && (
                            <ProductionTracker request={request} />
                          )}

                          {/* Quotation */}
                          {request.quoteStatus && request.quoteStatus !== "NOT_SENT" && (
                            <div className="mt-5 rounded-2xl border p-5" style={{ borderColor: ACCENT + "40", backgroundColor: ACCENT_SOFT }}>
                              <div className="flex items-center gap-3">
                                <span className="text-[10px] font-medium uppercase tracking-[0.22em]" style={{ color: ACCENT }}>
                                  Quotation
                                </span>
                                <span className="h-px flex-1 bg-[#eae5db]" />
                                <span className="text-[10.5px] italic text-stone-400">
                                  {request.quoteStatus}
                                </span>
                              </div>

                              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                                <div>
                                  <p className="text-[10px] uppercase tracking-[0.18em] text-stone-400">
                                    Total price
                                  </p>
                                  <p className="mt-1 font-serif text-[20px] text-[#16201d]">
                                    ₹{Number(request.quotedPrice).toLocaleString("en-IN")}
                                  </p>
                                </div>
                                <div>
                                  <p className="text-[10px] uppercase tracking-[0.18em] text-stone-400">
                                    Advance
                                  </p>
                                  <p className="mt-1 font-serif text-[20px]" style={{ color: ACCENT }}>
                                    ₹{Number(request.advanceAmount).toLocaleString("en-IN")}
                                  </p>
                                </div>
                                <div>
                                  <p className="text-[10px] uppercase tracking-[0.18em] text-stone-400">
                                    Remaining
                                  </p>
                                  <p className="mt-1 font-serif text-[20px] text-[#16201d]">
                                    ₹{(
                                      Number(request.quotedPrice) - Number(request.advanceAmount)
                                    ).toLocaleString("en-IN")}
                                  </p>
                                </div>
                              </div>

                              {request.quoteStatus === "SENT" && (
                                <div className="mt-5 flex flex-wrap gap-2.5">
                                  <button
                                    type="button"
                                    onClick={() => respondToQuotation(request.id, "ACCEPTED")}
                                    disabled={respondingId === request.id}
                                    className="rounded-full bg-[#1f3a34] px-5 py-2.5 text-[12.5px] font-medium text-white shadow-sm transition-all hover:bg-[#16201d] disabled:opacity-50"
                                  >
                                    {respondingId === request.id ? "Please wait…" : "Accept quotation"}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => respondToQuotation(request.id, "DECLINED")}
                                    disabled={respondingId === request.id}
                                    className="rounded-full border border-[#eae5db] px-5 py-2.5 text-[12.5px] font-medium text-stone-700 transition hover:border-red-300 hover:text-red-600 disabled:opacity-50"
                                  >
                                    Decline
                                  </button>
                                </div>
                              )}

                              {request.quoteStatus === "ACCEPTED" && (
                                <div className="mt-4">
                                  <p className="text-[12.5px] font-medium text-emerald-700">
                                    ✓ You have accepted this quotation.
                                  </p>

                                  {request.paymentStatus === "ADVANCE_PAID" ? (
                                    <div className="mt-3 rounded-xl border border-emerald-200/70 bg-emerald-50/70 p-3.5">
                                      <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-emerald-800">
                                        ✓ Advance paid
                                      </p>
                                      <p className="mt-1 text-[13px] text-emerald-700">
                                        Paid: ₹{Number(request.paidAdvance || 0).toLocaleString("en-IN")}
                                      </p>
                                    </div>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => simulateAdvancePayment(request.id, request.advanceAmount)}
                                      disabled={payingId === request.id}
                                      className="mt-3 rounded-full px-5 py-2.5 text-[12.5px] font-medium text-white shadow-sm transition-all hover:opacity-90 disabled:opacity-50"
                                      style={{ backgroundColor: ACCENT }}
                                    >
                                      {payingId === request.id
                                        ? "Processing…"
                                        : `Pay advance · ₹${Number(request.advanceAmount || 0).toLocaleString("en-IN")}`}
                                    </button>
                                  )}
                                </div>
                              )}

                              {request.quoteStatus === "DECLINED" && (
                                <p className="mt-4 text-[12.5px] font-medium text-red-700">
                                  You have declined this quotation.
                                </p>
                              )}

                              {/* Balance payment */}
                              {request.paymentStatus === "FULLY_PAID" ? (
                                <div className="mt-4 rounded-xl border border-emerald-200/70 bg-emerald-50/70 p-4">
                                  <h3 className="text-[11px] font-medium uppercase tracking-[0.18em] text-emerald-800">
                                    ✓ Fully paid
                                  </h3>
                                  <p className="mt-1 text-[13px] text-emerald-700">
                                    Balance paid: ₹{Number(request.paidBalance || 0).toLocaleString("en-IN")}
                                  </p>
                                  {request.balancePaymentDate && (
                                    <p className="mt-1 text-[11px] italic text-emerald-600">
                                      On {new Date(request.balancePaymentDate).toLocaleDateString("en-IN")}
                                    </p>
                                  )}
                                </div>
                              ) : (
                                request.paymentStatus === "ADVANCE_PAID" &&
                                request.productionStatus === "SHIPPED" && (
                                  <div className="mt-4 rounded-xl border border-amber-200/70 bg-amber-50/70 p-4">
                                    <h3 className="text-[11px] font-medium uppercase tracking-[0.18em] text-amber-800">
                                      Balance due
                                    </h3>
                                    <div className="mt-2 space-y-1 text-[12.5px] text-stone-600">
                                      <p>Total: ₹{Number(request.quotedPrice || 0).toLocaleString("en-IN")}</p>
                                      <p>Advance paid: ₹{Number(request.paidAdvance || 0).toLocaleString("en-IN")}</p>
                                    </div>
                                    <p className="mt-3 font-serif text-[20px] text-amber-800">
                                      ₹{remaining.toLocaleString("en-IN")} remaining
                                    </p>

                                    <button
                                      type="button"
                                      onClick={() => simulateBalancePayment(request)}
                                      disabled={payingBalanceId === request.id}
                                      className="mt-4 w-full rounded-full bg-amber-600 px-5 py-3 text-[12.5px] font-medium text-white shadow-sm transition-all hover:bg-amber-700 disabled:opacity-50"
                                    >
                                      {payingBalanceId === request.id
                                        ? "Processing payment…"
                                        : "Pay remaining balance"}
                                    </button>
                                    <p className="mt-2 text-center text-[10.5px] italic text-stone-400">
                                      Simulated payment · for testing
                                    </p>
                                  </div>
                                )
                              )}
                            </div>
                          )}

                          {request.status === "PENDING" && (
                            <button
                              type="button"
                              onClick={() => cancelRequest(request.id)}
                              disabled={cancellingId === request.id}
                              className="mt-5 inline-flex items-center gap-2 rounded-full border border-red-200/70 px-4 py-2 text-[12px] font-medium text-red-600 transition hover:border-red-300 hover:bg-red-50 disabled:opacity-50"
                            >
                              <XCircle size={14} />
                              {cancellingId === request.id ? "Cancelling…" : "Cancel request"}
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>

      {/* ─────────── Design Preview Modal ─────────── */}
      {selectedDesign && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#16201d]/60 p-4 backdrop-blur-sm"
          onClick={() => setSelectedDesign(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-[28px] border border-[#eae5db] bg-[#fbfaf6] shadow-[0_40px_100px_-30px_rgba(0,0,0,0.5)]"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedDesign(null)}
              aria-label="Close"
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-[#16201d] shadow-sm backdrop-blur transition hover:bg-white"
            >
              <X size={18} />
            </button>

            <div className="max-h-[60vh] overflow-hidden bg-[#e6ece7]">
              <img
                src={selectedDesign.imageUrl}
                alt={selectedDesign.title}
                className="max-h-[60vh] w-full object-contain"
              />
            </div>

            <div className="p-6 sm:p-8">
              <p className="text-[10.5px] font-medium uppercase tracking-[0.28em]" style={{ color: ACCENT }}>
                Saved design
              </p>
              <h2 className="mt-3 font-serif text-[30px] leading-tight tracking-tight text-[#16201d]">
                {selectedDesign.title}
              </h2>
              <p className="mt-3 whitespace-pre-wrap text-[14px] leading-relaxed text-stone-600">
                {selectedDesign.description}
              </p>
              <p className="mt-4 flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] text-stone-400">
                <Calendar size={12} />
                Saved{" "}
                {new Date(selectedDesign.createdAt).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ─────────── Request Modal ─────────── */}
      {requestDesign && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#16201d]/60 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-lg overflow-hidden rounded-[28px] border border-[#eae5db] bg-[#fbfaf6] shadow-[0_40px_100px_-30px_rgba(0,0,0,0.5)]">
            <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#1f3a34]/25 to-transparent" />

            <div className="flex items-center justify-between px-6 pt-6 sm:px-8">
              <div>
                <p className="text-[10.5px] font-medium uppercase tracking-[0.28em]" style={{ color: ACCENT }}>
                  Custom outfit
                </p>
                <h2 className="mt-1.5 font-serif text-[26px] leading-tight text-[#16201d]">
                  Request tailoring
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setRequestDesign(null)}
                className="flex h-9 w-9 items-center justify-center rounded-full text-stone-400 transition hover:bg-stone-100 hover:text-[#16201d]"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <div className="px-6 pt-4 sm:px-8">
              <div className="h-44 overflow-hidden rounded-2xl border border-[#eae5db] bg-[#e6ece7]">
                <img
                  src={requestDesign.imageUrl}
                  alt={requestDesign.title}
                  className="h-full w-full object-contain"
                />
              </div>
              <p className="mt-3 font-serif text-[16px] text-[#16201d]">
                {requestDesign.title}
              </p>
            </div>

            <form onSubmit={submitCustomRequest} className="px-6 pb-6 pt-5 sm:px-8 sm:pb-8">
              <label
                htmlFor="request-notes"
                className="mb-2 flex items-center justify-between text-[10.5px] font-medium uppercase tracking-[0.22em] text-stone-500"
              >
                <span>Tailoring instructions</span>
                <span className="text-[10px] font-normal normal-case italic tracking-normal text-stone-400">
                  Optional
                </span>
              </label>
              <textarea
                id="request-notes"
                value={requestNotes}
                onChange={(e) => setRequestNotes(e.target.value)}
                placeholder="Describe fabric, colour, embroidery, and other details…"
                rows={4}
                maxLength={2000}
                className="w-full resize-none rounded-xl border border-[#ddd5ca] bg-white px-4 py-3 text-[14px] text-[#16201d] placeholder-stone-400 outline-none transition-colors focus:border-[#1f3a34] focus:ring-2 focus:ring-[#1f3a34]/10"
              />
              <div className="mt-1 flex items-center justify-between text-[10.5px] italic text-stone-400">
                <span>Be as specific as possible for the best result.</span>
                <span>{requestNotes.length}/2000</span>
              </div>

              <button
                type="submit"
                disabled={submittingRequest}
                className="group mt-5 flex w-full items-center justify-center gap-2 rounded-full px-5 py-3.5 text-[14px] font-medium tracking-wide text-white shadow-[0_14px_30px_-12px_rgba(0,0,0,0.25)] transition-all hover:opacity-90 active:scale-[0.99] disabled:opacity-50"
                style={{ backgroundColor: ACCENT }}
              >
                {submittingRequest ? (
                  <>
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                    Submitting…
                  </>
                ) : (
                  <>
                    <Sparkles size={15} />
                    Submit request
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default SavedDesigns;