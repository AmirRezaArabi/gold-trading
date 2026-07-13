"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function ShopError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="container mx-auto flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <div className="mb-6 text-6xl">⚠️</div>
      <h1 className="text-2xl font-bold">خطایی رخ داد</h1>
      <p className="mt-2 max-w-md text-muted-foreground">
        در بارگذاری این صفحه خطایی رخ داد. لطفاً دوباره تلاش کنید.
      </p>
      <Button className="mt-6" onClick={reset}>
        تلاش مجدد
      </Button>
    </div>
  );
}
