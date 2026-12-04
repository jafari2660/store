
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const statusLabels = {
  open: "باز",
  waiting_admin: "در انتظار پاسخ",
  answered: "پاسخ داده شده",
  closed: "بسته شده",
};

const categoryLabels = {
  order: "سفارش",
  payment: "پرداخت",
  product: "محصول",
  shipping: "ارسال",
  other: "سایر",
};

export default function MyTicketsPage() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadTickets() {
      try {
        const res = await fetch("/api/users/tickets", {
          cache: "no-store",
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || "خطا در دریافت تیکت‌ها");
        }

        setTickets(data.tickets || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadTickets();
  }, []);

  return (
    <main dir="rtl" className="container mx-auto px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold">تیکت‌های پشتیبانی</h1>
          <p className="text-sm text-[var(--color-muted)] mt-2">
            درخواست‌ها و مکالمات خود را مدیریت کنید.
          </p>
        </div>

        <Link
          href="/my-tickets/new"
          className="rounded-xl bg-[var(--color-primary)] hover:opacity-90 text-[var(--color-primary)] px-5 py-3"
        >
          ثبت تیکت جدید
        </Link>
      </div>

      {loading && <p>در حال دریافت تیکت‌ها...</p>}

      {error && (
        <p className="text-[var(--color-primary)]">{error}</p>
      )}

      {!loading && !error && tickets.length === 0 && (
        <div className="rounded-2xl border p-8 text-center">
          <p className="font-semibold mb-3">
            هنوز تیکتی ثبت نکرده‌اید.
          </p>
          <Link
            href="/my-tickets/new"
            className="text-[var(--color-primary)]"
          >
            ثبت اولین تیکت
          </Link>
        </div>
      )}

      <div className="space-y-4">
        {tickets.map((ticket) => (
          <Link
            key={ticket._id}
            href={`/my-tickets/${ticket._id}`}
            className="block rounded-2xl border p-5 hover:shadow-sm transition"
          >
            <div className="flex flex-wrap justify-between gap-3">
              <div>
                <h2 className="font-bold">
                  {ticket.subject}
                </h2>

                <p className="text-sm text-[var(--color-muted)] mt-2">
                  {ticket.ticketCode} · {categoryLabels[ticket.category]}
                </p>
              </div>

              <span className="text-sm rounded-full bg-[var(--color-background)] px-3 py-1 h-fit">
                {statusLabels[ticket.status]}
              </span>
            </div>

            <p className="text-xs text-gray-400 mt-4">
              آخرین فعالیت:{" "}
              {new Date(ticket.lastMessageAt).toLocaleString("fa-IR")}
            </p>
          </Link>
        ))}
      </div>
    </main>
  );
}
