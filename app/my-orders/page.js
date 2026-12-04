
"use client";

import Link from "next/link";
import React, { useEffect, useState } from "react";
import {
  FiCalendar,
  FiPackage,
  FiCreditCard,
  FiClock,
  FiCheckCircle,
  FiXCircle,
  FiArrowLeft,
  FiShoppingBag,
  FiAlertCircle,
  FiRefreshCw,
} from "react-icons/fi";

const statusStyles = {
  "در انتظار": {
    icon: FiClock,
    color: "text-[var(--color-primary)]",
    background: "bg-amber-500/10",
  },
  "در حال پردازش": {
    icon: FiRefreshCw,
    color: "text-blue-600",
    background: "bg-blue-500/10",
  },
  "تکمیل شده": {
    icon: FiCheckCircle,
    color: "text-[var(--color-primary)]",
    background: "bg-green-500/10",
  },
  "لغو شده": {
    icon: FiXCircle,
    color: "text-[var(--color-primary)]",
    background: "bg-red-500/10",
  },
};

const formatPrice = (price) =>
  (Number(price) || 0).toLocaleString("fa-IR");

const MyOrder = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchOrders() {
      try {
        const res = await fetch("/api/orders");

        if (!res.ok) {
          throw new Error("دریافت سفارش‌ها با مشکل مواجه شد");
        }

        const data = await res.json();
        setOrders(Array.isArray(data) ? data : data.orders || []);
      } catch (err) {
        setError(err.message || "ارتباط با سرور برقرار نشد");
      } finally {
        setLoading(false);
      }
    }

    fetchOrders();
  }, []);

  if (loading) {
    return (
      <main
        dir="rtl"
        className="min-h-[60vh] flex items-center justify-center bg-[var(--color-bg)]"
      >
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-[var(--color-border)] border-t-[var(--color-primary)]" />
          <p className="text-sm text-[var(--color-muted)]">
            در حال دریافت سفارش‌ها...
          </p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main
        dir="rtl"
        className="min-h-[60vh] flex items-center justify-center bg-[var(--color-bg)] px-4"
      >
        <div className="w-full max-w-md rounded-2xl border border-red-500/20 bg-[var(--color-surface)] p-6 text-center shadow-sm">
          <FiAlertCircle className="mx-auto mb-3 text-4xl text-red-500" />
          <h2 className="mb-2 font-bold text-[var(--color-text)]">
            خطا در دریافت سفارش‌ها
          </h2>
          <p className="text-sm text-[var(--color-muted)]">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-5 rounded-xl bg-[var(--color-primary)] px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
          >
            تلاش مجدد
          </button>
        </div>
      </main>
    );
  }

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[var(--color-bg)] py-8 sm:py-12"
    >
      <div className="container mx-auto max-w-7xl px-4">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Sidebar */}
          <aside className="lg:col-span-3">
            <div className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
              <div className="border-b border-[var(--color-border)] p-5">
                <h2 className="font-bold text-[var(--color-text)]">
                  حساب کاربری
                </h2>
                <p className="mt-1 text-xs text-[var(--color-muted)]">
                  مدیریت حساب و سفارش‌ها
                </p>
              </div>

              <nav className="space-y-1 p-3">
                <Link
                  href="/my-orders"
                  className="flex items-center gap-3 rounded-xl bg-[var(--color-primary)]/10 px-4 py-3 text-sm font-semibold text-[var(--color-primary)]"
                >
                  <FiShoppingBag className="text-lg" />
                  سفارش‌های من
                </Link>

                <Link
                  href="/my-addresses"
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-[var(--color-text)] transition hover:bg-[var(--color-bg)]"
                >
                  <FiPackage className="text-lg" />
                  آدرس‌های من
                </Link>

                <Link
                  href="/favorites"
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-[var(--color-text)] transition hover:bg-[var(--color-bg)]"
                >
                  <FiCheckCircle className="text-lg" />
                  لیست علاقه‌مندی‌ها
                </Link>

                <Link
                  href="/my-profile"
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-[var(--color-text)] transition hover:bg-[var(--color-bg)]"
                >
                  <FiCreditCard className="text-lg" />
                  ویرایش حساب
                </Link>
              </nav>
            </div>
          </aside>

          {/* Main */}
          <section className="lg:col-span-9">
            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm sm:p-6">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] pb-5">
                <div>
                  <h1 className="text-xl font-bold text-[var(--color-text)]">
                    تاریخچه سفارشات
                  </h1>
                  <p className="mt-1 text-sm text-[var(--color-muted)]">
                    مشاهده و پیگیری سفارش‌های ثبت‌شده
                  </p>
                </div>

                <span className="rounded-full bg-[var(--color-primary)]/10 px-4 py-2 text-sm font-semibold text-[var(--color-primary)]">
                  {orders.length.toLocaleString("fa-IR")} سفارش
                </span>
              </div>

              {orders.length === 0 ? (
                <div className="flex flex-col items-center py-16 text-center">
                  <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-[var(--color-bg)]">
                    <FiShoppingBag className="text-4xl text-[var(--color-muted)]" />
                  </div>

                  <h2 className="text-lg font-bold text-[var(--color-text)]">
                    هنوز سفارشی ثبت نکرده‌اید
                  </h2>

                  <p className="mt-2 text-sm text-[var(--color-muted)]">
                    بعد از ثبت سفارش، اطلاعات آن را در این قسمت مشاهده می‌کنید.
                  </p>

                  <Link
                    href="/"
                    className="mt-6 flex items-center gap-2 rounded-xl bg-[var(--color-primary)] px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90"
                  >
                    مشاهده کتاب‌ها
                    <FiArrowLeft />
                  </Link>
                </div>
              ) : (
                <div className="space-y-5">
                  {orders.map((order) => {
                    const status =
                      statusStyles[order.status] || statusStyles["در انتظار"];
                    const StatusIcon = status.icon;

                    return (
                      <article
                        key={order._id}
                        className="overflow-hidden rounded-2xl border border-[var(--color-border)] transition hover:shadow-md"
                      >
                        {/* Order Header */}
                        <div className="flex flex-wrap items-center justify-between gap-4 bg-[var(--color-bg)] p-4 sm:p-5">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2 text-sm text-[var(--color-muted)]">
                              <FiCalendar />
                              {new Date(order.createdAt).toLocaleDateString(
                                "fa-IR"
                              )}
                            </div>

                            <p className="break-all text-xs text-[var(--color-muted)]">
                              کد سفارش: {order._id}
                            </p>
                          </div>

                          <span
                            className={`flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold ${status.color} ${status.background}`}
                          >
                            <StatusIcon />
                            {order.status}
                          </span>
                        </div>

                        {/* Products */}
                        <div className="space-y-3 p-4 sm:p-5">
                          <h3 className="flex items-center gap-2 text-sm font-bold text-[var(--color-text)]">
                            <FiPackage className="text-[var(--color-primary)]" />
                            کتاب‌های سفارش
                          </h3>

                          {order.items?.map((item, index) => {
                            const product = item.product;

                            if (!product) return null;

                            return (
                              <div
                                key={product._id || index}
                                className="flex items-center gap-3 rounded-xl bg-[var(--color-bg)] p-3"
                              >
                                {product.image ? (
                                  <img
                                    src={product.image}
                                    alt={product.name || "کتاب"}
                                    className="h-16 w-12 rounded-lg object-cover"
                                  />
                                ) : (
                                  <div className="flex h-16 w-12 items-center justify-center rounded-lg bg-[var(--color-border)]">
                                    <FiPackage className="text-[var(--color-muted)]" />
                                  </div>
                                )}

                                <div className="min-w-0">
                                  <h4 className="line-clamp-2 text-sm font-semibold text-[var(--color-text)]">
                                    {product.name || "کتاب"}
                                  </h4>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {/* Price Summary */}
                        <div className="border-t border-[var(--color-border)] p-4 sm:p-5">
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <div>
                              <p className="text-xs text-[var(--color-muted)]">
                                مبلغ کل
                              </p>
                              <p className="mt-1 text-sm font-semibold text-[var(--color-text)]">
                                {formatPrice(order.totalPrice)} تومان
                              </p>
                            </div>

                            <div>
                              <p className="text-xs text-[var(--color-muted)]">
                                تخفیف محصولات
                              </p>
                              <p className="mt-1 text-sm font-semibold text-[var(--color-primary)]">
                                {formatPrice(order.productsDiscount)} تومان
                              </p>
                            </div>

                            <div>
                              <p className="text-xs text-[var(--color-muted)]">
                                تخفیف کد تخفیف
                              </p>
                              <p className="mt-1 text-sm font-semibold text-[var(--color-primary)]">
                                {formatPrice(order.discountPrice)} تومان
                              </p>
                            </div>
                          </div>

                          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] pt-4">
                            <span className="text-sm font-bold text-[var(--color-text)]">
                              مبلغ نهایی پرداخت
                            </span>

                            <span className="text-lg font-bold text-[var(--color-primary)]">
                              {formatPrice(order.finalPrice)} تومان
                            </span>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
};

export default MyOrder;
