"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";

export default function ChangePasswordPage() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setError("");

    if (newPassword.length < 8) {
      setError("رمز جدید باید حداقل ۸ کاراکتر باشد.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch("/api/users/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "تغییر رمز انجام نشد.");
      }

      setMessage(data.message);
      setCurrentPassword("");
      setNewPassword("");

      setTimeout(() => {
        signOut({ callbackUrl: "http://localhost:3000/auth/login" });
      }, 1200);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <main dir="rtl" className="min-h-screen bg-[var(--color-bg)] px-4 py-10">
      <section className="mx-auto max-w-xl rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-[var(--color-text)]">
          تغییر رمز عبور
        </h1>
        <p className="mt-2 text-sm text-[var(--color-muted)]">
          بعد از تغییر رمز، برای امنیت دوباره وارد حساب می‌شوید.
        </p>

        {message && (
          <p className="mt-5 rounded-xl bg-[var(--color-hover)] p-3 text-sm text-[var(--color-primary)]">
            {message}
          </p>
        )}
        {error && (
          <p className="mt-5 rounded-xl bg-[var(--color-hover)] p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block text-sm font-medium">
            رمز فعلی
            <input
              type="password"
              autoComplete="current-password"
              required
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              className="mt-2 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3"
            />
          </label>

          <label className="block text-sm font-medium">
            رمز جدید
            <input
              type="password"
              autoComplete="new-password"
              minLength={8}
              maxLength={128}
              required
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              className="mt-2 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3"
            />
          </label>

          <button
            disabled={saving}
            className="w-full rounded-xl bg-[var(--color-primary)] p-3 font-semibold text-white disabled:opacity-60"
          >
            {saving ? "در حال ذخیره..." : "تغییر رمز"}
          </button>
        </form>
      </section>
    </main>
  );
}