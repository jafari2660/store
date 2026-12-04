
"use client";

import { useEffect, useState } from "react";

const emptyForm = {
  title: "",
  recipientName: "",
  recipientPhone: "",
  province: "",
  city: "",
  fullAddress: "",
  postalCode: "",
  isDefault: false,
};

export default function MyAddressesPage() {
  const [addresses, setAddresses] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadAddresses() {
    try {
      const res = await fetch("/api/users/addresses", {
        cache: "no-store",
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "خطا در دریافت آدرس‌ها");
      }

      setAddresses(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAddresses();
  }, []);

  function handleChange(e) {
    const { name, value, checked, type } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const url = editingId
        ? `/api/users/addresses/${editingId}`
        : "/api/users/addresses";

      const res = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "خطا در ذخیره آدرس");
      }

      setAddresses(data.addresses);
      setMessage(data.message);
      resetForm();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function startEdit(address) {
    setEditingId(address._id);

    setForm({
      title: address.title || "",
      recipientName: address.recipientName || "",
      recipientPhone: address.recipientPhone || "",
      province: address.province || "",
      city: address.city || "",
      fullAddress: address.fullAddress || "",
      postalCode: address.postalCode || "",
      isDefault: address.isDefault || false,
    });

    setMessage("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  async function deleteAddress(id) {
    if (!window.confirm("آیا از حذف این آدرس مطمئن هستید؟")) {
      return;
    }

    setError("");
    setMessage("");

    try {
      const res = await fetch(
        `/api/users/addresses/${id}`,
        { method: "DELETE" }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "خطا در حذف آدرس");
      }

      setAddresses(data.addresses);
      setMessage(data.message);

      if (editingId === id) {
        resetForm();
      }
    } catch (err) {
      setError(err.message);
    }
  }

  async function setDefaultAddress(id) {
    setError("");
    setMessage("");

    try {
      const res = await fetch(
        `/api/users/addresses/${id}`,
        { method: "PATCH" }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "خطا در تغییر آدرس");
      }

      setAddresses(data.addresses);
      setMessage(data.message);
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) {
    return (
      <main
        dir="rtl"
        className="flex min-h-[50vh] items-center justify-center"
      >
        در حال دریافت آدرس‌ها...
      </main>
    );
  }

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[var(--color-bg)] py-8"
    >
      <div className="mx-auto max-w-5xl space-y-6 px-4">

        <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:p-7">

          <h1 className="mb-6 text-xl font-bold text-[var(--color-text)]">
            مدیریت آدرس‌ها
          </h1>

          {message && (
            <div className="mb-4 rounded-xl bg-green-500/10 p-3 text-sm text-[var(--color-primary)]">
              {message}
            </div>
          )}

          {error && (
            <div className="mb-4 rounded-xl bg-red-500/10 p-3 text-sm text-[var(--color-primary)]">
              {error}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2"
          >

            <div>
              <label className="mb-2 block text-sm">
                عنوان آدرس
              </label>

              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="مثلاً خانه"
                required
                maxLength={30}
                className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3 text-[var(--color-text)]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm">
                نام گیرنده
              </label>

              <input
                name="recipientName"
                value={form.recipientName}
                onChange={handleChange}
                required
                maxLength={60}
                className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3 text-[var(--color-text)]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm">
                شماره موبایل
              </label>

              <input
                name="recipientPhone"
                value={form.recipientPhone}
                onChange={handleChange}
                required
                dir="ltr"
                inputMode="tel"
                placeholder="09123456789"
                className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3 text-[var(--color-text)]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm">
                استان
              </label>

              <input
                name="province"
                value={form.province}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3 text-[var(--color-text)]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm">
                شهر
              </label>

              <input
                name="city"
                value={form.city}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3 text-[var(--color-text)]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm">
                کد پستی
              </label>

              <input
                name="postalCode"
                value={form.postalCode}
                onChange={handleChange}
                required
                maxLength={10}
                minLength={10}
                inputMode="numeric"
                dir="ltr"
                className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3 text-[var(--color-text)]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-2 block text-sm">
                آدرس کامل
              </label>

              <textarea
                name="fullAddress"
                value={form.fullAddress}
                onChange={handleChange}
                required
                minLength={10}
                rows={4}
                className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3 text-[var(--color-text)]"
              />
            </div>

            <label className="flex items-center gap-2 text-sm sm:col-span-2">
              <input
                type="checkbox"
                name="isDefault"
                checked={form.isDefault}
                onChange={handleChange}
              />

              ثبت به عنوان آدرس پیش‌فرض
            </label>

            <div className="flex flex-wrap gap-3 sm:col-span-2">

              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-[var(--color-primary)] px-6 py-3 font-semibold text-white disabled:opacity-50"
              >
                {saving
                  ? "در حال ذخیره..."
                  : editingId
                    ? "ویرایش آدرس"
                    : "ثبت آدرس"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-xl border border-[var(--color-border)] px-5 py-3 text-[var(--color-text)]"
                >
                  لغو ویرایش
                </button>
              )}

            </div>
          </form>
        </section>

        <section className="space-y-4">

          <h2 className="text-lg font-bold text-[var(--color-text)]">
            آدرس‌های ثبت‌شده
          </h2>

          {addresses.length === 0 && (
            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 text-center text-[var(--color-muted)]">
              هنوز آدرسی ثبت نکرده‌اید.
            </div>
          )}

          {addresses.map((address) => (
            <article
              key={address._id}
              className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5"
            >

              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">

                <div className="flex flex-wrap items-center gap-2">

                  <h3 className="font-bold text-[var(--color-text)]">
                    {address.title}
                  </h3>

                  {address.isDefault && (
                    <span className="rounded-lg bg-green-500/10 px-3 py-1 text-xs text-[var(--color-primary)]">
                      آدرس پیش‌فرض
                    </span>
                  )}

                </div>

              </div>

              <div className="space-y-2 text-sm leading-7 text-[var(--color-text)]">

                <p>
                  <span className="text-[var(--color-muted)]">
                    گیرنده:
                  </span>{" "}
                  {address.recipientName}
                </p>

                <p dir="ltr" className="text-right">
                  {address.recipientPhone}
                </p>

                <p>
                  {address.province}، {address.city}
                </p>

                <p>
                  {address.fullAddress}
                </p>

                <p>
                  کد پستی: {address.postalCode}
                </p>

              </div>

              <div className="mt-5 flex flex-wrap gap-2 border-t border-[var(--color-border)] pt-4">

                <button
                  onClick={() => startEdit(address)}
                  className="rounded-lg border border-[var(--color-border)] px-4 py-2 text-sm text-[var(--color-text)]"
                >
                  ویرایش
                </button>

                {!address.isDefault && (
                  <button
                    onClick={() => setDefaultAddress(address._id)}
                    className="rounded-lg border border-[var(--color-border)] px-4 py-2 text-sm text-[var(--color-text)]"
                  >
                    انتخاب پیش‌فرض
                  </button>
                )}

                <button
                  onClick={() => deleteAddress(address._id)}
                  className="rounded-lg border border-red-500/20 px-4 py-2 text-sm text-[var(--color-primary)]"
                >
                  حذف
                </button>

              </div>

            </article>
          ))}

        </section>

      </div>
    </main>
  );
}
