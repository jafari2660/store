"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

const statuses = {
  open: "باز",
  waiting_admin: "در انتظار پاسخ",
  answered: "پاسخ داده شده",
  closed: "بسته شده",
};

const controlClass =
  "h-11 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] px-4 text-[var(--color-text)] outline-none focus:border-[var(--color-primary)]";

const softButtonClass =
  "inline-flex h-11 min-w-28 items-center justify-center rounded-xl border border-[var(--color-primary-light)] bg-[var(--color-hover)] px-5 text-[var(--color-primary)] transition hover:opacity-80";

export default function AdminTicketsPage() {
  const [tickets, setTickets] = useState([]);
  const [counts, setCounts] = useState([]);
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadTickets() {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams();
      params.set("status", status);

      if (search.trim()) {
        params.set("search", search.trim());
      }

      const response = await fetch(
        `/api/admin/tickets?${params.toString()}`,
        { cache: "no-store" },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "خطا در دریافت تیکت‌ها");
      }

      setTickets(Array.isArray(data.tickets) ? data.tickets : []);
      setCounts(Array.isArray(data.counts) ? data.counts : []);
    } catch (requestError) {
      setError(requestError.message || "خطا در دریافت تیکت‌ها");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTickets();
    // با تغییر وضعیت، فهرست دوباره دریافت شود.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  function countFor(key) {
    return counts.find((item) => item._id === key)?.count || 0;
  }

  return (
    <main
      dir="rtl"
      className="min-h-screen min-w-0 bg-[var(--color-background)] p-3 text-[var(--color-text)] sm:p-5 md:p-6"
    >
      <section className="mx-auto min-w-0 max-w-7xl overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
        <header className="border-b border-[var(--color-border)] p-4 sm:p-5">
          <h1 className="text-xl font-bold text-[var(--color-text)] sm:text-2xl">
            مدیریت تیکت‌های پشتیبانی
          </h1>
          <p className="mt-2 text-sm text-[var(--color-muted)]">
            مشاهده و پاسخ‌گویی به درخواست‌های مشتریان
          </p>
        </header>

        <div className="grid grid-cols-2 gap-3 p-3 sm:p-5 md:grid-cols-4">
          {[
            ["باز", countFor("open")],
            ["در انتظار پاسخ", countFor("waiting_admin")],
            ["پاسخ داده شده", countFor("answered")],
            ["بسته شده", countFor("closed")],
          ].map(([label, count]) => (
            <article
              key={label}
              className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 sm:p-4"
            >
              <p className="text-sm text-[var(--color-muted)]">{label}</p>
              <p className="mt-2 text-2xl font-bold text-[var(--color-text)]">
                {Number(count).toLocaleString("fa-IR")}
              </p>
            </article>
          ))}
        </div>

        <div className="flex flex-col gap-3 border-y border-[var(--color-border)] bg-[var(--color-surface)] p-3 sm:p-5 md:flex-row">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") loadTickets();
            }}
            placeholder="جست‌وجو بر اساس موضوع یا شماره تیکت"
            aria-label="جست‌وجو بر اساس موضوع یا شماره تیکت"
            className={`${controlClass} w-full min-w-0 flex-1`}
          />

          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            aria-label="فیلتر وضعیت تیکت"
            className={`${controlClass} w-full md:w-56`}
          >
            <option value="all">همه تیکت‌ها</option>
            <option value="open">باز</option>
            <option value="waiting_admin">در انتظار پاسخ</option>
            <option value="answered">پاسخ داده شده</option>
            <option value="closed">بسته شده</option>
          </select>

          <button
            type="button"
            onClick={loadTickets}
            className={`${softButtonClass} w-full md:w-32`}
          >
            جست‌وجو
          </button>
        </div>

        {error && (
          <p
            role="alert"
            className="mx-3 mt-4 rounded-lg border border-[var(--color-primary-light)] bg-[var(--color-hover)] p-3 text-sm text-[var(--color-text)] sm:mx-5"
          >
            {error}
          </p>
        )}

        <div className="space-y-3 p-3 sm:p-5">
          {loading ? (
            <LoadingSpinner />
          ) : tickets.length === 0 ? (
            <p className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] py-10 text-center text-sm text-[var(--color-muted)]">
              تیکتی پیدا نشد.
            </p>
          ) : (
            tickets.map((ticket) => (
              <Link
                key={ticket._id}
                href={`/admin/tickets/${ticket._id}`}
                className="block rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-[var(--color-text)] shadow-sm transition hover:border-[var(--color-primary-light)]"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="break-words font-bold">
                      {ticket.subject || "بدون موضوع"}
                    </h2>
                    <p className="mt-2 text-sm text-[var(--color-muted)]">
                      {ticket.ticketCode || "—"}
                    </p>
                  </div>

                  <span className="h-fit rounded-full bg-[var(--color-hover)] px-3 py-1 text-sm text-[var(--color-primary)]">
                    {statuses[ticket.status] || "نامشخص"}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-[var(--color-muted)]">
                  <span>مشتری: {ticket.user?.name || "بدون نام"}</span>
                  <span>موبایل: {ticket.user?.phone || "—"}</span>
                  <span>
                    آخرین فعالیت:{" "}
                    {ticket.lastMessageAt
                      ? new Date(ticket.lastMessageAt).toLocaleString("fa-IR")
                      : "—"}
                  </span>
                </div>
              </Link>
            ))
          )}
        </div>
      </section>
    </main>
  );
}