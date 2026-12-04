"use client";

import React, { useEffect, useState } from "react";
import { FaChevronDown } from "react-icons/fa";

export default function FAQPage() {
  const [faqs, setFaqs] = useState([]);
  const [openId, setOpenId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchFAQs() {
      try {
        const response = await fetch("/api/faqs");

        if (!response.ok) {
          throw new Error("دریافت سوالات متداول ناموفق بود");
        }

        const data = await response.json();
        setFaqs(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.message || "ارتباط با سرور برقرار نشد");
      } finally {
        setLoading(false);
      }
    }

    fetchFAQs();
  }, []);

  return (
    <section
      dir="rtl"
      className="mx-auto min-h-[60vh] w-full max-w-5xl px-4 py-10 sm:py-14"
    >
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-bold text-[var(--color-text)] sm:text-3xl">
          سوالات متداول
        </h1>
        <p className="mt-3 text-sm text-[var(--color-muted)] sm:text-base">
          پاسخ پرسش‌های پرتکرار شما
        </p>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="h-9 w-9 animate-spin rounded-full border-4 border-[var(--color-border)] border-t-[var(--color-primary)]" />
        </div>
      ) : error ? (
        <p className="rounded-xl border border-[var(--color-primary-light)] bg-white p-5 text-center text-sm text-[var(--color-primary)]">
          {error}
        </p>
      ) : faqs.length === 0 ? (
        <p className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 text-center text-sm text-[var(--color-muted)]">
          سوالی برای نمایش ثبت نشده است.
        </p>
      ) : (
        <div className="space-y-3">
          {faqs.map((faq) => {
            const isOpen = openId === faq._id;

            return (
              <article
                key={faq._id}
                className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm"
              >
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : faq._id)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-4 py-4 text-right transition hover:bg-[var(--color-hover)] sm:px-6"
                >
                  <span className="font-semibold text-[var(--color-text)]">
                    {faq.question}
                  </span>

                  <FaChevronDown
                    className={`shrink-0 text-sm text-[var(--color-primary)] transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="border-t border-[var(--color-border)] px-4 py-4 sm:px-6">
                    <p className="whitespace-pre-line text-sm leading-7 text-[var(--color-muted)]">
                      {faq.answer}
                    </p>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}