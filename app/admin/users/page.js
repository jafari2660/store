"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AiOutlineDelete,
  AiOutlineEdit,
  AiOutlinePlus,
} from "react-icons/ai";

import AuthWrapper from "@/components/auth/Auth";
import Pagination from "@/components/ui/Pagination";
import { toPersianDigits } from "@/app/lib/numberUtils";

const ITEMS_PER_PAGE = 10;

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [updatingRoleId, setUpdatingRoleId] = useState(null);

  const totalPages = Math.ceil(users.length / ITEMS_PER_PAGE);

  const currentUsers = users.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  useEffect(() => {
    let isMounted = true;

    async function fetchUsers() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch("/api/users");

        if (!response.ok) {
          throw new Error("مشکل در دریافت اطلاعات کاربران");
        }

        const data = await response.json();
        const usersList = Array.isArray(data) ? data : data.users || [];

        if (isMounted) {
          setUsers(usersList);
        }
      } catch (fetchError) {
        if (isMounted) {
          setError(fetchError.message || "مشکل در دریافت اطلاعات کاربران");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchUsers();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages || 1);
    }
  }, [currentPage, totalPages]);

  async function handleRoleChange(user) {
    const nextRole = user.role === "ADMIN" ? "USER" : "ADMIN";

    setError("");
    setUpdatingRoleId(user._id);

    try {
      const response = await fetch(`/api/users/${user._id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ role: nextRole }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "تغییر نقش کاربر انجام نشد");
      }

      const updatedUser = data.user;

      if (updatedUser) {
        setUsers((previousUsers) =>
          previousUsers.map((item) =>
            item._id === user._id ? updatedUser : item,
          ),
        );
      } else {
        setUsers((previousUsers) =>
          previousUsers.map((item) =>
            item._id === user._id ? { ...item, role: nextRole } : item,
          ),
        );
      }
    } catch (requestError) {
      setError(requestError.message || "مشکلی در تغییر نقش پیش آمد");
    } finally {
      setUpdatingRoleId(null);
    }
  }

  async function confirmDelete() {
    if (!pendingDelete) return;

    setDeleting(true);
    setError("");

    try {
      const response = await fetch(`/api/users/${pendingDelete._id}`, {
        method: "DELETE",
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "حذف کاربر انجام نشد");
      }

      setUsers((previousUsers) =>
        previousUsers.filter((user) => user._id !== pendingDelete._id),
      );

      setPendingDelete(null);
    } catch (requestError) {
      setError(requestError.message || "مشکلی در حذف کاربر پیش آمد");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <AuthWrapper>
      <main className="min-h-screen min-w-0 p-3 sm:p-5">
        <section className="min-w-0 overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
          <div className="flex flex-col gap-3 border-b border-[var(--color-border)] p-3 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <h1 className="text-base font-bold text-[var(--color-text)] sm:text-lg">
              مدیریت کاربران
            </h1>

            <Link
              href="/admin/users/add"
              className="inline-flex w-fit items-center justify-center gap-2 rounded-lg bg-[var(--color-primary)] px-4 py-2 text-sm text-white transition hover:opacity-90"
            >
              <AiOutlinePlus aria-hidden="true" />
              افزودن کاربر
            </Link>
          </div>

          {error && (
            <p
              role="alert"
              className="m-3 rounded-lg border border-[var(--color-primary-light)] bg-[var(--color-hover)] p-3 text-sm text-[var(--color-text)] sm:m-5"
            >
              {error}
            </p>
          )}

          {loading ? (
            <div className="p-6">
              <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[var(--color-hover)] border-t-[var(--color-primary)]" />
              <p className="mt-3 text-center text-sm text-[var(--color-muted)]">
                در حال دریافت کاربران…
              </p>
            </div>
          ) : (
            <div className="w-full min-w-0 overflow-x-auto">
              <table className="w-full min-w-[760px] border-collapse text-right">
                <thead>
                  <tr className="bg-[var(--color-background)] text-sm text-[var(--color-muted)]">
                    <th scope="col" className="whitespace-nowrap border-b border-[var(--color-border)] p-3 text-center font-semibold">
                      شناسه
                    </th>
                    <th scope="col" className="whitespace-nowrap border-b border-[var(--color-border)] p-3 text-center font-semibold">
                      نام کاربر
                    </th>
                    <th scope="col" className="whitespace-nowrap border-b border-[var(--color-border)] p-3 text-center font-semibold">
                      موبایل
                    </th>
                    <th scope="col" className="whitespace-nowrap border-b border-[var(--color-border)] p-3 text-center font-semibold">
                      ایمیل
                    </th>
                    <th scope="col" className="whitespace-nowrap border-b border-[var(--color-border)] p-3 text-center font-semibold">
                      وضعیت
                    </th>
                    <th scope="col" className="whitespace-nowrap border-b border-[var(--color-border)] p-3 text-center font-semibold">
                      عملیات
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[var(--color-border)]">
                  {currentUsers.map((user, index) => {
                    const rowNumber =
                      (currentPage - 1) * ITEMS_PER_PAGE + index + 1;

                    return (
                      <tr
                        key={user._id}
                        className="transition-colors hover:bg-[var(--color-hover)]"
                      >
                        <td className="whitespace-nowrap p-3 text-center text-sm text-[var(--color-text)]">
                          {toPersianDigits(rowNumber)}
                        </td>

                        <td className="whitespace-nowrap p-3 text-center text-sm text-[var(--color-text)]">
                          {user.name || "—"}
                        </td>

                        <td className="whitespace-nowrap p-3 text-center text-sm text-[var(--color-text)]">
                          {toPersianDigits(user.phone || "—")}
                        </td>

                        <td className="p-3 text-center text-sm text-[var(--color-text)]">
                          <span className="break-all">
                            {user.email?.trim() || "ایمیل وارد نشده"}
                          </span>
                        </td>

                        <td className="whitespace-nowrap p-3 text-center text-sm text-[var(--color-text)]">
                          {user.role === "ADMIN" ? "ادمین" : "کاربر"}
                        </td>

                        <td className="p-3">
                          <div className="flex flex-wrap items-center justify-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleRoleChange(user)}
                              disabled={updatingRoleId === user._id}
                              className="rounded-lg border border-[var(--color-primary)] px-3 py-2 text-xs text-[var(--color-primary)] transition hover:bg-[var(--color-hover)] disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
                            >
                              {updatingRoleId === user._id
                                ? "در حال تغییر…"
                                : user.role === "ADMIN"
                                  ? "تبدیل به کاربر"
                                  : "تبدیل به ادمین"}
                            </button>

                            <Link
                              href={`/admin/users/${user._id}`}
                              className="inline-flex items-center justify-center rounded-lg border border-[var(--color-primary)] p-2 text-[var(--color-primary)] transition hover:bg-[var(--color-hover)]"
                              title="ویرایش کاربر"
                              aria-label={`ویرایش ${user.name || "کاربر"}`}
                            >
                              <AiOutlineEdit size={18} aria-hidden="true" />
                            </Link>

                            <button
                              type="button"
                              onClick={() => setPendingDelete(user)}
                              className="inline-flex items-center justify-center rounded-lg border border-[var(--color-border)] p-2 text-[var(--color-text)] transition hover:border-[var(--color-primary)] hover:bg-[var(--color-hover)]"
                              title="حذف کاربر"
                              aria-label={`حذف ${user.name || "کاربر"}`}
                            >
                              <AiOutlineDelete size={18} aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}

                  {users.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="p-8 text-center text-sm text-[var(--color-muted)]"
                      >
                        هنوز کاربری ثبت نشده است.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {!loading && users.length > 0 && (
            <div className="min-w-0 overflow-x-auto border-t border-[var(--color-border)] px-2 py-3">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={users.length}
                itemsPerPage={ITEMS_PER_PAGE}
                onPageChange={setCurrentPage}
              />
            </div>
          )}
        </section>

        {pendingDelete && (
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[var(--color-text)]/40 p-4"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget && !deleting) {
                setPendingDelete(null);
              }
            }}
          >
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="delete-user-title"
              className="w-full max-w-md rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 text-[var(--color-text)] shadow-xl"
            >
              <h2 id="delete-user-title" className="text-lg font-bold">
                حذف کاربر
              </h2>

              <p className="mt-3 text-sm leading-7 text-[var(--color-muted)]">
                آیا از حذف «{pendingDelete.name || "این کاربر"}» مطمئن هستید؟
              </p>

              <div className="mt-6 flex justify-end gap-2">
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => setPendingDelete(null)}
                  className="rounded-lg border border-[var(--color-border)] px-4 py-2 disabled:opacity-50"
                >
                  انصراف
                </button>

              </div>
            </section>
          </div>
        )}
      </main>
    </AuthWrapper>
  );
}