"use client";

import React, { useState, useEffect, useRef } from "react";
import { getCategories } from "@/app/home/lib/getCategories";
import Link from "next/link";
import {
  FaShoppingCart,
  FaUser,
  FaSearch,
  FaBars,
  FaTimes,
  FaChevronDown,
  FaBookOpen,
  FaUserShield,
} from "react-icons/fa";

import { AiOutlineLogout } from "react-icons/ai";
import { useCart } from "@/app/context/ContextCart";
import { signOut, useSession } from "next-auth/react";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [menuItems, setMenuItems] = useState([]);
  const [categoryMenuOpen, setCategoryMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  const categoryMenuRef = useRef(null);
  const accountMenuRef = useRef(null);
  const { cart } = useCart();
  const { data: session, status } = useSession();

  const totalItems = cart?.items?.length || 0;

  const [siteSettings, setSiteSettings] = useState({
    siteName: "کتاب یار",
    logo: "",
  });
  const [logoFailed, setLogoFailed] = useState(false);

  useEffect(() => {
    async function fetchCategories() {
      try {
        const data = await getCategories();
        setCategories(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("خطا در دریافت دسته‌بندی‌ها:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchCategories();
  }, []);

  useEffect(() => {
    async function fetchMenuItems() {
      try {
        const response = await fetch("/api/menu-items", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("دریافت منو ناموفق بود");
        }

        const data = await response.json();
        setMenuItems(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("خطا در دریافت منو:", error);
      }
    }

    fetchMenuItems();
  }, []);

  useEffect(() => {
    function handleClickOutside(event) {
      if (
        categoryMenuRef.current &&
        !categoryMenuRef.current.contains(event.target)
      ) {
        setCategoryMenuOpen(false);
      }

      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(event.target)
      ) {
        setAccountMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    async function fetchSiteSettings() {
      try {
        const response = await fetch("/api/site-settings", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("دریافت تنظیمات سایت ناموفق بود");
        }

        const data = await response.json();

        setSiteSettings({
          siteName: data.siteName || "کتاب یار",
          logo: data.logo || "",
        });
      } catch (error) {
        console.error("خطا در دریافت تنظیمات سایت:", error);
      }
    }

    fetchSiteSettings();
  }, []);

  return (
    <header dir="rtl" className="w-full px-4 py-5 md:px-8">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
        {/* منوی دسکتاپ */}
        <nav className="hidden items-center gap-2 rounded-full bg-[var(--color-surface)] px-5 py-3 shadow-[0_4px_25px_rgba(0,0,0,0.05)] lg:flex">
          {menuItems.map((item) =>
            item.type === "categories" ? (
              <div key={item._id} className="relative" ref={categoryMenuRef}>
                <button
                  type="button"
                  onClick={() => setCategoryMenuOpen((open) => !open)}
                  aria-expanded={categoryMenuOpen}
                  className="rounded-full px-4 py-2 text-sm font-medium text-[var(--color-text)] transition hover:text-[var(--color-primary)]"
                >
                  {item.title}
                  <FaChevronDown
                    className={`mr-2 inline-block text-xs transition-transform duration-300 ${
                      categoryMenuOpen ? "rotate-180" : "rotate-0"
                    }`}
                  />
                </button>

                {categoryMenuOpen && (
                  <div className="absolute right-0 top-full z-50 mt-3 min-w-48 rounded-2xl bg-[var(--color-surface)] p-2 shadow-xl">
                    {loading ? (
                      <p className="px-4 py-3 text-sm">در حال بارگذاری...</p>
                    ) : categories.length > 0 ? (
                      categories.map((category) => (
                        <Link
                          key={category._id}
                          href={`/categories/${category._id}`}
                          onClick={() => setCategoryMenuOpen(false)}
                          className="block rounded-xl px-4 py-3 text-sm text-[var(--color-text)] hover:bg-[var(--color-hover)] hover:text-[var(--color-primary)]"
                        >
                          {category.name}
                        </Link>
                      ))
                    ) : (
                      <p className="px-4 py-3 text-sm">
                        دسته‌بندی‌ای وجود ندارد
                      </p>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <Link
                key={item._id}
                href={item.href}
                className="rounded-full px-4 py-2 text-sm font-medium text-[var(--color-text)] transition hover:text-[var(--color-primary)]"
              >
                {item.title}
              </Link>
            ),
          )}
        </nav>

        {/* لوگو و آیکون‌ها */}
        <div className="flex items-center gap-4 rounded-full bg-[var(--color-surface)] px-5 py-3 shadow-[0_4px_25px_rgba(0,0,0,0.05)]">
          <Link
            href="/"
            className="flex items-center gap-2 text-xl font-extrabold text-[var(--color-primary)] no-underline"
          >
            {siteSettings.logo && !logoFailed ? (
              <img
                src={siteSettings.logo}
                alt={siteSettings.siteName}
                onError={() => setLogoFailed(true)}
                className="h-8 w-8 object-contain"
              />
            ) : (
              <FaBookOpen className="text-2xl" />
            )}

            <span>{siteSettings.siteName}</span>
          </Link>

          <span className="h-7 w-px bg-[var(--color-border)]" />

          <Link
            href="/search"
            aria-label="جست‌وجو"
            className="text-[var(--color-text)] transition hover:text-[var(--color-primary)]"
          >
            <FaSearch className="text-lg" />
          </Link>

          {/* حساب کاربری */}
          {/* حساب کاربری */}
          {status === "loading" ? (
            <span
              aria-label="در حال بررسی حساب کاربری"
              className="h-9 w-20 animate-pulse rounded-full bg-[var(--color-border)]"
            />
          ) : session?.user ? (
            <div className="relative" ref={accountMenuRef}>
              <button
                type="button"
                onClick={() => setAccountMenuOpen((open) => !open)}
                aria-expanded={accountMenuOpen}
                aria-label="حساب کاربری"
                className="text-[var(--color-text)] transition hover:text-[var(--color-primary)]"
              >
                <FaUser className="text-lg" />
              </button>

              {accountMenuOpen && (
                <div className="absolute left-0 top-full z-50 mt-3 w-56 overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-2 shadow-lg">
                  <Link
                    href="/account"
                    onClick={() => setAccountMenuOpen(false)}
                    className="block rounded-lg px-3 py-3 text-sm text-[var(--color-text)] hover:bg-[var(--color-bg)]"
                  >
                    داشبورد من
                  </Link>

                  <Link
                    href="/my-profile"
                    onClick={() => setAccountMenuOpen(false)}
                    className="block rounded-lg px-3 py-3 text-sm text-[var(--color-text)] hover:bg-[var(--color-bg)]"
                  >
                    ویرایش پروفایل
                  </Link>

                  <Link
                    href="/my-orders"
                    onClick={() => setAccountMenuOpen(false)}
                    className="block rounded-lg px-3 py-3 text-sm text-[var(--color-text)] hover:bg-[var(--color-bg)]"
                  >
                    سفارش‌های من
                  </Link>

                  <Link
                    href="/my-tickets"
                    onClick={() => setAccountMenuOpen(false)}
                    className="block rounded-lg px-3 py-3 text-sm text-[var(--color-text)] hover:bg-[var(--color-bg)]"
                  >
                    تیکت‌های پشتیبانی
                  </Link>

                  <Link
                    href="/my-addresses"
                    onClick={() => setAccountMenuOpen(false)}
                    className="block rounded-lg px-3 py-3 text-sm text-[var(--color-text)] hover:bg-[var(--color-bg)]"
                  >
                    نشانی‌های من
                  </Link>

                  <Link
                    href="/change-password"
                    onClick={() => setAccountMenuOpen(false)}
                    className="block rounded-lg px-3 py-3 text-sm text-[var(--color-text)] hover:bg-[var(--color-bg)]"
                  >
                    تغییر رمز عبور
                  </Link>

                  <Link
                    href="/my-wallet"
                    onClick={() => setAccountMenuOpen(false)}
                    className="block rounded-lg px-3 py-3 text-sm text-[var(--color-text)] hover:bg-[var(--color-bg)]"
                  >
                    کیف پول
                  </Link>

                  {session.user.role === "ADMIN" && (
                    <Link
                      href="/admin"
                      onClick={() => setAccountMenuOpen(false)}
                      className="block rounded-lg px-3 py-3 text-sm text-[var(--color-text)] hover:bg-[var(--color-bg)]"
                    >
                      پنل مدیریت
                    </Link>
                  )}

                  <div className="my-2 border-t border-[var(--color-border)]" />

                  <button
                    type="button"
                    onClick={() => signOut({ callbackUrl: "/auth/login" })}
                    className="w-full rounded-lg px-3 py-3 text-right text-sm text-[var(--color-text)] hover:bg-[var(--color-bg)]"
                  >
                    خروج از حساب
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/auth/login"
                className="rounded-full border border-[var(--color-border)] px-4 py-2 text-sm font-medium text-[var(--color-text)] hover:text-[var(--color-primary)]"
              >
                ورود
              </Link>

              <Link
                href="/auth/register"
                className="rounded-full bg-[var(--color-primary)] px-4 py-2 text-sm font-medium text-white hover:opacity-90"
              >
                ثبت‌نام
              </Link>
            </div>
          )}

          {/* سبد خرید */}
          <Link
            href="/cart"
            aria-label="سبد خرید"
            className="relative text-[var(--color-text)] transition hover:text-[var(--color-primary)]"
          >
            <FaShoppingCart className="text-lg" />
            {totalItems > 0 && (
              <span className="absolute -left-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-xs font-bold text-white">
                {totalItems}
              </span>
            )}
          </Link>
        </div>

        {/* دکمهٔ باز و بسته کردن منوی موبایل */}
        <button
          type="button"
          onClick={() => {
            setMenuOpen((open) => !open);
            setCategoryMenuOpen(false);
          }}
          aria-label={menuOpen ? "بستن منو" : "باز کردن منو"}
          aria-expanded={menuOpen}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-surface)] text-[var(--color-primary)] shadow-[0_4px_25px_rgba(0,0,0,0.05)] lg:hidden"
        >
          {menuOpen ? (
            <FaTimes className="text-xl" />
          ) : (
            <FaBars className="text-xl" />
          )}
        </button>
      </div>

      {/* منوی موبایل */}
      {menuOpen && (
        <nav className="mx-auto mt-4 max-w-7xl rounded-3xl bg-[var(--color-surface)] p-4 shadow-[0_4px_25px_rgba(0,0,0,0.05)] lg:hidden">
          <div className="flex flex-col gap-2">
            {menuItems.map((item) =>
              item.type === "categories" ? (
                <div key={item._id} ref={categoryMenuRef}>
                  <button
                    type="button"
                    onClick={() => setCategoryMenuOpen((open) => !open)}
                    aria-expanded={categoryMenuOpen}
                    className="flex w-full items-center justify-between rounded-xl px-4 py-3 text-right text-sm font-medium text-[var(--color-text)] hover:bg-[var(--color-hover)]"
                  >
                    {item.title}
                    <FaChevronDown
                      className={`text-xs transition-transform duration-300 ${
                        categoryMenuOpen ? "rotate-180" : "rotate-0"
                      }`}
                    />
                  </button>

                  {categoryMenuOpen && (
                    <div className="mr-4 flex flex-col gap-1 border-r-2 border-[var(--color-border)] pr-3">
                      {loading ? (
                        <span className="px-4 py-2 text-sm">
                          در حال بارگذاری...
                        </span>
                      ) : categories.length > 0 ? (
                        categories.map((category) => (
                          <Link
                            key={category._id}
                            href={`/categories/${category._id}`}
                            onClick={() => {
                              setCategoryMenuOpen(false);
                              setMenuOpen(false);
                            }}
                            className="rounded-xl px-4 py-3 text-sm text-[var(--color-text)] transition hover:bg-[var(--color-hover)] hover:text-[var(--color-primary)]"
                          >
                            {category.name}
                          </Link>
                        ))
                      ) : (
                        <span className="px-4 py-2 text-sm">
                          دسته‌بندی‌ای وجود ندارد
                        </span>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  key={item._id}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-xl px-4 py-3 text-sm font-medium text-[var(--color-text)] no-underline transition hover:bg-[var(--color-hover)] hover:text-[var(--color-primary)]"
                >
                  {item.title}
                </Link>
              ),
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
