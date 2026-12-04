
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

const statusLabels = {
  open: "باز",
  waiting_admin: "در انتظار پاسخ پشتیبانی",
  answered: "پاسخ داده شده",
  closed: "بسته شده",
};

export default function TicketConversationPage() {
  const { id } = useParams();
  const router = useRouter();

  const [ticket, setTicket] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  async function loadTicket() {
    try {
      const res = await fetch(`/api/users/tickets/${id}`, {
        cache: "no-store",
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "خطا در دریافت تیکت");
      }

      setTicket(data.ticket);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (id) loadTicket();
  }, [id]);

  async function sendMessage(e) {
    e.preventDefault();

    if (!message.trim()) return;

    setSending(true);
    setError("");

    try {
      const res = await fetch(`/api/users/tickets/${id}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "ارسال پیام ناموفق بود");
      }

      setTicket(data.ticket);
      setMessage("");
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  async function closeTicket() {
    if (!window.confirm("آیا از بستن این تیکت مطمئن هستید؟")) return;

    try {
      const res = await fetch(`/api/users/tickets/${id}`, {
        method: "PATCH",
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "بستن تیکت ناموفق بود");
      }

      setTicket(data.ticket);
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) {
    return <div className="p-8 text-center">در حال دریافت...</div>;
  }

  if (!ticket) {
    return <div dir="rtl" className="p-8 text-center">{error || "تیکت پیدا نشد"}</div>;
  }

  return (
    <main dir="rtl" className="container mx-auto px-4 py-8 max-w-3xl">
      <div className="flex justify-between items-center flex-wrap gap-3 mb-6">
        <div>
          <Link href="/my-tickets" className="text-[var(--color-primary)] text-sm">
            بازگشت به تیکت‌ها
          </Link>

          <h1 className="text-xl font-bold mt-3">{ticket.subject}</h1>

          <p className="text-sm text-[var(--color-muted)] mt-1">
            شماره تیکت: {ticket.ticketCode}
          </p>
        </div>

        <span className="rounded-full bg-[var(--color-background)] px-4 py-2 text-sm">
          {statusLabels[ticket.status]}
        </span>
      </div>

      <div className="border rounded-2xl p-4 sm:p-6 space-y-5">
        {ticket.messages.map((item) => (
          <div
            key={item._id}
            className={`flex ${
              item.senderRole === "USER"
                ? "justify-start"
                : "justify-end"
            }`}
          >
            <div
              className={`max-w-[85%] rounded-2xl p-4 ${
                item.senderRole === "USER"
                  ? "bg-[var(--color-hover)] text-[var(--color-text)]-900"
                  : "bg-[var(--color-hover)] text-[var(--color-text)]-900"
              }`}
            >
              <p className="font-bold text-sm mb-2">
                {item.senderRole === "USER" ? "شما" : "پشتیبانی"}
              </p>

              <p className="whitespace-pre-wrap break-words">
                {item.message}
              </p>

              <p className="text-xs text-[var(--color-muted)] mt-3">
                {new Date(item.createdAt).toLocaleString("fa-IR")}
              </p>
            </div>
          </div>
        ))}
      </div>

      {error && (
        <p className="text-[var(--color-primary)] text-sm mt-4">{error}</p>
      )}

      {ticket.status !== "closed" ? (
        <div className="mt-5 space-y-3">
          <form onSubmit={sendMessage} className="space-y-3">
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
              maxLength={5000}
              placeholder="پیام خود را بنویسید..."
              className="w-full border rounded-xl p-4 bg-transparent"
            />

            <button
              disabled={sending || !message.trim()}
              className="bg-[var(--color-primary)] hover:opacity-90 text-[var(--color-primary)] rounded-xl px-6 py-3 disabled:opacity-50"
            >
              {sending ? "در حال ارسال..." : "ارسال پیام"}
            </button>
          </form>

          <button
            onClick={closeTicket}
            className="text-[var(--color-primary)] text-sm"
          >
            بستن تیکت
          </button>
        </div>
      ) : (
        <p className="text-center text-[var(--color-muted)] mt-6">
          این تیکت بسته شده است و امکان ارسال پیام وجود ندارد.
        </p>
      )}
    </main>
  );
}
