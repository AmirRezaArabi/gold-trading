"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { OtpForm } from "@/components/auth/otp-form";
import { Suspense } from "react";

function OtpContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const email = searchParams.get("email") || "";

  const handleSuccess = () => {
    router.push("/");
  };

  if (!email) {
    return (
      <div className="text-center">
        <h2 className="text-lg font-semibold">ایمیلی وارد نشد</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          لطفا ابتدا ثبت نام کنید تا ایمیل خود را تایید کنید.
        </p>
        <a
          href="/register"
          className="mt-4 inline-block text-sm font-medium text-primary hover:underline"
        >
          رفتن به ثبت نام
        </a>
      </div>
    );
  }

  return <OtpForm email={email} onSuccess={handleSuccess} />;
}

export function OtpPageClient() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      }
    >
      <OtpContent />
    </Suspense>
  );
}
