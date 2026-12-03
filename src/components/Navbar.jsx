import { useState, useEffect } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import Notifications from "./Notifications";

const desktopLinks = [
  { to: "/products", label: "Shop" },
  { to: "/my-orders", label: "Orders" },
  { to: "/saved-designs", label: "Saved" },
  { to: "/profile", label: "Profile" },
];

const mobileLinks = [
  { to: "/", label: "Home", end: true },
  { to: "/products", label: "Shop" },
  { to: "/my-orders", label: "My orders" },
  { to: "/saved-designs", label: "Saved designs" },
  { to: "/profile", label: "Profile" },
];

function Navbar() {
  const { cartCount, refreshCart } = useCart();
  const navigate = useNavigate();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(
    Boolean(localStorage.getItem("token"))
  );

  useEffect(() => {
    const syncAuth = () => setIsLoggedIn(Boolean(localStorage.getItem("token")));
    window.addEventListener("auth-changed", syncAuth);
    return () => window.removeEventListener("auth-changed", syncAuth);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLogout = async () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setIsLoggedIn(false);
    setIsMenuOpen(false);
    await refreshCart();
    navigate("/login");
  };

  const closeMenu = () => setIsMenuOpen(false);

  const pillClass = ({ isActive }) =>
    `relative rounded-full px-4 py-2 text-[13px] font-medium tracking-wide transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f3a34]/30 ${
      isActive
        ? "bg-[#1f3a34] text-white shadow-sm shadow-[#1f3a34]/20"
        : "text-stone-600 hover:text-[#16201d]"
    }`;

  const mobileLinkClass = ({ isActive }) =>
    `group flex items-center justify-between rounded-xl px-3.5 py-3 text-[15px] font-medium transition-colors ${
      isActive
        ? "bg-[#e6ece7] text-[#1f3a34]"
        : "text-stone-700 hover:bg-stone-50"
    }`;

  const Chevron = () => (
    <svg
      className="h-4 w-4 text-stone-400 transition-transform duration-300 group-hover:translate-x-0.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="m9 6 6 6-6 6" />
    </svg>
  );

  return (
    <header className="sticky top-0 z-50">
      {/* ── Announcement ── */}
      <div className="bg-[#16201d] px-5 py-2 text-center">
        <p className="text-[10.5px] font-medium uppercase tracking-[0.22em] text-white/80">
          Free shipping over ₹2,000
          <span className="mx-2 text-white/30">·</span>
          New pieces every week
        </p>
      </div>

      {/* ── Main nav ── */}
      <nav
        className={`border-b transition-all duration-300 ${
          scrolled
            ? "border-stone-200/70 bg-white/75 shadow-[0_4px_24px_rgba(22,32,29,0.05)] backdrop-blur-xl"
            : "border-stone-200/40 bg-[#f8f8f5]/90 backdrop-blur-sm"
        }`}
      >
        <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-4 px-5 sm:px-6">

          {/* Logo */}
          <Link
            to="/"
            onClick={closeMenu}
            className="group flex items-center gap-2"
          >
            <span className="font-serif text-[24px] tracking-tight text-[#16201d] transition-colors group-hover:text-[#1f3a34]">
              Boutique
            </span>
            <span className="h-1.5 w-1.5 rounded-[2px] bg-[#1f3a34] transition-transform duration-300 group-hover:rotate-45" />
          </Link>

          {/* Desktop centered pill nav */}
          <div className="hidden items-center gap-0.5 rounded-full border border-stone-200/80 bg-white/60 p-1 backdrop-blur-md md:flex">
            {desktopLinks.map((l) => (
              <NavLink key={l.to} to={l.to} className={pillClass}>
                {l.label}
              </NavLink>
            ))}
            {/* <a
              href="/products#categories"
              className="rounded-full px-4 py-2 text-[13px] font-medium tracking-wide text-stone-600 transition-colors duration-300 hover:text-[#16201d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f3a34]/30"
            >
              Categories
            </a> */}
          </div>

          {/* Right cluster */}
          <div className="flex items-center gap-2">
            {isLoggedIn && (
              <div className="hidden md:block">
                <Notifications />
              </div>
            )}

            {/* Cart */}
            <Link
              to="/cart"
              onClick={closeMenu}
              aria-label={`Cart${cartCount > 0 ? `, ${cartCount} items` : ""}`}
              className="group relative flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#16201d] ring-1 ring-stone-200/80 transition-all duration-300 hover:ring-[#1f3a34] hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f3a34]/40"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.6}
                stroke="currentColor"
                className="h-[18px] w-[18px] transition-transform duration-300 group-hover:scale-110"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M2.25 3h1.5l2.4 12.2a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L21 7H5"
                />
                <circle cx="9" cy="20" r="1" />
                <circle cx="18" cy="20" r="1" />
              </svg>
              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#1f3a34] px-1 text-[10px] font-semibold text-white ring-2 ring-white">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* Auth (desktop) */}
            <div className="hidden md:block">
              {isLoggedIn ? (
                <button
                  onClick={handleLogout}
                  className="rounded-full px-4 py-2 text-[13px] font-medium tracking-wide text-[#16201d] transition-colors duration-300 hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f3a34]/30"
                >
                  Log out
                </button>
              ) : (
                <Link
                  to="/login"
                  className="rounded-full bg-[#1f3a34] px-5 py-2.5 text-[13px] font-medium tracking-wide text-white shadow-sm shadow-[#1f3a34]/25 transition-all duration-300 hover:bg-[#2a4d44] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f3a34]/40"
                >
                  Log in
                </Link>
              )}
            </div>

            {/* Hamburger */}
            <button
              type="button"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#16201d] ring-1 ring-stone-200/80 transition-all duration-300 hover:ring-[#1f3a34] md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f3a34]/40"
              aria-label="Toggle navigation menu"
              aria-expanded={isMenuOpen}
            >
              <div className="relative h-3.5 w-[18px]">
                <span
                  className={`absolute left-0 h-[1.5px] w-full rounded-full bg-current transition-all duration-300 ${
                    isMenuOpen ? "top-1/2 rotate-45" : "top-0"
                  }`}
                />
                <span
                  className={`absolute left-0 top-1/2 h-[1.5px] w-full rounded-full bg-current transition-opacity duration-200 ${
                    isMenuOpen ? "opacity-0" : ""
                  }`}
                />
                <span
                  className={`absolute left-0 h-[1.5px] w-full rounded-full bg-current transition-all duration-300 ${
                    isMenuOpen ? "top-1/2 -rotate-45" : "top-full"
                  }`}
                />
              </div>
            </button>
          </div>
        </div>

        {/* ── Mobile sheet ── */}
        <div
          className={`overflow-hidden transition-[max-height,opacity] duration-400 ease-in-out md:hidden ${
            isMenuOpen ? "max-h-[720px] opacity-100" : "max-h-0 opacity-0"
          }`}
        >
          <div className="border-t border-stone-200/70 bg-white px-3 pb-5 pt-3">
            <div className="space-y-0.5">
              {mobileLinks.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  end={l.end}
                  onClick={closeMenu}
                  className={mobileLinkClass}
                >
                  {l.label}
                  <Chevron />
                </NavLink>
              ))}
              {/* <a
                href="/products#categories"
                onClick={closeMenu}
                className="group flex items-center justify-between rounded-xl px-3.5 py-3 text-[15px] font-medium text-stone-700 transition-colors hover:bg-stone-50"
              >
                Categories
                <Chevron />
              </a> */}
            </div>

            {isLoggedIn && (
              <div className="mt-2 rounded-xl bg-[#f8f8f5] px-3 py-2.5">
                <Notifications />
              </div>
            )}

            <div className="mt-4 border-t border-stone-200/70 pt-4">
              {isLoggedIn ? (
                <button
                  onClick={handleLogout}
                  className="w-full rounded-xl border border-stone-300 py-3 text-[15px] font-medium text-[#16201d] transition-colors hover:border-[#16201d] hover:bg-[#16201d] hover:text-white"
                >
                  Log out
                </button>
              ) : (
                <Link
                  to="/login"
                  onClick={closeMenu}
                  className="block w-full rounded-xl bg-[#1f3a34] py-3 text-center text-[15px] font-medium text-white shadow-sm shadow-[#1f3a34]/20 transition-colors hover:bg-[#2a4d44]"
                >
                  Log in
                </Link>
              )}
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}

export default Navbar;