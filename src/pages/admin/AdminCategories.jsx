import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import { useAlert } from "../../context/AlertContext";

const initialForm = {
  name: "",
  description: "",
  image: "",
  isActive: true,
};

const SAGE = "#7c9082";

export default function AdminCategories() {
  const alert = useAlert();

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const response = await api.get("/categories/admin/all");
      setCategories(response.data.categories || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load categories.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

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
    setImageFile(null);
    setImagePreview("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.name.trim()) {
      alert.warning("Please enter a category name.");
      return;
    }

    try {
      setSaving(true);

      let imageUrl = form.image || null;

      if (imageFile) {
        const formData = new FormData();
        formData.append("images", imageFile);

        const uploadResponse = await api.post("/upload/products", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });

        const uploadedImage =
          uploadResponse.data.images?.[0] ||
          uploadResponse.data.uploadedImages?.[0] ||
          uploadResponse.data.image ||
          uploadResponse.data;

        imageUrl =
          typeof uploadedImage === "string" ? uploadedImage : uploadedImage?.url;

        if (!imageUrl) {
          throw new Error("Image upload did not return an image URL.");
        }
      }

      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        image: imageUrl,
        isActive: form.isActive,
      };

      if (editingId) {
        await api.put(`/categories/${editingId}`, payload);
        alert.success("Category updated successfully.", { title: "Saved" });
      } else {
        await api.post("/categories", payload);
        alert.success("Category created successfully.", { title: "Created" });
      }

      resetForm();
      await fetchCategories();
    } catch (err) {
      alert.error(
        err.response?.data?.message ||
          err.message ||
          "Unable to save category."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (category) => {
    setEditingId(category.id);
    setForm({
      name: category.name || "",
      description: category.description || "",
      image: category.image || "",
      isActive: Boolean(category.isActive),
    });
    setImageFile(null);
    setImagePreview(category.image || "");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleToggleStatus = async (category) => {
    const action = category.isActive ? "deactivate" : "activate";

    const ok = await alert.confirm({
      title: `${action === "deactivate" ? "Deactivate" : "Activate"} "${category.name}"?`,
      message:
        action === "deactivate"
          ? "This category will be hidden but its products remain."
          : "This category will be visible again on the storefront.",
      confirmText: action === "deactivate" ? "Deactivate" : "Activate",
      cancelText: "Cancel",
      tone: action === "deactivate" ? "danger" : "default",
    });
    if (!ok) return;

    try {
      setError("");
      await api.put(`/categories/${category.id}`, {
        isActive: !category.isActive,
      });
      alert.success(`Category ${action}d successfully.`, { title: "Saved" });
      await fetchCategories();
    } catch (err) {
      alert.error(
        err.response?.data?.message || `Unable to ${action} category.`
      );
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert.warning("Please select a valid image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert.warning("Image size must be less than 5 MB.");
      return;
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setError("");
  };

  const filteredCategories = categories.filter((category) =>
    category.name.toLowerCase().includes(search.toLowerCase())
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
          <span className="text-[#7c9082]">Categories</span>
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
                Administration · Categories
              </p>
            </div>
            <h1 className="mt-3 font-serif text-[40px] leading-[1.05] tracking-tight text-[#2f3a35] sm:text-[48px]">
              Manage categories
              <span className="italic" style={{ color: SAGE }}>.</span>
            </h1>
            <p className="mt-2 text-[14.5px] text-stone-500">
              Organize your boutique products into categories.
            </p>
          </div>

          <p className="text-[10.5px] uppercase tracking-[0.22em] text-stone-400">
            {categories.length} {categories.length === 1 ? "category" : "categories"}
          </p>
        </header>

        {/* Error banner (only for load errors) */}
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
              {editingId ? "Edit category" : "Add category"}
            </span>
          </div>

          <div className="overflow-hidden rounded-[24px] border border-white bg-white/80 shadow-[0_20px_50px_-30px_rgba(47,58,53,0.18)] backdrop-blur-sm">
            <form onSubmit={handleSubmit} className="space-y-5 p-6 sm:p-7">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {/* Name */}
                <div>
                  <label className="mb-2 block text-[10.5px] font-medium uppercase tracking-[0.22em] text-stone-500">
                    Category name *
                  </label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                    placeholder="Example: Sarees"
                    className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-[13.5px] text-[#2f3a35] placeholder-stone-400 outline-none transition focus:border-[#7c9082] focus:ring-2 focus:ring-[#7c9082]/15"
                  />
                </div>

                {/* Image upload */}
                <div>
                  <label className="mb-2 block text-[10.5px] font-medium uppercase tracking-[0.22em] text-stone-500">
                    Category image
                  </label>

                  <label
                    htmlFor="category-image"
                    className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-dashed border-stone-300 bg-white px-4 py-2.5 text-[12.5px] text-stone-500 transition-colors hover:border-[#7c9082]/50 hover:text-[#7c9082]"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <svg className="h-3.5 w-3.5 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 16V4m0 0L8 8m4-4l4 4M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2" />
                      </svg>
                      {imageFile ? imageFile.name : "Choose an image…"}
                    </span>
                    <span className="text-[10px] italic text-stone-400">Max 5 MB</span>
                  </label>
                  <input
                    id="category-image"
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="sr-only"
                  />

                  {imagePreview && (
                    <div className="mt-3 flex items-start gap-3">
                      <div className="relative overflow-hidden rounded-2xl border border-stone-200">
                        <img
                          src={imagePreview}
                          alt="Category preview"
                          className="h-24 w-24 object-cover"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setImageFile(null);
                          setImagePreview("");
                          setForm((previous) => ({ ...previous, image: "" }));
                        }}
                        className="text-[10.5px] font-medium uppercase tracking-[0.18em] text-red-500 transition-colors hover:text-red-600"
                      >
                        Remove image
                      </button>
                    </div>
                  )}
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
                    placeholder="Describe this category…"
                    className="w-full resize-none rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-[13.5px] text-[#2f3a35] placeholder-stone-400 outline-none transition focus:border-[#7c9082] focus:ring-2 focus:ring-[#7c9082]/15"
                  />
                </div>
              </div>

              {/* Active checkbox */}
              <div className="border-t border-stone-100 pt-5">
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
                  Active category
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
                    "Update category"
                  ) : (
                    "Create category"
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

        {/* ───── 02 Category list ───── */}
        <section>
          <div className="mb-4 flex items-center gap-3">
            <span className="text-[10.5px] italic text-stone-400">02</span>
            <span className="h-px w-8 bg-stone-200" />
            <span
              className="text-[10.5px] font-medium uppercase tracking-[0.28em]"
              style={{ color: SAGE }}
            >
              All categories · {filteredCategories.length}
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
                  placeholder="Search categories…"
                  className="w-full rounded-xl border border-stone-200 bg-white py-2.5 pl-10 pr-4 text-[13.5px] text-[#2f3a35] placeholder-stone-400 outline-none transition focus:border-[#7c9082] focus:ring-2 focus:ring-[#7c9082]/15"
                />
              </div>

              <button
                onClick={fetchCategories}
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
                  Loading categories
                </p>
              </div>
            ) : filteredCategories.length === 0 ? (
              <div className="py-16 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#7c9082]/10 text-[#7c9082]">
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                </div>
                <p className="mt-3 font-serif text-[18px] text-[#2f3a35]">
                  No categories found
                </p>
                <p className="mt-1 text-[12.5px] text-stone-500">
                  Try a different search or add one above.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 xl:grid-cols-3">
                {filteredCategories.map((category) => (
                  <article
                    key={category.id}
                    className="group flex flex-col overflow-hidden rounded-[20px] border border-stone-100 bg-white transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_20px_50px_-30px_rgba(47,58,53,0.28)]"
                  >
                    {/* Image */}
                    <div className="relative aspect-[4/3] overflow-hidden bg-[#eef4ee]">
                      {category.image ? (
                        <img
                          src={category.image}
                          alt={category.name}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="grid h-full w-full place-items-center text-[44px]">
                          🏷️
                        </div>
                      )}

                      {/* Status pill overlay */}
                      <span
                        className={`absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border bg-white/95 px-2.5 py-1 text-[9.5px] font-medium uppercase tracking-[0.15em] backdrop-blur ${
                          category.isActive
                            ? "border-emerald-200/70 text-emerald-800"
                            : "border-stone-200 text-stone-700"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            category.isActive ? "bg-emerald-500" : "bg-stone-400"
                          }`}
                        />
                        {category.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>

                    {/* Info */}
                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="line-clamp-1 font-serif text-[16px] leading-tight text-[#2f3a35]">
                          {category.name}
                        </h3>
                        <span className="flex-shrink-0 font-serif italic text-[10.5px] text-stone-400">
                          #{String(category.id).padStart(3, "0")}
                        </span>
                      </div>

                      <p className="mt-1.5 line-clamp-2 min-h-[2.5rem] text-[12.5px] leading-relaxed text-stone-500">
                        {category.description || "No description available."}
                      </p>

                      <div className="mt-auto flex items-center gap-4 border-t border-stone-100 pt-3.5">
                        <button
                          onClick={() => handleEdit(category)}
                          className="text-[10.5px] font-medium uppercase tracking-[0.18em] text-[#7c9082] transition-colors hover:text-[#5f7468]"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleToggleStatus(category)}
                          className={`text-[10.5px] font-medium uppercase tracking-[0.18em] transition-colors ${
                            category.isActive
                              ? "text-red-500 hover:text-red-600"
                              : "text-[#7c9082] hover:text-[#5f7468]"
                          }`}
                        >
                          {category.isActive ? "Deactivate" : "Activate"}
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Closing line */}
        <div className="mt-14 flex items-center gap-4">
          <span className="h-px flex-1 bg-stone-200" />
          <p className="text-[10px] uppercase tracking-[0.28em] text-stone-400">
            {filteredCategories.length} categories · Admin workspace
          </p>
          <span className="h-px flex-1 bg-stone-200" />
        </div>
      </div>
    </div>
  );
}