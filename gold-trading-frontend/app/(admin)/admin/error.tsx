"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { AlertTriangle } from "lucide-react";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[Admin Error]", error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
            <AlertTriangle className="h-6 w-6 text-destructive" />
          </div>
          <CardTitle>خطایی رخ داد</CardTitle>
          <CardDescription>
            هنگام بارگذاری پنل مدیریت خطایی رخ داد. لطفا دوباره تلاش کنید.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center">
          <Button onClick={reset}>تلاش مجدد</Button>
        </CardContent>
      </Card>
    </div>
  );
}
