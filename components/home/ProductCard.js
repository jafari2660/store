"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

import {
  AiOutlineShoppingCart,
  AiOutlineHeart,
  AiFillHeart,
} from "react-icons/ai";

const ProductCard = ({ product }) => {
  const [isFavorite, setIsFavorite] = useState(false);
  const [favoriteLoading, setFavoriteLoading] = useState(false);

  useEffect(() => {
    async function checkFavorite() {
      try {
        const res = await fetch("/api/favorites");

        if (!res.ok) return;

        const data = await res.json();

        setIsFavorite(
          data.favorites?.some(
            (item) => String(item._id) === String(product._id),
          ) || false,
        );
      } catch (error) {
        console.error(error);
      }
    }

    checkFavorite();
  }, [product._id]);

  async function toggleFavorite() {
    if (favoriteLoading) return;

    setFavoriteLoading(true);

    try {
      const res = await fetch("/api/favorites", {
        method: isFavorite ? "DELETE" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productId: product._id,
        }),
      });

      const data = await res.json();

      if (res.status === 401) {
        window.location.href = "/auth/login";
        return;
      }

      if (!res.ok) {
        throw new Error(data.error || "خطا در علاقه‌مندی");
      }

      setIsFavorite(!isFavorite);
    } catch (error) {
      alert(error.message);
    } finally {
      setFavoriteLoading(false);
    }
  }

  return (
    <article
      dir="rtl"
      className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 transition-all duration-300 hover:border-[var(--color-primary-light)] hover:shadow-lg"
    >
      <div className="absolute left-3 top-3 z-10 flex flex-col gap-2">
        <button
          type="button"
          aria-label="افزودن به سبد خرید"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-muted)] shadow-sm transition-all duration-200 hover:border-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-white"
        >
          <AiOutlineShoppingCart size={19} />
        </button>

        <button
          type="button"
          onClick={toggleFavorite}
          disabled={favoriteLoading}
          aria-label={isFavorite ? "حذف از علاقه‌مندی" : "افزودن به علاقه‌مندی"}
          className={`flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm transition ${
            isFavorite
              ? "text-red-500"
              : "text-[var(--color-muted)] hover:text-red-500"
          }`}
        >
          {isFavorite ? (
            <AiFillHeart size={19} />
          ) : (
            <AiOutlineHeart size={19} />
          )}
        </button>
      </div>

      <Link
        href={`/products/${product._id}`}
        className="flex flex-1 flex-col no-underline"
      >
        <div className="relative flex h-[190px] items-center justify-center overflow-hidden rounded-lg p-3 sm:h-[210px]">
          <Image
            src={product.image
              ?.replace("/image/product/", "/images/product/")
              .replace("/uploadImage/", "/images/product/")}
            alt={product?.name || "محصول"}
            width={300}
            height={400}
            sizes="(max-width: 640px) 45vw, (max-width: 1024px) 25vw, 220px"
            className="h-full w-full object-contain transition-transform duration-300 "
          />
        </div>

        <div className="mt-2 flex items-center justify-between gap-2">
          {product.stock === true ? (
            <span className="rounded-md bg-green-50 px-2 py-1 text-xs text-green-700">
              موجود
            </span>
          ) : (
            <span className="rounded-md bg-red-50 px-2 py-1 text-xs text-red-700">
              ناموجود
            </span>
          )}
          {product.fileTypes?.length > 0 && (
            <span className="text-xs text-[var(--color-muted)]">
              {product.fileTypes.join("، ")}
            </span>
          )}
        </div>

        <h3 className="mt-3 min-h-12 line-clamp-2 text-sm font-medium leading-6 text-[var(--color-text)] transition-colors group-hover:text-[var(--color-primary)]">
          {product.name}
        </h3>

        <div className="mt-auto pt-4">
          <div dir="ltr" className="flex flex-col items-start text-left">
            {product.discountPrice != null &&
            Number(product.discountPrice) < Number(product.price) ? (
              <>
                {/* قیمت اصلی */}

                <p className="text-xs text-[var(--color-muted)] line-through">
                  {Number(product.price).toLocaleString("fa-IR")} تومان
                </p>

                {/* قیمت تخفیفی */}

                <p className="mt-2 text-sm font-bold text-[var(--color-primary)]">
                  {Number(product.discountPrice).toLocaleString("fa-IR")} تومان
                </p>
              </>
            ) : (
              <p className="text-sm font-bold text-[var(--color-primary)]">
                {Number(product.price || 0).toLocaleString("fa-IR")} تومان
              </p>
            )}
          </div>
        </div>
      </Link>
    </article>
  );
};

export default ProductCard;
