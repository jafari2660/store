"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const menu = [
  {
    title: "ویرایش پروفایل",
    description: "نام، شماره و ایمیل حساب",
    href: "/my-profile",
  },
  {
    title: "سوابق سفارش",
    description: "مشاهدهٔ سفارش‌ها و وضعیت آن‌ها",
    href: "/my-orders",
  },
  {
    title: "تیکت‌های پشتیبانی",
    description: "ثبت درخواست و ادامهٔ مکالمه",
    href: "/my-tickets",
  },
  {
    title: "نشانی‌ها",
    description: "مدیریت نشانی‌های ذخیره‌شده",
    href: "/my-addresses",
  },
  {
    title: "تغییر رمز عبور",
    description: "به‌روزرسانی رمز ورود به حساب",
    href: "/change-password",
  },
  {
    title: "کیف پول",
    description: "موجودی و گردش کیف پول",
    href: "/my-wallet",
  },
];

export default function AccountDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadAccount() {
      try {
        const response = await fetch("/api/users/me", {
          cache: "no-store",
        });
        const data = await response.json();

        if (response.status === 401) {
          router.replace("/auth/login?callbackUrl=/account");
          return;
        }

        if (!response.ok) {
          throw new Error(data.message || "دریافت اطلاعات حساب ناموفق بود.");
        }

        if (!cancelled) setUser(data);
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadAccount();

    return () => {
      cancelled = true;
    };
  }, [router]);

  if (loading) {
    return (
      <main
        dir="rtl"
        className="flex min-h-[60vh] items-center justify-center bg-[var(--color-bg)]"
      >
        <p className="text-[var(--color-muted)]">در حال دریافت اطلاعات حساب...</p>
      </main>
    );
  }

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[var(--color-bg)] px-4 py-10"
    >
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
          <p className="text-sm text-[var(--color-muted)]">حساب کاربری</p>
          <h1 className="mt-2 text-2xl font-bold text-[var(--color-text)]">
            {user?.name ? `سلام ${user.name}` : "داشبورد من"}
          </h1>
          <p className="mt-2 text-sm text-[var(--color-muted)]">
            سفارش‌ها، پروفایل و درخواست‌های پشتیبانی خود را از اینجا مدیریت کنید.
          </p>
        </header>

        {error && (
          <p className="mb-5 rounded-xl bg-[var(--color-hover)] p-4 text-sm text-red-700">
            {error}
          </p>
        )}

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {menu.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <h2 className="font-bold text-[var(--color-text)]">
                {item.title}
              </h2>
              <p className="mt-2 text-sm text-[var(--color-muted)]">
                {item.description}
              </p>
              <span className="mt-5 inline-block text-sm font-medium text-[var(--color-primary)]">
                مشاهده
              </span>
            </Link>
          ))}
        </section>
      </div>
    </main>
  );
}