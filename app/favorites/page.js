"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";

import {
  AiFillHeart,
  AiOutlineHeart,
} from "react-icons/ai";

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  async function loadFavorites() {
    try {
      const res = await fetch("/api/favorites");

      if (res.status === 401) {
        window.location.href = "/auth/login";
        return;
      }

      const data = await res.json();

      if (res.ok) {
        setFavorites(data.favorites || []);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadFavorites();
  }, []);

  async function removeFavorite(productId) {
    try {
      const res = await fetch("/api/favorites", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ productId }),
      });

      if (!res.ok) {
        throw new Error("حذف محصول ناموفق بود");
      }

      setFavorites((prev) =>
        prev.filter(
          (item) => String(item._id) !== String(productId)
        )
      );
    } catch (error) {
      alert(error.message);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        در حال دریافت علاقه‌مندی‌ها...
      </div>
    );
  }

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[var(--color-background)] px-4 py-10"
    >
      <div className="mx-auto max-w-6xl">

        <h1 className="mb-8 flex items-center gap-3 text-2xl font-bold text-[var(--color-text)]">
          <AiFillHeart className="text-red-500" />
          علاقه‌مندی‌های من
        </h1>

        {favorites.length === 0 ? (
          <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-12 text-center">

            <AiOutlineHeart className="mx-auto mb-4 text-6xl text-[var(--color-muted)]" />

            <h2 className="text-lg font-bold">
              لیست علاقه‌مندی‌های شما خالی است
            </h2>

            <p className="mt-3 text-sm text-[var(--color-muted)]">
              محصولات مورد علاقه خود را با زدن قلب ذخیره کنید.
            </p>

            <Link
              href="/"
              className="mt-6 inline-block rounded-xl bg-[var(--color-primary)] px-6 py-3 text-white"
            >
              مشاهده محصولات
            </Link>

          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">

            {favorites.map((product) => (
              <article
                key={product._id}
                className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3"
              >

                <Link href={`/products/${product._id}`}>

                  <div className="relative h-48">
                    {product.image && (
                      <Image
                        src={product.image}
                        alt={product.name || "محصول"}
                        fill
                        className="object-contain"
                      />
                    )}
                  </div>

                  <h3 className="mt-3 line-clamp-2 text-sm font-bold">
                    {product.name}
                  </h3>

                </Link>

                <div className="mt-3">
                  {Number(product.discountPrice) < Number(product.price) &&
                  product.discountPrice != null ? (
                    <>
                      <p className="text-xs text-[var(--color-muted)] line-through">
                        {Number(product.price).toLocaleString("fa-IR")} تومان
                      </p>
                      <p className="mt-1 font-bold text-[var(--color-primary)]">
                        {Number(product.discountPrice).toLocaleString("fa-IR")} تومان
                      </p>
                    </>
                  ) : (
                    <p className="font-bold text-[var(--color-primary)]">
                      {Number(product.price).toLocaleString("fa-IR")} تومان
                    </p>
                  )}
                </div>

                <button
                  onClick={() => removeFavorite(product._id)}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--color-hover)] py-2 text-sm text-[var(--color-primary)]"
                >
                  <AiFillHeart />
                  حذف از علاقه‌مندی
                </button>

              </article>
            ))}

          </div>
        )}

      </div>
    </main>
  );
}