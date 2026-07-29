import { Metadata } from "next";

export const metadata: Metadata = {
  title: "اطلاعات ارسال | پشتیبانی",
  description: "اطلاعات ارسال و حمل و نقل",
};

export default function ShippingPage() {
  return (
    <main className="container mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-3xl font-bold mb-8 text-center">ارسال و حمل‌ونقل</h1>

      <div className="space-y-8">
        <section>
          <h2 className="text-xl font-semibold mb-4">روش‌های ارسال</h2>
          <ul className="list-disc list-inside space-y-2 text-muted-foreground">
            <li>ارسال رایگان برای سفارش‌های بالای ۵۰۰ هزار تومان</li>
            <li>ارزیابی هزینه ارسال بر اساس وزن و مقصد</li>
            <li>امکان پیگیری سفارش به صورت آنلاین</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-4">زمان تحویل</h2>
          <p className="text-muted-foreground">
            سفارش‌ها تا ۵ روز کاری پس از تأیید به آدرس شما تحویل داده می‌شود.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-4">شرایط تحویل</h2>
          <p className="text-muted-foreground">
            برای دریافت سفارش باید هویت خود را ارائه دهید. در صورت عدم
            حضور، پکیج به‌صورت خودکار به نزدیک‌ترین دفتر پست ارسال می‌شود.
          </p>
        </section>
      </div>
    </main>
  );
}