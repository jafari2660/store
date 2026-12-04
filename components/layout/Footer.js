"use client";
import { useEffect, useState } from "react";
import useSiteSettings from "@/components/hooks/useSiteSettings";
import Link from "next/link";

import {
  FaBookOpen,
  FaHeadset,
  FaFileAlt,
  FaBox,
  FaInstagram,
  FaTelegramPlane,
} from "react-icons/fa";


const serviceLinks = [
  { title: "تیکت‌های پشتیبانی", href: "/my-tickets", icon: FaHeadset },
  { title: "سوالات متداول", href: "/faq", icon: FaFileAlt },
  { title: "پیگیری سفارش‌ها", href: "/my-orders", icon: FaBox },
];

const usefulLinks = [
  { title: "فروشگاه کتاب‌ها", href: "/books" },
  { title: "علاقه‌مندی‌های من", href: "/favorites" },
  { title: "پروفایل من", href: "/my-profile" },
];

export default function Footer() {
  const siteSettings = useSiteSettings();
  const [logoFailed, setLogoFailed] = useState(false);

  const [menuItems, setMenuItems] = useState([]);

  useEffect(() => {
    let cancelled = false;

    async function loadFooterMenu() {
      try {
        const response = await fetch("/api/menu-items", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("دریافت لینک‌های فوتر ناموفق بود");
        }

        const data = await response.json();

        if (!cancelled) {
          setMenuItems(
            Array.isArray(data)
              ? data.filter((item) => item.type === "link")
              : [],
          );
        }
      } catch (error) {
        console.error("خطا در دریافت لینک‌های فوتر:", error);
      }
    }

    loadFooterMenu();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    setLogoFailed(false);
  }, [siteSettings.logo]);

  return (
    <footer
      id="about"
      dir="rtl"
      className="w-full bg-[var(--color-surface)] px-4 pb-5 pt-10 md:px-8"
    >
      <div className="mx-auto max-w-7xl">
       
        {/* Main Footer */}
        <div className="grid grid-cols-1 gap-10 border-b border-[var(--color-border)] py-12 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <Link
              href="/"
              className="mb-5 inline-flex items-center gap-3 text-2xl font-extrabold text-[var(--color-primary)] no-underline"
            >
              {siteSettings.logo && !logoFailed ? (
                <img
                  src={siteSettings.logo}
                  alt={`لوگوی ${siteSettings.siteName}`}
                  className="h-12 w-12 object-contain"
                  onError={() => setLogoFailed(true)}
                />
              ) : (
                <FaBookOpen className="text-4xl" />
              )}
              {siteSettings.siteName}
            </Link>

            <p className="max-w-xs text-sm leading-8 text-[var(--color-muted)]">
              فروشگاه کتاب‌یار همراه شما در مسیر یادگیری و کتاب‌خوانی است. ما
              تلاش می‌کنیم بهترین خدمات را به شما ارائه دهیم.
            </p>

            <div className="mt-6 flex items-center gap-3">
              <a
                href="#"
                aria-label="اینستاگرام"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--color-hover)] text-[var(--color-primary)] transition hover:bg-[var(--color-primary)] hover:text-white"
              >
                <FaInstagram />
              </a>

              <a
                href="#"
                aria-label="تلگرام"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--color-hover)] text-[var(--color-primary)] transition hover:bg-[var(--color-primary)] hover:text-white"
              >
                <FaTelegramPlane />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:border-r lg:border-[var(--color-border)] lg:pr-10">
            <h3 className="mb-7 text-lg font-extrabold text-[var(--color-text)]">
              دسترسی سریع
            </h3>

            <div className="flex flex-col gap-5">
              {menuItems.length === 0 ? (
                <Link
                  href="/books"
                  className="w-fit text-sm text-[var(--color-muted)] no-underline transition hover:text-[var(--color-primary)]"
                >
                  مشاهدهٔ کتاب‌ها
                </Link>
              ) : (
                menuItems.map((item) => (
                  <Link
                    key={item._id}
                    href={item.href || "/"}
                    className="w-fit text-sm text-[var(--color-muted)] no-underline transition hover:translate-x-[-3px] hover:text-[var(--color-primary)]"
                  >
                    {item.title}
                  </Link>
                ))
              )}
            </div>
          </div>
          {/* Customer Services */}
          <div className="lg:border-r lg:border-[var(--color-border)] lg:pr-10">
            <h3 className="mb-7 text-lg font-extrabold text-[var(--color-text)]">
              خدمات مشتریان
            </h3>

            <div className="flex flex-col gap-5">
              {serviceLinks.map((link) => {
                const Icon = link.icon;

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="flex w-fit items-center gap-3 text-sm text-[var(--color-muted)] no-underline transition hover:text-[var(--color-primary)]"
                  >
                    <Icon className="text-[var(--color-primary-light)]" />
                    {link.title}
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Useful Links */}
          <div className="lg:border-r lg:border-[var(--color-border)] lg:pr-10">
            <h3 className="mb-7 text-lg font-extrabold text-[var(--color-text)]">
              لینک‌های مفید
            </h3>

            <div className="flex flex-col gap-5">
              {usefulLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="w-fit text-sm text-[var(--color-muted)] no-underline transition hover:text-[var(--color-primary)]"
                >
                  {link.title}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="flex flex-col items-center justify-between gap-4 pt-6 text-center sm:flex-row">
          <p className="text-xs leading-7 text-[var(--color-muted)]">
            تمامی حقوق محفوظ است · فروشگاه کتاب‌یار © ۱۴۰۵
          </p>

          <p className="text-xs text-[var(--color-muted)]">
            ساخته شده با
            <span className="mx-1 text-[var(--color-primary)]">♥</span>
            عشق به کتاب
          </p>
        </div>
      </div>
    </footer>
  );
}
