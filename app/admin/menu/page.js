"use client";

import { useEffect, useState } from "react";
import Sidebar from "@/components/ui/Sidebar";
import Header from "@/components/ui/Header";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import GeneralError from "@/components/ui/GeneralError";
import AuthWrapper from "@/components/auth/Auth";
import {
  AiOutlinePlus,
  AiOutlineEdit,
  AiOutlineDelete,
  AiOutlineClose,
} from "react-icons/ai";

const emptyForm = {
  title: "",
  href: "",
  type: "link",
  order: 0,
  isActive: true,
};

export default function MenuManagementPage() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function loadItems() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/menu-items?all=true");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "دریافت منوها ناموفق بود");
      }

      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "ارتباط با سرور برقرار نشد");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadItems();
  }, []);

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
  }

  function startEdit(item) {
    setEditingId(item._id);
    setForm({
      title: item.title || "",
      href: item.href || "",
      type: item.type || "link",
      order: item.order ?? 0,
      isActive: item.isActive !== false,
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      const response = await fetch(
        editingId ? `/api/menu-items/${editingId}` : "/api/menu-items",
        {
          method: editingId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...form,
            order: Number(form.order),
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "ذخیرهٔ آیتم منو ناموفق بود");
      }

      resetForm();
      await loadItems();
    } catch (err) {
      setError(err.message || "ذخیرهٔ آیتم منو ناموفق بود");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("این آیتم منو حذف شود؟")) return;

    setError("");

    try {
      const response = await fetch(`/api/menu-items/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "حذف آیتم منو ناموفق بود");
      }

      await loadItems();
      if (editingId === id) resetForm();
    } catch (err) {
      setError(err.message || "حذف آیتم منو ناموفق بود");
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
                    مدیریت منوهای سایت
                  </h1>
                  <p className="mt-2 text-sm text-[var(--color-muted)]">
                    لینک‌های نمایش داده‌شده در منوی بالای سایت را مدیریت کن.
                  </p>
                </div>

                <div className="border-b border-[var(--color-border)] p-3 sm:p-5">
                  <h2 className="mb-4 font-bold text-[var(--color-text)]">
                    {editingId ? "ویرایش آیتم منو" : "افزودن آیتم منو"}
                  </h2>

                  <form
                    onSubmit={handleSubmit}
                    className="grid gap-4 sm:grid-cols-2"
                  >
                    <label className="text-sm text-[var(--color-text)]">
                      عنوان
                      <input
                        value={form.title}
                        onChange={(event) =>
                          setForm({ ...form, title: event.target.value })
                        }
                        required
                        className="mt-2 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] px-4 py-3 outline-none"
                        placeholder="مثلاً فروشگاه"
                      />
                    </label>

                    <label className="text-sm text-[var(--color-text)]">
                      نوع آیتم
                      <select
                        value={form.type}
                        onChange={(event) =>
                          setForm({
                            ...form,
                            type: event.target.value,
                            href: "",
                          })
                        }
                        className="mt-2 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] px-4 py-3"
                      >
                        <option value="link">لینک صفحه</option>
                        <option value="categories">فهرست دسته‌بندی‌ها</option>
                      </select>
                    </label>

                    {form.type === "link" && (
                      <label className="text-sm text-[var(--color-text)]">
                        آدرس صفحه
                        <input
                          value={form.href}
                          onChange={(event) =>
                            setForm({ ...form, href: event.target.value })
                          }
                          required
                          dir="ltr"
                          style={{ direction: "ltr", textAlign: "left" }}
                          className="mt-2 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] px-4 py-3"
                          placeholder="/books"
                        />
                      </label>
                    )}

                    <label className="text-sm text-[var(--color-text)]">
                      ترتیب نمایش
                      <input
                        type="number"
                        min="0"
                        value={form.order}
                        onChange={(event) =>
                          setForm({ ...form, order: event.target.value })
                        }
                        className="mt-2 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] px-4 py-3"
                      />
                    </label>

                    <label className="flex items-center gap-2 text-sm text-[var(--color-text)]">
                      <input
                        type="checkbox"
                        checked={form.isActive}
                        onChange={(event) =>
                          setForm({ ...form, isActive: event.target.checked })
                        }
                      />
                      نمایش در سایت
                    </label>

                    <div className="flex flex-wrap items-center gap-2 sm:col-span-2">
                      <button
                        type="submit"
                        disabled={saving}
                        className="btn-custom-add inline-flex items-center gap-2 !mb-0 !min-h-9 !rounded-md !px-3 !py-2 disabled:opacity-50"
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
                              : "افزودن به منو"}
                        </span>
                      </button>

                      {editingId && (
                        <button
                          type="button"
                          onClick={resetForm}
                          className="btn-custom-edit inline-flex items-center gap-2 !min-h-9 !rounded-md !px-3 !py-2"
                        >
                          <AiOutlineClose size={18} />
                          <span>انصراف</span>
                        </button>
                      )}
                    </div>
                  </form>
                </div>

                <div className="p-3 sm:p-5">
                  <h2 className="mb-4 font-bold text-[var(--color-text)]">
                    آیتم‌های فعلی
                  </h2>

                  {error && <GeneralError error={error} />}

                  {loading ? (
                    <LoadingSpinner />
                  ) : (
                    <div className="w-full overflow-x-auto">
                      <table className="w-full min-w-[650px] table-fixed border-collapse text-right">
                        <thead>
                          <tr className="bg-[var(--color-background)] text-sm text-[var(--color-muted)]">
                            <th className="table-header-cell">ترتیب</th>
                            <th className="table-header-cell">عنوان</th>
                            <th className="table-header-cell">مقصد</th>
                            <th className="table-header-cell">وضعیت</th>
                            <th className="table-header-cell">عملیات</th>
                          </tr>
                        </thead>

                        <tbody className="divide-y divide-[var(--color-border)]">
                          {items.map((item) => (
                            <tr key={item._id}>
                              <td className="table-cell">{item.order}</td>
                              <td className="table-cell">{item.title}</td>
                              <td className="table-cell">
                                {item.type === "categories"
                                  ? "فهرست دسته‌بندی‌ها"
                                  : item.href}
                              </td>
                              <td className="table-cell">
                                {item.isActive ? "فعال" : "غیرفعال"}
                              </td>
                              <td className="table-cell">
                                <div className="flex items-center justify-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => startEdit(item)}
                                    className="btn-custom-edit"
                                    title="ویرایش"
                                    aria-label={`ویرایش ${item.title}`}
                                  >
                                    <AiOutlineEdit size={18} />
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => handleDelete(item._id)}
                                    className="btn-custom-delete"
                                    title="حذف"
                                    aria-label={`حذف ${item.title}`}
                                  >
                                    <AiOutlineDelete size={18} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}

                          {items.length === 0 && (
                            <tr>
                              <td
                                colSpan={5}
                                className="px-3 py-6 text-center text-sm text-[var(--color-muted)]"
                              >
                                هنوز آیتمی به منو اضافه نشده است.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </main>
          </div>

          <div className="md:hidden">
            <Sidebar />
          </div>
        </div>
      </div>
    </AuthWrapper>
  );
}
