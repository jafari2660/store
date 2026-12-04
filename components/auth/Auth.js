"use client";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import React, { useEffect } from "react";
import LoadingSpinner from "@/components/ui/LoadingSpinner";


export default function AuthWrapper({ children }) {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/login");
    }
  }, [status, router]);

 if (status === "loading") {
  return <LoadingSpinner />;
}

  if (status === "authenticated") {
    return <>{children}</>;
  }

  return null;
}
