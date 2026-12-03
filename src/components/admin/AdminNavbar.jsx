import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";

const links = [
  { name: "Dashboard", path: "/admin", icon: "◐" },
  { name: "Orders", path: "/admin/orders", icon: "▤" },
  { name: "Products", path: "/admin/products", icon: "◈" },
  { name: "Categories", path: "/admin/categories", icon: "◇" },
  { name: "Customers", path: "/admin/customers", icon: "◉" },
  { name: "Custom Requests", path: "/admin/custom-requests", icon: "▣" },
];

export default function AdminNavbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.dispatchEvent(new Event("auth-changed"));
    setMenuOpen(false);
    navigate("/login");
  };

  const linkClass = ({ isActive }) =>
    `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium tracking-wide transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e9d8a6]/40 ${
      isActive
        ? "bg-[#e9d8a6]/12 text-[#e9d8a6]"
        : "text-white/60 hover:bg-white/5 hover:text-white"
    }`;

  const mobileLinkClass = ({ isActive }) =>
    `group flex items-center justify-between rounded-xl px-3.5 py-3 text-[14px] font-medium transition-colors ${
      isActive
        ? "bg-[#e9d8a6]/15 text-[#e9d8a6]"
        : "text-white/70 hover:bg-white/5 hover:text-white"
    }`;

  return (
    <>
      {/* ───────── Mobile top bar ───────── */}
      <div
        className={`sticky top-0 z-40 flex h-14 items-center justify-between border-b border-white/5 bg-[#16201d]/95 px-4 backdrop-blur-xl transition-shadow duration-300 lg:hidden ${
          scrolled ? "shadow-[0_4px_20px_-4px_rgba(0,0,0,0.4)]" : ""
        }`}
      >
        <Link to="/admin" className="flex items-center gap-2.5">
          <span className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-[#1f3a34] font-serif text-[14px] text-[#e9d8a6] ring-1 ring-white/10">
            B
            <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-[#e9d8a6] ring-2 ring-[#16201d]" />
          </span>
          <div className="leading-tight">
            <p className="font-serif text-[15px] tracking-tight text-white">
              Boutique
            </p>
            <p className="text-[9px] uppercase tracking-[0.22em] text-[#e9d8a6]/70">
              Admin
            </p>
          </div>
        </Link>

        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white transition-all hover:bg-white/10"
          aria-label="Toggle admin navigation"
          aria-expanded={menuOpen}
        >
          <div className="relative h-3.5 w-[18px]">
            <span
              className={`absolute left-0 h-[1.5px] w-full rounded-full bg-current transition-all duration-300 ${
                menuOpen ? "top-1/2 rotate-45" : "top-0"
              }`}
            />
            <span
              className={`absolute left-0 top-1/2 h-[1.5px] w-full rounded-full bg-current transition-opacity duration-200 ${
                menuOpen ? "opacity-0" : ""
              }`}
            />
            <span
              className={`absolute left-0 h-[1.5px] w-full rounded-full bg-current transition-all duration-300 ${
                menuOpen ? "top-1/2 -rotate-45" : "top-full"
              }`}
            />
          </div>
        </button>
      </div>

      {/* ───────── Mobile sheet ───────── */}
      <div
        className={`sticky top-14 z-30 overflow-hidden border-b border-white/5 bg-[#16201d] transition-[max-height,opacity] duration-400 ease-in-out lg:hidden ${
          menuOpen ? "max-h-[600px] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="space-y-0.5 px-4 pb-4 pt-3">
          {links.map((link, i) => (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.path === "/admin"}
              className={mobileLinkClass}
              onClick={() => setMenuOpen(false)}
            >
              <span className="flex items-center gap-3">
                <span className="text-[10px] italic text-white/30">
                  0{i + 1}
                </span>
                {link.name}
              </span>
              <svg
                className="h-4 w-4 text-white/30 transition-transform duration-300 group-hover:translate-x-0.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 6l6 6-6 6" />
              </svg>
            </NavLink>
          ))}

          <div className="my-2 h-px bg-white/10" />

          <button
            onClick={handleLogout}
            className="w-full rounded-xl border border-red-400/25 py-3 text-[12.5px] font-medium uppercase tracking-[0.18em] text-red-300 transition-colors hover:border-red-400/50 hover:bg-red-500/10"
          >
            Log out
          </button>
        </div>
      </div>

      {/* ───────── Desktop sidebar ───────── */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[240px] flex-col border-r border-white/5 bg-[#16201d] lg:flex xl:w-[260px]">
        {/* Brand */}
        <div className="flex h-[72px] items-center border-b border-white/5 px-5">
          <Link to="/admin" className="group flex items-center gap-2.5">
            <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-[#1f3a34] font-serif text-[15px] text-[#e9d8a6] ring-1 ring-white/10 transition-transform duration-300 group-hover:rotate-3">
              B
              <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-[#e9d8a6] ring-2 ring-[#16201d]" />
            </span>
            <div className="leading-tight">
              <p className="font-serif text-[16px] tracking-tight text-white">
                Boutique
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 text-[9px] uppercase tracking-[0.22em] text-white/40">
                <span className="h-1 w-1 rounded-full bg-[#e9d8a6]" />
                Admin workspace
              </p>
            </div>
          </Link>
        </div>

        {/* Nav links */}
        <nav className="flex-1 overflow-y-auto p-3">
          <p className="mb-2 px-3 text-[9.5px] font-medium uppercase tracking-[0.28em] text-white/30">
            Navigate
          </p>
          <div className="space-y-0.5">
            {links.map((link, i) => (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.path === "/admin"}
                className={linkClass}
              >
                {({ isActive }) => (
                  <>
                    {/* Active indicator bar */}
                    {isActive && (
                      <span className="absolute inset-y-2 left-0 w-[3px] rounded-full bg-[#e9d8a6]" />
                    )}
                    <span
                      className={`text-[14px] transition-colors ${
                        isActive ? "text-[#e9d8a6]" : "text-white/30 group-hover:text-white/60"
                      }`}
                    >
                      {link.icon}
                    </span>
                    <span className="flex-1">{link.name}</span>
                    <span
                      className={`text-[9.5px] italic transition-opacity ${
                        isActive ? "text-[#e9d8a6]/60 opacity-100" : "opacity-0 group-hover:opacity-100"
                      }`}
                    >
                      0{i + 1}
                    </span>
                  </>
                )}
              </NavLink>
            ))}
          </div>
        </nav>

        {/* Bottom: admin user + logout */}
        <div className="border-t border-white/5 p-3">
          <div className="mb-2 flex items-center gap-2.5 rounded-xl bg-white/[0.03] px-3 py-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#e9d8a6]/15 font-serif text-[13px] text-[#e9d8a6] ring-1 ring-[#e9d8a6]/25">
              A
            </span>
            <div className="min-w-0 flex-1 leading-tight">
              <p className="truncate text-[12px] font-medium text-white">
                Administrator
              </p>
              <p className="mt-0.5 text-[9.5px] uppercase tracking-[0.18em] text-white/40">
                Atelier
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="group flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-[12px] font-medium uppercase tracking-[0.18em] text-white/50 transition-colors hover:bg-red-500/10 hover:text-red-300"
          >
            <svg
              className="h-3.5 w-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3h4a3 3 0 0 1 3 3v1" />
            </svg>
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}