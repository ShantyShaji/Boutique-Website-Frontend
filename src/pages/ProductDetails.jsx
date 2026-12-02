import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../services/api";
import { useCart } from "../context/CartContext";
import { useAlert } from "../context/AlertContext";        // ← add

function ProductDetails() {
  const { id } = useParams();
  const { refreshCart } = useCart();
  const alert = useAlert();                                // ← add

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await api.get(`/products/${id}`);
        setProduct(response.data.product);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load product.");
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const addToCart = async () => {
    if (product.sizes?.length && !selectedSize) {
      alert.warning("Please select a size.");                // ← changed
      return;
    }
    if (product.colors?.length && !selectedColor) {
      alert.warning("Please select a colour.");              // ← changed
      return;
    }

    setAdding(true);
    try {
      await api.post("/cart/items", {
        productId: product.id,
        quantity,
        selectedSize,
        selectedColor,
      });
      await refreshCart();
      alert.success("Product added to cart!", {              // ← changed
        title: "In your bag",
      });
    } catch (error) {
      alert.error(                                           // ← changed
        error.response?.data?.message || "Unable to add product to cart."
      );
    } finally {
      setAdding(false);
    }
  };

  /* Loading */
  if (loading)
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f3ee]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-stone-300 border-t-[#1f3a34]" />
          <p className="text-[11px] uppercase tracking-[0.28em] text-stone-500">Loading</p>
        </div>
      </div>
    );

  /* Error */
  if (error)
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f3ee] px-6">
        <div role="alert" className="max-w-md rounded-2xl border border-red-200/70 bg-red-50/70 px-5 py-4 text-center text-sm text-red-700">
          {error}
        </div>
      </div>
    );

  if (!product)
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f3ee]">
        <p className="text-sm text-stone-500">Product not found.</p>
      </div>
    );

  const images = product.images || [];
  const inStock = product.stock > 0;
  const categoryName = product.category?.name || "Collection";
  const productCode = product.id?.toString().slice(-3).padStart(3, "0");

  return (
    <div className="min-h-screen bg-[#f5f3ee] pb-24 lg:pb-0">
      <div className="mx-auto max-w-[1480px] px-5 pt-8 sm:px-10">

        {/* ───── Breadcrumb ───── */}
        <nav className="mb-8 flex items-center gap-2 text-[10.5px] uppercase tracking-[0.22em] text-stone-400">
          <Link to="/" className="transition hover:text-[#1f3a34]">Home</Link>
          <span>/</span>
          <Link to="/products" className="transition hover:text-[#1f3a34]">Shop</Link>
          <span>/</span>
          <span className="text-[#1f3a34]/80">{categoryName}</span>
        </nav>

        {/* ═══════════════════════════════════════════
            HERO — wide image + floating details card
        ═══════════════════════════════════════════ */}
        <div className="relative grid gap-8 lg:grid-cols-12">

          {/* Wide image canvas */}
          <div className="relative lg:col-span-8">
            <div className="relative overflow-hidden rounded-[36px] border border-[#eae5db] bg-[#e6ece7] shadow-[0_24px_80px_-40px_rgba(22,32,29,0.35)]">
              <div className="aspect-[4/5] w-full sm:aspect-[3/4] lg:aspect-[16/13]">
                {images.length > 0 ? (
                  <img
                    src={images[activeImage]}
                    alt={product.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="grid h-full w-full place-items-center text-sm text-stone-400">
                    No image available
                  </div>
                )}
              </div>

              {/* Top-left: featured pill */}
              {product.isFeatured && (
                <span className="absolute left-6 top-6 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#1f3a34] shadow-sm backdrop-blur">
                  <span className="h-1 w-1 rounded-full bg-[#1f3a34]" />
                  Featured piece
                </span>
              )}

              {/* Top-right: page number */}
              <span className="absolute right-6 top-6 text-[10px] italic text-[#16201d]/50">
                Fig. {productCode}
              </span>

              {/* Bottom-left: thumbnail strip */}
              {images.length > 1 && (
                <div className="absolute bottom-6 left-6 flex gap-2 rounded-2xl bg-white/85 p-2 shadow-sm backdrop-blur-md">
                  {images.slice(0, 4).map((img, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setActiveImage(i)}
                      aria-label={`View image ${i + 1}`}
                      className={`relative h-14 w-12 overflow-hidden rounded-xl border transition-all duration-300 ${
                        activeImage === i
                          ? "border-[#1f3a34] ring-2 ring-[#1f3a34]/20"
                          : "border-transparent opacity-60 hover:opacity-100"
                      }`}
                    >
                      <img src={img} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}

              {/* Bottom-right: image counter */}
              {images.length > 1 && (
                <span className="absolute bottom-6 right-6 rounded-full bg-[#16201d]/85 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.22em] text-white backdrop-blur">
                  {activeImage + 1} / {images.length}
                </span>
              )}
            </div>
          </div>

          {/* Floating details card (overlaps image on lg) */}
          <div className="relative z-10 lg:col-span-4 lg:-ml-20 lg:mt-16">
            <div className="relative rounded-[32px] border border-[#eae5db] bg-[#fbfaf6] p-7 shadow-[0_30px_80px_-30px_rgba(22,32,29,0.25)] sm:p-9">
              <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#1f3a34]/30 to-transparent" />

              {/* eyebrow */}
              <div className="flex items-center gap-3">
                <span className="text-[10.5px] font-medium uppercase tracking-[0.28em] text-[#1f3a34]/70">
                  {categoryName}
                </span>
                <span className="h-px flex-1 bg-[#eae5db]" />
                <span className="text-[10.5px] italic text-stone-400">—</span>
              </div>

              {/* Title */}
              <h1 className="mt-4 font-serif text-[32px] leading-[1.06] tracking-tight text-[#16201d] sm:text-[36px]">
                {product.name}
              </h1>

              {/* Price row */}
              <div className="mt-3 flex items-baseline gap-3">
                <p className="font-serif text-[28px] leading-none text-[#16201d]">
                  ₹{Number(product.price).toLocaleString("en-IN")}
                </p>
                {inStock ? (
                  <span className="inline-flex items-center gap-1.5 text-[10.5px] font-medium uppercase tracking-[0.18em] text-[#1f3a34]">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_0_3px_rgba(16,185,129,0.15)]" />
                    In stock
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-[10.5px] font-medium uppercase tracking-[0.18em] text-red-600">
                    <span className="h-1.5 w-1.5 rounded-full bg-red-500 shadow-[0_0_0_3px_rgba(239,68,68,0.15)]" />
                    Sold out
                  </span>
                )}
              </div>

              {/* Size */}
              {product.sizes?.length > 0 && (
                <div className="mt-6">
                  <div className="mb-2.5 flex items-center justify-between">
                    <p className="text-[10.5px] font-medium uppercase tracking-[0.22em] text-stone-500">Size</p>
                    <span className="text-[10px] italic text-stone-400">
                      {selectedSize || "—"}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {product.sizes.map((size) => {
                      const active = selectedSize === size;
                      return (
                        <button
                          key={size}
                          type="button"
                          onClick={() => setSelectedSize(size)}
                          className={`h-9 min-w-[2.75rem] rounded-full border px-3 text-[12.5px] font-medium transition-all duration-200 ${
                            active
                              ? "border-[#1f3a34] bg-[#1f3a34] text-white shadow-sm shadow-[#1f3a34]/25"
                              : "border-[#eae5db] bg-transparent text-stone-700 hover:border-[#1f3a34]/40 hover:text-[#1f3a34]"
                          }`}
                        >
                          {size}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Colour */}
              {product.colors?.length > 0 && (
                <div className="mt-5">
                  <div className="mb-2.5 flex items-center justify-between">
                    <p className="text-[10.5px] font-medium uppercase tracking-[0.22em] text-stone-500">Colour</p>
                    <span className="text-[10px] italic text-stone-400">
                      {selectedColor || "—"}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {product.colors.map((color) => {
                      const active = selectedColor === color;
                      return (
                        <button
                          key={color}
                          type="button"
                          onClick={() => setSelectedColor(color)}
                          className={`h-9 rounded-full border px-3 text-[12.5px] font-medium transition-all duration-200 ${
                            active
                              ? "border-[#1f3a34] bg-[#1f3a34] text-white shadow-sm shadow-[#1f3a34]/25"
                              : "border-[#eae5db] bg-transparent text-stone-700 hover:border-[#1f3a34]/40 hover:text-[#1f3a34]"
                          }`}
                        >
                          {color}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Quantity + stock */}
              <div className="mt-5 flex items-center justify-between">
                <div>
                  <p className="mb-2 text-[10.5px] font-medium uppercase tracking-[0.22em] text-stone-500">
                    Qty
                  </p>
                  <div className="inline-flex items-center gap-0.5 rounded-full border border-[#eae5db] bg-white p-1">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1}
                      className="flex h-7 w-7 items-center justify-center rounded-full text-[#16201d] transition hover:bg-[#e6ece7] disabled:cursor-not-allowed disabled:opacity-40"
                      aria-label="Decrease quantity"
                    >
                      <svg className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" d="M5 12h14" />
                      </svg>
                    </button>
                    <span className="min-w-[1.75rem] text-center text-[13.5px] font-medium text-[#16201d]">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                      disabled={quantity >= product.stock}
                      className="flex h-7 w-7 items-center justify-center rounded-full text-[#16201d] transition hover:bg-[#e6ece7] disabled:cursor-not-allowed disabled:opacity-40"
                      aria-label="Increase quantity"
                    >
                      <svg className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" d="M12 5v14M5 12h14" />
                      </svg>
                    </button>
                  </div>
                </div>
                {inStock && (
                  <p className="text-[10px] uppercase tracking-[0.18em] text-stone-400">
                    {product.stock} left
                  </p>
                )}
              </div>

              {/* CTA */}
              <button
                type="button"
                onClick={addToCart}
                disabled={!inStock || adding}
                className="group mt-6 flex w-full items-center justify-center gap-2.5 rounded-full bg-[#1f3a34] py-3.5 text-[14px] font-medium tracking-wide text-white shadow-[0_14px_30px_-12px_rgba(31,58,52,0.5)] transition-all duration-300 hover:bg-[#16201d] hover:shadow-[0_18px_40px_-12px_rgba(31,58,52,0.55)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1f3a34]/25 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {!inStock ? (
                  "Sold out"
                ) : adding ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Adding…
                  </>
                ) : (
                  <>
                    Add to cart
                    <svg className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </>
                )}
              </button>

              {/* small helper line */}
              <p className="mt-3 text-center text-[10.5px] italic text-stone-400">
                Free shipping over ₹2,000 · 7-day returns
              </p>
            </div>
          </div>
        </div>

        {/* ═══════════════════════════════════════════
            STORY SECTION — 3-column editorial spread
        ═══════════════════════════════════════════ */}
        <section className="mt-20 grid gap-10 lg:grid-cols-3 lg:gap-16">
          {/* 01 — Description */}
          <article>
            <div className="flex items-center gap-3">
              <span className="text-[10.5px] italic text-stone-400">01</span>
              <span className="h-px flex-1 bg-[#eae5db]" />
              <span className="text-[10.5px] font-medium uppercase tracking-[0.28em] text-[#1f3a34]/70">
                The piece
              </span>
            </div>
            <h3 className="mt-4 font-serif text-[22px] leading-[1.2] tracking-tight text-[#16201d]">
              Crafted to be{" "}
              <span className="italic text-[#1f3a34]/80">worn</span> for years.
            </h3>
            <p className="mt-3 text-[14.5px] leading-relaxed text-stone-500">
              {product.description ||
                "A considered piece from our latest collection — designed with quiet details and made to move with you through the season."}
            </p>
          </article>

          {/* 02 — Details */}
          <article>
            <div className="flex items-center gap-3">
              <span className="text-[10.5px] italic text-stone-400">02</span>
              <span className="h-px flex-1 bg-[#eae5db]" />
              <span className="text-[10.5px] font-medium uppercase tracking-[0.28em] text-[#1f3a34]/70">
                The details
              </span>
            </div>
            <ul className="mt-4 space-y-2.5 text-[14px] text-stone-600">
              <li className="flex items-center justify-between border-b border-[#eae5db]/70 pb-2.5">
                <span className="text-stone-500">Category</span>
                <span className="font-medium text-[#16201d]">{categoryName}</span>
              </li>
              {product.sizes?.length > 0 && (
                <li className="flex items-center justify-between border-b border-[#eae5db]/70 pb-2.5">
                  <span className="text-stone-500">Sizes</span>
                  <span className="font-medium text-[#16201d]">{product.sizes.join(" · ")}</span>
                </li>
              )}
              {product.colors?.length > 0 && (
                <li className="flex items-center justify-between border-b border-[#eae5db]/70 pb-2.5">
                  <span className="text-stone-500">Colours</span>
                  <span className="font-medium text-[#16201d]">{product.colors.join(" · ")}</span>
                </li>
              )}
              <li className="flex items-center justify-between">
                <span className="text-stone-500">Reference</span>
                <span className="font-serif italic text-[#16201d]">No. {productCode}</span>
              </li>
            </ul>
          </article>

          {/* 03 — Care & shipping */}
          <article>
            <div className="flex items-center gap-3">
              <span className="text-[10.5px] italic text-stone-400">03</span>
              <span className="h-px flex-1 bg-[#eae5db]" />
              <span className="text-[10.5px] font-medium uppercase tracking-[0.28em] text-[#1f3a34]/70">
                The promise
              </span>
            </div>
            <ul className="mt-4 space-y-4 text-[14px]">
              {[
                { title: "Free shipping", body: "On all orders above ₹2,000, delivered in 3–5 days." },
                { title: "Easy returns", body: "Within 7 days of delivery, in original packaging." },
                { title: "Secure checkout", body: "Encrypted payments through trusted partners." },
              ].map((item) => (
                <li key={item.title} className="flex gap-3">
                  <span className="mt-1 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-[#1f3a34]/8 text-[#1f3a34]">
                    <svg className="h-2.5 w-2.5" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                  <div>
                    <p className="font-medium text-[#16201d]">{item.title}</p>
                    <p className="mt-0.5 text-[12.5px] leading-relaxed text-stone-500">{item.body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </article>
        </section>

        {/* Editorial closing line */}
        <div className="mt-20 flex items-center gap-4">
          <span className="h-px flex-1 bg-[#eae5db]" />
          <p className="text-[10.5px] uppercase tracking-[0.28em] text-stone-400">
            End of piece · {productCode}
          </p>
          <span className="h-px flex-1 bg-[#eae5db]" />
        </div>
      </div>

      {/* ═══════════════════════════════════════════
          Sticky add-to-cart bar (mobile only)
      ═══════════════════════════════════════════ */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#eae5db] bg-[#fbfaf6]/95 px-4 py-3 shadow-[0_-8px_30px_-10px_rgba(22,32,29,0.15)] backdrop-blur-md lg:hidden">
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="line-clamp-1 text-[13px] font-medium text-[#16201d]">{product.name}</p>
            <p className="text-[12px] text-stone-500">
              ₹{Number(product.price).toLocaleString("en-IN")}
            </p>
          </div>
          <button
            type="button"
            onClick={addToCart}
            disabled={!inStock || adding}
            className="flex-shrink-0 rounded-full bg-[#1f3a34] px-5 py-2.5 text-[13px] font-medium text-white transition hover:bg-[#16201d] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {!inStock ? "Sold out" : adding ? "Adding…" : "Add to cart"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProductDetails;