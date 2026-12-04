"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import AuthWrapper from "@/components/auth/Auth";

const AddUser = () => {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("USER");
  const [error, setError] = useState(null);
  const [formError, setFormError] = useState("");
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setFormError("");

    if (!name.trim() || name.trim().length < 3 || name.trim().length > 30) {
      setFormError("نام باید بین ۳ تا ۳۰ کاراکتر باشد");
      return;
    }

    if (!phone.trim()) {
      setFormError("شماره موبایل الزامی می‌باشد");
      return;
    }

    try {
      const response = await fetch("/api/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          role,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setFormError(data.message || "مشکلی در افزودن کاربر پیش آمده است");
        return;
      }

      router.push("/admin/users");
    } catch (error) {
      setError("مشکلی در ارتباط با سرور پیش آمده است");
    }
  };

  return (
    <AuthWrapper>

          <main className="min-h-[80vh] min-w-0 p-2 sm:p-3 md:p-4">
            <div className="mx-auto w-full max-w-3xl min-w-0 rounded-xl border border-[var(--color-border)] p-3 shadow-sm sm:p-5 md:p-6">
              <h2 className="my-4">افزودن کاربر جدید</h2>

              {error && (
                <div className="mb-3 rounded-md border border-[var(--color-primary-light)] bg-[var(--color-hover)] p-3 text-sm text-[var(--color-primary)]">
                  {error}
                </div>
              )}

              {formError && (
                <div className="mb-3 rounded-md border border-[var(--color-primary-light)] bg-[var(--color-hover)] px-3 py-2 text-sm text-[var(--color-primary)]">
                  {formError}
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate>
                <div className="mb-3">
                  <label className="mb-2 block text-sm font-medium text-[var(--color-text)]">
                    نام کاربر
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="input-field"
                    placeholder="نام کاربر را وارد کنید"
                  />
                </div>

                <div className="mb-3">
                  <label className="mb-2 block text-sm font-medium text-[var(--color-text)]">
                    شماره موبایل
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="input-field"
                    placeholder="شماره موبایل را وارد کنید"
                  />
                </div>

                <div className="mb-3">
                  <label className="mb-2 block text-sm font-medium text-[var(--color-text)]">
                    ایمیل
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="input-field"
                    placeholder="ایمیل را وارد کنید"
                  />
                </div>

                <div className="mb-3">
                  <label className="mb-2 block text-sm font-medium text-[var(--color-text)]">
                    نقش کاربر
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="input-field"
                  >
                    <option value="USER">کاربر</option>
                    <option value="ADMIN">ادمین</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="rounded-md bg-[var(--color-primary)] px-4 py-2 text-sm text-white transition hover:opacity-80"
                >
                  ذخیره
                </button>
              </form>
            </div>
          </main>
    </AuthWrapper>
  );
};

export default AddUser;
