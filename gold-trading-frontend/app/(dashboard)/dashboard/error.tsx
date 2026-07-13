"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AlertTriangle } from "lucide-react";

export default function DashboardError({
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
    <div className="flex min-h-[400px] items-center justify-center">
      <Card className="w-full max-w-md">
        <CardContent className="flex flex-col items-center text-center p-8">
          <AlertTriangle className="h-12 w-12 text-destructive mb-4" />
          <h2 className="text-lg font-semibold mb-2">مشکلی پیش آمد</h2>
          <p className="text-sm text-muted-foreground mb-6">
            {error.message || "خطای غیرمنتظره‌ای رخ داد. لطفاً دوباره تلاش کنید."}
          </p>
          <Button onClick={reset} variant="outline">
            تلاش مجدد
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
