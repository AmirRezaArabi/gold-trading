import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function ShopNotFound() {
  return (
    <div className="container mx-auto flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <div className="mb-6 text-7xl font-bold text-primary/20">404</div>
      <h1 className="text-2xl font-bold">صفحه یافت نشد</h1>
      <p className="mt-2 max-w-md text-muted-foreground">
        صفحه مورد نظر شما وجود ندارد یا جابجا شده است.
      </p>
      <div className="mt-6 flex gap-3">
        <Button asChild>
          <Link href="/">رفتن به صفحه اصلی</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/products">مشاهده محصولات</Link>
        </Button>
      </div>
    </div>
  );
}
