"use client";

import React, { useEffect, useMemo, useState } from "react";
import Header from "@/components/ui/Header";
import Sidebar from "@/components/ui/Sidebar";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import GeneralError from "@/components/ui/GeneralError";
import AuthWrapper from "@/components/auth/Auth";

function getSaleDate(order) {
  return new Date(order.paidAt || order.createdAt);
}

function getDayKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getMonthKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

function formatPrice(amount) {
  return `${Number(amount || 0).toLocaleString("fa-IR")} تومان`;
}

function buildChartData(sales, range) {
  const now = new Date();
  const buckets = [];

  if (range === "daily") {
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    for (let offset = 29; offset >= 0; offset -= 1) {
      const date = new Date(today);
      date.setDate(date.getDate() - offset);

      buckets.push({
        key: getDayKey(date),
        label: date.toLocaleDateString("fa-IR", {
          day: "numeric",
          month: "numeric",
        }),
        amount: 0,
      });
    }
  } else if (range === "monthly") {
    for (let offset = 11; offset >= 0; offset -= 1) {
      const date = new Date(now.getFullYear(), now.getMonth() - offset, 1);

      buckets.push({
        key: getMonthKey(date),
        label: date.toLocaleDateString("fa-IR", { month: "short" }),
        amount: 0,
      });
    }
  } else {
    for (let offset = 4; offset >= 0; offset -= 1) {
      const year = now.getFullYear() - offset;

      buckets.push({
        key: String(year),
        label: new Date(year, 0, 1).toLocaleDateString("fa-IR", {
          year: "numeric",
        }),
        amount: 0,
      });
    }
  }

  const bucketMap = new Map(buckets.map((bucket) => [bucket.key, bucket]));

  sales.forEach((order) => {
    const date = getSaleDate(order);
    if (Number.isNaN(date.getTime())) return;

    let key;

    if (range === "daily") {
      key = getDayKey(date);
    } else if (range === "monthly") {
      key = getMonthKey(date);
    } else {
      key = String(date.getFullYear());
    }

    const bucket = bucketMap.get(key);
    if (bucket) {
      bucket.amount += Number(order.finalPrice || 0);
    }
  });

  return buckets;
}

function getStats(sales, startDate, endDate) {
  const matchingSales = sales.filter((order) => {
    const date = getSaleDate(order);
    return date >= startDate && date < endDate;
  });

  return {
    amount: matchingSales.reduce(
      (total, order) => total + Number(order.finalPrice || 0),
      0
    ),
    count: matchingSales.length,
  };
}

export default function AdminDashboard() {
  const [sales, setSales] = useState([]);
  const [range, setRange] = useState("daily");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchSales() {
      try {
        const response = await fetch("/api/admin/sales");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "دریافت آمار فروش ناموفق بود");
        }

        setSales(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    }

    fetchSales();
  }, []);

  const chartData = useMemo(
    () => buildChartData(sales, range),
    [sales, range]
  );

  const stats = useMemo(() => {
    const now = new Date();
    const todayStart = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    );
    const tomorrowStart = new Date(todayStart);
    tomorrowStart.setDate(tomorrowStart.getDate() + 1);

    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const yearStart = new Date(now.getFullYear(), 0, 1);

    return {
      today: getStats(sales, todayStart, tomorrowStart),
      month: getStats(sales, monthStart, tomorrowStart),
      year: getStats(sales, yearStart, tomorrowStart),
    };
  }, [sales]);

  const maxAmount = Math.max(...chartData.map((item) => item.amount), 0);

  return (
    <AuthWrapper>
      <div className="min-w-0 flex-1 px-1 sm:px-2 md:px-3">
        <div className="flex min-h-screen w-full">
          <div className="hidden md:block md:w-64 md:shrink-0">
            <Sidebar />
          </div>

          <div className="min-w-0 flex-1 p-2 sm:p-3 md:p-4">
            <Header />

            <main className="content mt-4 min-h-[calc(100vh-6rem)] w-full rounded-2xl p-3 text-[var(--color-text)] sm:p-4 md:p-6">
              <h1 className="mb-5 text-lg font-bold sm:text-xl">
                آمار فروش
              </h1>

              {error && <GeneralError error={error} />}

              {loading ? (
                <LoadingSpinner />
              ) : (
                <>
                  <section className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {[
                      ["فروش امروز", stats.today],
                      ["فروش این ماه", stats.month],
                      ["فروش امسال", stats.year],
                    ].map(([title, item]) => (
                      <div
                        key={title}
                        className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm"
                      >
                        <p className="mb-3 text-sm text-[var(--color-muted)]">
                          {title}
                        </p>
                        <p className="text-lg font-bold text-[var(--color-primary)]">
                          {formatPrice(item.amount)}
                        </p>
                        <p className="mt-2 text-xs text-[var(--color-muted)]">
                          {item.count.toLocaleString("fa-IR")} سفارش پرداخت‌شده
                        </p>
                      </div>
                    ))}
                  </section>

                  <section className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
                    <div className="flex flex-col gap-3 border-b border-[var(--color-border)] p-4 sm:flex-row sm:items-center sm:justify-between">
                      <h2 className="font-bold">نمودار فروش</h2>

                      <div className="flex flex-wrap gap-2">
                        {[
                          ["daily", "روزانه"],
                          ["monthly", "ماهانه"],
                          ["yearly", "سالانه"],
                        ].map(([value, label]) => (
                          <button
                            key={value}
                            type="button"
                            onClick={() => setRange(value)}
                            className={`rounded-lg border px-3 py-2 text-sm transition ${
                              range === value
                                ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-white"
                                : "border-[var(--color-border)] text-[var(--color-text)] hover:bg-[var(--color-hover)]"
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="overflow-x-auto p-4">
                      <div className="flex h-[270px] min-w-[700px] items-end gap-2">
                        {chartData.map((item, index) => {
                          const height =
                            maxAmount > 0
                              ? Math.max((item.amount / maxAmount) * 100, 2)
                              : 0;

                          const showLabel =
                            range !== "daily" ||
                            index % 5 === 0 ||
                            index === chartData.length - 1;

                          return (
                            <div
                              key={item.key}
                              title={`${item.label}: ${formatPrice(item.amount)}`}
                              className="flex h-full min-w-4 flex-1 flex-col items-center justify-end gap-2"
                            >
                              <div className="flex h-[220px] w-full items-end">
                                <div
                                  className="w-full rounded-t-md bg-[var(--color-primary)] transition-all"
                                  style={{ height: `${height}%` }}
                                />
                              </div>
                              <span className="h-6 text-center text-[10px] text-[var(--color-muted)]">
                                {showLabel ? item.label : ""}
                              </span>
                            </div>
                          );
                        })}
                      </div>

                      {sales.length === 0 && (
                        <p className="mt-3 text-center text-sm text-[var(--color-muted)]">
                          هنوز فروش پرداخت‌شده‌ای ثبت نشده است
                        </p>
                      )}
                    </div>
                  </section>
                </>
              )}
            </main>
          </div>

          <div className="md:hidden">
            <Sidebar />
          </div>
        </div>
      </div>
    </AuthWrapper>
  );
}