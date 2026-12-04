"use client";

import { useEffect, useState } from "react";

const defaultSettings = {
  siteName: "کتاب یار",
  logo: "/images/site/ketabyar-logo.svg",
};

export default function useSiteSettings() {
  const [settings, setSettings] = useState(defaultSettings);

  useEffect(() => {
    const controller = new AbortController();
    let receivedUpdate = false;

    function handleSettingsUpdate(event) {
      receivedUpdate = true;
      setSettings({
        siteName: event.detail?.siteName || defaultSettings.siteName,
        logo: event.detail?.logo || defaultSettings.logo,
      });
    }

    window.addEventListener("site-settings-updated", handleSettingsUpdate);

    async function loadSettings() {
      try {
        const response = await fetch("/api/site-settings", {
          cache: "no-store",
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("دریافت تنظیمات سایت ناموفق بود");
        }

        const data = await response.json();

        // اگر تنظیمات همین حین ذخیره شده، پاسخ قدیمی را اعمال نکن
        if (!receivedUpdate) {
          setSettings({
            siteName: data.siteName || defaultSettings.siteName,
            logo: data.logo || defaultSettings.logo,
          });
        }
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("خطا در دریافت تنظیمات سایت:", error);
        }
      }
    }

    loadSettings();

    return () => {
      controller.abort();
      window.removeEventListener(
        "site-settings-updated",
        handleSettingsUpdate
      );
    };
  }, []);

  return settings;
}