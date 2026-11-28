"use client";

import { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cart, setCart] = useState({ items: [], discountPrice: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updatingItem, setUpdatingItem] = useState(null);

  useEffect(() => {
    async function fetchCart() {
      try {
        setError(null);

        const res = await fetch("/api/cart");

        if (!res.ok) {
          setError("دریافت سبد خرید با مشکل مواجه شد");
          setCart({ items: [], discountPrice: 0 });
          return;
        }

        const data = await res.json();

        setCart(
          data && Array.isArray(data.items)
            ? data
            : { items: [], discountPrice: 0 }
        );
      } catch (error) {
        setError("خطا در دریافت سبد خرید");
        setCart({ items: [], discountPrice: 0 });
      } finally {
        setLoading(false);
      }
    }

    fetchCart();
  }, []);

  async function updateCart() {
    try {
      const res = await fetch("/api/cart");

      if (res.ok) {
        const updatedCart = await res.json();
        setCart(updatedCart);
      }
    } catch (error) {
      console.log("خطا در بروزرسانی سبد خرید", error.message);
    }
  }

  async function addToCart(productId) {
  try {
    setUpdatingItem(productId);
    setError(null);

    const existingItem = cart.items.find((item) => {
      const id = item.product?._id || item.product;
      return id?.toString() === productId?.toString();
    });

    if (existingItem) {
      const message = "این محصول قبلاً به سبد خرید اضافه شده است";
      setError(message);
      return message;
    }

    const res = await fetch("/api/cart", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ productId }),
    });

    const data = await res.json();

    if (!res.ok) {
      const message =
        data.error || "افزودن محصول به سبد خرید ناموفق بود";

      setError(message);
      return message;
    }

    await updateCart();

    return true;

  } catch (error) {
    console.error("ADD TO CART ERROR:", error);

    const message = "خطا در ارتباط با سرور";

    setError(message);
    return message;

  } finally {
    setUpdatingItem(null);
  }
}

  async function removeFromCart(productId) {
    try {
      setUpdatingItem(productId);
      setError(null);

      const res = await fetch("/api/cart", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "مشکلی در حذف محصول پیش آمده است");
        return;
      }

      await updateCart();
    } catch (error) {
      setError("مشکلی در حذف محصول پیش آمده است");
    } finally {
      setUpdatingItem(null);
    }
  }

  function clearCart() {
    setCart({ items: [], discountPrice: 0 });
  }

  return (
    <CartContext.Provider
      value={{
        cart,
        setCart,
        error,
        loading,
        updatingItem,
        addToCart,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
