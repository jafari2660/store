import React, { useEffect, useState } from "react";
import Link from "next/link";
import { FaBookOpen, FaUserShield } from "react-icons/fa";
import useSiteSettings from "@/components/hooks/useSiteSettings";

const Header = () => {
  const siteSettings = useSiteSettings();
  const [logoFailed, setLogoFailed] = useState(false);

  useEffect(() => {
    setLogoFailed(false);
  }, [siteSettings.logo]);

  return (
    <nav
      dir="rtl"
className="sticky top-0 z-30 w-full min-w-0 border-b border-[var(--color-border)] bg-[var(--color-background)]/95 px-3 py-3 pr-16 text-[var(--color-text)] backdrop-blur sm:px-5 sm:pr-5"    >
      <div className="flex items-center gap-5 flex-wrap">
        <div className="flex items-center rounded-full bg-[var(--color-surface)] px-5 py-3 shadow-[0_4px_25px_rgba(0,0,0,0.05)]">
          <Link
            href="/admin"
            className="flex items-center gap-2 text-xl font-extrabold no-underline text-[var(--color-primary)] transition hover:opacity-80"
          >
            <FaUserShield className="text-2xl" />
            <span>پنل ادمین</span>
          </Link>
        </div>

        <div className="flex items-center rounded-full bg-[var(--color-surface)] px-5 py-3 shadow-[0_4px_25px_rgba(0,0,0,0.05)]">
          <Link
            href="/"
            className="flex items-center gap-2 text-xl font-extrabold no-underline text-[var(--color-primary)]"
          >
            {siteSettings.logo && !logoFailed ? (
              <img
                src={siteSettings.logo}
                alt={`لوگوی ${siteSettings.siteName}`}
                className="h-8 w-8 object-contain"
                onError={() => setLogoFailed(true)}
              />
            ) : (
              <FaBookOpen className="text-2xl" />
            )}
            <span>{siteSettings.siteName}</span>
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Header;
