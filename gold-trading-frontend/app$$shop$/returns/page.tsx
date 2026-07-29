import { Metadata } from "next";

export const metadata: Metadata = {
  title: "بازگشت و مرجوعی | پشتیبانی",
  description: "شرایط بازگشت و مرجوعی کالاها",
};

export default function ReturnsPage() {
  return (
    <main className="container mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-3xl font-bold mb-8 text-center">بازگشت و مرجوعی</h1>

      <div className="space-y-8">
        <section>
          <h2 className="text-xl font-semibold mb-4">شرایط بازگشت</h2>
          <ul className="list-disc list-inside space-y-2 text-muted-foreground">
            <li>کالا باید در حالت اولیه و بدون استفاده باشد</li>
            <li>بازگشت ظرف ۷ روز وزنی از تاریخ دریافت</li>
            <li>فقط کالاهای دارای عیب تولیدی قابلیت بازگشت دارند</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-4">مراحل درخواست بازگشت</h2>
          <ol className="list-decimal list-inside space-y-2 text-muted-foreground">
            <li>تماس با پشتیبانی و ثبت درخواست</li>
            <li>دریافت کد رهگیری بازگشت</li>
            <li>ارسال کالا به آدرس مشخص‌شده</li>
            <li>بررسی و انجام بازگشت مبلغ</li>
          </ol>
        </section>
      </div>
    </main>
  );
}