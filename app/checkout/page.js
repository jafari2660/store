"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useCart } from "../context/ContextCart";


import {
  FiShoppingBag,
  FiBookOpen,
  FiArrowLeft,
  FiTag,
  FiCreditCard,
  FiShield,
  FiCheckCircle,
  FiShoppingCart,
} from "react-icons/fi";

export default function Checkout() {
  const { cart, setCart, clearCart, loading: cartLoading } = useCart();

  const [loading, setLoading] = useState(false);
  const [discountCode, setDiscountCode] = useState("");
  const [discountError, setDiscountError] = useState("");
  const [discountSuccess, setDiscountSuccess] = useState("");
  const [applyingDiscount, setApplyingDiscount] = useState(false);
  const [orderError, setOrderError] = useState("");
  const [appliedDiscountCode, setAppliedDiscountCode] = useState("");
  const [orderCode, setOrderCode] = useState("");
  const [orderSavings, setOrderSavings] = useState(0);
  const [orderSuccess, setOrderSuccess] = useState(false);

  useEffect(() => {
  const params = new URLSearchParams(window.location.search);
  const payment = params.get("payment");

  if (payment === "success") {
    setOrderCode(params.get("orderCode") || "");
    setOrderSavings(Number(params.get("savings")) || 0);
    setOrderSuccess(true);
    clearCart();

    window.history.replaceState({}, "", "/checkout");
  } else if (payment === "failed") {
    setOrderError(
      "پرداخت کامل نشد. سبد خرید شما حفظ شده است؛ دوباره تلاش کنید."
    );

    window.history.replaceState({}, "", "/checkout");
  }
}, []);

  const items = cart?.items || [];

  // مجموع قیمت اصلی کتاب‌ها
  const totalPrice = items.reduce((total, item) => {
    return total + (Number(item.product?.price) || 0);
  }, 0);

  // مجموع تخفیف روی خود کتاب‌ها
  const productsDiscount = items.reduce((total, item) => {
    const product = item.product;

    if (
      product?.discountPrice != null &&
      Number(product.discountPrice) < Number(product.price)
    ) {
      return total + (Number(product.price) - Number(product.discountPrice));
    }

    return total;
  }, 0);

  // قیمت کتاب‌ها پس از تخفیف محصولات
  const productsFinalPrice = totalPrice - productsDiscount;

  // تخفیف کد تخفیف
  const appliedDiscount = Math.min(
    productsFinalPrice,
    Math.max(0, Number(cart?.discountPrice) || 0),
  );

  // مبلغ نهایی قابل پرداخت
  const payableAmount = Math.max(0, productsFinalPrice - appliedDiscount);

  // ثبت سفارش
   async function handleOrderSubmit() {
    if (loading || items.length === 0) return;

    setLoading(true);
    setOrderError("");

    try {
      const res = await fetch("/api/payment/zarinpal/request", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({}),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data.message || data.error || "مشکلی در ثبت سفارش پیش آمده است",
        );
      }

      if (data.paymentUrl) {
        window.location.assign(data.paymentUrl);
        return;
      }

      setOrderCode(data.orderCode || "");
      setOrderSavings(Number(data.orderSavings) || 0);
      await clearCart();
      setOrderSuccess(true);
    } catch (error) {
      setOrderError(
        error.message || "ارتباط با سرور برقرار نشد. دوباره تلاش کنید.",
      );
    } finally {
      setLoading(false);
    }
  }

  // اعمال کد تخفیف
  async function applyDiscount() {
    if (applyingDiscount) return;

    const enteredCode = discountCode.trim();

    if (!enteredCode) {
      setDiscountError("لطفاً کد تخفیف را وارد کنید");
      setDiscountSuccess("");
      return;
    }

    // بررسی تکراری بودن کد تخفیف
    if (
      appliedDiscountCode &&
      enteredCode.toLowerCase() === appliedDiscountCode.toLowerCase()
    ) {
      setDiscountError("این کد تخفیف قبلاً وارد و اعمال شده است");
      setDiscountSuccess("");
      return;
    }

    setApplyingDiscount(true);
    setDiscountError("");
    setDiscountSuccess("");

    try {
      const res = await fetch("/api/discount-codes/home", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          code: enteredCode,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data.error || data.message || "اعمال کد تخفیف ناموفق بود",
        );
      }

      setCart((prev) => ({
        ...prev,
        discountPrice: Number(data.discountPrice) || 0,
      }));

      // ذخیره کد تخفیف اعمال‌شده
      setAppliedDiscountCode(enteredCode);

      setDiscountSuccess("کد تخفیف با موفقیت اعمال شد");
      setDiscountError("");
    } catch (error) {
      setDiscountError(error.message || "مشکلی در اعمال کد تخفیف پیش آمده است");
    } finally {
      setApplyingDiscount(false);
    }
  }

  // نمایش وضعیت دریافت اطلاعات
  if (cartLoading) {
    return (
      <main
        dir="rtl"
        className="flex min-h-[70vh] items-center justify-center bg-[var(--color-background)] px-4"
      >
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-[var(--color-hover)] border-t-[var(--color-primary)]" />

          <p className="text-sm text-[var(--color-muted)]">
            در حال دریافت اطلاعات سفارش...
          </p>
        </div>
      </main>
    );
  }

  // نمایش پیام موفقیت پس از ثبت سفارش
  if (orderSuccess) {
    return (
      <main
        dir="rtl"
        className="flex min-h-screen items-center justify-center bg-[var(--color-background)] px-4 py-12"
      >
        <div className="w-full max-w-md rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center shadow-xl">
          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
            <FiCheckCircle className="text-5xl text-green-600" />
          </div>

          <h2 className="mb-3 text-2xl font-extrabold text-[var(--color-text)]">
            سفارش شما با موفقیت ثبت شد!
          </h2>

          <p className="mb-6 text-sm leading-7 text-[var(--color-muted)]">
            از خرید شما سپاسگزاریم ❤️ سفارش شما ثبت شده است.
          </p>

          {/* کد پیگیری */}

          <div className="mb-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-4">
            <p className="text-xs text-[var(--color-muted)]">
              کد پیگیری سفارش شما
            </p>

            <p
              dir="ltr"
              className="mt-2 select-all text-lg font-bold tracking-wider text-[var(--color-primary)]"
            >
              {orderCode}
            </p>
          </div>

          {/* سود خرید */}

          <div className="mb-5 rounded-xl bg-green-50 p-4">
            <p className="text-sm font-semibold text-green-700">
              مجموع سود شما از این خرید
            </p>

            <p className="mt-2 text-xl font-bold text-green-700">
              {orderSavings.toLocaleString("fa-IR")} تومان
            </p>
          </div>

          <div className="rounded-xl bg-[var(--color-hover)] px-4 py-3 text-sm font-medium text-[var(--color-primary)]">
            تا چند لحظه دیگر به فروشگاه منتقل می‌شوید...
          </div>
        </div>
      </main>
    );
  }

  // سبد خرید خالی
  if (!cart || items.length === 0) {
    return (
      <main
        dir="rtl"
        className="flex min-h-[70vh] items-center justify-center bg-[var(--color-background)] px-4 py-12"
      >
        <div className="flex w-full max-w-xl flex-col items-center rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-12 text-center shadow-sm">
          <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-[var(--color-hover)]">
            <FiShoppingCart className="text-4xl text-[var(--color-primary)]" />
          </div>

          <h2 className="text-xl font-bold text-[var(--color-text)]">
            سبد خرید شما خالی است
          </h2>

          <p className="mt-3 text-sm text-[var(--color-muted)]">
            برای ثبت سفارش ابتدا کتاب مورد نظرتان را به سبد خرید اضافه کنید.
          </p>

          <Link
            href="/"
            className="mt-7 flex items-center gap-2 rounded-xl bg-[var(--color-primary)] px-7 py-3 text-sm font-semibold text-white transition hover:opacity-90"
          >
            بازگشت به فروشگاه
            <FiArrowLeft />
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[var(--color-background)] px-4 py-8 sm:py-12"
    >
      <div className="mx-auto max-w-6xl">
        {/* عنوان صفحه */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="flex items-center gap-3 text-2xl font-bold text-[var(--color-text)]">
              <FiCreditCard className="text-[var(--color-primary)]" />
              تکمیل سفارش
            </h1>

            <p className="mt-2 text-sm text-[var(--color-muted)]">
              سفارش خود را بررسی و برای ثبت نهایی آماده کنید.
            </p>
          </div>

          <Link
            href="/cart"
            className="flex items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2.5 text-sm text-[var(--color-text)] transition hover:bg-[var(--color-hover)]"
          >
            بازگشت به سبد خرید
            <FiArrowLeft />
          </Link>
        </div>

        {/* مراحل خرید */}
        <div className="mb-8 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div className="flex flex-1 items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-hover)] text-sm font-bold text-[var(--color-primary)]">
                <FiCheckCircle />
              </span>

              <span className="text-xs font-medium text-[var(--color-muted)] sm:text-sm">
                سبد خرید
              </span>
            </div>

            <div className="h-px flex-1 bg-[var(--color-border)]" />

            <div className="flex flex-1 items-center justify-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-primary)] text-sm font-bold text-white">
                ۲
              </span>

              <span className="text-xs font-bold text-[var(--color-primary)] sm:text-sm">
                ثبت سفارش
              </span>
            </div>

            <div className="h-px flex-1 bg-[var(--color-border)]" />

            <div className="flex flex-1 items-center justify-end gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-hover)] text-sm font-bold text-[var(--color-muted)]">
                ۳
              </span>

              <span className="text-xs text-[var(--color-muted)] sm:text-sm">
                پرداخت
              </span>
            </div>
          </div>
        </div>

        {/* خطای ثبت سفارش */}
        {orderError && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {orderError}
          </div>
        )}

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
          {/* بخش اصلی سفارش */}
          <section className="space-y-6 lg:col-span-2">
            {/* کتاب‌های سفارش */}
            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-lg font-bold text-[var(--color-text)]">
                  <FiBookOpen className="text-[var(--color-primary)]" />
                  کتاب‌های سفارش
                </h2>

                <span className="rounded-lg bg-[var(--color-hover)] px-3 py-1.5 text-xs font-semibold text-[var(--color-primary)]">
                  {items.length.toLocaleString("fa-IR")} کتاب
                </span>
              </div>

              <div className="space-y-4">
                {items.map((item) => {
                  const product = item.product;
                  const productId = product?._id || item._id;

                  return (
                    <div
                      key={productId}
                      className="flex items-center gap-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-3"
                    >
                      <div className="flex h-16 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[var(--color-hover)]">
                        {product?.image ? (
                          <img
                            src={product.image}
                            alt={product?.name || "تصویر کتاب"}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <FiBookOpen className="text-2xl text-[var(--color-primary)]" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-2 text-sm font-bold text-[var(--color-text)]">
                          {product?.name || "محصول نامشخص"}
                        </p>

                        <p className="mt-2 flex items-center gap-1 text-xs text-[var(--color-muted)]">
                          <FiBookOpen />
                          کتاب دیجیتال
                        </p>
                      </div>

                      {/* قیمت و تخفیف کتاب */}
                      <div className="shrink-0 text-left">
                        {product?.discountPrice != null &&
                        Number(product.discountPrice) <
                          Number(product.price) ? (
                          <>
                            <p className="text-xs text-[var(--color-muted)] line-through">
                              {Number(product.price).toLocaleString("fa-IR")}{" "}
                              تومان
                            </p>

                            <p className="mt-1 text-sm font-bold text-[var(--color-primary)]">
                              {Number(product.discountPrice).toLocaleString(
                                "fa-IR",
                              )}{" "}
                              تومان
                            </p>

                            <span className="mt-1 inline-block rounded-md bg-[var(--color-hover)] px-2 py-1 text-xs font-semibold text-[var(--color-primary)]">
                              تخفیف ویژه
                            </span>
                          </>
                        ) : (
                          <>
                            <p className="text-sm font-bold text-[var(--color-primary)]">
                              {Number(product?.price || 0).toLocaleString(
                                "fa-IR",
                              )}
                            </p>

                            <span className="text-xs text-[var(--color-muted)]">
                              تومان
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* کد تخفیف */}
            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm">
              <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-[var(--color-text)]">
                <FiTag className="text-[var(--color-primary)]" />
                کد تخفیف
              </h2>

              <p className="mb-4 text-sm leading-7 text-[var(--color-muted)]">
                اگر کد تخفیف دارید، می‌توانید آن را در این قسمت وارد کنید.
              </p>

              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  type="text"
                  value={discountCode}
                  onChange={(e) => {
                    setDiscountCode(e.target.value);
                    setDiscountError("");
                    setDiscountSuccess("");
                  }}
                  placeholder="کد تخفیف را وارد کنید"
                  className="min-w-0 flex-1 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] px-4 py-3 text-sm text-[var(--color-text)] outline-none placeholder:text-[var(--color-muted)] disabled:cursor-not-allowed disabled:opacity-60"
                />

                <button
                  type="button"
                  onClick={applyDiscount}
                  disabled={applyingDiscount || !discountCode.trim()}
                  className="rounded-xl bg-[var(--color-primary)] px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {applyingDiscount ? "در حال بررسی..." : "اعمال کد"}
                </button>
              </div>

              {discountError && (
                <p className="mt-3 text-sm text-red-500">{discountError}</p>
              )}

              {discountSuccess && (
                <p className="mt-3 text-sm text-green-600">{discountSuccess}</p>
              )}
            </div>

            {/* توضیحات محصول دیجیتال */}
            <div className="flex gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-hover)]">
                <FiShield className="text-xl text-[var(--color-primary)]" />
              </div>

              <div>
                <h3 className="font-bold text-[var(--color-text)]">
                  خرید کتاب دیجیتال
                </h3>

                <p className="mt-2 text-xs leading-7 text-[var(--color-muted)]">
                  محصولات این فروشگاه دیجیتال هستند و پس از تکمیل موفق فرآیند
                  خرید، دسترسی به فایل‌های کتاب طبق شرایط فروشگاه در اختیار شما
                  قرار می‌گیرد.
                </p>
              </div>
            </div>
          </section>

          {/* خلاصه پرداخت */}

          <aside className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm lg:sticky lg:top-6">
            <h2 className="flex items-center gap-2 text-lg font-bold text-[var(--color-text)]">
              <FiShoppingBag className="text-[var(--color-primary)]" />
              خلاصه سفارش
            </h2>

            <div className="mt-6 flex items-center justify-between text-sm">
              <span className="text-[var(--color-muted)]">تعداد کتاب‌ها</span>

              <span className="font-semibold text-[var(--color-text)]">
                {items.length.toLocaleString("fa-IR")} عدد
              </span>
            </div>

            <div className="mt-5 flex items-center justify-between gap-3 text-sm">
              <span className="text-[var(--color-muted)]">مبلغ سفارش</span>

              <span className="font-semibold text-[var(--color-text)]">
                {totalPrice.toLocaleString("fa-IR")} تومان
              </span>
            </div>

{productsDiscount > 0 && (
  <div className="mt-4 flex items-center justify-between gap-3 text-sm">
    <span className="text-green-600">تخفیف محصولات</span>
    <span className="font-semibold text-green-600">
      {productsDiscount.toLocaleString("fa-IR")} تومان
    </span>
  </div>
)}

            {appliedDiscount > 0 && (
              <div className="mt-4 flex items-center justify-between gap-3 text-sm">
                <span className="text-green-600">تخفیف کد تخفیف</span>

                <span className="font-semibold text-green-600">
                  {appliedDiscount.toLocaleString("fa-IR")} تومان
                </span>
              </div>
            )}

            {appliedDiscountCode && (
  <div className="mt-3 flex items-center justify-between gap-3 text-sm">
    <span className="text-[var(--color-muted)]">
      کد تخفیف اعمال‌شده
    </span>
    <span className="font-semibold text-[var(--color-primary)]">
      {appliedDiscountCode}
    </span>
  </div>
)}

            <div className="mt-5 flex items-center justify-between gap-3 rounded-xl bg-green-50 p-4">
              <span className="text-sm font-bold text-green-700">
                مجموع سود شما از خرید
              </span>

              <span className="text-sm font-bold text-green-700">
                {(productsDiscount + appliedDiscount).toLocaleString("fa-IR")}{" "}
                تومان
              </span>
            </div>

            <div className="my-5 border-t border-[var(--color-border)]" />

            <div className="flex items-center justify-between gap-3">
              <span className="font-bold text-[var(--color-text)]">
                مبلغ قابل پرداخت
              </span>

              <div className="flex items-center gap-2">
                <p className="text-xl font-bold text-[var(--color-primary)]">
                  {payableAmount.toLocaleString("fa-IR")}
                </p>

                <span className="text-xs text-[var(--color-muted)]">تومان</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleOrderSubmit}
              disabled={loading || items.length === 0}
              className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-3.5 font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  در حال ثبت سفارش...
                </>
              ) : (
                <>
                  <FiCreditCard className="text-lg" />
                  ثبت سفارش
                </>
              )}
            </button>
            <p className="mt-4 text-center text-xs leading-6 text-[var(--color-muted)]">
              با ثبت سفارش، اطلاعات سفارش شما برای پردازش به سرور ارسال می‌شود.
            </p>

            <Link
              href="/cart"
              className="mt-5 flex items-center justify-center gap-2 text-sm font-medium text-[var(--color-primary)] transition hover:opacity-70"
            >
              ویرایش سبد خرید
              <FiArrowLeft />
            </Link>
          </aside>
        </div>
      </div>
    </main>
  );
}
