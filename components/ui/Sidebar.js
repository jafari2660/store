"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  FaBox,
  FaHome,
  FaTags,
  FaLayerGroup,
  FaPercent,
  FaUser,
  FaComments,
  FaBars,
  FaTimes,
  FaFileAlt,
  FaImages,
  FaCog,
  FaCreditCard,
  FaQuestionCircle,
  FaTicketAlt,
} from "react-icons/fa";

const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(false);

  const closeSidebar = () => setIsOpen(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? "بستن منو" : "باز کردن منو"}
        aria-expanded={isOpen}
        className="fixed right-4 top-4 z-[60] rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-3 
                   text-xl text-[var(--color-primary)] shadow-md
                   transition-colors hover:bg-[var(--color-hover)] md:hidden"
      >
        {isOpen ? <FaTimes /> : <FaBars />}
      </button>

      {isOpen && (
        <button
          type="button"
          onClick={closeSidebar}
          aria-label="بستن منو"
          className="fixed inset-0 z-40 bg-[var(--color-text)]/40 md:hidden"
        />
      )}

      <aside
        className={`sidebar fixed inset-y-0 right-0 z-50 flex h-dvh w-64 flex-col overflow-y-auto rounded-none transition-transform duration-300
  ${isOpen ? "translate-x-0" : "translate-x-full"} md:translate-x-0`}
      >
        <nav className="flex flex-col gap-2 mt-2">
          <Link
            onClick={closeSidebar}
            className="flex items-center gap-2"
            href="/admin"
          >
            <FaHome />
            داشبورد
          </Link>

          <Link
            onClick={closeSidebar}
            className="flex items-center gap-2"
            href="/admin/products"
          >
            <FaBox />
            مدیریت محصولات
          </Link>

          <Link
            onClick={closeSidebar}
            className="flex items-center gap-2"
            href="/admin/productFiles"
          >
            <FaFileAlt />
            مدیریت فایل‌های هر محصول
          </Link>

          <Link
            onClick={closeSidebar}
            className="flex items-center gap-2"
            href="/admin/categories"
          >
            <FaLayerGroup />
            مدیریت دسته بندی ها
          </Link>

          <Link
            onClick={closeSidebar}
            className="flex items-center gap-2"
            href="/admin/tags"
          >
            <FaTags />
            مدیریت برچسب ها
          </Link>

          <Link
            onClick={closeSidebar}
            className="flex items-center gap-2"
            href="/admin/discountCodes"
          >
            <FaPercent />
            مدیریت کدهای تخفیف
          </Link>

          <Link
            onClick={closeSidebar}
            className="flex items-center gap-2"
            href="/admin/comments"
          >
            <FaComments />
            مدیریت نظرات محصول
          </Link>

          <Link
            onClick={closeSidebar}
            className="flex items-center gap-2"
            href="/admin/menu"
          >
            <FaBars />
            مدیریت منوهای سایت
          </Link>

          <Link
            onClick={closeSidebar}
            className="flex items-center gap-2"
            href="/admin/settings"
          >
            <FaCog />
            مدیریت تنظیمات سایت
          </Link>

          <Link
            onClick={closeSidebar}
            className="flex items-center gap-2"
            href="/admin/payments"
          >
            <FaCreditCard />
            مدیریت پرداخت‌های سایت
          </Link>

          <Link
            onClick={closeSidebar}
            className="flex items-center gap-2"
            href="/admin/tickets"
          >
            <FaTicketAlt />
            مدیریت تیکت‌های پشتیبانی
          </Link>

          <Link
            onClick={closeSidebar}
            className="flex items-center gap-2"
            href="/admin/faqs"
          >
            <FaQuestionCircle />
            مدیریت سوالات متداول
          </Link>

          <Link
            onClick={closeSidebar}
            className="flex items-center gap-2"
            href="/admin/slideshow"
          >
            <FaImages />
            مدیریت بنرها
          </Link>

          <Link
            onClick={closeSidebar}
            className="flex items-center gap-2"
            href="/admin/users"
          >
            <FaUser />
            مدیریت کاربران
          </Link>
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;
