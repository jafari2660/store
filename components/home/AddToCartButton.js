"use client";

import { useCart } from "@/app/context/ContextCart";
import React, { useState } from "react";

const AddToCartButton = ({ productId }) => {
  const { addToCart } = useCart();

  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState("");
  const [success, setSuccess] = useState("");

  const handleAddToCart = async () => {
    setLoading(true);
    setLocalError("");
    setSuccess("");

    try {
      const result = await addToCart(productId);

      if (result === true) {
        setSuccess("محصول با موفقیت به سبد خرید اضافه شد");

        setTimeout(() => {
          setSuccess("");
        }, 3000);
      } else {
        setLocalError(
          typeof result === "string"
            ? result
            : "افزودن محصول ناموفق بود"
        );
      }
    } catch (error) {
      setLocalError("خطا در افزودن محصول به سبد خرید");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section>
      <button
        type="button"
        onClick={handleAddToCart}
        disabled={loading}
        className="block w-full rounded-lg bg-[var(--color-primary)] px-4 py-3 font-semibold text-white transition hover:bg-[var(--color-primary)] hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "در حال افزودن..." : "افزودن به سبد خرید"}
      </button>

      {success && (
        <p className="mt-3 text-sm text-[var(--color-primary)]">
          {success}
        </p>
      )}

      {localError && (
        <p className="mt-3 text-sm text-[var(--color-primary)]">
          {localError}
        </p>
      )}
    </section>
  );
};

export default AddToCartButton;