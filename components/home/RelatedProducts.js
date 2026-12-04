"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  AiOutlineHeart,
  AiOutlineShoppingCart,
  AiOutlineLeft,
  AiOutlineRight,
} from "react-icons/ai";

export default function RelatedProducts({ categoryId }) {
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const sliderRef = useRef(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchRelatedProducts() {
      if (!categoryId) {
        setRelatedProducts([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");

      try {
        // درخواست نسبی در محیط محلی و production درست به همان سایت می‌رود.
        const response = await fetch(
          `/api/products/home/related?category=${encodeURIComponent(categoryId)}`,
          { signal: controller.signal },
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "دریافت کالاهای مرتبط ناموفق بود");
        }

        if (!Array.isArray(data)) {
          throw new Error("پاسخ کالاهای مرتبط معتبر نیست");
        }

        setRelatedProducts(data);
      } catch (requestError) {
        if (requestError.name !== "AbortError") {
          setError(requestError.message || "دریافت کالاهای مرتبط ناموفق بود");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchRelatedProducts();

    return () => controller.abort();
  }, [categoryId]);

  function scrollSlider(direction) {
    if (!sliderRef.current) return;

    const amount = sliderRef.current.clientWidth * 0.8;

    sliderRef.current.scrollBy({
      left: direction === "left" ? -amount : amount,
      behavior: "smooth",
    });
  }

  return (
    <section className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-[var(--color-text)] sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="font-bold">کالاهای مرتبط</h2>

        {!loading && !error && relatedProducts.length > 1 && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollSlider("right")}
              aria-label="کالاهای قبلی"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-border)] text-[var(--color-text)] transition hover:bg-[var(--color-hover)] hover:text-[var(--color-primary)]"
            >
              <AiOutlineRight size={18} />
            </button>

            <button
              type="button"
              onClick={() => scrollSlider("left")}
              aria-label="کالاهای بعدی"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-border)] text-[var(--color-text)] transition hover:bg-[var(--color-hover)] hover:text-[var(--color-primary)]"
            >
              <AiOutlineLeft size={18} />
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <p className="py-8 text-center text-sm text-[var(--color-muted)]">
          در حال دریافت کالاهای مرتبط…
        </p>
      ) : error ? (
        <p
          role="alert"
          className="rounded-lg border border-[var(--color-primary-light)] bg-[var(--color-hover)] p-3 text-sm text-[var(--color-text)]"
        >
          {error}
        </p>
      ) : relatedProducts.length === 0 ? (
        <p className="py-8 text-center text-sm text-[var(--color-muted)]">
          کالای مرتبطی برای نمایش پیدا نشد.
        </p>
      ) : (
        <div
          ref={sliderRef}
          dir="rtl"
          className="flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth pb-3"
        >
          {relatedProducts.map((product) => (
            <article
              key={product._id}
              className="relative w-[190px] flex-none snap-start rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-2 transition-shadow hover:shadow-md sm:w-[210px]"
            >
              <div className="absolute left-3 top-3 z-10 flex flex-col gap-2">
                <button
                  type="button"
                  title="افزودن به سبد خرید"
                  aria-label={`افزودن ${product.name} به سبد خرید`}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] transition hover:bg-[var(--color-hover)] hover:text-[var(--color-primary)]"
                >
                  <AiOutlineShoppingCart size={18} />
                </button>

                <button
                  type="button"
                  title="افزودن به علاقه‌مندی"
                  aria-label={`افزودن ${product.name} به علاقه‌مندی‌ها`}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] transition hover:bg-[var(--color-hover)] hover:text-[var(--color-primary)]"
                >
                  <AiOutlineHeart size={18} />
                </button>
              </div>

              <Link
                href={`/products/${product._id}`}
                className="block"
              >
                <div className="relative mb-3 h-[170px] w-full">
                  {product.image ? (
                    <Image
                      src={product.image}
                      alt={product.name || "تصویر محصول"}
                      fill
                      sizes="(max-width: 640px) 190px, 210px"
                      className="object-contain"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm text-[var(--color-muted)]">
                      بدون تصویر
                    </div>
                  )}
                </div>

                <h3 className="line-clamp-2 min-h-12 text-sm font-medium leading-6 text-[var(--color-text)]">
                  {product.name}
                </h3>

                <p className="mt-3 text-sm font-bold text-[var(--color-primary)]">
                  {Number(product.price || 0).toLocaleString("fa-IR")} تومان
                </p>
              </Link>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}