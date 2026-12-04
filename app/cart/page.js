"use client";

import Link from "next/link";
import Image from "next/image";
import { useCart } from "../context/ContextCart";
import "../styles/cart.css";

import {
  FiShoppingCart,
  FiTrash2,
  FiArrowLeft,
  FiBookOpen,
  FiShoppingBag,
} from "react-icons/fi";

export default function Cart() {
  const { cart, removeFromCart, error, loading } = useCart();

  const items = cart?.items || [];

  const totalPrice = items.reduce(
    (total, item) => total + (item.product?.price || 0),
    0,
  );

  // نمایش لودر هنگام دریافت اطلاعات سبد خرید
  if (loading) {
    return (
      <main
        dir="rtl"
        className="flex min-h-[70vh] items-center justify-center bg-[var(--color-background)] px-4"
      >
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-[var(--color-hover)] border-t-[var(--color-primary)]" />

          <p className="text-sm font-medium text-[var(--color-muted)]">
            در حال دریافت سبد خرید...
          </p>
        </div>
      </main>
    );
  }

  // سبد خرید خالی
  if (items.length === 0) {
    return (
      <main
        dir="rtl"
        className="min-h-[70vh] bg-[var(--color-background)] px-4 py-12"
      >
        <div className="mx-auto flex max-w-xl flex-col items-center rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-12 text-center shadow-sm">
          <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-[var(--color-hover)]">
            <FiShoppingCart className="text-4xl text-[var(--color-primary)]" />
          </div>

          <h2 className="text-xl font-bold text-[var(--color-text)]">
            سبد خرید شما خالی است
          </h2>

          <p className="mt-3 text-sm text-[var(--color-muted)]">
            هنوز کتابی به سبد خرید خود اضافه نکرده‌اید.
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
              <FiShoppingCart className="text-[var(--color-primary)]" />
              سبد خرید شما
            </h1>

            <p className="mt-2 text-sm text-[var(--color-muted)]">
              {items.length.toLocaleString("fa-IR")} کتاب در سبد خرید شما قرار
              دارد
            </p>
          </div>

          <Link
            href="/"
            className="flex items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2.5 text-sm text-[var(--color-text)] transition hover:bg-[var(--color-hover)]"
          >
            ادامه خرید
            <FiArrowLeft />
          </Link>
        </div>

        {/* پیام خطا */}
        {error && (
          <div className="mb-5 rounded-xl border border-[var(--color-primary-light)] bg-[var(--color-hover)] px-4 py-3 text-sm text-[var(--color-primary)]">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
          {/* لیست کتاب‌ها */}
          <section className="space-y-4 lg:col-span-2">
            {items.map((item) => {
              const product = item.product;
              const productId = product?._id || item._id;

              return (
                <article
                  key={productId}
                  className="flex flex-col gap-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm transition hover:shadow-md sm:flex-row sm:items-center sm:gap-5"
                >
                  {/* تصویر کتاب */}
                  <Link
                    href={`/products/${product?.slug || productId}`}
                    className="relative h-36 w-28 shrink-0 self-center overflow-hidden rounded-xl bg-[var(--color-background)] sm:self-auto"
                  >
                    {product?.image ? (
                      <Image
                        src={product.image}
                        alt={product?.name || "تصویر کتاب"}
                        fill
                        sizes="112px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center gap-2 text-xs text-[var(--color-muted)]">
                        <FiBookOpen className="text-3xl" />
                        تصویر موجود نیست
                      </div>
                    )}
                  </Link>

                  {/* اطلاعات کتاب */}
                  <div className="flex min-w-0 flex-1 flex-col justify-between self-stretch">
                    <div>
                      <Link
                        href={`/products/${product?.slug || productId}`}
                        className="line-clamp-2 text-base font-bold text-[var(--color-text)] transition hover:text-[var(--color-primary)]"
                      >
                        {product?.name || "محصول نامشخص"}
                      </Link>

                      <p className="mt-2 flex items-center gap-2 text-xs text-[var(--color-muted)]">
                        <FiBookOpen />
                        کتاب دیجیتال
                      </p>
                    </div>

                    {/* حذف کتاب */}
                    <button
                      type="button"
                      onClick={() => removeFromCart(productId)}
                      className="mt-5 flex w-fit items-center gap-2 text-sm text-[var(--color-primary)] transition hover:opacity-70"
                    >
                      <FiTrash2 className="text-base" />
                      حذف از سبد خرید
                    </button>
                  </div>

                  {/* قیمت */}
                  <div className="mt-1 whitespace-nowrap text-base font-bold text-[var(--color-text)]">
                    {product?.discountPrice != null &&
                    Number(product.discountPrice) < Number(product.price) ? (
                      <>
                        <p className="text-xs text-[var(--color-muted)] line-through">
                          {(product?.price || 0).toLocaleString("fa-IR")} تومان
                        </p>
                        <p className="mt-1 text-base font-bold text-[var(--color-primary)]">
                          {(product?.discountPrice || 0).toLocaleString(
                            "fa-IR",
                          )}{" "}
                          تومان
                        </p>
                      </>
                    ) : (
                      <p>
                        {(product?.price || 0).toLocaleString("fa-IR")} تومان
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </section>

          {/* خلاصه سفارش */}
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

            <div className="my-5 border-t border-[var(--color-border)]" />

            <div className="flex items-center justify-between gap-3">
              <span className="text-sm text-[var(--color-text)]">جمع کل</span>

              <div className="text-lg font-bold text-[var(--color-primary)]">
                {totalPrice.toLocaleString("fa-IR")}

                <span className="mr-1 text-xs font-normal text-[var(--color-muted)]">
                  تومان
                </span>
              </div>
            </div>

            {/* دکمه ادامه فرآیند خرید */}
            <Link
              href="/checkout"
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-3 font-semibold text-white transition hover:opacity-90"
            >
              <FiShoppingBag />
              ادامه فرآیند خرید
            </Link>

            <p className="mt-3 text-center text-xs leading-6 text-[var(--color-muted)]">
              برای نهایی کردن سفارش، به صفحه تسویه‌حساب منتقل می‌شوید.
            </p>
            <Link
              href="/"
              className="mt-4 flex items-center justify-center gap-2 text-sm font-medium text-[var(--color-primary)] transition hover:opacity-70"
            >
              ادامه خرید از فروشگاه
              <FiArrowLeft />
            </Link>
          </aside>
        </div>
      </div>
    </main>
  );
}
