import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

function Profile() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      try {
        const response = await api.get("/auth/profile");
        const profile =
          response.data.user || response.data.profile || response.data;
        setUser(profile);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load your profile.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);

  /* ───── Loading ───── */
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#f8f7f2] to-[#eff4f2]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-sage-200 border-t-sage-500" style={{ borderColor: "#e3e9e5", borderTopColor: "#7c9082" }} />
          <p className="text-[11px] uppercase tracking-[0.28em] text-stone-400">
            Loading profile
          </p>
        </div>
      </div>
    );
  }

  /* ───── Error ───── */
  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#f8f7f2] to-[#eff4f2] px-6">
        <div className="max-w-md rounded-[28px] border border-rose-100 bg-white/80 p-8 text-center shadow-[0_20px_60px_-30px_rgba(120,100,90,0.15)] backdrop-blur-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-500">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="10" />
              <path strokeLinecap="round" d="M12 8v4m0 4h.01" />
            </svg>
          </div>
          <h2 className="mt-4 font-serif text-[22px] leading-tight text-[#2f3a35]">
            {error}
          </h2>
          <button
            onClick={() => navigate("/login")}
            className="mt-5 inline-flex items-center justify-center rounded-full bg-[#7c9082] px-6 py-2.5 text-[13px] font-medium text-white shadow-[0_10px_24px_-10px_rgba(124,144,130,0.5)] transition hover:bg-[#6b7e72] active:scale-[0.99]"
          >
            Login again
          </button>
        </div>
      </div>
    );
  }

  if (!user) return null;

  const initial = user.name?.charAt(0)?.toUpperCase() || "U";
  const role = user.role || "CUSTOMER";
  const customerId = `#${String(user.id).padStart(4, "0")}`;

  const detailFields = [
    { label: "Full name", value: user.name },
    { label: "Email address", value: user.email },
    { label: "Account type", value: role },
    { label: "Customer ID", value: customerId, serif: true },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#faf9f4] via-white to-[#f1f6f3] pb-20">
      {/* subtle top wash */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-[#eef4ee]/60 to-transparent" />

      <div className="relative mx-auto max-w-5xl px-5 pt-8 sm:px-8">

        {/* Breadcrumb */}
        <nav className="mb-8 flex items-center gap-2 text-[10.5px] uppercase tracking-[0.22em] text-stone-400">
          <Link to="/" className="transition hover:text-[#7c9082]">Home</Link>
          <span>/</span>
          <span className="text-[#7c9082]">Profile</span>
        </nav>

        {/* Header */}
        <header className="mb-8">
          <p className="text-[10.5px] font-medium uppercase tracking-[0.28em] text-[#7c9082]">
            Member profile
          </p>
          <h1 className="mt-2 font-serif text-[40px] leading-[1.05] tracking-tight text-[#2f3a35] sm:text-[46px]">
            Hello,{" "}
            <span className="italic text-[#7c9082]">{user.name?.split(" ")[0] || "there"}</span>.
          </h1>
          <p className="mt-2 text-[14.5px] text-stone-500">
            Here's everything about your account, all in one place.
          </p>
        </header>

        {/* ═══════════════════════════════════════
            HERO BANNER — horizontal
        ═══════════════════════════════════════ */}
        <section className="relative overflow-hidden rounded-[32px] border border-white bg-gradient-to-br from-[#eef4ee] via-white to-[#f7f8f5] shadow-[0_24px_60px_-30px_rgba(120,100,90,0.18)]">
          {/* soft sage orb */}
          <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#7c9082]/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-16 -left-16 h-44 w-44 rounded-full bg-[#e9d8a6]/20 blur-3xl" />

          <div className="relative flex flex-col items-center gap-6 px-7 py-9 text-center sm:flex-row sm:items-center sm:px-9 sm:text-left">
            {/* Avatar */}
            <div className="relative flex-shrink-0">
              <div className="absolute inset-0 -z-10 rounded-full bg-[#7c9082]/15 blur-lg" />
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white font-serif text-[30px] text-[#7c9082] ring-4 ring-white shadow-[0_15px_40px_-15px_rgba(124,144,130,0.35)]">
                {initial}
              </div>
              {/* online dot */}
              <span className="absolute bottom-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-white">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-white" />
              </span>
            </div>

            {/* Text */}
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#7c9082]/70">
                {role} · {customerId}
              </p>
              <h2 className="mt-1.5 font-serif text-[26px] leading-tight tracking-tight text-[#2f3a35] sm:text-[28px]">
                {user.name}
              </h2>
              <p className="mt-1 break-all text-[13.5px] text-stone-500">
                {user.email}
              </p>
            </div>

            {/* Pill badge */}
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#7c9082]/20 bg-white px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.2em] text-[#7c9082] shadow-sm">
              <span className="h-1 w-1 rounded-full bg-[#7c9082]" />
              Verified
            </span>
          </div>
        </section>

        {/* ═══════════════════════════════════════
            DETAILS — horizontal rows
        ═══════════════════════════════════════ */}
        <section className="mt-6 overflow-hidden rounded-[28px] border border-white bg-white/70 shadow-[0_20px_50px_-30px_rgba(120,100,90,0.15)] backdrop-blur-sm">
          <div className="border-b border-stone-100 px-7 py-5">
            <div className="flex items-center gap-3">
              <span className="text-[10.5px] italic text-stone-400">01</span>
              <span className="h-px w-8 bg-stone-200" />
              <span className="text-[10.5px] font-medium uppercase tracking-[0.28em] text-[#7c9082]">
                Personal details
              </span>
            </div>
          </div>

          <dl>
            {detailFields.map((field, i) => (
              <div
                key={field.label}
                className={`flex items-center justify-between gap-4 px-7 py-4 transition-colors hover:bg-[#f8faf8]/60 ${
                  i !== detailFields.length - 1 ? "border-b border-stone-100" : ""
                }`}
              >
                <dt className="text-[11px] font-medium uppercase tracking-[0.18em] text-stone-400">
                  {field.label}
                </dt>
                <dd
                  className={`min-w-0 truncate text-right text-[14px] text-[#2f3a35] ${
                    field.serif ? "font-serif italic text-[#7c9082]" : ""
                  }`}
                >
                  {field.value}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {/* ═══════════════════════════════════════
            02 — Measurements
        ═══════════════════════════════════════ */}
        <section className="mt-6 rounded-[28px] border border-white bg-white/70 p-6 shadow-[0_20px_50px_-30px_rgba(120,100,90,0.15)] backdrop-blur-sm sm:p-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex items-center gap-3">
                <span className="text-[10.5px] italic text-stone-400">02</span>
                <span className="h-px w-8 bg-stone-200" />
                <span className="text-[10.5px] font-medium uppercase tracking-[0.28em] text-[#7c9082]">
                  Measurements
                </span>
              </div>

              <h2 className="mt-3 font-serif text-[22px] leading-tight text-[#2f3a35]">
                Your{" "}
                <span className="italic text-[#7c9082]">measurements</span>.
              </h2>
              <p className="mt-1.5 max-w-md text-[13.5px] leading-relaxed text-stone-500">
                Save body measurements to make custom outfit ordering easier.
              </p>
            </div>

            <Link
              to="/measurements"
              className="group inline-flex items-center justify-center gap-2 rounded-full bg-[#7c9082] px-5 py-2.5 text-[12.5px] font-medium text-white shadow-[0_10px_24px_-10px_rgba(124,144,130,0.5)] transition-all duration-300 hover:bg-[#6b7e72] active:scale-[0.99]"
            >
              Manage
              <svg
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </Link>
          </div>

          <div className="mt-5 flex items-center gap-4 rounded-2xl border border-dashed border-stone-200 bg-[#fafbfa] p-4">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-[#eef4ee] text-[#7c9082]">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                <path d="M3 6h18M3 12h18M3 18h18" />
                <circle cx="7" cy="6" r="1.5" fill="currentColor" stroke="none" />
                <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
                <circle cx="17" cy="18" r="1.5" fill="currentColor" stroke="none" />
              </svg>
            </div>
            <div className="min-w-0">
              <p className="text-[13.5px] font-medium text-[#2f3a35]">
                No measurements saved yet
              </p>
              <p className="mt-0.5 text-[12px] text-stone-500">
                Add your first profile to simplify custom orders.
              </p>
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════
            03 — Orders
        ═══════════════════════════════════════ */}
        <section className="mt-6 rounded-[28px] border border-white bg-white/70 p-6 shadow-[0_20px_50px_-30px_rgba(120,100,90,0.15)] backdrop-blur-sm sm:p-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex items-center gap-3">
                <span className="text-[10.5px] italic text-stone-400">03</span>
                <span className="h-px w-8 bg-stone-200" />
                <span className="text-[10.5px] font-medium uppercase tracking-[0.28em] text-[#7c9082]">
                  Orders
                </span>
              </div>

              <h2 className="mt-3 font-serif text-[22px] leading-tight text-[#2f3a35]">
                Your{" "}
                <span className="italic text-[#7c9082]">orders</span>.
              </h2>
              <p className="mt-1.5 max-w-md text-[13.5px] leading-relaxed text-stone-500">
                View your purchases and track your custom outfit orders.
              </p>
            </div>

            <Link
              to="/my-orders"
              className="group inline-flex items-center justify-center gap-2 rounded-full border border-[#7c9082]/30 bg-white px-5 py-2.5 text-[12.5px] font-medium text-[#7c9082] shadow-sm transition-all duration-300 hover:border-[#7c9082] hover:bg-[#7c9082] hover:text-white"
            >
              View orders
              <svg
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </Link>
          </div>
        </section>

        {/* Footer */}
        <div className="mt-12 flex items-center justify-center gap-3">
          <span className="h-px w-8 bg-stone-200" />
          <p className="text-[10px] uppercase tracking-[0.28em] text-stone-400">
            Member · {customerId}
          </p>
          <span className="h-px w-8 bg-stone-200" />
        </div>
      </div>
    </div>
  );
}

export default Profile;