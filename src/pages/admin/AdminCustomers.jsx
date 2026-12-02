import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";

const SAGE = "#7c9082";

export default function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchCustomers = async (searchValue = "") => {
    try {
      setLoading(true);
      setError("");
      const response = await api.get("/admin/customers", {
        params: { search: searchValue },
      });
      setCustomers(response.data.customers || []);
    } catch (err) {
      console.error("Fetch customers error:", err);
      setError(err.response?.data?.message || "Unable to load customers.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchCustomers(search.trim());
  };

  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  const formatCurrency = (amount) =>
    Number(amount || 0).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    });

  const initial = (name) =>
    (name || "U").trim().charAt(0).toUpperCase();

  const totalSpent = customers.reduce(
    (sum, c) => sum + Number(c.totalSpent || 0),
    0
  );
  const totalOrders = customers.reduce(
    (sum, c) => sum + Number(c.totalOrders || 0),
    0
  );

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#faf9f4] via-white to-[#f1f6f3] pb-16">
      <div className="pointer-events-none absolute -right-32 -top-32 h-[28rem] w-[28rem] rounded-full bg-[#7c9082]/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -left-32 h-[26rem] w-[26rem] rounded-full bg-[#e9d8a6]/20 blur-3xl" />

      <div className="relative mx-auto max-w-[1480px] px-5 pt-8 sm:px-6 lg:px-8">

        {/* Breadcrumb */}
        <nav className="mb-8 flex items-center gap-2 text-[10.5px] uppercase tracking-[0.22em] text-stone-400">
          <Link to="/admin" className="transition hover:text-[#7c9082]">Admin</Link>
          <span>/</span>
          <span className="text-[#7c9082]">Customers</span>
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
                Administration · Customers
              </p>
            </div>
            <h1 className="mt-3 font-serif text-[40px] leading-[1.05] tracking-tight text-[#2f3a35] sm:text-[48px]">
              Manage customers
              <span className="italic" style={{ color: SAGE }}>.</span>
            </h1>
            <p className="mt-2 text-[14.5px] text-stone-500">
              View and manage your boutique customers.
            </p>
          </div>

          <p className="text-[10.5px] uppercase tracking-[0.22em] text-stone-400">
            {customers.length} {customers.length === 1 ? "customer" : "customers"}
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
              { label: "Customers", value: customers.length, sub: "registered" },
              { label: "Total orders", value: totalOrders, sub: "placed" },
              { label: "Total spent", value: formatCurrency(totalSpent), sub: "lifetime" },
            ].map((card, i) => (
              <div
                key={card.label}
                className="relative overflow-hidden rounded-2xl border border-white bg-white/80 p-5 shadow-[0_20px_50px_-30px_rgba(47,58,53,0.18)] backdrop-blur-sm"
              >
                <div className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-[#7c9082]/30 to-transparent" />
                <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-stone-400">
                  {card.label}
                </p>
                <p
                  className={`mt-2 leading-none text-[#2f3a35] ${
                    i === 2
                      ? "font-serif text-[22px]"
                      : "font-serif text-[28px]"
                  }`}
                >
                  {card.value}
                </p>
                <p className="mt-1 text-[10.5px] italic text-stone-400">
                  {card.sub}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ───── 02 Directory ───── */}
        <section>
          <div className="mb-4 flex items-center gap-3">
            <span className="text-[10.5px] italic text-stone-400">02</span>
            <span className="h-px w-8 bg-stone-200" />
            <span
              className="text-[10.5px] font-medium uppercase tracking-[0.28em]"
              style={{ color: SAGE }}
            >
              Directory · {customers.length}
            </span>
          </div>

          <div className="overflow-hidden rounded-[24px] border border-white bg-white/80 shadow-[0_20px_50px_-30px_rgba(47,58,53,0.18)] backdrop-blur-sm">
            {/* Search bar */}
            <form
              onSubmit={handleSearch}
              className="flex flex-col gap-3 border-b border-stone-100 p-5 sm:flex-row sm:items-center"
            >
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
                  placeholder="Search by customer name or email…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 bg-white py-2.5 pl-10 pr-4 text-[13.5px] text-[#2f3a35] placeholder-stone-400 outline-none transition focus:border-[#7c9082] focus:ring-2 focus:ring-[#7c9082]/15"
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#7c9082] px-5 py-2.5 text-[12.5px] font-medium tracking-wide text-white shadow-[0_10px_24px_-10px_rgba(124,144,130,0.5)] transition-all hover:bg-[#6b7e72] active:scale-[0.99]"
              >
                Search
              </button>

              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  fetchCustomers();
                }}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-stone-200 bg-white px-4 py-2.5 text-[12px] font-medium text-stone-700 transition-colors hover:border-[#7c9082]/40 hover:text-[#7c9082]"
              >
                <svg
                  className="h-3.5 w-3.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v6h6M20 20v-6h-6M4 10a8 8 0 0 1 14.9-3M20 14a8 8 0 0 1-14.9 3" />
                </svg>
                Reset
              </button>
            </form>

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
                  Loading customers
                </p>
              </div>
            ) : customers.length === 0 ? (
              <div className="py-16 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#7c9082]/10 text-[#7c9082]">
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                    <circle cx="12" cy="8" r="4" />
                    <path d="M4 21a8 8 0 0 1 16 0" />
                  </svg>
                </div>
                <p className="mt-3 font-serif text-[18px] text-[#2f3a35]">
                  No customers found
                </p>
                <p className="mt-1 text-[12.5px] text-stone-500">
                  Registered customers will appear here.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left">
                  <thead>
                    <tr className="border-b border-stone-200/70 bg-stone-50/40">
                      {["Customer", "Email", "Joined", "Orders", "Total spent"].map((th) => (
                        <th
                          key={th}
                          className="px-5 py-3 text-[10px] font-medium uppercase tracking-[0.22em] text-stone-500"
                        >
                          {th}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-stone-100">
                    {customers.map((customer, i) => (
                      <tr
                        key={customer.id}
                        className="transition-colors hover:bg-[#faf9f4]/70"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <span
                              className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full font-serif text-[15px]"
                              style={{
                                backgroundColor: "rgba(124,144,130,0.12)",
                                color: SAGE,
                                boxShadow: "inset 0 0 0 1px rgba(124,144,130,0.22)",
                              }}
                            >
                              {initial(customer.name)}
                            </span>
                            <div className="min-w-0">
                              <p className="line-clamp-1 font-serif text-[14.5px] text-[#2f3a35]">
                                {customer.name || "Customer"}
                              </p>
                              <p className="mt-0.5 font-serif italic text-[10px] tracking-wider text-stone-400">
                                #{String(customer.id).padStart(4, "0")}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4 text-[12.5px] text-stone-500">
                          <span className="line-clamp-1">{customer.email}</span>
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-[12.5px] text-stone-500">
                          {formatDate(customer.createdAt)}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.15em]"
                            style={{
                              borderColor: "rgba(124,144,130,0.25)",
                              color: SAGE,
                              backgroundColor: "rgba(124,144,130,0.06)",
                            }}
                          >
                            {customer.totalOrders || 0}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 font-serif text-[14px] text-[#2f3a35]">
                          {formatCurrency(customer.totalSpent)}
                        </td>
                      </tr>
                    ))}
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
            {customers.length} customers · Admin workspace
          </p>
          <span className="h-px flex-1 bg-stone-200" />
        </div>
      </div>
    </div>
  );
}