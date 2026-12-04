"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

export default function ProductComments({ productId }) {
  const router = useRouter();
  const { status } = useSession();
  const [comments, setComments] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    fetch(`/api/products/${productId}/comments`, { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "دریافت نظرات ناموفق بود");
        }

        if (active) setComments(data);
      })
      .catch((error) => {
        if (active) setMessage(error.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [productId]);

  async function submit(event) {
    event.preventDefault();

    if (status !== "authenticated") {
      router.push("/auth/login");
      return;
    }

    setSending(true);
    setMessage("");

    try {
      const response = await fetch(`/api/products/${productId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "ثبت نظر ناموفق بود");
      }

      setText("");
      setMessage(data.message);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-[var(--color-text)] sm:p-6">
      <h2 className="text-lg font-bold">نظرات کاربران</h2>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="mt-4 space-y-3">
          {comments.length ? (
            comments.map((comment) => (
              <article
                key={comment._id}
                className="rounded-lg border border-[var(--color-border)] p-3"
              >
                <p className="text-sm font-bold">
                  {comment.user?.name || "کاربر"}
                </p>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-7">
                  {comment.text}
                </p>
                <time className="mt-2 block text-xs text-[var(--color-muted)]">
                  {new Date(comment.createdAt).toLocaleDateString("fa-IR")}
                </time>
              </article>
            ))
          ) : (
            <p className="text-sm text-[var(--color-muted)]">
              هنوز نظری ثبت نشده است.
            </p>
          )}
        </div>
      )}

      <form onSubmit={submit} className="mt-5 space-y-3">
        <label htmlFor="product-comment" className="block text-sm font-semibold">
          نظر شما
        </label>
        <textarea
          id="product-comment"
          required
          minLength={3}
          maxLength={2000}
          value={text}
          onChange={(event) => setText(event.target.value)}
          rows={4}
          className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-3 text-[var(--color-text)]"
          placeholder="نظر خود را بنویسید..."
        />
        <button
          disabled={sending || !text.trim()}
          className="rounded-lg bg-[var(--color-primary)] px-4 py-2 text-white disabled:opacity-50"
        >
          {sending ? "در حال ثبت…" : "ثبت نظر"}
        </button>
        <p aria-live="polite" className="text-sm text-[var(--color-muted)]">
          {message || "نظر شما پس از تأیید مدیر نمایش داده می‌شود."}
        </p>
      </form>
    </section>
  );
}