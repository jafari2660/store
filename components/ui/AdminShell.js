"use client";

import Sidebar from "@/components/ui/Sidebar";
import Header from "@/components/ui/Header";

export default function AdminShell({ children }) {
  return (
    <div className="admin-shell h-dvh overflow-hidden bg-[var(--color-background)] text-[var(--color-text)]">
      <Sidebar />
      
      <div
        dir="ltr"
        className="h-dvh min-w-0 overflow-y-auto overscroll-contain md:mr-64"
      >
        <div dir="rtl" className="min-h-dvh min-w-0">
          <Header />
          <div className="min-w-0">{children}</div>
        </div>
      </div>
    </div>
  );
}