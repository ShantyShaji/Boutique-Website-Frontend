import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import { useCart } from "../context/CartContext";

function Login() {
  const navigate = useNavigate();
  const { refreshCart } = useCart();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api.post("/auth/login", { email, password });
      const token = response.data.token;
      if (!token) throw new Error("No token returned from server.");

      localStorage.setItem("token", token);
      if (response.data.user) {
        localStorage.setItem("user", JSON.stringify(response.data.user));
      }

      window.dispatchEvent(new Event("auth-changed"));
      await refreshCart();

      if (response.data.user?.role === "ADMIN") navigate("/admin");
      else navigate("/products");
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Login failed.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "peer w-full border-b border-stone-300 bg-transparent py-2.5 pl-8 text-[15px] text-[#16201d] placeholder-stone-400 outline-none transition-colors duration-300 focus:border-[#1f3a34]";

  return (
    <div className="min-h-screen bg-[#f5f3ee]">
      <div className="mx-auto grid min-h-screen max-w-[1480px] lg:grid-cols-[1.1fr_1fr]">

        {/* ───────────── Brand panel (cream, matched to right) ───────────── */}
        <aside className="relative hidden overflow-hidden p-10 lg:flex lg:flex-col lg:justify-between xl:p-14">
          {/* soft warm wash top-left */}
          <div className="pointer-events-none absolute -left-40 -top-40 h-[36rem] w-[36rem] rounded-full bg-[#e9d8a6]/20 blur-3xl" />
          {/* mossy wash bottom-right */}
          <div className="pointer-events-none absolute -bottom-40 -right-40 h-[32rem] w-[32rem] rounded-full bg-[#e6ece7]/40 blur-3xl" />

          {/* faint paper grid — like a sketchbook */}
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.5]"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(31,58,52,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(31,58,52,0.04) 1px, transparent 1px)",
              backgroundSize: "32px 32px",
            }}
          />

          {/* ghost serif letter */}
          <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 select-none font-serif text-[26rem] leading-none text-[#1f3a34]/[0.03]">
            B
          </span>

          {/* ── top row ── */}
          <div className="relative flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2">
              <span className="font-serif text-[26px] tracking-tight text-[#16201d]">
                Boutique
              </span>
              <span className="h-1.5 w-1.5 rounded-[2px] bg-[#1f3a34]" />
            </Link>
            <div className="flex items-center gap-3">
              <span className="h-px w-6 bg-[#1f3a34]/25" />
              <span className="text-[10.5px] font-medium uppercase tracking-[0.28em] text-[#1f3a34]/60">
                Atelier · Vol. I
              </span>
            </div>
          </div>

          {/* ── center: fabric still-life on a cream plinth ── */}
          <div className="relative mx-auto my-8 flex w-full max-w-[24rem] flex-col items-center" aria-hidden="true">
            {/* plinth rings */}
            <div className="absolute inset-0 -z-10 flex items-center justify-center">
              <div className="h-[22rem] w-[22rem] rounded-full border border-[#1f3a34]/8" />
              <div className="absolute h-[16rem] w-[16rem] rounded-full border border-[#1f3a34]/6" />
              <div className="absolute h-[11rem] w-[11rem] rounded-full bg-[#e9d8a6]/25 blur-2xl" />
            </div>

            {/* swatch 01 — sage, upper-left */}
            <div className="relative -mb-10 ml-[-3.5rem] h-24 w-32 -rotate-[7deg] self-start rounded-[18px] bg-[#e6ece7] p-3 shadow-[0_18px_40px_-20px_rgba(31,58,52,0.4)] ring-1 ring-[#1f3a34]/8">
              <div className="h-full rounded-xl bg-[repeating-linear-gradient(45deg,#cfd9d1_0_2px,transparent_2px_9px)]" />
              <span className="absolute -top-2 right-2 text-[9px] italic text-[#1f3a34]/55">
                01
              </span>
            </div>

            {/* swatch 02 — butter, hero */}
            <div className="relative z-10 h-36 w-48 rotate-[3deg] rounded-[22px] bg-[#e9d8a6] p-3 shadow-[0_24px_50px_-20px_rgba(31,58,52,0.5)] ring-1 ring-[#1f3a34]/10">
              <div className="h-full rounded-xl bg-[radial-gradient(circle,#d8c283_1.5px,transparent_1.5px)] [background-size:10px_10px]" />
              <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
                <p className="text-[9.5px] font-medium uppercase tracking-[0.22em] text-[#4a3d12]/85">
                  Butter silk
                </p>
                <span className="text-[9px] italic text-[#4a3d12]/55">No. 02</span>
              </div>
            </div>

            {/* swatch 03 — oat, lower-right */}
            <div className="relative -mt-12 mr-[-3.5rem] h-28 w-36 rotate-[-4deg] self-end rounded-[18px] bg-[#f3ede4] p-3 shadow-[0_18px_40px_-20px_rgba(31,58,52,0.35)] ring-1 ring-[#1f3a34]/8">
              <div className="h-full rounded-xl bg-[linear-gradient(90deg,#e6dccd_50%,transparent_50%)] [background-size:9px_100%]" />
              <span className="absolute -bottom-2 left-2 text-[9px] italic text-[#5a4a34]/55">
                03
              </span>
            </div>

            {/* base hairline + caption */}
            <div className="mt-7 h-px w-24 bg-gradient-to-r from-transparent via-[#1f3a34]/25 to-transparent" />
            <p className="mt-3 text-[9.5px] uppercase tracking-[0.28em] text-[#1f3a34]/40">
              Three fabrics · one wardrobe
            </p>
          </div>

          {/* ── bottom: editorial title + stats ── */}
          <div className="relative max-w-md">
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-[#1f3a34]/40" />
              <p className="text-[10.5px] font-medium uppercase tracking-[0.28em] text-[#1f3a34]/70">
                Member access
              </p>
            </div>

            <h2 className="mt-5 font-serif text-[40px] leading-[1.05] tracking-tight text-[#16201d] xl:text-[46px]">
              An archive of{" "}
              <span className="italic text-[#1f3a34]/80">quiet</span> luxury.
            </h2>

            <p className="mt-4 max-w-sm text-[14.5px] leading-relaxed text-stone-500">
              Sign in to revisit saved designs, follow orders, and preview
              pieces before they arrive — all in one unhurried place.
            </p>

            <div className="mt-9 flex items-center gap-6 border-t border-[#eae5db] pt-6">
              <div>
                <p className="font-serif text-[26px] leading-none text-[#16201d]">
                  10k<span className="text-[#1f3a34]">+</span>
                </p>
                <p className="mt-1.5 text-[10.5px] uppercase tracking-[0.22em] text-stone-400">
                  pieces archived
                </p>
              </div>
              <span className="h-8 w-px bg-[#eae5db]" />
              <div>
                <p className="font-serif text-[26px] leading-none text-[#16201d]">
                  4.9<span className="text-[#1f3a34]">★</span>
                </p>
                <p className="mt-1.5 text-[10.5px] uppercase tracking-[0.22em] text-stone-400">
                  member rating
                </p>
              </div>
            </div>
          </div>
        </aside>

        {/* ───────────── Form panel (UNCHANGED) ───────────── */}
        <main className="relative flex min-h-screen items-center justify-center px-5 py-12 sm:px-10">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-[#e6ece7]/70 to-transparent lg:hidden" />

          <div className="relative w-full max-w-[440px]">
            <Link to="/" className="mb-8 inline-flex items-center gap-2 lg:hidden">
              <span className="font-serif text-[26px] tracking-tight text-[#16201d]">Boutique</span>
              <span className="h-1.5 w-1.5 rounded-[2px] bg-[#1f3a34]" />
            </Link>

            <div className="relative rounded-[32px] border border-[#eae5db] bg-[#fbfaf6] p-7 shadow-[0_20px_60px_-20px_rgba(22,32,29,0.15)] sm:p-10">
              <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#1f3a34]/25 to-transparent" />

              <header className="mb-8">
                <div className="flex items-center gap-3">
                  <span className="text-[10.5px] font-medium uppercase tracking-[0.28em] text-[#1f3a34]/70">
                    Sign in
                  </span>
                  <span className="h-px flex-1 bg-[#eae5db]" />
                  <span className="text-[10.5px] italic text-stone-400">01</span>
                </div>

                <h1 className="mt-5 font-serif text-[38px] leading-[1.05] tracking-tight text-[#16201d] sm:text-[44px]">
                  Welcome{" "}
                  <span className="italic text-[#1f3a34]/80">back</span>.
                </h1>
                <p className="mt-2.5 text-[15px] leading-relaxed text-stone-500">
                  Enter your details to continue to your account.
                </p>
              </header>

              {error && (
                <div
                  role="alert"
                  className="mb-6 flex items-start gap-3 rounded-xl border border-red-200/70 bg-red-50/70 px-3.5 py-3 text-[13px] text-red-700"
                >
                  <svg className="mt-0.5 h-4 w-4 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="10" />
                    <path strokeLinecap="round" d="M12 8v4m0 4h.01" />
                  </svg>
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-6">
                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 flex items-center justify-between text-[10.5px] font-medium uppercase tracking-[0.22em] text-stone-500"
                  >
                    <span>Email</span>
                    <span className="text-stone-300">·</span>
                  </label>
                  <div className="relative">
                    <svg
                      className="pointer-events-none absolute left-0 top-1/2 h-[16px] w-[16px] -translate-y-1/2 text-stone-400 transition-colors peer-focus:text-[#1f3a34]"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      viewBox="0 0 24 24"
                    >
                      <rect x="3" y="5" width="18" height="14" rx="3" />
                      <path d="m3 8 9 6 9-6" />
                    </svg>
                    <input
                      id="email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={inputClass}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="password"
                    className="mb-2 flex items-center justify-between text-[10.5px] font-medium uppercase tracking-[0.22em] text-stone-500"
                  >
                    <span>Password</span>
                    <button
                      type="button"
                      className="text-[10.5px] font-medium normal-case tracking-normal text-[#1f3a34]/80 italic transition hover:text-[#1f3a34]"
                    >
                      Forgot?
                    </button>
                  </label>
                  <div className="relative">
                    <svg
                      className="pointer-events-none absolute left-0 top-1/2 h-[16px] w-[16px] -translate-y-1/2 text-stone-400"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      viewBox="0 0 24 24"
                    >
                      <rect x="4" y="10" width="16" height="10" rx="3" />
                      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                    </svg>
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className={`${inputClass} pr-9`}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-0 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-stone-400 transition hover:text-[#1f3a34] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f3a34]/30"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? (
                        <svg className="h-[15px] w-[15px]" fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 24 24">
                          <path strokeLinecap="round" d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8" />
                          <path strokeLinecap="round" d="M9.9 5.2A10.9 10.9 0 0112 5c5 0 9 4.5 9 7 0 .9-.5 1.9-1.3 2.9M6.1 6.1C3.9 7.8 3 9.8 3 12c0 2.5 4 7 9 7 1.1 0 2.1-.2 3.1-.6" />
                        </svg>
                      ) : (
                        <svg className="h-[15px] w-[15px]" fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3 12s3.5-7 9-7 9 7 9 7-3.5 7-9 7-9-7-9-7z" />
                          <circle cx="12" cy="12" r="2.5" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>

                <label className="flex cursor-pointer select-none items-center gap-2.5 text-[13px] text-stone-600">
                  <span className="relative flex h-[15px] w-[15px] items-center justify-center">
                    <input
                      type="checkbox"
                      checked={remember}
                      onChange={(e) => setRemember(e.target.checked)}
                      className="peer h-[15px] w-[15px] cursor-pointer appearance-none rounded-[3px] border border-stone-300 bg-transparent transition checked:border-[#1f3a34] checked:bg-[#1f3a34] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f3a34]/25"
                    />
                    <svg
                      className="pointer-events-none absolute h-2.5 w-2.5 text-white opacity-0 transition peer-checked:opacity-100"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                  Keep me signed in
                </label>

                <button
                  type="submit"
                  disabled={loading}
                  className="group flex w-full items-center justify-center gap-2.5 rounded-full bg-[#1f3a34] py-3.5 text-[14.5px] font-medium tracking-wide text-white shadow-[0_14px_30px_-12px_rgba(31,58,52,0.5)] transition-all duration-300 hover:bg-[#16201d] hover:shadow-[0_18px_40px_-12px_rgba(31,58,52,0.55)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1f3a34]/25 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      Logging in…
                    </>
                  ) : (
                    <>
                      <span>Continue</span>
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

              <div className="mt-8 flex items-center gap-3">
                <span className="h-px flex-1 bg-[#eae5db]" />
                <span className="text-[10px] italic text-stone-400">or</span>
                <span className="h-px flex-1 bg-[#eae5db]" />
              </div>

              <p className="mt-5 text-center text-[13.5px] text-stone-500">
                New to Boutique?{" "}
                <Link
                  to="/register"
                  className="font-medium text-[#1f3a34] underline decoration-[#1f3a34]/30 underline-offset-4 transition hover:decoration-[#1f3a34]"
                >
                  Create an account
                </Link>
              </p>
            </div>

            <p className="mt-7 text-center text-[10.5px] uppercase tracking-[0.28em] text-stone-400">
              © Boutique Atelier · MMXXIV
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}

export default Login;