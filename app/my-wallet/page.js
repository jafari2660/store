"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function MyWalletPage() {
  const [wallet, setWallet] = useState({ balance: 0, transactions: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [amount, setAmount] = useState("");
  const [charging, setCharging] = useState(false);
  const [chargeError, setChargeError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadWallet() {
      try {
        const response = await fetch("/api/users/wallet", {
          cache: "no-store",
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "دریافت کیف پول ناموفق بود.");
        }

        const topupResult = new URLSearchParams(window.location.search).get(
          "topup",
        );

        if (topupResult === "success") {
          setMessage("کیف پول با موفقیت شارژ شد.");
        } else if (topupResult === "failed") {
          setMessage("پرداخت انجام نشد یا تأیید نشد.");
        }

        window.history.replaceState({}, "", "/my-wallet");

        setWallet(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadWallet();
  }, []);

  async function startWalletTopUp(event) {
    event.preventDefault();
    setChargeError("");

    const amountValue = Number(amount);

    if (!Number.isSafeInteger(amountValue) || amountValue < 10000) {
      setChargeError("مبلغ شارژ باید حداقل ۱۰ هزار تومان باشد.");
      return;
    }

    setCharging(true);

    try {
      const response = await fetch("/api/users/wallet/topup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: amountValue }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "شروع پرداخت ناموفق بود.");
      }

      window.location.assign(data.paymentUrl);
    } catch (error) {
      setChargeError(error.message);
      setCharging(false);
    }
  }

  return (
    <main dir="rtl" className="min-h-screen bg-[var(--color-bg)] px-4 py-10">
      <div className="mx-auto max-w-4xl">
        <Link href="/account" className="text-sm text-[var(--color-primary)]">
          بازگشت به داشبورد
        </Link>

        <h1 className="mt-5 text-2xl font-bold text-[var(--color-text)]">
          کیف پول من
        </h1>

        {message && (
          <p className="mt-4 rounded-xl bg-[var(--color-hover)] p-3 text-sm">
            {message}
          </p>
        )}

        <section className="mt-6 rounded-2xl bg-[var(--color-primary)] p-6 text-white">
          <p className="text-sm opacity-80">موجودی قابل استفاده</p>
          <p className="mt-2 text-3xl font-bold">
            {loading ? "..." : wallet.balance.toLocaleString("fa-IR")} تومان
          </p>
        </section>

        <form
          onSubmit={startWalletTopUp}
          className="mt-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5"
        >
          <h2 className="font-bold">شارژ کیف پول</h2>

          <label className="mt-4 block text-sm">
            مبلغ شارژ به تومان
            <input
              type="number"
              min="10000"
              max="50000000"
              step="1000"
              required
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              className="mt-2 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3"
              placeholder="مثلاً ۱۰۰۰۰۰"
            />
          </label>

          {chargeError && (
            <p className="mt-3 text-sm text-[var(--color-primary)]">{chargeError}</p>
          )}

          <button
            type="submit"
            disabled={charging}
            className="mt-4 rounded-xl bg-[var(--color-primary)] px-5 py-3 font-semibold text-white disabled:opacity-60"
          >
            {charging ? "در حال انتقال به درگاه..." : "پرداخت و شارژ"}
          </button>
        </form>

        {error && <p className="mt-5 text-sm text-[var(--color-primary)]">{error}</p>}

        <section className="mt-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
          <h2 className="font-bold">گردش کیف پول</h2>

          {loading ? (
            <p className="mt-4 text-sm text-[var(--color-muted)]">
              در حال دریافت تراکنش‌ها...
            </p>
          ) : wallet.transactions.length === 0 ? (
            <p className="mt-4 text-sm text-[var(--color-muted)]">
              هنوز تراکنشی ثبت نشده است.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-[var(--color-border)]">
              {wallet.transactions.map((transaction) => (
                <article
                  key={transaction._id}
                  className="flex flex-wrap justify-between gap-3 py-4"
                >
                  <div>
                    <p className="font-medium">
                      {transaction.description || "تراکنش کیف پول"}
                    </p>
                    <p className="mt-1 text-xs text-[var(--color-muted)]">
                      {new Date(transaction.createdAt).toLocaleString("fa-IR")}
                    </p>
                  </div>

                  <p
                    className={
                      transaction.type === "credit"
                        ? "font-bold text-[var(--color-primary)]"
                        : "font-bold text-[var(--color-primary)]"
                    }
                  >
                    {transaction.type === "credit" ? "+" : "−"}
                    {transaction.amount.toLocaleString("fa-IR")} تومان
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
