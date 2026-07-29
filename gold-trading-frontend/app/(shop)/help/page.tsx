import { Metadata } from "next";

export const metadata: Metadata = {
  title: "راهنما | پشتیبانی",
  description: "راهنمای استفاده از سایت و پاسخ به سوالات متداول",
};

export default function HelpPage() {
  return (
    <main className="container mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-3xl font-bold mb-8 text-center">راهنمای پشتیبانی</h1>

      <div className="space-y-8">
        <section>
          <h2 className="text-xl font-semibold mb-4">چطور شروع کنم؟</h2>
          <ol className="list-decimal list-inside space-y-2 text-muted-foreground">
            <li>ثبت‌نام در سایت</li>
            <li>تکمیل اطلاعات پروفایل</li>
            <li>واریز مبلغ اولیه به کیف پول</li>
            <li>خرید طلا به صورت بلور قیمت یا مبلغی</li>
          </ol>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-4">پرداخت و امنیت</h2>
          <p className="text-muted-foreground">
            تمامی پرداخت‌ها از درگاه‌های امن انجام می‌شود. اطلاعات بانکی شما
            رمزنگاری و محافظت می‌شود.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-4">تماس با پشتیبانی</h2>
          <p className="text-muted-foreground">
            برای هرگونه سوال یا مشکل، از طریق ایمیل support@example.com یا
            پیام‌رسان‌های آنلاین با ما در ارتباط باشید.
          </p>
        </section>
      </div>
    </main>
  );
}