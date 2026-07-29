import { Metadata } from "next";

export const metadata: Metadata = {
  title: "گارانتی | پشتیبانی",
  description: "شرایط و مدت گارانتی محصولات",
};

export default function WarrantyPage() {
  return (
    <main className="container mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-3xl font-bold mb-8 text-center">گارانتی محصولات</h1>

      <div className="space-y-8">
        <section>
          <h2 className="text-xl font-semibold mb-4">گارانتی طلا</h2>
          <p className="text-muted-foreground">
            تمامی طلاهای خریداری از سایت دارای گارانتی اصالت در برابر
            آزمایشگاه‌های معتبر هستند. در صورت نشان دادن عدم اصالت، طلا
            بازگشت داده می‌شود.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-4">شرایط گارانتی</h2>
          <ul className="list-disc list-inside space-y-2 text-muted-foreground">
            <li>گارانتی اعتبار طلا تا زمان فروش</li>
            <li>برچسب اصالت و کد ردیابی برای هر محصول</li>
            <li>پشتیبانی فنی ۲۴ ساعته برای مشکلات مرتبط به محصول</li>
          </ul>
        </section>
      </div>
    </main>
  );
}