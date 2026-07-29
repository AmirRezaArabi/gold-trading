import { Metadata } from "next";

export const metadata: Metadata = {
  title: "سوالات متداول | پشتیبانی",
  description: "پاسخ به سوالات رایج",
};

export default function FAQPage() {
  const faqs = [
    {
      q: "طلا به چه قیمتی فروخته می‌شود؟",
      a: "قیمت طلا بر اساس قیمت بازار جهانی روزانه تنظیم می‌شود.",
    },
    {
      q: "چطور می‌توانم طلا بخرم؟",
      a: "با وارد کردن مبلغ ریالی یا گرمی، می‌توانید طلا را خریداری کنید.",
    },
    {
      q: "آیا امکان فروش طلا وجود دارد؟",
      a: "بله، می‌توانید طلاهای خریداری شده را به قیمت روز فروخت.",
    },
    {
      q: "چگونه می‌توانم کیف پول طلا خود را شارژ کنم؟",
      a: "از بخش با پول نقد، می‌توانید کیف پول طلا خود را شارژ نمایید.",
    },
    {
      q: "آیا کیف پول طلا امن است؟",
      a: "بله، کلیه تراکنش‌ها رمزنگاری شده و در سطح بانکی محافظت می‌شوند.",
    },
  ];

  return (
    <main className="container mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-bold mb-8 text-center">سوالات متداول</h1>

      <div className="space-y-6">
        {faqs.map((faq, index) => (
          <details key={index} className="group">
            <summary className="cursor-pointer rounded-lg border px-4 py-3 font-medium hover:bg-accent">
              {faq.q}
            </summary>
            <p className="mt-3 px-4 text-muted-foreground">{faq.a}</p>
          </details>
        ))}
      </div>
    </main>
  );
}