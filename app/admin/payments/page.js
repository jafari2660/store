"use client";

import React, { useEffect, useState } from "react";
import Sidebar from "@/components/ui/Sidebar";
import Header from "@/components/ui/Header";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import GeneralError from "@/components/ui/GeneralError";
import AuthWrapper from "@/components/auth/Auth";

const paymentLabels = {
  paid: "موفق",
  pending: "در انتظار",
  failed: "ناموفق",
};

export default function PaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const searchValue = searchTerm.trim().toLowerCase();

  const filteredPayments = payments.filter((payment) => {
    const searchableText = [
      payment.orderCode,
      payment.user?.name,
      payment.user?.phone,
      payment.paymentRefID,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return (
      searchableText.includes(searchValue) &&
      (statusFilter === "all" || payment.paymentStatus === statusFilter)
    );
  });

  useEffect(() => {
    async function fetchPayments() {
      try {
        const response = await fetch("/api/admin/payments");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "دریافت پرداخت‌ها ناموفق بود");
        }

        setPayments(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    }

    fetchPayments();
  }, []);

  return (
    <AuthWrapper>
      <div className="min-h-screen w-full min-w-0">
        <div className="flex min-h-screen w-full min-w-0">
          <div className="hidden md:block md:w-64 md:shrink-0">
            <Sidebar />
          </div>

          <div className="min-w-0 w-full flex-1">
            <Header />

            <main className="min-w-0 p-2 sm:p-3 md:p-4">
              <div className="content min-w-0 overflow-hidden rounded-xl border border-[var(--color-border)] p-0 shadow-sm">
                <div className="border-b border-[var(--color-border)] p-3 sm:p-5">
                  <h1 className="text-base font-bold text-[var(--color-text)] sm:text-lg">
                    مدیریت پرداخت‌ها
                  </h1>
                </div>
                <div className="flex flex-col gap-3 border-b border-[var(--color-border)] p-3 sm:flex-row sm:p-5">
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    placeholder="جست‌وجوی کد سفارش، نام یا شماره تماس..."
                    className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] px-4 py-3 text-right text-[var(--color-text)] outline-none sm:max-w-md"
                  />

                  <select
                    value={statusFilter}
                    onChange={(event) => setStatusFilter(event.target.value)}
                    className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] px-4 py-3 text-right text-[var(--color-text)] outline-none sm:w-48"
                  >
                    <option value="all">همه وضعیت ها</option>
                    <option value="paid">موفق</option>
                    <option value="pending">در انتظار</option>
                    <option value="failed">ناموفق</option>
                  </select>
                </div>
                {error && <GeneralError error={error} />}

                {loading ? (
                  <LoadingSpinner />
                ) : (
                  <div className="w-full min-w-0 overflow-x-auto">
                    <table className="w-full min-w-[700px] border-collapse text-right">
                      <thead>
                        <tr className="bg-[var(--color-background)] text-sm text-[var(--color-muted)]">
                          <th className="table-header-cell">کد سفارش</th>
                          <th className="table-header-cell">مشتری</th>
                          <th className="table-header-cell">شماره تماس</th>
                          <th className="table-header-cell">مبلغ</th>
                          <th className="table-header-cell">وضعیت پرداخت</th>
                          <th className="table-header-cell">تاریخ</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-[var(--color-border)]">
                        {filteredPayments.map((payment) => (
                          <tr
                            key={payment._id}
                            className="transition-colors hover:bg-[var(--color-hover)]"
                          >
                            <td className="table-cell">
                              {payment.orderCode || payment._id}
                            </td>
                            <td className="table-cell">
                              {payment.user?.name || "—"}
                            </td>
                            <td className="table-cell">
                              {payment.user?.phone || "—"}
                            </td>
                            <td className="table-cell">
                              {Number(payment.finalPrice || 0).toLocaleString(
                                "fa-IR",
                              )}{" "}
                              تومان
                            </td>
                            <td className="table-cell">
                              {paymentLabels[payment.paymentStatus] || "نامشخص"}
                            </td>
                            <td className="table-cell">
                              {payment.createdAt
                                ? new Date(
                                    payment.createdAt,
                                  ).toLocaleDateString("fa-IR")
                                : "—"}
                            </td>
                          </tr>
                        ))}

                        {filteredPayments.length === 0 && (
                          <tr>
                            <td
                              colSpan={6}
                              className="px-3 py-6 text-center text-sm text-[var(--color-muted)]"
                            >
                              پرداختی ثبت نشده است
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </main>
          </div>
        </div>
      </div>
    </AuthWrapper>
  );
}
