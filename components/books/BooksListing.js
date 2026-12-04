
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ProductCard from "@/components/home/ProductCard";
import Pagination from "@/components/ui/Pagination";

const TITLES = {
  popular: "پربازدیدترین کتاب‌ها",
  latest: "تازه‌ترین کتاب‌ها",
  discounted: "کتاب‌های تخفیف‌دار",
};

function formatPrice(price) {
  return `${Number(price || 0).toLocaleString("fa-IR")} تومان`;
}

function calculateDiscount(price, discountPrice) {
  if (!discountPrice || discountPrice >= price || price <= 0) {
    return 0;
  }

  return Math.round(
    ((price - discountPrice) / price) * 100
  );
}

export default function BooksListing({ type }) {
  const [products, setProducts] = useState([]);

  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 0,
    totalItems: 0,
    limit: 12,
  });

  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchBooks() {
      try {
        setLoading(true);
        setError("");

        const params = new URLSearchParams({
          type,
          page: String(page),
        });

        const response = await fetch(
          `/api/books?${params.toString()}`,
          {
            signal: controller.signal,
            cache: "no-store",
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "دریافت کتاب‌ها ناموفق بود."
          );
        }

        setProducts(data.products || []);
        setPagination(data.pagination);
        setPage(data.pagination.currentPage);

      } catch (err) {
        if (err.name !== "AbortError") {
          setError(
            err.message || "ارتباط با سرور برقرار نشد."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchBooks();

    return () => controller.abort();

  }, [type, page, retryKey]);

  const title = TITLES[type] || TITLES.latest;

  return (
    <main
      dir="rtl"
      className="mx-auto w-full max-w-7xl px-4 py-6 sm:py-8"
    >
      <nav
        aria-label="مسیر صفحه"
        className="mb-5 text-sm text-[var(--color-muted)]"
      >
        <Link
          href="/"
          className="text-[var(--color-primary)] no-underline hover:underline"
        >
          صفحه اصلی
        </Link>

        <span className="mx-2">/</span>

        <span>{title}</span>
      </nav>

      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-xl font-extrabold text-[var(--color-text)] sm:text-2xl">
          {title}
        </h1>

        <span className="text-sm text-[var(--color-muted)]">
          {pagination.totalItems.toLocaleString("fa-IR")} کتاب
        </span>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="animate-pulse rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3"
            >
              <div className="h-40 rounded-lg bg-gray-200" />
              <div className="mt-4 h-4 rounded bg-gray-200" />
              <div className="mt-3 h-4 w-2/3 rounded bg-gray-200" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div
          role="alert"
          className="rounded-xl border border-[var(--color-primary-light)] bg-[var(--color-hover)] p-6 text-center"
        >
          <p className="mb-3 text-sm text-red-700">
            {error}
          </p>

          <button
            type="button"
            onClick={() => setRetryKey((value) => value + 1)}
            className="rounded-lg bg-[var(--color-primary)] px-4 py-2 text-sm text-white"
          >
            تلاش دوباره
          </button>
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-12 text-center">
          کتابی در این بخش پیدا نشد.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
            {products.map((product) => {
              const discountPercent = calculateDiscount(
                product.price,
                product.discountPrice
              );

              return (
                <ProductCard
                  key={product._id}
                  product={{
                    ...product,
                    price: formatPrice(product.effectivePrice),
                    oldPrice: product.isDiscounted
                      ? formatPrice(product.price)
                      : null,
                    discount: product.isDiscounted
                      ? `${discountPercent.toLocaleString("fa-IR")}٪`
                      : null,
                  }}
                />
              );
            })}
          </div>

          <div className="mt-5 rounded-xl bg-[var(--color-surface)]">
            <Pagination
              currentPage={pagination.currentPage}
              totalPages={pagination.totalPages}
              totalItems={pagination.totalItems}
              onPageChange={setPage}
              itemsPerPage={pagination.limit || 12}
            />
          </div>
        </>
      )}
    </main>
  );
}
