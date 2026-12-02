import { useEffect, useState } from "react";
import api from "../services/api";
import { Link } from "react-router-dom";

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get("/categories");
        setCategories(response.data.categories || []);
      } catch (error) {
        console.error("Category loading error:", error);
      }
    };

    fetchCategories();
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const params = {};

        if (search.trim()) {
          params.search = search.trim();
        }

        if (categoryId) {
          params.categoryId = categoryId;
        }

        const response = await api.get("/products", { params });

        setProducts(response.data.products || []);
      } catch (error) {
        console.error("Product loading error:", error);
        setError("Unable to load products. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(fetchProducts, 300);

    return () => clearTimeout(timer);
  }, [search, categoryId]);

  const chipClass = (active) =>
    `flex-shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f3a34]/40 ${
      active
        ? "border-[#1f3a34] bg-[#1f3a34] text-white shadow-sm"
        : "border-stone-200 bg-white text-stone-600 hover:-translate-y-0.5 hover:border-stone-300 hover:bg-stone-50 hover:text-[#16201d] hover:shadow-sm"
    }`;

  return (
    <div className="min-h-screen bg-[#f8f8f5]">
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-6 lg:py-20">

        {/* ── Header ── */}
        <header className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-white px-3 py-1 text-[11px] font-medium uppercase tracking-[0.15em] text-stone-500">
              <span className="h-1.5 w-1.5 rounded-full bg-[#1f3a34]" />
              Curated collection
            </span>
            <h1 className="mt-4 font-serif text-4xl leading-[1.1] tracking-tight text-[#16201d] sm:text-5xl lg:text-[56px]">
              The collection
            </h1>
            <p className="mt-3 max-w-md text-[15px] leading-relaxed text-stone-500">
              Outfits chosen with care. Search by name or browse by category.
            </p>
          </div>

          <div className="relative w-full md:max-w-sm">
            <svg
              className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-stone-400"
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
              placeholder="Search products"
              aria-label="Search products"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-full border border-stone-200 bg-white py-3.5 pl-12 pr-4 text-[15px] text-[#16201d] placeholder-stone-400 shadow-sm outline-none transition focus:border-[#1f3a34] focus:ring-4 focus:ring-[#1f3a34]/10"
            />
          </div>
        </header>

        {/* ── Categories ── */}
        <section
          id="categories"
          className="-mx-5 mt-10 flex scroll-mt-32 gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <button type="button" onClick={() => setCategoryId("")} className={chipClass(categoryId === "")}>
            All
          </button>
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => setCategoryId(String(category.id))}
              className={chipClass(String(category.id) === String(categoryId))}
            >
              {category.name}
            </button>
          ))}
        </section>

        {/* ── Content ── */}
        <div className="mt-10">
          {loading ? (
            <div className="flex flex-col items-center justify-center gap-3 py-28">
              <div className="h-9 w-9 animate-spin rounded-full border-2 border-stone-200 border-t-[#1f3a34]" />
              <p className="text-sm text-stone-500">Loading products…</p>
            </div>
          ) : error ? (
            <div
              role="alert"
              className="mx-auto max-w-md rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-center text-sm text-red-700"
            >
              {error}
            </div>
          ) : products.length === 0 ? (
            <div className="mx-auto max-w-sm py-24 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#e6ece7]">
                <svg className="h-6 w-6 text-[#1f3a34]" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z" />
                </svg>
              </div>
              <p className="font-serif text-2xl text-[#16201d]">Nothing matches yet</p>
              <p className="mt-2 text-sm text-stone-500">
                Try a different search or choose another category.
              </p>
              {(search || categoryId) && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setCategoryId("");
                  }}
                  className="mt-5 rounded-full border border-stone-300 px-5 py-2.5 text-sm font-medium text-[#16201d] transition hover:bg-[#16201d] hover:text-white"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <section className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <article key={product.id} className="group">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] bg-[#e6ece7] shadow-sm ring-1 ring-black/[0.02] transition-all duration-500 group-hover:shadow-xl group-hover:shadow-[#1f3a34]/10">
                    {product.images?.length > 0 ? (
                      <Link to={`/products/${product.id}`} aria-label={product.name}>
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          loading="lazy"
                          className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06] ${
                            product.stock === 0 ? "opacity-70 grayscale-[30%]" : ""
                          }`}
                        />
                      </Link>
                    ) : (
                      <div className="grid h-full w-full place-items-center text-sm text-stone-400">
                        Image unavailable
                      </div>
                    )}

                    {/* soft gradient overlay for badge legibility */}
                    <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/[0.06] to-transparent" />

                    {product.isFeatured && (
                      <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#1f3a34] shadow-sm backdrop-blur">
                        <span className="h-1 w-1 rounded-full bg-[#1f3a34]" />
                        Featured
                      </span>
                    )}

                    {product.stock === 0 && (
                      <span className="absolute right-4 top-4 rounded-full bg-[#16201d]/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white backdrop-blur">
                        Sold out
                      </span>
                    )}

                    {/* quick view CTA on hover */}
                    {product.stock > 0 && (
                      <Link
                        to={`/products/${product.id}`}
                        className="absolute bottom-4 left-1/2 -translate-x-1/2 translate-y-3 rounded-full bg-white/95 px-5 py-2 text-xs font-semibold uppercase tracking-wider text-[#16201d] opacity-0 shadow-lg backdrop-blur transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100"
                      >
                        Quick view
                      </Link>
                    )}
                  </div>

                  <div className="mt-5 flex items-start justify-between gap-4 px-1">
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium uppercase tracking-[0.15em] text-stone-400">
                        {product.category?.name || "Uncategorized"}
                      </p>
                      <Link to={`/products/${product.id}`}>
                        <h2 className="mt-1 line-clamp-1 text-lg font-medium text-[#16201d] transition-colors group-hover:text-[#1f3a34]">
                          {product.name}
                        </h2>
                      </Link>
                      <p
                        className={`mt-2 inline-flex items-center gap-1.5 text-xs font-medium ${
                          product.stock > 0 ? "text-[#1f3a34]" : "text-red-600"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            product.stock > 0
                              ? "bg-emerald-500 shadow-[0_0_0_3px_rgba(16,185,129,0.15)]"
                              : "bg-red-500 shadow-[0_0_0_3px_rgba(239,68,68,0.15)]"
                          }`}
                        />
                        {product.stock > 0 ? "In stock" : "Out of stock"}
                      </p>
                    </div>

                    <p className="flex-shrink-0 font-serif text-xl text-[#16201d]">
                      ₹{Number(product.price).toLocaleString("en-IN")}
                    </p>
                  </div>
                </article>
              ))}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}