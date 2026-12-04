"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FiUser, FiPhone, FiMail, FiCalendar, FiSave, FiArrowRight } from "react-icons/fi";

const dateText = (date) => date
  ? new Date(date).toLocaleDateString("fa-IR")
  : "—";

export default function MyProfilePage() {
  const [profile, setProfile] = useState({ name: "", phone: "", email: "", createdAt: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function loadProfile() {
      try {
        const res = await fetch("/api/users/me", { cache: "no-store" });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "دریافت اطلاعات ناموفق بود.");
        if (!cancelled) setProfile({
          name: data.name || "",
          phone: data.phone || "",
          email: data.email || "",
          createdAt: data.createdAt || "",
        });
      } catch (err) {
        if (!cancelled) setError(err.message || "خطا در دریافت اطلاعات حساب.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadProfile();
    return () => { cancelled = true; };
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const res = await fetch("/api/users/me", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: profile.name, email: profile.email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "ذخیره اطلاعات ناموفق بود.");
      setProfile((prev) => ({ ...prev, ...data.user }));
      setMessage(data.message || "اطلاعات با موفقیت ذخیره شد.");
    } catch (err) {
      setError(err.message || "خطا در ذخیره اطلاعات.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return (
    <main dir="rtl" className="min-h-[60vh] flex items-center justify-center bg-[var(--color-bg)]">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-[var(--color-border)] border-t-[var(--color-primary)]" />
    </main>
  );

  return (
    <main dir="rtl" className="min-h-screen bg-[var(--color-bg)] py-8 sm:py-12">
      <div className="mx-auto max-w-7xl px-4">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <aside className="lg:col-span-3">
            <div className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
              <div className="border-b border-[var(--color-border)] p-5">
                <h2 className="font-bold text-[var(--color-text)]">حساب کاربری</h2>
                <p className="mt-1 text-xs text-[var(--color-muted)]">مدیریت حساب و سفارش‌ها</p>
              </div>
              <nav className="space-y-1 p-3">
                <Link href="/my-orders" className="block rounded-xl px-4 py-3 text-sm text-[var(--color-text)] transition hover:bg-[var(--color-bg)]">سفارش‌های من</Link>
                <Link href="/my-addresses" className="block rounded-xl px-4 py-3 text-sm text-[var(--color-text)] transition hover:bg-[var(--color-bg)]">آدرس‌های من</Link>
                <Link href="/favorites" className="block rounded-xl px-4 py-3 text-sm text-[var(--color-text)] transition hover:bg-[var(--color-bg)]">علاقه‌مندی‌ها</Link>
                <Link href="/my-profile" className="block rounded-xl bg-[var(--color-primary)]/10 px-4 py-3 text-sm font-semibold text-[var(--color-primary)]">اطلاعات حساب</Link>
                <Link href="/my-tickets" className="block rounded-xl px-4 py-3 text-sm text-[var(--color-text)] transition hover:bg-[var(--color-bg)]"> تیکت‌های پشتیبانی </Link>
              </nav>
            </div>
          </aside>

          <section className="lg:col-span-9">
            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm sm:p-7">
              <Link href="/" className="mb-5 inline-flex items-center gap-2 text-sm text-[var(--color-muted)] hover:text-[var(--color-primary)]"><FiArrowRight /> بازگشت به فروشگاه</Link>
              <div className="mb-7 flex items-center gap-4 border-b border-[var(--color-border)] pb-5">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--color-primary)]/10 text-2xl text-[var(--color-primary)]"><FiUser /></div>
                <div>
                  <h1 className="text-xl font-bold text-[var(--color-text)]">اطلاعات شخصی</h1>
                  <p className="mt-1 text-sm text-[var(--color-muted)]">اطلاعات حساب خود را مشاهده و ویرایش کنید.</p>
                </div>
              </div>

              {message && <div className="mb-4 rounded-xl border border-green-500/20 bg-green-500/10 p-3 text-sm text-[var(--color-primary)]">{message}</div>}
              {error && <div className="mb-4 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-[var(--color-primary)]">{error}</div>}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="mb-2 flex items-center gap-2 text-sm font-medium text-[var(--color-text)]"><FiUser /> نام و نام خانوادگی</label>
                  <input value={profile.name} onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))} required minLength={3} maxLength={30} className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-3 text-[var(--color-text)] outline-none transition focus:border-[var(--color-primary)]" />
                </div>

                <div>
                  <label className="mb-2 flex items-center gap-2 text-sm font-medium text-[var(--color-text)]"><FiPhone /> شماره موبایل</label>
                  <input value={profile.phone} readOnly className="w-full cursor-not-allowed rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-3 text-[var(--color-muted)]" />
                  <p className="mt-2 text-xs text-[var(--color-muted)]">برای تغییر شماره موبایل، باید شماره جدید تأیید شود.</p>
                </div>

                <div>
                  <label className="mb-2 flex items-center gap-2 text-sm font-medium text-[var(--color-text)]"><FiMail /> ایمیل</label>
                  <input type="email" value={profile.email} onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))} placeholder="example@email.com" className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-3 text-[var(--color-text)] outline-none transition focus:border-[var(--color-primary)]" />
                </div>

                <div className="rounded-xl bg-[var(--color-bg)] p-4">
                  <div className="flex items-center gap-2 text-sm text-[var(--color-muted)]"><FiCalendar /> تاریخ عضویت</div>
                  <p className="mt-2 font-semibold text-[var(--color-text)]">{dateText(profile.createdAt)}</p>
                </div>

                <div className="flex justify-end border-t border-[var(--color-border)] pt-5">
                  <button type="submit" disabled={saving} className="flex items-center gap-2 rounded-xl bg-[var(--color-primary)] px-6 py-3 font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60">
                    <FiSave /> {saving ? "در حال ذخیره..." : "ذخیره تغییرات"}
                  </button>
                </div>
              </form>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
