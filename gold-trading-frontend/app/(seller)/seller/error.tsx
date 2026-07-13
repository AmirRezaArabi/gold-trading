"use client";

import { AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function SellerError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex items-center justify-center py-16">
      <Card className="w-full max-w-md">
        <CardContent className="flex flex-col items-center p-8 text-center">
          <div className="mb-4 rounded-full bg-destructive/10 p-3">
            <AlertCircle className="h-8 w-8 text-destructive" />
          </div>
          <h2 className="text-lg font-semibold">خطایی رخ داد</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {error.message || "خطای غیرمنتظره‌ای رخ داد. لطفاً دوباره تلاش کنید."}
          </p>
          <Button onClick={reset} variant="outline" className="mt-6">
            <RefreshCw className="mr-2 h-4 w-4" />
            تلاش مجدد
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
