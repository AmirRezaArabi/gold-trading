"use client";

import { useState, useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useVerifyOtp, useSendOtp } from "@/hooks/use-auth";
import { otpSchema, type OtpInput } from "@/lib/validators";

interface OtpFormProps {
  email: string;
  onSuccess?: () => void;
}

export function OtpForm({ email, onSuccess }: OtpFormProps) {
  const [otp, setOtp] = useState<string[]>(["", "", "", "", "", ""]);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const verifyMutation = useVerifyOtp();
  const sendOtpMutation = useSendOtp();
  const [resendTimer, setResendTimer] = useState(60);

  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer]);

  const handleChange = (index: number, value: string) => {
    if (value.length > 1) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    if (newOtp.every((digit) => digit.length === 1)) {
      verifyMutation.mutate(
        { email, code: newOtp.join("") },
        { onSuccess }
      );
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    const newOtp = pasted.split("").concat(Array(6).fill("")).slice(0, 6);
    setOtp(newOtp);
    inputRefs.current[Math.min(pasted.length, 5)]?.focus();

    if (pasted.length === 6) {
      verifyMutation.mutate(
        { email, code: pasted },
        { onSuccess }
      );
    }
  };

  const handleResend = () => {
    sendOtpMutation.mutate(email, {
      onSuccess: () => setResendTimer(60),
    });
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl font-bold">تایید ایمیل</CardTitle>
        <CardDescription>
          کد ۶ رقمی ارسال شده به {email}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex justify-center gap-2 mb-6">
          {otp.map((digit, index) => (
            <Input
              key={index}
              ref={(el) => { inputRefs.current[index] = el; }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(index, e.target.value.replace(/\D/g, ""))}
              onKeyDown={(e) => handleKeyDown(index, e)}
              onPaste={handlePaste}
              className="h-12 w-12 text-center text-lg font-mono"
            />
          ))}
        </div>

        {verifyMutation.isError && (
          <p className="text-sm text-destructive text-center mb-4">
            {verifyMutation.error.message || "Invalid code. Please try again."}
          </p>
        )}

        <Button
          className="w-full"
          disabled={otp.some((d) => !d) || verifyMutation.isPending}
        >
          {verifyMutation.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              در حال تایید...
            </>
          ) : (
            "تایید کد"
          )}
        </Button>

        <div className="mt-6 text-center text-sm text-muted-foreground">
          کد را دریافت نکردید؟{" "}
          {resendTimer > 0 ? (
            <span>ارسال مجدد در {resendTimer} ثانیه</span>
          ) : (
            <button
              onClick={handleResend}
              className="text-primary hover:underline font-medium"
              disabled={sendOtpMutation.isPending}
            >
              ارسال مجدد کد
            </button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
