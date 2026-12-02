import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import { useAlert } from "../../context/AlertContext";

const initialForm = {
  name: "",
  description: "",
  price: "",
  stock: "",
  sku: "",
  categoryId: "",
  images: "",
  sizes: "",
  colors: "",
  isFeatured: false,
  isActive: true,
};

const SAGE = "#7c9082";

export default function AdminProducts() {
  const alert = useAlert();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const [productResponse, categoryResponse] = await Promise.all([
        api.get("/products", { params: { limit: 50 } }),
        api.get("/categories"),
      ]);
      setProducts(productResponse.data.products || []);
      setCategories(categoryResponse.data.categories || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load products and categories."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
  };

  const toArray = (value) =>
    value.split(",").map((item) => item.trim()).filter(Boolean);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.name.trim() || !form.categoryId || !form.price) {
      alert.warning("Please enter the product name, category and price.");
      return;
    }

    const price = Number(form.price);
    const stock = Number(form.stock);

    if (!Number.isFinite(price) || price < 0) {
      alert.warning("Please enter a valid product price.");
      return;
    }

    if (!Number.isInteger(stock) || stock < 0) {
      alert.warning("Stock must be a non-negative whole number.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      price,
      stock,
      sku: form.sku.trim() || null,
      categoryId: Number(form.categoryId),
      images: toArray(form.images),
      sizes: toArray(form.sizes),
      colors: toArray(form.colors),
      isFeatured: form.isFeatured,
      isActive: form.isActive,
    };

    try {
      setSaving(true);
      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
        alert.success("Product updated successfully.", { title: "Saved" });
      } else {
        await api.post("/products", payload);
        alert.success("Product added successfully.", { title: "Created" });
      }
      resetForm();
      await fetchData();
    } catch (err) {
      alert.error(err.response?.data?.message || "Unable to save product.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (product) => {
    setEditingId(product.id);
    setForm({
      name: product.name || "",
      description: product.description || "",
      price: product.price ?? "",
      stock: product.stock ?? 0,
      sku: product.sku || "",
      categoryId: String(product.categoryId || product.category?.id || ""),
      images: (product.images || []).join(", "),
      sizes: (product.sizes || []).join(", "),
      colors: (product.colors || []).join(", "),
      isFeatured: Boolean(product.isFeatured),
      isActive: Boolean(product.isActive),
    });
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeactivate = async (product) => {
    const action = product.isActive ? "deactivate" : "activate";

    const ok = await alert.confirm({
      title: `${action === "deactivate" ? "Deactivate" : "Activate"} "${product.name}"?`,
      message:
        action === "deactivate"
          ? "This product will be hidden from the storefront but not deleted."
          : "This product will be visible again on the storefront.",
      confirmText: action === "deactivate" ? "Deactivate" : "Activate",
      cancelText: "Cancel",
      tone: action === "deactivate" ? "danger" : "default",
    });
    if (!ok) return;

    try {
      setError("");
      if (product.isActive) {
        await api.delete(`/products/${product.id}`);
      } else {
        await api.put(`/products/${product.id}`, { isActive: true });
      }
      alert.success(`Product ${action}d successfully.`, { title: "Saved" });
      await fetchData();
    } catch (err) {
      alert.error(err.response?.data?.message || `Unable to ${action} product.`);
    }
  };

  const formatPrice = (price) =>
    Number(price || 0).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    });

  const filteredProducts = products.filter((product) =>
    `${product.name} ${product.sku || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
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
          <span className="text-[#7c9082]">Products</span>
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
                Administration · Products
              </p>
            </div>
            <h1 className="mt-3 font-serif text-[40px] leading-[1.05] tracking-tight text-[#2f3a35] sm:text-[48px]">
              Manage products
              <span className="italic" style={{ color: SAGE }}>.</span>
            </h1>
            <p className="mt-2 text-[14.5px] text-stone-500">
              Add, edit and manage your boutique products.
            </p>
          </div>

          <p className="text-[10.5px] uppercase tracking-[0.22em] text-stone-400">
            {products.length} {products.length === 1 ? "product" : "products"}
          </p>
        </header>

        {/* Error banner */}
        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200/70 bg-red-50/70 px-4 py-3 text-[13px] text-red-700">
            <svg className="mt-0.5 h-4 w-4 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="10" />
              <path strokeLinecap="round" d="M12 8v4m0 4h.01" />
            </svg>
            <span>{error}</span>
          </div>
        )}

        {/* ───── 01 Form ───── */}
        <section className="mb-6">
          <div className="mb-4 flex items-center gap-3">
            <span className="text-[10.5px] italic text-stone-400">01</span>
            <span className="h-px w-8 bg-stone-200" />
            <span
              className="text-[10.5px] font-medium uppercase tracking-[0.28em]"
              style={{ color: SAGE }}
            >
              {editingId ? "Edit product" : "Add product"}
            </span>
          </div>

          <div className="overflow-hidden rounded-[24px] border border-white bg-white/80 shadow-[0_20px_50px_-30px_rgba(47,58,53,0.18)] backdrop-blur-sm">
            <form onSubmit={handleSubmit} className="space-y-5 p-6 sm:p-7">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {/* Name */}
                <div>
                  <label className="mb-2 block text-[10.5px] font-medium uppercase tracking-[0.22em] text-stone-500">
                    Product name *
                  </label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                    placeholder="Example: Floral Cotton Kurti"
                    className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-[13.5px] text-[#2f3a35] placeholder-stone-400 outline-none transition focus:border-[#7c9082] focus:ring-2 focus:ring-[#7c9082]/15"
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="mb-2 block text-[10.5px] font-medium uppercase tracking-[0.22em] text-stone-500">
                    Category *
                  </label>
                  <select
                    name="categoryId"
                    value={form.categoryId}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-[13.5px] text-[#2f3a35] outline-none transition focus:border-[#7c9082] focus:ring-2 focus:ring-[#7c9082]/15"
                  >
                    <option value="">Select category</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Price */}
                <div>
                  <label className="mb-2 block text-[10.5px] font-medium uppercase tracking-[0.22em] text-stone-500">
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    name="price"
                    value={form.price}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                    required
                    placeholder="1299"
                    className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-[13.5px] text-[#2f3a35] placeholder-stone-400 outline-none transition focus:border-[#7c9082] focus:ring-2 focus:ring-[#7c9082]/15"
                  />
                </div>

                {/* Stock */}
                <div>
                  <label className="mb-2 block text-[10.5px] font-medium uppercase tracking-[0.22em] text-stone-500">
                    Stock *
                  </label>
                  <input
                    type="number"
                    name="stock"
                    value={form.stock}
                    onChange={handleChange}
                    min="0"
                    step="1"
                    required
                    placeholder="20"
                    className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-[13.5px] text-[#2f3a35] placeholder-stone-400 outline-none transition focus:border-[#7c9082] focus:ring-2 focus:ring-[#7c9082]/15"
                  />
                </div>

                {/* SKU */}
                <div>
                  <label className="mb-2 block text-[10.5px] font-medium uppercase tracking-[0.22em] text-stone-500">
                    SKU
                  </label>
                  <input
                    name="sku"
                    value={form.sku}
                    onChange={handleChange}
                    placeholder="KURTI-101"
                    className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-[13.5px] text-[#2f3a35] placeholder-stone-400 outline-none transition focus:border-[#7c9082] focus:ring-2 focus:ring-[#7c9082]/15"
                  />
                </div>

                {/* Sizes */}
                <div>
                  <label className="mb-2 block text-[10.5px] font-medium uppercase tracking-[0.22em] text-stone-500">
                    Sizes
                    <span className="ml-1.5 text-[9.5px] font-normal normal-case tracking-normal italic text-stone-400">
                      comma separated
                    </span>
                  </label>
                  <input
                    name="sizes"
                    value={form.sizes}
                    onChange={handleChange}
                    placeholder="S, M, L, XL"
                    className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-[13.5px] text-[#2f3a35] placeholder-stone-400 outline-none transition focus:border-[#7c9082] focus:ring-2 focus:ring-[#7c9082]/15"
                  />
                </div>

                {/* Colors */}
                <div className="md:col-span-2">
                  <label className="mb-2 block text-[10.5px] font-medium uppercase tracking-[0.22em] text-stone-500">
                    Colours
                    <span className="ml-1.5 text-[9.5px] font-normal normal-case tracking-normal italic text-stone-400">
                      comma separated
                    </span>
                  </label>
                  <input
                    name="colors"
                    value={form.colors}
                    onChange={handleChange}
                    placeholder="Red, Blue, Green"
                    className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-[13.5px] text-[#2f3a35] placeholder-stone-400 outline-none transition focus:border-[#7c9082] focus:ring-2 focus:ring-[#7c9082]/15"
                  />
                </div>

                {/* Images */}
                <div className="md:col-span-2">
                  <label className="mb-2 block text-[10.5px] font-medium uppercase tracking-[0.22em] text-stone-500">
                    Image URLs
                    <span className="ml-1.5 text-[9.5px] font-normal normal-case tracking-normal italic text-stone-400">
                      comma separated
                    </span>
                  </label>
                  <textarea
                    name="images"
                    value={form.images}
                    onChange={handleChange}
                    rows="3"
                    placeholder="Paste Cloudinary image URLs, separated by commas"
                    className="w-full resize-none rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-[13.5px] text-[#2f3a35] placeholder-stone-400 outline-none transition focus:border-[#7c9082] focus:ring-2 focus:ring-[#7c9082]/15"
                  />
                  <p className="mt-1 text-[10.5px] italic text-stone-400">
                    Use secure Cloudinary URLs from your existing upload API.
                  </p>
                </div>

                {/* Description */}
                <div className="md:col-span-2">
                  <label className="mb-2 block text-[10.5px] font-medium uppercase tracking-[0.22em] text-stone-500">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows="4"
                    placeholder="Describe the product…"
                    className="w-full resize-none rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-[13.5px] text-[#2f3a35] placeholder-stone-400 outline-none transition focus:border-[#7c9082] focus:ring-2 focus:ring-[#7c9082]/15"
                  />
                </div>
              </div>

              {/* Checkboxes */}
              <div className="flex flex-wrap gap-6 border-t border-stone-100 pt-5">
                <label className="flex cursor-pointer items-center gap-2 text-[13px] text-stone-600">
                  <span className="relative flex h-4 w-4 items-center justify-center">
                    <input
                      type="checkbox"
                      name="isFeatured"
                      checked={form.isFeatured}
                      onChange={handleChange}
                      className="peer h-4 w-4 cursor-pointer appearance-none rounded border border-stone-300 bg-white transition checked:border-[#7c9082] checked:bg-[#7c9082] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7c9082]/30"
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
                  Featured product
                </label>

                <label className="flex cursor-pointer items-center gap-2 text-[13px] text-stone-600">
                  <span className="relative flex h-4 w-4 items-center justify-center">
                    <input
                      type="checkbox"
                      name="isActive"
                      checked={form.isActive}
                      onChange={handleChange}
                      className="peer h-4 w-4 cursor-pointer appearance-none rounded border border-stone-300 bg-white transition checked:border-[#7c9082] checked:bg-[#7c9082] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7c9082]/30"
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
                  Active product
                </label>
              </div>

              {/* Buttons */}
              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#7c9082] px-6 py-2.5 text-[12.5px] font-medium tracking-wide text-white shadow-[0_10px_24px_-10px_rgba(124,144,130,0.5)] transition-all hover:bg-[#6b7e72] active:scale-[0.99] disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      Saving…
                    </>
                  ) : editingId ? (
                    "Update product"
                  ) : (
                    "Add product"
                  )}
                </button>

                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="rounded-full border border-stone-200 bg-white px-6 py-2.5 text-[12.5px] font-medium text-stone-700 transition-colors hover:border-stone-400 hover:text-[#2f3a35]"
                  >
                    Cancel edit
                  </button>
                )}
              </div>
            </form>
          </div>
        </section>

        {/* ───── 02 Product list ───── */}
        <section>
          <div className="mb-4 flex items-center gap-3">
            <span className="text-[10.5px] italic text-stone-400">02</span>
            <span className="h-px w-8 bg-stone-200" />
            <span
              className="text-[10.5px] font-medium uppercase tracking-[0.28em]"
              style={{ color: SAGE }}
            >
              All products · {filteredProducts.length}
            </span>
          </div>

          <div className="overflow-hidden rounded-[24px] border border-white bg-white/80 shadow-[0_20px_50px_-30px_rgba(47,58,53,0.18)] backdrop-blur-sm">
            {/* Filter bar */}
            <div className="flex flex-col gap-3 border-b border-stone-100 p-5 sm:flex-row sm:items-center">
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
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search products…"
                  className="w-full rounded-xl border border-stone-200 bg-white py-2.5 pl-10 pr-4 text-[13.5px] text-[#2f3a35] placeholder-stone-400 outline-none transition focus:border-[#7c9082] focus:ring-2 focus:ring-[#7c9082]/15"
                />
              </div>

              <button
                onClick={fetchData}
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
                Refresh
              </button>
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center gap-3 py-16">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-stone-200 border-t-[#7c9082]" />
                <p className="text-[10.5px] uppercase tracking-[0.28em] text-stone-400">
                  Loading products
                </p>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="py-16 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#7c9082]/10 text-[#7c9082]">
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                </div>
                <p className="mt-3 font-serif text-[18px] text-[#2f3a35]">
                  No products found
                </p>
                <p className="mt-1 text-[12.5px] text-stone-500">
                  Try a different search.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] text-left">
                  <thead>
                    <tr className="border-b border-stone-200/70 bg-stone-50/40">
                      {["Product", "Category", "Price", "Stock", "Status", "Actions"].map((th) => (
                        <th
                          key={th}
                          className="px-4 py-3 text-[10px] font-medium uppercase tracking-[0.22em] text-stone-500"
                        >
                          {th}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-stone-100">
                    {filteredProducts.map((product) => (
                      <tr key={product.id} className="transition-colors hover:bg-[#faf9f4]/70">
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            {product.images?.[0] ? (
                              <img
                                src={product.images[0]}
                                alt={product.name}
                                className="h-14 w-14 rounded-2xl border border-stone-100 object-cover"
                              />
                            ) : (
                              <div className="grid h-14 w-14 place-items-center rounded-2xl border border-stone-100 bg-[#eef4ee] text-[20px]">
                                👗
                              </div>
                            )}

                            <div className="min-w-0">
                              <p className="line-clamp-1 font-serif text-[14.5px] text-[#2f3a35]">
                                {product.name}
                              </p>
                              <p className="mt-0.5 text-[10px] uppercase tracking-[0.15em] text-stone-400">
                                {product.sku || "No SKU"}
                              </p>
                              {product.isFeatured && (
                                <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[9px] font-medium uppercase tracking-[0.15em] text-amber-700 ring-1 ring-amber-200/70">
                                  ★ Featured
                                </span>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-4 text-[12.5px] text-stone-500">
                          {product.category?.name || "—"}
                        </td>

                        <td className="px-4 py-4 font-serif text-[14px] text-[#2f3a35]">
                          {formatPrice(product.price)}
                        </td>

                        <td className="px-4 py-4 text-[12.5px]">
                          <span
                            className={
                              product.stock > 0
                                ? "text-[#2f3a35]"
                                : "text-red-600"
                            }
                          >
                            {product.stock}
                          </span>
                        </td>

                        <td className="px-4 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-medium uppercase tracking-[0.16em] ${
                              product.isActive
                                ? "border-emerald-200/70 bg-emerald-50 text-emerald-800"
                                : "border-stone-200 bg-stone-100 text-stone-700"
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                product.isActive ? "bg-emerald-500" : "bg-stone-400"
                              }`}
                            />
                            {product.isActive ? "Active" : "Inactive"}
                          </span>
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex flex-col items-start gap-1.5">
                            <button
                              onClick={() => handleEdit(product)}
                              className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#7c9082] transition-colors hover:text-[#5f7468]"
                            >
                              Edit
                            </button>

                            <button
                              onClick={() => handleDeactivate(product)}
                              className={`text-[11px] font-medium uppercase tracking-[0.18em] transition-colors ${
                                product.isActive
                                  ? "text-red-500 hover:text-red-600"
                                  : "text-[#7c9082] hover:text-[#5f7468]"
                              }`}
                            >
                              {product.isActive ? "Deactivate" : "Activate"}
                            </button>
                          </div>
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
            {filteredProducts.length} products · Admin workspace
          </p>
          <span className="h-px flex-1 bg-stone-200" />
        </div>
      </div>
    </div>
  );
}