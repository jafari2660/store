"use client";

import React, { useEffect, useState } from "react";
import Sidebar from "@/components/ui/Sidebar";
import Header from "@/components/ui/Header";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import GeneralError from "@/components/ui/GeneralError";
import AuthWrapper from "@/components/auth/Auth";
import {
  AiOutlineClose,
  AiOutlineDelete,
  AiOutlineEdit,
  AiOutlinePlus,
} from "react-icons/ai";

const emptyForm = {
  question: "",
  answer: "",
  order: 0,
  isActive: true,
};

export default function AdminFAQsPage() {
  const [faqs, setFaqs] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  async function loadFaqs() {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/faqs?all=true");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "دریافت سؤال‌ها ناموفق بود");
      }

      setFaqs(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadFaqs();
  }, []);

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const response = await fetch(
        editingId ? `/api/faqs/${editingId}` : "/api/faqs",
        {
          method: editingId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "ذخیره سؤال ناموفق بود");
      }

      resetForm();
      await loadFaqs();
    } catch (err) {
      setError(err);
    } finally {
      setSaving(false);
    }
  }

  function handleEdit(faq) {
    setEditingId(faq._id);
    setForm({
      question: faq.question || "",
      answer: faq.answer || "",
      order: faq.order || 0,
      isActive: faq.isActive !== false,
    });
  }

  async function handleDelete(id) {
    if (!window.confirm("این سؤال حذف شود؟")) return;

    try {
      const response = await fetch(`/api/faqs/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "حذف سؤال ناموفق بود");
      }

      await loadFaqs();
    } catch (err) {
      setError(err);
    }
  }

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
                    مدیریت سوالات متداول
                  </h1>
                </div>

                <form
                  onSubmit={handleSubmit}
                  className="grid gap-4 border-b border-[var(--color-border)] p-3 sm:p-5"
                >
                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      سؤال
                    </label>
                    <input
                      type="text"
                      value={form.question}
                      onChange={(event) =>
                        setForm({ ...form, question: event.target.value })
                      }
                      required
                      className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] px-4 py-3 text-right text-[var(--color-text)] outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      پاسخ
                    </label>
                    <textarea
                      value={form.answer}
                      onChange={(event) =>
                        setForm({ ...form, answer: event.target.value })
                      }
                      required
                      rows={4}
                      className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] px-4 py-3 text-right text-[var(--color-text)] outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-4">
                    <label className="flex items-center gap-2 text-sm">
                      ترتیب نمایش
                      <input
                        type="number"
                        min="0"
                        value={form.order}
                        onChange={(event) =>
                          setForm({
                            ...form,
                            order: Number(event.target.value),
                          })
                        }
                        className="w-24 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-right"
                      />
                    </label>

                    <label className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={form.isActive}
                        onChange={(event) =>
                          setForm({
                            ...form,
                            isActive: event.target.checked,
                          })
                        }
                      />
                      نمایش در سایت
                    </label>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="submit"
                      disabled={saving}
                      className="btn-custom-add inline-flex items-center gap-2 disabled:opacity-50"
                    >
                      {editingId ? (
                        <AiOutlineEdit size={18} />
                      ) : (
                        <AiOutlinePlus size={18} />
                      )}
                      <span>
                        {saving
                          ? "در حال ذخیره..."
                          : editingId
                            ? "ذخیرهٔ تغییرات"
                            : "افزودن سؤال"}
                      </span>
                    </button>

                    {editingId && (
                      <button
                        type="button"
                        onClick={resetForm}
                        className="btn-custom-edit inline-flex items-center gap-2"
                      >
                        <AiOutlineClose size={18} />
                        <span>انصراف</span>
                      </button>
                    )}
                  </div>
                </form>

                {error && <GeneralError error={error} />}

                {loading ? (
                  <LoadingSpinner />
                ) : (
                  <div className="w-full min-w-0 overflow-x-auto">
                    <table className="w-full min-w-[700px] border-collapse text-right">
                      <thead>
                        <tr className="bg-[var(--color-background)] text-sm text-[var(--color-muted)]">
                          <th className="table-header-cell">سؤال</th>
                          <th className="table-header-cell">ترتیب</th>
                          <th className="table-header-cell">وضعیت</th>
                          <th className="table-header-cell">عملیات</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-[var(--color-border)]">
                        {faqs.map((faq) => (
                          <tr
                            key={faq._id}
                            className="transition-colors hover:bg-[var(--color-hover)]"
                          >
                            <td className="table-cell">{faq.question}</td>
                            <td className="table-cell">{faq.order}</td>
                            <td className="table-cell">
                              {faq.isActive ? "فعال" : "غیرفعال"}
                            </td>
                            <td className="table-cell">
                              <div className="flex items-center justify-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleEdit(faq)}
                                  className="btn-custom-edit"
                                  aria-label="ویرایش سؤال"
                                >
                                  <AiOutlineEdit size={18} />
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleDelete(faq._id)}
                                  className="btn-custom-delete"
                                  aria-label="حذف سؤال"
                                >
                                  <AiOutlineDelete size={18} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}

                        {faqs.length === 0 && (
                          <tr>
                            <td
                              colSpan={4}
                              className="px-3 py-6 text-center text-sm text-[var(--color-muted)]"
                            >
                              هنوز سؤالی ثبت نشده است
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