import { Link } from "react-router-dom";

const dashboardItems = [
  {
    title: "Manage orders",
    description: "View customer orders and update their status.",
    icon: "📦",
    link: "/admin/orders",
  },
  {
    title: "Manage products",
    description: "Add, edit and manage boutique products.",
    icon: "👗",
    link: "/admin/products",
  },
  {
    title: "Manage categories",
    description: "Organize your boutique product categories.",
    icon: "🏷️",
    link: "/admin/categories",
  },
  {
    title: "Manage customers",
    description: "View registered customer information.",
    icon: "👥",
    link: "/admin/customers",
  },
  {
    title: "Custom designs",
    description: "Review customer outfit design requests.",
    icon: "🎨",
    link: "/admin/custom-requests",
  },
  {
    title: "Measurements",
    description: "Review customer measurement submissions.",
    icon: "📏",
    link: "/admin/measurements",
  },
];

const SAGE = "#7c9082";

export default function AdminDashboard() {
  return (
    // ✅ NO lg:pl-* — AdminLayout already provides the sidebar offset
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#faf9f4] via-white to-[#f1f6f3]">
      {/* soft ambient washes */}
      <div className="pointer-events-none absolute -right-32 -top-32 h-[28rem] w-[28rem] rounded-full bg-[#7c9082]/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -left-32 h-[26rem] w-[26rem] rounded-full bg-[#e9d8a6]/20 blur-3xl" />

      <div className="relative mx-auto max-w-[1480px] px-5 pt-10 pb-20 sm:px-6 lg:px-8">

        {/* ───── Header ───── */}
        <header className="mb-12 grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <div>
            <div className="flex items-center gap-3">
              <span className="h-px w-8" style={{ backgroundColor: SAGE }} />
              <p
                className="text-[10.5px] font-medium uppercase tracking-[0.3em]"
                style={{ color: SAGE }}
              >
                Boutique · Administration
              </p>
            </div>

            <h1 className="mt-4 font-serif text-[42px] leading-[1.02] tracking-tight text-[#2f3a35] sm:text-[52px]">
              Dashboard
              <span className="italic" style={{ color: SAGE }}>.</span>
            </h1>

            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-stone-500">
              Manage your boutique, customer orders and business activities — all in one quiet place.
            </p>
          </div>

          {/* Right mini-panel */}
          <div className="relative overflow-hidden rounded-2xl border border-white bg-white/60 p-5 shadow-[0_20px_50px_-30px_rgba(47,58,53,0.2)] backdrop-blur-sm">
            <div className="flex items-center gap-3">
              <span className="text-[10px] font-medium uppercase tracking-[0.28em] text-stone-400">
                Now
              </span>
              <span className="h-px flex-1 bg-stone-200" />
              <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-emerald-600">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_0_3px_rgba(16,185,129,0.15)]" />
                Live
              </span>
            </div>
            <p className="mt-2 font-serif italic text-[16px] text-[#2f3a35]">
              — the atelier is ready —
            </p>
            <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-stone-200/70 pt-3 text-[12px]">
              <div>
                <dt className="uppercase tracking-[0.18em] text-stone-400">Date</dt>
                <dd className="mt-0.5 text-[#2f3a35]">
                  {new Date().toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                  })}
                </dd>
              </div>
              <div>
                <dt className="uppercase tracking-[0.18em] text-stone-400">Sections</dt>
                <dd className="mt-0.5 text-[#2f3a35]">{dashboardItems.length}</dd>
              </div>
            </dl>
          </div>
        </header>

        {/* ───── Cards grid ───── */}
        <div className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 xl:grid-cols-3">
          {dashboardItems.map((item, index) => {
            const num = String(index + 1).padStart(2, "0");

            return (
              <Link
                key={item.title}
                to={item.link}
                className="group relative rounded-[24px] border border-white bg-white/80 p-6 shadow-[0_20px_50px_-30px_rgba(47,58,53,0.18)] backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_28px_70px_-30px_rgba(47,58,53,0.28)] sm:p-7"
              >
                {/* Floating number tab */}
                <span className="absolute -top-3 left-6 rounded-full border border-white bg-white px-2.5 py-1 font-serif text-[10px] italic tracking-wider text-stone-500 shadow-sm transition-colors duration-300 group-hover:text-[#7c9082]">
                  {num}
                </span>

                {/* Icon block */}
                <div
                  className="flex h-14 w-14 items-center justify-center rounded-2xl text-[26px] transition-transform duration-300 group-hover:scale-105"
                  style={{
                    backgroundColor: "rgba(124,144,130,0.10)",
                    boxShadow: "inset 0 0 0 1px rgba(124,144,130,0.16)",
                  }}
                >
                  <span className="leading-none">{item.icon}</span>
                </div>

                {/* Title */}
                <h2 className="mt-5 font-serif text-[22px] leading-tight tracking-tight text-[#2f3a35] transition-colors duration-300 group-hover:text-[#7c9082]">
                  {item.title}
                </h2>

                {/* Description */}
                <p className="mt-2 text-[13px] leading-relaxed text-stone-500">
                  {item.description}
                </p>

                {/* CTA row */}
                <div className="mt-6 flex items-center justify-between border-t border-stone-200/70 pt-4">
                  <span
                    className="text-[10.5px] font-medium uppercase tracking-[0.22em] transition-colors duration-300"
                    style={{ color: SAGE }}
                  >
                    Open section
                  </span>
                  <span
                    className="flex h-7 w-7 items-center justify-center rounded-full transition-all duration-300 group-hover:translate-x-1"
                    style={{
                      backgroundColor: "rgba(124,144,130,0.10)",
                      color: SAGE,
                    }}
                  >
                    <svg
                      className="h-3.5 w-3.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Closing line */}
        <div className="mt-16 flex items-center gap-4">
          <span className="h-px flex-1 bg-stone-200" />
          <p className="text-[10px] uppercase tracking-[0.28em] text-stone-400">
            {dashboardItems.length} sections · Admin workspace
          </p>
          <span className="h-px flex-1 bg-stone-200" />
        </div>

        <p className="mt-8 text-center text-[10px] italic text-stone-400">
          — with care, from the Atelier —
        </p>
      </div>
    </div>
  );
}