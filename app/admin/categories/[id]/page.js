"use client";
import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import AuthWrapper from "@/components/auth/Auth";

const UpdateCategory = () => {
  const { id } = useParams();
  const [name, setName] = useState("");
  const [error, setError] = useState(null);
  const [formError, setFormError] = useState("");
  const router = useRouter();

  useEffect(() => {
    fetch(`/api/categories/${id}`)
      .then((res) => res.json())
      .then((data) => setName(data.name || ""));
  }, [id]);

  const validateForm = () => {
    if (name.trim() === "") {
      setFormError("نام دسته بندی الزامی میباشد");
      return false;
    } else if (name.length < 3 || name.length > 30) {
      setFormError("نام دسته بندی باید بین ۳ تا ۳۰ باشد");
      return false;
    }
    setFormError("");
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      return;
    }

    try {
      const response = await fetch(`/api/categories/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });

      if (response.status === 400) {
        let message = await response.json();
        setFormError(message.message);
      }
      if (!response.ok) throw new Error("مشکلی در ساخت دسته بندی پیش آمده است");
      router.push("/admin/categories");
    } catch (error) {
      setError(error.message);
    }
  };
  return (
   <AuthWrapper>
   
          <main
            className="min-h-[80vh] min-w-0 overflow-x-auto p-2 sm:p-3 md:p-4"
            onClick={(e) => {
              if (e.target.closest("button, input, label, a")) return;
              document.getElementById("category-name")?.focus();
            }}
          >
            <div className="mx-auto w-full max-w-3xl min-w-0 rounded-xl border border-[var(--color-border)] p-3 shadow-sm sm:p-5 md:p-6">
              <h2 className="my-4">ویرایش دسته بندی جدید</h2>
              {error && (
                <div className="mb-3 rounded-md border border-[var(--color-primary-light)] bg-[var(--color-hover)] p-3 text-sm text-[var(--color-primary)]">
                  {error}
                </div>
              )}

              {formError && (
                <div className="mb-3 rounded-md border border-[var(--color-primary-light)] bg-[var(--color-hover)] px-3 py-2 text-sm text-[var(--color-primary)]">
                  {formError}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="mb-2 block text-sm font-medium text-[var(--color-text)]">
                    نام دسته بندی
                  </label>

                  <input
                    id="category-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full min-w-0 box-border rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-primary)]"
                  />
                </div>

                <button
                  type="submit"
                  className="rounded-md bg-[var(--color-primary)] px-4 py-2 text-sm text-white transition hover:opacity-80"
                >
                  ذخیره
                </button>
              </form>
            </div>
          </main>
   </AuthWrapper>
  );
};

export default UpdateCategory;
