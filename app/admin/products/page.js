"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AiOutlineDelete,
  AiOutlineEdit,
  AiOutlinePlus,
} from "react-icons/ai";

import AuthWrapper from "@/components/auth/Auth";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import Pagination from "@/components/ui/Pagination";
import { formatPrice, toPersianDigits } from "@/app/lib/numberUtils";

const ITEMS_PER_PAGE = 8;

function getFilePeople(files, field) {
  return [
    ...new Set(
      (files || [])
        .map((file) => file?.[field]?.trim())
        .filter(Boolean),
    ),
  ];
}

function formatFileTypes(fileTypes) {
  const labels = {
    PDF: "PDF",
    DOCX: "Word",
    AUDIO: "کتاب صوتی",
    ZIP: "ZIP",
    RAR: "RAR",
  };

  return Array.isArray(fileTypes)
    ? fileTypes.map((type) => labels[type] || type).join("، ") || "—"
    : "—";
}

function DetailItem({ label, children }) {
  return (
    <div className="min-w-0 rounded-lg border border-[var(--color-border)] p-3">
      <dt className="text-xs text-[var(--color-muted)]">{label}</dt>
      <dd className="mt-1 break-words text-sm text-[var(--color-text)]">
        {children || "—"}
      </dd>
    </div>
  );
}

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [productFiles, setProductFiles] = useState({});
  const [loading, setLoading] = useState(true);
  const [filesLoading, setFilesLoading] = useState(false);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const [detailsProduct, setDetailsProduct] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function fetchProducts() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch("/api/products");

        if (!response.ok) {
          throw new Error("مشکل در دریافت محصولات");
        }

        const data = await response.json();

        if (isMounted) {
          setProducts(Array.isArray(data) ? data : []);
        }
      } catch (fetchError) {
        if (isMounted) {
          setError(fetchError.message || "مشکل در دریافت محصولات");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchProducts();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function fetchAllProductFiles() {
      if (products.length === 0) {
        setProductFiles({});
        setFilesLoading(false);
        return;
      }

      setFilesLoading(true);

      try {
        const results = await Promise.all(
          products.map(async (product) => {
            try {
              const response = await fetch(
                `/api/productFiles/${product._id}`,
              );

              if (!response.ok) {
                return [product._id, []];
              }

              const data = await response.json();
              return [product._id, Array.isArray(data) ? data : []];
            } catch {
              return [product._id, []];
            }
          }),
        );

        if (isMounted) {
          setProductFiles(Object.fromEntries(results));
        }
      } finally {
        if (isMounted) {
          setFilesLoading(false);
        }
      }
    }

    fetchAllProductFiles();

    return () => {
      isMounted = false;
    };
  }, [products]);

  const normalizedSearch = searchTerm.trim().toLowerCase();

  const filteredProducts = products.filter((product) => {
    if (!normalizedSearch) return true;

    const files = productFiles[product._id] || [];

    const tagNames = Array.isArray(product.tags)
      ? product.tags.map((tag) =>
          typeof tag === "object" && tag !== null ? tag.name : tag,
        )
      : [];

    const searchableValues = [
      product.name,
      product.description,
      product.file,
      product.category?.name,
      ...(Array.isArray(product.fileTypes) ? product.fileTypes : []),
      ...tagNames,
      ...files.flatMap((file) => [
        file.title,
        file.originalName,
        file.extension,
        file.author,
        file.translator,
        file.speaker,
      ]),
    ];

    return searchableValues.some((value) =>
      String(value ?? "")
        .toLowerCase()
        .includes(normalizedSearch),
    );
  });

  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);

  const currentProducts = filteredProducts.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages || 1);
    }
  }, [currentPage, totalPages]);

  async function confirmDelete() {
    if (!pendingDelete) return;

    setDeleting(true);
    setError("");

    try {
      const response = await fetch(
        `/api/products/${pendingDelete._id}`,
        { method: "DELETE" },
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "حذف محصول انجام نشد");
      }

      setProducts((current) =>
        current.filter((product) => product._id !== pendingDelete._id),
      );

      setPendingDelete(null);

      if (detailsProduct?._id === pendingDelete._id) {
        setDetailsProduct(null);
      }
    } catch (deleteError) {
      setError(deleteError.message || "مشکلی در حذف محصول پیش آمد");
    } finally {
      setDeleting(false);
    }
  }

  const detailsFiles = detailsProduct
    ? productFiles[detailsProduct._id] || []
    : [];

  const authors = getFilePeople(detailsFiles, "author");
  const translators = getFilePeople(detailsFiles, "translator");
  const speakers = getFilePeople(detailsFiles, "speaker");

  return (
    <AuthWrapper>
      <main className="min-h-screen min-w-0 p-3 sm:p-5">
        <section className="min-w-0 overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
          <div className="flex flex-col gap-3 border-b border-[var(--color-border)] p-3 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <h1 className="text-base font-bold text-[var(--color-text)] sm:text-lg">
              مدیریت محصولات
            </h1>

            <Link
              href="/admin/products/add"
              className="inline-flex w-fit items-center justify-center gap-2 rounded-lg bg-[var(--color-primary)] px-4 py-2 text-sm text-white transition hover:opacity-90"
            >
              <AiOutlinePlus aria-hidden="true" />
              افزودن محصول
            </Link>
          </div>

          <div className="border-b border-[var(--color-border)] p-3 sm:p-5">
            <label htmlFor="product-search" className="sr-only">
              جست‌وجوی محصولات
            </label>

            <input
              id="product-search"
              type="search"
              value={searchTerm}
              onChange={(event) => {
                setSearchTerm(event.target.value);
                setCurrentPage(1);
              }}
              placeholder="جست‌وجو بر اساس نام، نویسنده، مترجم یا گوینده..."
              className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] px-4 py-3 text-right text-[var(--color-text)] outline-none transition focus:border-[var(--color-primary)] sm:max-w-lg"
            />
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
            <LoadingSpinner />
          ) : (
            <div className="w-full min-w-0 overflow-x-auto">
              <table className="w-full min-w-[760px] border-collapse text-right">
                <thead>
                  <tr className="bg-[var(--color-background)] text-sm text-[var(--color-muted)]">
                    <th scope="col" className="border-b border-[var(--color-border)] p-3 text-center font-semibold">
                      شناسه
                    </th>
                    <th scope="col" className="border-b border-[var(--color-border)] p-3 text-center font-semibold">
                      تصویر
                    </th>
                    <th scope="col" className="border-b border-[var(--color-border)] p-3 text-center font-semibold">
                      نام
                    </th>
                    <th scope="col" className="border-b border-[var(--color-border)] p-3 text-center font-semibold">
                      نویسنده
                    </th>
                    <th scope="col" className="border-b border-[var(--color-border)] p-3 text-center font-semibold">
                      وضعیت
                    </th>
                    <th scope="col" className="border-b border-[var(--color-border)] p-3 text-center font-semibold">
                      قیمت
                    </th>
                    <th scope="col" className="border-b border-[var(--color-border)] p-3 text-center font-semibold">
                      عملیات
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[var(--color-border)]">
                  {currentProducts.map((product, index) => {
                    const files = productFiles[product._id] || [];
                    const productAuthors = getFilePeople(files, "author");
                    const rowNumber =
                      (currentPage - 1) * ITEMS_PER_PAGE + index + 1;

                    return (
                      <tr
                        key={product._id}
                        className="align-middle transition-colors hover:bg-[var(--color-hover)]"
                      >
                        <td className="p-3 text-center text-sm text-[var(--color-text)]">
                          {toPersianDigits(rowNumber)}
                        </td>

                        <td className="p-3 text-center">
                          {product.image ? (
                            <img
                              src={product.image}
                              alt={`تصویر ${product.name || "محصول"}`}
                              loading="lazy"
                              className="mx-auto h-12 w-12 rounded-lg border border-[var(--color-border)] object-cover"
                            />
                          ) : (
                            <span className="text-sm text-[var(--color-muted)]">
                              بدون تصویر
                            </span>
                          )}
                        </td>

                        <td className="max-w-56 p-3 text-center text-sm text-[var(--color-text)]">
                          <span className="line-clamp-2">
                            {product.name || "—"}
                          </span>
                        </td>

                        <td className="max-w-48 p-3 text-center text-sm text-[var(--color-text)]">
                          <span className="line-clamp-2">
                            {productAuthors.length
                              ? productAuthors.join("، ")
                              : "نامشخص"}
                          </span>
                        </td>

                        <td className="p-3 text-center text-sm text-[var(--color-text)]">
                          {product.isActive ? "فعال" : "غیرفعال"}
                        </td>

                        <td className="whitespace-nowrap p-3 text-center text-sm text-[var(--color-text)]">
                          {toPersianDigits(formatPrice(product.price))} تومان
                        </td>

                        <td className="p-3">
                          <div className="flex flex-wrap items-center justify-center gap-2">
                            <button
                              type="button"
                              onClick={() => setDetailsProduct(product)}
                              className="rounded-lg border border-[var(--color-primary)] px-3 py-1.5 text-sm text-[var(--color-primary)] transition hover:bg-[var(--color-hover)]"
                            >
                              جزئیات
                            </button>

                            <Link
                              href={`/admin/products/${product._id}`}
                              className="inline-flex items-center justify-center rounded-lg border border-[var(--color-primary)] p-2 text-[var(--color-primary)] transition hover:bg-[var(--color-hover)]"
                              title="ویرایش محصول"
                              aria-label={`ویرایش ${product.name}`}
                            >
                              <AiOutlineEdit size={18} aria-hidden="true" />
                            </Link>

                            <button
                              type="button"
                              onClick={() => setPendingDelete(product)}
                              className="inline-flex items-center justify-center rounded-lg border border-[var(--color-border)] p-2 text-[var(--color-text)] transition hover:border-[var(--color-primary)] hover:bg-[var(--color-hover)]"
                              title="حذف محصول"
                              aria-label={`حذف ${product.name}`}
                            >
                              <AiOutlineDelete size={18} aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}

                  {currentProducts.length === 0 && (
                    <tr>
                      <td
                        colSpan={7}
                        className="p-8 text-center text-sm text-[var(--color-muted)]"
                      >
                        {searchTerm.trim()
                          ? "محصولی با این عبارت پیدا نشد."
                          : "هنوز محصولی ثبت نشده است."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {!loading && filteredProducts.length > 0 && (
            <div className="min-w-0 overflow-x-auto border-t border-[var(--color-border)] px-2 py-3">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={filteredProducts.length}
                itemsPerPage={ITEMS_PER_PAGE}
                onPageChange={setCurrentPage}
              />
            </div>
          )}
        </section>

        {detailsProduct && (
          <div
            className="fixed inset-0 z-[90] flex items-center justify-center bg-[var(--color-text)]/40 p-3 sm:p-6"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setDetailsProduct(null);
              }
            }}
          >
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="product-details-title"
              className="max-h-[90dvh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-[var(--color-text)] shadow-xl sm:p-6"
            >
              <div className="flex items-start justify-between gap-3 border-b border-[var(--color-border)] pb-4">
                <h2
                  id="product-details-title"
                  className="text-lg font-bold"
                >
                  جزئیات محصول: {detailsProduct.name}
                </h2>

                <button
                  type="button"
                  onClick={() => setDetailsProduct(null)}
                  className="rounded-lg border border-[var(--color-border)] px-3 py-1.5 text-sm hover:bg-[var(--color-hover)]"
                >
                  بستن
                </button>
              </div>

              {detailsProduct.image && (
                <img
                  src={detailsProduct.image}
                  alt={`تصویر ${detailsProduct.name || "محصول"}`}
                  className="mt-4 h-40 w-40 rounded-xl border border-[var(--color-border)] object-cover"
                />
              )}

              <dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <DetailItem label="شناسهٔ داخلی">
                  <span dir="ltr">{detailsProduct._id}</span>
                </DetailItem>

                <DetailItem label="وضعیت">
                  {detailsProduct.isActive ? "فعال" : "غیرفعال"}
                </DetailItem>

                <DetailItem label="نام">{detailsProduct.name}</DetailItem>

                <DetailItem label="دسته‌بندی">
                  {detailsProduct.category?.name ||
                    detailsProduct.category ||
                    "—"}
                </DetailItem>

                <DetailItem label="نویسنده">
                  {authors.length ? authors.join("، ") : "نامشخص"}
                </DetailItem>

                <DetailItem label="مترجم">
                  {translators.length ? translators.join("، ") : "بدون مترجم"}
                </DetailItem>

                <DetailItem label="گوینده">
                  {speakers.length ? speakers.join("، ") : "بدون گوینده"}
                </DetailItem>

                <DetailItem label="قیمت">
                  {toPersianDigits(formatPrice(detailsProduct.price))} تومان
                </DetailItem>

                <DetailItem label="قیمت تخفیفی">
                  {detailsProduct.discountPrice == null
                    ? "بدون تخفیف"
                    : `${toPersianDigits(
                        formatPrice(detailsProduct.discountPrice),
                      )} تومان`}
                </DetailItem>

                <DetailItem label="وضعیت فروش">
                  {detailsProduct.saleStatus ? "فعال" : "غیرفعال"}
                </DetailItem>

                <DetailItem label="موجودی">
                  {detailsProduct.stock ? "موجود" : "ناموجود"}
                </DetailItem>

                <DetailItem label="نوع فایل">
                  {formatFileTypes(detailsProduct.fileTypes)}
                </DetailItem>

                <DetailItem label="برچسب‌ها">
                  {Array.isArray(detailsProduct.tags)
                    ? detailsProduct.tags
                        .map((tag) =>
                          typeof tag === "object" && tag !== null
                            ? tag.name
                            : tag,
                        )
                        .join("، ") || "بدون برچسب"
                    : "بدون برچسب"}
                </DetailItem>

                <DetailItem label="تعداد بازدید">
                  {toPersianDigits(detailsProduct.views ?? 0)}
                </DetailItem>
              </dl>

              <div className="mt-4 rounded-lg border border-[var(--color-border)] p-3">
                <h3 className="text-sm font-semibold">توضیحات</h3>
                <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-7 text-[var(--color-text)]">
                  {detailsProduct.description || "توضیحی ثبت نشده است."}
                </p>
              </div>

              <div className="mt-5 border-t border-[var(--color-border)] pt-4">
                <h3 className="font-bold">فایل‌های محصول</h3>

                {filesLoading ? (
                  <p className="mt-3 text-sm text-[var(--color-muted)]">
                    در حال دریافت فایل‌ها…
                  </p>
                ) : detailsFiles.length > 0 ? (
                  <div className="mt-3 space-y-2">
                    {detailsFiles.map((file) => (
                      <article
                        key={file._id}
                        className="rounded-lg border border-[var(--color-border)] p-3 text-sm"
                      >
                        <p className="font-semibold">
                          {file.title || file.originalName}
                        </p>

                        <p className="mt-1 break-words text-[var(--color-muted)]">
                          نویسنده: {file.author || "—"} | مترجم:{" "}
                          {file.translator || "—"} | گوینده:{" "}
                          {file.speaker || "—"}
                        </p>

                        <p className="mt-1 break-all text-[var(--color-muted)]">
                          نام فایل: {file.originalName || "—"}
                        </p>

                        <p className="mt-1 text-[var(--color-muted)]">
                          پسوند: {file.extension || "—"} | اندازه:{" "}
                          {toPersianDigits(file.size ?? "—")}
                        </p>
                      </article>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-[var(--color-muted)]">
                    برای این محصول فایلی ثبت نشده است.
                  </p>
                )}
              </div>
            </section>
          </div>
        )}

      </main>
    </AuthWrapper>
  );
}