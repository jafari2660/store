
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function NewTicketPage() {
  const router = useRouter();

  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("other");
  const [message, setMessage] = useState("");
  const [orderId, setOrderId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submitTicket(e) {
    e.preventDefault();
    setError("");

    if (!subject.trim() || !message.trim()) {
      setError("عنوان و متن پیام الزامی هستند.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/users/tickets", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          subject,
          category,
          message,
          orderId: orderId.trim() || null,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "ثبت تیکت ناموفق بود");
      }

      router.push(`/my-tickets/${data.ticket._id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main dir="rtl" className="container mx-auto px-4 py-8 max-w-2xl">
      <h1 className="text-2xl font-bold mb-2">
        ثبت تیکت جدید
      </h1>

      <p className="text-[var(--color-muted)] text-sm mb-8">
        درخواست خود را برای تیم پشتیبانی ارسال کنید.
      </p>

      <form onSubmit={submitTicket} className="space-y-5">
        <div>
          <label className="block mb-2 font-medium">
            موضوع تیکت
          </label>
          <input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            maxLength={150}
            required
            className="w-full border rounded-xl p-3 bg-transparent"
            placeholder="موضوع درخواست"
          />
        </div>

        <div>
          <label className="block mb-2 font-medium">
            دسته‌بندی
          </label>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full border rounded-xl p-3 bg-transparent"
          >
            <option value="order">سفارش</option>
            <option value="payment">پرداخت</option>
            <option value="product">محصول</option>
            <option value="shipping">ارسال</option>
            <option value="other">سایر</option>
          </select>
        </div>

        <div>
          <label className="block mb-2 font-medium">
            شناسه سفارش (اختیاری)
          </label>

          <input
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            className="w-full border rounded-xl p-3 bg-transparent"
            placeholder="شناسه ۲۴ کاراکتری سفارش"
          />
        </div>

        <div>
          <label className="block mb-2 font-medium">
            متن پیام
          </label>

          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
            maxLength={5000}
            rows={6}
            className="w-full border rounded-xl p-3 bg-transparent"
            placeholder="درخواست خود را توضیح دهید..."
          />
        </div>

        {error && (
          <p className="text-[var(--color-primary)] text-sm">{error}</p>
        )}

        <button
          disabled={loading}
          className="w-full bg-[var(--color-primary)] hover:opacity-90 text-[var(--color-primary)] rounded-xl p-3 disabled:opacity-50"
        >
          {loading ? "در حال ثبت..." : "ارسال تیکت"}
        </button>
      </form>
    </main>
  );
}
