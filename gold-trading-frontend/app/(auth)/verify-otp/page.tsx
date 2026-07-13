import type { Metadata } from "next";
import { OtpPageClient } from "./otp-page-client";

export const metadata: Metadata = {
  title: "تایید ایمیل",
};

export default function VerifyOtpPage() {
  return <OtpPageClient />;
}
