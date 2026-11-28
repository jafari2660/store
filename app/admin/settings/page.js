"use client";

import { useEffect, useState } from "react";
import Sidebar from "@/components/ui/Sidebar";
import Header from "@/components/ui/Header";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import GeneralError from "@/components/ui/GeneralError";
import AuthWrapper from "@/components/auth/Auth";
import { AiOutlineSave, AiOutlineUpload } from "react-icons/ai";

const defaultSettings = {
  siteName: "کتاب یار",
  logo: "/images/site/ketabyar-logo.svg",
};

export default function SiteSettingsPage() {
  const [settings, setSettings] = useState(defaultSettings);
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState(defaultSettings.logo);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    async function loadSettings() {
      try {
        const response = await fetch("/api/site-settings", {
          cache: "no-store",
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "دریافت تنظیمات ناموفق بود");
        }

        setSettings(data);
        setLogoPreview(data.logo || defaultSettings.logo);
      } catch (err) {
        setError(err.message || "دریافت تنظیمات ناموفق بود");
      } finally {
        setLoading(false);
      }
    }

    loadSettings();
  }, []);

  useEffect(() => {
    if (!logoFile) {
      setLogoPreview(settings.logo || defaultSettings.logo);
      return;
    }

    const previewUrl = URL.createObjectURL(logoFile);
    setLogoPreview(previewUrl);

    return () => URL.revokeObjectURL(previewUrl);
  }, [logoFile, settings.logo]);

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const formData = new FormData();
      formData.append("siteName", settings.siteName);

      if (logoFile) {
        formData.append("logo", logoFile);
      }

      const response = await fetch("/api/site-settings", {
        method: "PUT",
        body: formData,
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "ذخیرهٔ تنظیمات ناموفق بود");
      }

      setSettings({
        siteName: data.siteName,
        logo: data.logo,
      });
      setLogoFile(null);
      setSuccess("تنظیمات سایت ذخیره شد");
    } catch (err) {
      setError(err.message || "ذخیرهٔ تنظیمات ناموفق بود");
    } finally {
      setSaving(false);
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
                    مدیریت تنظیمات سایت
                  </h1>
                  <p className="mt-2 text-sm text-[var(--color-muted)]">
                    نام و لوگویی را که در سربرگ سایت نمایش داده می‌شود تنظیم کن.
                  </p>
                </div>

                <div className="p-3 sm:p-5">
                  {error && <GeneralError error={error} />}

                  {loading ? (
                    <LoadingSpinner />
                  ) : (
                    <form
                      onSubmit={handleSubmit}
                      className="max-w-2xl space-y-6"
                    >
                      <label className="block text-sm text-[var(--color-text)]">
                        نام سایت
                        <input
                          type="text"
                          value={settings.siteName}
                          onChange={(event) =>
                            setSettings({
                              ...settings,
                              siteName: event.target.value,
                            })
                          }
                          required
                          maxLength={60}
                          className="mt-2 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] px-4 py-3 outline-none focus:border-[var(--color-primary)]"
                          placeholder="مثلاً کتاب یار"
                        />
                      </label>

                      <div>
                        <p className="mb-2 text-sm text-[var(--color-text)]">
                          لوگوی سایت
                        </p>

                        <div className="flex flex-wrap items-center gap-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-4">
                          <img
                            src={logoPreview}
                            alt={`لوگوی ${settings.siteName}`}
                            className="h-24 w-24 rounded-xl border border-[var(--color-border)] bg-white object-contain p-2"
                          />

                          <label className="btn-custom-edit inline-flex cursor-pointer items-center gap-2 !px-3 !py-2">
                            <AiOutlineUpload size={18} />
                            انتخاب لوگوی جدید
                            <input
                              type="file"
                              accept="image/png,image/jpeg,image/webp,image/svg+xml,.svg"
                              onChange={(event) =>
                                setLogoFile(event.target.files?.[0] || null)
                              }
                              className="hidden"
                            />
                          </label>
                        </div>

                        <p className="mt-2 text-xs text-[var(--color-muted)]">
                          فرمت‌های PNG، JPG، WebP و SVG تا حجم ۵ مگابایت.
                        </p>
                      </div>

                      {success && (
                        <p className="text-sm text-green-600">{success}</p>
                      )}

                      <button
                        type="submit"
                        disabled={saving}
                        className="btn-custom-add inline-flex items-center gap-2 !mb-0 disabled:opacity-50"
                      >
                        <AiOutlineSave size={18} />
                        {saving ? "در حال ذخیره..." : "ذخیرهٔ تنظیمات"}
                      </button>
                    </form>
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