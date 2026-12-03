import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../services/api";

const productionStages = [
  { value: "DESIGN_APPROVED", label: "Design approved" },
  { value: "MEASUREMENTS_VERIFIED", label: "Measurements verified" },
  { value: "FABRIC_PREPARATION", label: "Fabric preparation" },
  { value: "CUTTING", label: "Cutting" },
  { value: "STITCHING", label: "Stitching" },
  { value: "QUALITY_CHECKING", label: "Quality checking" },
  { value: "READY_FOR_DELIVERY", label: "Ready for delivery" },
  { value: "SHIPPED", label: "Shipped" },
  { value: "DELIVERED", label: "Delivered" },
];

const formatDate = (date, long = false) =>
  new Date(date).toLocaleDateString(
    "en-IN",
    long ? { day: "numeric", month: "long", year: "numeric" } : undefined
  );

const rupees = (n) => `₹${n.toLocaleString("en-IN")}`;

function CustomOrderDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchRequest = async () => {
      if (!localStorage.getItem("token")) {
        navigate("/login");
        return;
      }

      try {
        const response = await api.get(`/custom-design-requests/${id}`);
        setRequest(response.data.request);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load custom outfit details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchRequest();
  }, [id, navigate]);

  const handleBalancePayment = async () => {
    if (!request || paying) return;

    setPaying(true);
    setMessage("");

    try {
      const response = await api.patch(
        `/custom-design-requests/${id}/dummy-balance-payment`
      );

      setRequest(response.data.request);
      setMessage(response.data.message || "Balance payment completed!");
    } catch (err) {
      setMessage(err.response?.data?.message || "Unable to complete payment.");
    } finally {
      setPaying(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#f8f8f5]">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-stone-200 border-t-[#1f3a34]" />
        <p className="text-sm text-stone-500">Loading outfit details…</p>
      </div>
    );
  }

  if (error || !request) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#f8f8f5] px-5 text-center">
        <div
          role="alert"
          className="max-w-md rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700"
        >
          {error || "Request not found."}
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

  const design = request.savedDesign || {};
  const price = Number(request.quotedPrice || 0);
  const advance = Number(request.paidAdvance || 0);
  const balancePaid = Number(request.paidBalance || 0);
  const remaining = Math.max(0, price - advance - balancePaid);
  const paidShare = price > 0 ? Math.min(100, ((advance + balancePaid) / price) * 100) : 0;
  const fullyPaid = request.paymentStatus === "FULLY_PAID";

  const currentStage = productionStages.findIndex(
    (stage) => stage.value === request.productionStatus
  );

  const card = "rounded-[28px] border border-stone-200/80 bg-white p-6 shadow-sm sm:p-8";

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

        <header className="mb-10 mt-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-serif text-4xl tracking-tight text-[#16201d] sm:text-5xl">
              Custom outfit order
            </h1>
            <p className="mt-3 text-[15px] text-stone-500">
              Requested on {formatDate(request.createdAt, true)}
            </p>
          </div>
          <span className="inline-flex w-fit items-center rounded-full border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-600">
            Request #{request.id.slice(0, 8).toUpperCase()}
          </span>
        </header>

        <div className="grid gap-6 lg:grid-cols-[1fr_360px] lg:items-start">
          <main className="space-y-6">
            {/* Design */}
            <section className={card}>
              <div className="grid gap-8 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
                {design.imageUrl && (
                  <img
                    src={design.imageUrl}
                    alt={design.title || "Custom outfit"}
                    className="aspect-[4/5] w-full rounded-3xl bg-[#e6ece7] object-cover"
                  />
                )}

                <div className={design.imageUrl ? "" : "sm:col-span-2"}>
                  <h2 className="font-serif text-2xl text-[#16201d]">
                    {design.title || "Custom outfit"}
                  </h2>

                  <p className="mt-3 whitespace-pre-wrap text-[15px] leading-7 text-stone-600">
                    {design.description || "No design description available."}
                  </p>

                  <div className="mt-6 rounded-2xl bg-[#f3f4ef] p-5">
                    <h3 className="text-sm font-medium text-[#16201d]">
                      Your tailoring instructions
                    </h3>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-stone-600">
                      {request.notes || "No additional instructions provided."}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Production tracking */}
            <section className={card}>
              <h2 className="font-serif text-2xl text-[#16201d]">Production progress</h2>
              <p className="mt-1.5 text-[15px] text-stone-500">
                Follow your outfit from approved design to delivery.
              </p>

              {currentStage === -1 ? (
                <p className="mt-6 rounded-2xl bg-amber-50 p-4 text-sm text-amber-800">
                  Production hasn't started yet. We'll update this page when it does.
                </p>
              ) : (
                <ol className="mt-8">
                  {productionStages.map((stage, index) => {
                    const completed = index < currentStage;
                    const current = index === currentStage;
                    const last = index === productionStages.length - 1;

                    return (
                      <li
                        key={stage.value}
                        className="relative flex gap-4 pb-6 last:pb-0"
                        aria-current={current ? "step" : undefined}
                      >
                        {!last && (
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
                            {stage.label}
                          </p>
                          {current && (
                            <span className="rounded-full bg-[#e6ece7] px-2.5 py-0.5 text-xs font-medium text-[#1f3a34]">
                              In progress
                            </span>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}

              {request.productionNotes && (
                <div className="mt-8 rounded-2xl bg-[#e6ece7] p-5">
                  <h3 className="text-sm font-medium text-[#1f3a34]">Note from the boutique</h3>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-stone-700">
                    {request.productionNotes}
                  </p>
                </div>
              )}
            </section>
          </main>

          {/* Payment summary */}
          <aside className="lg:sticky lg:top-32">
            <section className="overflow-hidden rounded-[28px] bg-[#1f3a34] p-6 text-white shadow-xl shadow-[#1f3a34]/15 sm:p-8">
              <h2 className="font-serif text-2xl">Payment</h2>

              <p className="mt-6 text-sm text-white/60">Remaining balance</p>
              <p className="mt-1 font-serif text-4xl tracking-tight">{rupees(remaining)}</p>

              {/* progress */}
              <div className="mt-6">
                <div
                  className="h-2 overflow-hidden rounded-full bg-white/15"
                  role="progressbar"
                  aria-valuenow={Math.round(paidShare)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Share of price paid"
                >
                  <div
                    className="h-full rounded-full bg-[#e9d8a6] transition-all duration-500"
                    style={{ width: `${paidShare}%` }}
                  />
                </div>
                <p className="mt-2 text-xs text-white/60">
                  {Math.round(paidShare)}% of the quoted price paid
                </p>
              </div>

              <dl className="mt-6 space-y-3 border-t border-white/10 pt-6 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-white/60">Quoted price</dt>
                  <dd>{rupees(price)}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-white/60">Advance paid</dt>
                  <dd>{rupees(advance)}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-white/60">Balance paid</dt>
                  <dd>{rupees(balancePaid)}</dd>
                </div>
              </dl>

              {(request.paymentDate || request.balancePaymentDate) && (
                <div className="mt-5 space-y-1 text-xs text-white/50">
                  {request.paymentDate && <p>Advance paid on {formatDate(request.paymentDate)}</p>}
                  {request.balancePaymentDate && (
                    <p>Balance paid on {formatDate(request.balancePaymentDate)}</p>
                  )}
                </div>
              )}

              <div className="mt-6">
                {fullyPaid ? (
                  <div className="flex items-center gap-3 rounded-2xl bg-white/10 p-4 text-sm font-medium">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#e9d8a6] text-[#1f3a34]">
                      <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    </span>
                    Fully paid
                  </div>
                ) : request.productionStatus === "READY_FOR_DELIVERY" && remaining > 0 ? (
                  <>
                    <p className="mb-3 text-sm text-white/70">
                      Your outfit is ready. Pay the remaining balance to arrange delivery.
                    </p>
                    <button
                      type="button"
                      onClick={handleBalancePayment}
                      disabled={paying}
                      className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#e9d8a6] py-3.5 text-[15px] font-medium text-[#1f3a34] transition hover:bg-[#f1e3b8] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#e9d8a6]/40 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {paying ? (
                        <>
                          <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#1f3a34]/30 border-t-[#1f3a34]" />
                          Processing…
                        </>
                      ) : (
                        `Pay ${rupees(remaining)}`
                      )}
                    </button>
                  </>
                ) : (
                  <p className="rounded-2xl bg-white/10 p-4 text-sm leading-6 text-white/70">
                    You can pay the remaining balance once your outfit is ready for delivery.
                  </p>
                )}
              </div>

              {message && (
                <p role="status" className="mt-4 text-sm text-white/80">
                  {message}
                </p>
              )}
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default CustomOrderDetails;