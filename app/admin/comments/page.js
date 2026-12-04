"use client";

import { useEffect, useState } from "react";
import {
  AiOutlineCheck,
  AiOutlineClose,
  AiOutlineDelete,
  AiOutlineEye,
} from "react-icons/ai";

import LoadingSpinner from "@/components/ui/LoadingSpinner";
import GeneralError from "@/components/ui/GeneralError";
import Pagination from "@/components/ui/Pagination";
import { toPersianDigits } from "@/app/lib/numberUtils";
import AuthWrapper from "@/components/auth/Auth";

const ITEMS_PER_PAGE = 8;

function formatDate(value) {
  if (!value) return "نامشخص";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "نامشخص";

  return toPersianDigits(date.toLocaleDateString("fa-IR"));
}

export default function CommentsPage() {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [updatingId, setUpdatingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedComment, setSelectedComment] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function fetchComments() {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch("/api/comments");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "مشکل در دریافت نظرات");
        }

        if (isMounted) {
          setComments(Array.isArray(data) ? data : []);
        }
      } catch (requestError) {
        if (isMounted) {
          setError(requestError);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchComments();

    return () => {
      isMounted = false;
    };
  }, []);

  async function handleToggleApproval(comment) {
    setUpdatingId(comment._id);
    setError(null);

    try {
      const response = await fetch(`/api/comments/${comment._id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          isApproved: !comment.isApproved,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "مشکل در تغییر وضعیت نظر");
      }

      setComments((previousComments) =>
        previousComments.map((item) =>
          item._id === comment._id
            ? { ...item, isApproved: data.isApproved }
            : item,
        ),
      );

      if (selectedComment?._id === comment._id) {
        setSelectedComment((current) => ({
          ...current,
          isApproved: data.isApproved,
        }));
      }
    } catch (requestError) {
      setError(requestError);
    } finally {
      setUpdatingId(null);
    }
  }

  function handleDeleteComment(comment) {
    setPendingDelete(comment);
  }

  async function confirmDelete() {
    if (!pendingDelete) return;

    setDeleting(true);
    setError(null);

    try {
      const response = await fetch(`/api/comments/${pendingDelete._id}`, {
        method: "DELETE",
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "حذف نظر ناموفق بود");
      }

      setComments((previousComments) =>
        previousComments.filter((item) => item._id !== pendingDelete._id),
      );

      if (selectedComment?._id === pendingDelete._id) {
        setSelectedComment(null);
      }

      setPendingDelete(null);
    } catch (requestError) {
      setError(requestError);
    } finally {
      setDeleting(false);
    }
  }

  const query = searchTerm.trim().toLowerCase();

  const filteredComments = comments.filter((comment) => {
    if (!query) return true;

    const searchableText = [
      comment.user?.name,
      comment.user?.phone,
      comment.text,
      comment.product?.name,
      comment.isApproved ? "تأیید شده" : "در انتظار تأیید",
      comment.isApproved ? "تایید شده" : "در انتظار تایید",
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return searchableText.includes(query);
  });

  const totalPages = Math.ceil(filteredComments.length / ITEMS_PER_PAGE);

  const currentComments = filteredComments.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages || 1);
    }
  }, [currentPage, totalPages]);

  return (
    <AuthWrapper>
      <main className="min-h-[80vh] min-w-0 p-3 text-[var(--color-text)] sm:p-5 md:p-6">
        <section className="min-w-0 overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
          <div className="border-b border-[var(--color-border)] p-3 sm:p-5">
            <h1 className="font-bold">مدیریت نظرات</h1>
          </div>

          <div className="border-b border-[var(--color-border)] p-3 sm:p-4">
            <input
              type="search"
              value={searchTerm}
              onChange={(event) => {
                setSearchTerm(event.target.value);
                setCurrentPage(1);
              }}
              placeholder="جست‌وجو در نام کاربر، موبایل، متن نظر یا محصول..."
              aria-label="جست‌وجو در نظرات"
              className="w-full min-w-0 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2.5 text-sm text-[var(--color-text)] outline-none transition focus:border-[var(--color-primary)] sm:max-w-md"
            />

            <p className="mt-2 text-xs text-[var(--color-muted)]">
              تعداد نتایج: {toPersianDigits(filteredComments.length)}
            </p>
          </div>

          <div className="min-w-0">
            {error && <GeneralError error={error} />}

            {loading ? (
              <LoadingSpinner />
            ) : (
              <div className="w-full overflow-x-auto">
                <table className="w-full min-w-[850px] table-fixed border-collapse text-right">
                  <thead>
                    <tr className="bg-[var(--color-background)] text-sm text-[var(--color-muted)]">
                      <th className="table-header-cell">شناسه</th>
                      <th className="table-header-cell">نام کاربر</th>
                      <th className="table-header-cell">شماره موبایل</th>
                      <th className="table-header-cell">نام محصول</th>
                      <th className="table-header-cell">وضعیت تأیید</th>
                      <th className="table-header-cell">تاریخ ثبت</th>
                      <th className="table-header-cell">عملیات</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-[var(--color-border)]">
                    {currentComments.map((comment, index) => (
                      <tr
                        key={comment._id}
                        className="transition-colors hover:bg-[var(--color-hover)]"
                      >
                        <td className="table-cell">
                          {toPersianDigits(
                            (currentPage - 1) * ITEMS_PER_PAGE + index + 1,
                          )}
                        </td>

                        <td className="table-cell">
                          {comment.user?.name || "نامشخص"}
                        </td>

                        <td className="table-cell">
                          {toPersianDigits(comment.user?.phone || "نامشخص")}
                        </td>

                        <td className="table-cell">
                          {comment.product?.name || "نامشخص"}
                        </td>

                        <td className="table-cell">
                          {comment.isApproved
                            ? "تأیید شده"
                            : "در انتظار تأیید"}
                        </td>

                        <td className="table-cell">
                          {formatDate(comment.createdAt)}
                        </td>

                        <td className="table-cell">
                          <div className="flex flex-wrap items-center justify-center gap-2">
                            <button
                              type="button"
                              onClick={() => setSelectedComment(comment)}
                              className="inline-flex h-9 items-center justify-center gap-1 rounded-lg border border-[var(--color-primary-light)] bg-[var(--color-hover)] px-3 text-sm text-[var(--color-primary)] transition hover:opacity-80"
                            >
                              <AiOutlineEye size={17} aria-hidden="true" />
                            
                            </button>

                            <button
                              type="button"
                              onClick={() => handleToggleApproval(comment)}
                              disabled={updatingId === comment._id}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-text)] transition hover:bg-[var(--color-hover)] disabled:cursor-not-allowed disabled:opacity-50"
                              title={
                                comment.isApproved ? "لغو تأیید" : "تأیید نظر"
                              }
                              aria-label={
                                comment.isApproved ? "لغو تأیید نظر" : "تأیید نظر"
                              }
                            >
                              {updatingId === comment._id ? (
                                <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                              ) : comment.isApproved ? (
                                <AiOutlineClose size={18} />
                              ) : (
                                <AiOutlineCheck size={18} />
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDeleteComment(comment)}
                              disabled={deleting && pendingDelete?._id === comment._id}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-text)] transition hover:border-[var(--color-primary-light)] hover:bg-[var(--color-hover)] disabled:cursor-not-allowed disabled:opacity-50"
                              title="حذف نظر"
                              aria-label="حذف نظر"
                            >
                              <AiOutlineDelete size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}

                    {currentComments.length === 0 && (
                      <tr>
                        <td
                          colSpan={7}
                          className="p-6 text-center text-sm text-[var(--color-muted)]"
                        >
                          {searchTerm.trim()
                            ? "نظری با این عبارت پیدا نشد."
                            : "نظری برای نمایش وجود ندارد."}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {!loading && (
              <div className="min-w-0 overflow-x-auto">
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  totalItems={filteredComments.length}
                  itemsPerPage={ITEMS_PER_PAGE}
                  onPageChange={setCurrentPage}
                />
              </div>
            )}
          </div>
        </section>

        {selectedComment && (
          <div
            className="fixed inset-0 z-[90] flex items-center justify-center bg-[var(--color-text)]/40 p-4"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setSelectedComment(null);
              }
            }}
          >
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="comment-dialog-title"
              className="max-h-[85dvh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-[var(--color-text)] shadow-xl sm:p-6"
            >
              <div className="flex items-start justify-between gap-4 border-b border-[var(--color-border)] pb-4">
                <div>
                  <h2 id="comment-dialog-title" className="text-lg font-bold">
                    نظر کاربر
                  </h2>
                  <p className="mt-1 text-sm text-[var(--color-muted)]">
                    {selectedComment.product?.name || "محصول نامشخص"}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedComment(null)}
                  className="rounded-lg border border-[var(--color-border)] px-3 py-1.5 text-sm hover:bg-[var(--color-hover)]"
                >
                  بستن
                </button>
              </div>

              <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-[var(--color-muted)]">
                <span>کاربر: {selectedComment.user?.name || "نامشخص"}</span>
                <span>
                  تاریخ: {formatDate(selectedComment.createdAt)}
                </span>
                <span>
                  وضعیت:{" "}
                  {selectedComment.isApproved
                    ? "تأیید شده"
                    : "در انتظار تأیید"}
                </span>
              </div>

              <p className="mt-5 whitespace-pre-wrap break-words rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-4 text-sm leading-8">
                {selectedComment.text || "این نظر متنی ندارد."}
              </p>
            </section>
          </div>
        )}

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
              aria-labelledby="delete-comment-title"
              className="w-full max-w-md rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 text-[var(--color-text)] shadow-xl"
            >
              <h2 id="delete-comment-title" className="text-lg font-bold">
                حذف نظر
              </h2>

              <p className="mt-3 text-sm leading-7 text-[var(--color-muted)]">
                آیا از حذف نظر «
                {pendingDelete.user?.name || "این کاربر"}» مطمئن هستید؟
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

                <button
                  type="button"
                  disabled={deleting}
                  onClick={confirmDelete}
                  className="rounded-lg bg-[var(--color-primary)] px-4 py-2 text-white disabled:opacity-50"
                >
                  {deleting ? "در حال حذف…" : "حذف"}
                </button>
              </div>
            </section>
          </div>
        )}
      </main>
    </AuthWrapper>
  );
}