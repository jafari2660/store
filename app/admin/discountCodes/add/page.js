"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import DatePicker from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import AuthWrapper from "@/components/auth/Auth";

const AddDiscountCodes = () => {
  const [code, setCode] = useState("");
  const [percentage, setPercentage] = useState("");
  const [expiresDate, setExpiresDate] = useState("");
  const [isActive, setIsActive] = useState(true);

  const [error, setError] = useState(null);
  const [formError, setFormError] = useState("");

  const router = useRouter();

  const validateForm = () => {
    if (!code.trim()) {
      setFormError("وارد کردن کد تخفیف الزامی است");
      return false;
    }

    if (code.trim().length < 3) {
      setFormError("کد تخفیف باید حداقل ۳ کاراکتر باشد");
      return false;
    }

    if (
      percentage.trim() === "" ||
      !Number.isFinite(Number(percentage)) ||
      Number(percentage) < 1 ||
      Number(percentage) > 100
    ) {
      setFormError("درصد تخفیف باید عددی بین ۱ تا ۱۰۰ باشد");
      return false;
    }

    if (!expiresDate || Number.isNaN(new Date(expiresDate).getTime())) {
      setFormError("تاریخ انقضا معتبر نیست");
      return false;
    }

    setFormError("");
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setError(null);
    setFormError("");

    try {
      const response = await fetch("/api/discountCodes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          code: code.trim(),
          percentage: Number(percentage),
          expiresDate,
          isActive,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setFormError(data.message || "مشکلی در ساخت کد تخفیف پیش آمده است");
        return;
      }

      router.push("/admin/discountCodes");
    } catch (error) {
      setError("مشکلی در ارتباط با سرور پیش آمده است");
    }
  };

  return (
    <AuthWrapper>
   
          <main className="min-h-[80vh] min-w-0 p-2 sm:p-3 md:p-4">
            <div className="mx-auto w-full max-w-3xl rounded-xl border border-[var(--color-border)] p-3 shadow-sm sm:p-5 md:p-6">
              <h2 className="my-4">افزودن کد تخفیف جدید</h2>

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
                    کد تخفیف
                  </label>

                  <input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    className="input-field"
                    placeholder="کد تخفیف را وارد کنید"
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="mb-2 block text-sm font-medium text-[var(--color-text)]">
                    درصد تخفیف
                  </label>

                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={percentage}
                    onChange={(e) => setPercentage(e.target.value)}
                    className="input-field"
                    placeholder="مثلاً ۲۰"
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="mb-2 block text-sm font-medium text-[var(--color-text)]">
                    تاریخ انقضا
                  </label>

                  <DatePicker
                    calendar={persian}
                    locale={persian_fa}
                    calendarPosition="bottom-right"
                    value={expiresDate}
                    onChange={(date) =>
                      setExpiresDate(date ? date.toDate().toISOString() : "")
                    }
                  />
                </div>

                <div className="mb-3">
                  <label className="mb-2 block text-sm font-medium text-[var(--color-text)]">
                    وضعیت
                  </label>

                  <select
                    value={isActive ? "true" : "false"}
                    onChange={(e) => setIsActive(e.target.value === "true")}
                    className="input-field"
                  >
                    <option value="true">فعال</option>
                    <option value="false">غیرفعال</option>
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

export default AddDiscountCodes;
