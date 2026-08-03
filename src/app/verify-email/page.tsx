"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { CheckCircle, XCircle, Loader } from "lucide-react";
import Link from "next/link";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { refreshUser } = useAuth();
  const token = searchParams.get("token");
  const [status, setStatus] = useState<"loading" | "success" | "error">(
    "loading"
  );
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setMessage("Invalid verification link.");
      return;
    }
    verifyEmail();
  }, [token]);

  const verifyEmail = async () => {
    try {
      const res = await api.get(
        `/api/v1/kyc/verify-email?token=${token}`
      );
      setStatus("success");
      setMessage(res.data.message);
      // Refresh user so is_email_verified updates everywhere
      await refreshUser();
      setTimeout(() => router.push("/kyc"), 3000);
    } catch (error: any) {
      setStatus("error");
      setMessage(
        error.response?.data?.detail ||
          "Verification failed. The link may have expired."
      );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center px-4">
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-8 w-full max-w-md text-center">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center">
          {status === "loading" && (
            <div className="w-16 h-16 bg-purple-100 dark:bg-purple-950 rounded-full flex items-center justify-center">
              <Loader className="w-8 h-8 text-purple-600 animate-spin" />
            </div>
          )}
          {status === "success" && (
            <div className="w-16 h-16 bg-green-100 dark:bg-green-950 rounded-full flex items-center justify-center">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
          )}
          {status === "error" && (
            <div className="w-16 h-16 bg-red-100 dark:bg-red-950 rounded-full flex items-center justify-center">
              <XCircle className="w-8 h-8 text-red-500" />
            </div>
          )}
        </div>

        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
          {status === "loading" && "Verifying your email..."}
          {status === "success" && "Email Verified!"}
          {status === "error" && "Verification Failed"}
        </h2>

        <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">
          {message}
        </p>

        {status === "success" && (
          <p className="text-xs text-gray-400 mb-4">
            Redirecting to KYC page in 3 seconds...
          </p>
        )}

        <div className="flex flex-col gap-3">
          {status === "success" && (
            <Link
              href="/kyc"
              className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-medium transition-colors text-sm"
            >
              Continue to KYC Verification
            </Link>
          )}
          {status === "error" && (
            <>
              <Link
                href="/dashboard"
                className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-medium transition-colors text-sm"
              >
                Go to Dashboard
              </Link>
              <Link
                href="/kyc"
                className="w-full py-3 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 rounded-xl text-sm hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                Resend Verification Email
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center px-4">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-8 w-full max-w-md text-center">
            <div className="w-16 h-16 bg-purple-100 dark:bg-purple-950 rounded-full flex items-center justify-center mx-auto mb-4">
              <Loader className="w-8 h-8 text-purple-600 animate-spin" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
              Loading...
            </h2>
          </div>
        </div>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}