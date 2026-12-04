"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

const statuses = {
  open: "باز",
  waiting_admin: "در انتظار پاسخ",
  answered: "پاسخ داده شده",
  closed: "بسته شده",
};

const controlClass =
  "h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] px-4 text-[var(--color-text)] outline-none focus:border-[var(--color-primary)]";

const softButtonClass =
  "inline-flex h-11 min-w-28 items-center justify-center rounded-xl border border-[var(--color-primary-light)] bg-[var(--color-hover)] px-5 text-[var(--color-primary)] transition hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50";

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("fa-IR");
}

export default function AdminTicketDetailPage() {
  const params = useParams();
  const id = params?.id;

  const [ticket, setTicket] = useState(null);
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("open");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;

    let isMounted = true;

    async function loadTicket() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(`/api/admin/tickets/${id}`, {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "خطا در دریافت تیکت");
        }

        if (isMounted) {
          setTicket(data.ticket);
          setStatus(data.ticket?.status || "open");
        }
      } catch (requestError) {
        if (isMounted) {
          setError(requestError.message || "خطا در دریافت تیکت");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadTicket();

    return () => {
      isMounted = false;
    };
  }, [id]);

  async function sendReply(event) {
    event.preventDefault();

    if (!message.trim()) return;

    setSending(true);
    setError("");

    try {
      const response = await fetch(`/api/admin/tickets/${id}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: message.trim() }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "ارسال پاسخ ناموفق بود");
      }

      setTicket(data.ticket);
      setStatus(data.ticket?.status || status);
      setMessage("");
    } catch (requestError) {
      setError(requestError.message || "ارسال پاسخ ناموفق بود");
    } finally {
      setSending(false);
    }
  }

  async function updateStatus(nextStatus) {
    setUpdatingStatus(true);
    setError("");

    try {
      const response = await fetch(`/api/admin/tickets/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: nextStatus }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "تغییر وضعیت ناموفق بود");
      }

      setTicket(data.ticket);
      setStatus(data.ticket?.status || nextStatus);
    } catch (requestError) {
      setError(requestError.message || "تغییر وضعیت ناموفق بود");
    } finally {
      setUpdatingStatus(false);
    }
  }

  if (loading) {
    return (
      <main
        dir="rtl"
        className="min-h-screen bg-[var(--color-background)] p-3 sm:p-5 md:p-6"
      >
        <section className="mx-auto max-w-5xl rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm sm:p-6">
          <LoadingSpinner />
        </section>
      </main>
    );
  }

  if (!ticket) {
    return (
      <main
        dir="rtl"
        className="min-h-screen bg-[var(--color-background)] p-3 text-[var(--color-text)] sm:p-5 md:p-6"
      >
        <section className="mx-auto max-w-5xl rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm">
          {error || "تیکت پیدا نشد"}
          <Link
            href="/admin/tickets"
            className="mt-4 inline-flex text-sm text-[var(--color-primary)]"
          >
            بازگشت به مدیریت تیکت‌ها
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main
      dir="rtl"
      className="min-h-screen min-w-0 bg-[var(--color-background)] p-3 text-[var(--color-text)] sm:p-5 md:p-6"
    >
      <div className="mx-auto max-w-5xl space-y-4">
        <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm sm:p-5">
          <Link
            href="/admin/tickets"
            className="text-sm text-[var(--color-primary)] hover:underline"
          >
            بازگشت به مدیریت تیکت‌ها
          </Link>

          <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <h1 className="break-words text-xl font-bold sm:text-2xl">
                {ticket.subject || "بدون موضوع"}
              </h1>
              <p className="mt-2 text-sm text-[var(--color-muted)]">
                {ticket.ticketCode || "—"}
              </p>
            </div>

            <div className="w-full sm:w-56">
              <label
                htmlFor="ticket-status"
                className="mb-2 block text-sm font-medium"
              >
                وضعیت تیکت
              </label>

              <select
                id="ticket-status"
                value={status}
                disabled={updatingStatus}
                onChange={(event) => updateStatus(event.target.value)}
                className={`${controlClass} disabled:opacity-60`}
              >
                <option value="open">باز</option>
                <option value="waiting_admin">در انتظار پاسخ</option>
                <option value="answered">پاسخ داده شده</option>
                <option value="closed">بسته شده</option>
              </select>
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm sm:p-5">
          <h2 className="mb-3 font-bold">اطلاعات مشتری</h2>

          <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
            <p>نام: {ticket.user?.name || "—"}</p>
            <p>موبایل: {ticket.user?.phone || "—"}</p>
            <p className="break-all sm:col-span-2">
              ایمیل: {ticket.user?.email || "—"}
            </p>
          </div>

          {ticket.order && (
            <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[var(--color-border)] pt-4 text-sm sm:grid-cols-2">
              <p>شماره سفارش: {ticket.order.orderCode || "—"}</p>
              <p>
                مبلغ:{" "}
                {Number(ticket.order.finalPrice || 0).toLocaleString("fa-IR")}{" "}
                تومان
              </p>
              <p>وضعیت سفارش: {ticket.order.status || "—"}</p>
            </div>
          )}
        </section>

        <section className="space-y-5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm sm:p-5">
          <h2 className="font-bold">مکالمهٔ تیکت</h2>

          <div className="space-y-4">
            {(ticket.messages || []).map((item) => {
              const isAdminMessage = item.senderRole === "ADMIN";

              return (
                <div
                  key={item._id}
                  className={`flex ${
                    isAdminMessage ? "justify-start" : "justify-end"
                  }`}
                >
                  <article
                    className={`max-w-[90%] rounded-2xl border p-3 sm:max-w-[85%] sm:p-4 ${
                      isAdminMessage
                        ? "border-[var(--color-primary-light)] bg-[var(--color-hover)]"
                        : "border-[var(--color-border)] bg-[var(--color-background)]"
                    }`}
                  >
                    <p className="mb-2 text-sm font-bold">
                      {isAdminMessage ? "پشتیبانی" : "مشتری"}
                    </p>

                    <p className="whitespace-pre-wrap break-words text-sm leading-7">
                      {item.message}
                    </p>

                    <p className="mt-3 text-xs text-[var(--color-muted)]">
                      {formatDate(item.createdAt)}
                    </p>
                  </article>
                </div>
              );
            })}

            {(!ticket.messages || ticket.messages.length === 0) && (
              <p className="text-sm text-[var(--color-muted)]">
                هنوز پیامی در این تیکت ثبت نشده است.
              </p>
            )}
          </div>
        </section>

        {error && (
          <p
            role="alert"
            className="rounded-lg border border-[var(--color-primary-light)] bg-[var(--color-hover)] p-3 text-sm text-[var(--color-text)]"
          >
            {error}
          </p>
        )}

        {ticket.status !== "closed" ? (
          <form
            onSubmit={sendReply}
            className="space-y-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm sm:p-5"
          >
            <label htmlFor="ticket-reply" className="block font-bold">
              پاسخ به مشتری
            </label>

            <textarea
              id="ticket-reply"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              rows={5}
              maxLength={5000}
              placeholder="پاسخ خود را بنویسید..."
              className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-4 text-[var(--color-text)] outline-none focus:border-[var(--color-primary)]"
            />

            <button
              type="submit"
              disabled={sending || !message.trim()}
              className={softButtonClass}
            >
              {sending ? "در حال ارسال…" : "ارسال پاسخ"}
            </button>
          </form>
        ) : (
          <p className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-center text-sm text-[var(--color-muted)]">
            این تیکت بسته شده است.
          </p>
        )}
      </div>
    </main>
  );
}