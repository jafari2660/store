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
        className="block w-full rounded-lg bg-red-600 px-4 py-3 font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "در حال افزودن..." : "افزودن به سبد خرید"}
      </button>

      {success && (
        <p className="mt-3 text-sm text-green-600">
          {success}
        </p>
      )}

      {localError && (
        <p className="mt-3 text-sm text-red-600">
          {localError}
        </p>
      )}
    </section>
  );
};

export default AddToCartButton;