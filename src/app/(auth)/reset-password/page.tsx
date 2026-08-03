"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Lock, Eye, EyeOff, CheckCircle,
  XCircle, Loader, ArrowLeft
} from "lucide-react";
import toast from "react-hot-toast";
import api from "@/lib/api";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token");

  const [tokenStatus, setTokenStatus] = useState<"checking" | "valid" | "invalid">("checking");
  const [maskedEmail, setMaskedEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!token) {
      setTokenStatus("invalid");
      return;
    }
    verifyToken();
  }, [token]);

  const verifyToken = async () => {
    try {
      const res = await api.get(
        `/api/v1/auth/verify-reset-token?token=${token}`
      );
      if (res.data.valid) {
        setTokenStatus("valid");
        setMaskedEmail(res.data.email || "");
      } else {
        setTokenStatus("invalid");
      }
    } catch {
      setTokenStatus("invalid");
    }
  };

  const meetsLength = newPassword.length >= 8;
  const meetsUpper = /[A-Z]/.test(newPassword);
  const meetsNumber = /[0-9]/.test(newPassword);
  const meetsMatch =
    newPassword === confirmPassword && confirmPassword.length > 0;
  const allRequirementsMet =
    meetsLength && meetsUpper && meetsNumber && meetsMatch;

  const handleReset = async () => {
    if (!newPassword || !confirmPassword) {
      toast.error("Please fill in both password fields");
      return;
    }
    if (!allRequirementsMet) {
      toast.error("Please meet all password requirements");
      return;
    }

    setLoading(true);
    try {
      await api.post("/api/v1/auth/reset-password", {
        token,
        new_password: newPassword,
      });
      setSuccess(true);
      toast.success("Password reset successfully");
      setTimeout(() => router.push("/login"), 3000);
    } catch (error: any) {
      toast.error(
        error.response?.data?.detail || "Failed to reset password"
      );
    } finally {
      setLoading(false);
    }
  };

  if (tokenStatus === "checking") {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <div className="w-14 h-14 bg-purple-100 dark:bg-purple-950 rounded-full flex items-center justify-center mx-auto mb-4">
            <Loader className="w-7 h-7 text-purple-600 animate-spin" />
          </div>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            Verifying reset link...
          </p>
        </div>
      </div>
    );
  }

  if (tokenStatus === "invalid") {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center px-4">
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-8 w-full max-w-md text-center">
          <div className="w-16 h-16 bg-red-100 dark:bg-red-950 rounded-full flex items-center justify-center mx-auto mb-4">
            <XCircle className="w-8 h-8 text-red-500" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
            Link Expired or Invalid
          </h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">
            This password reset link is either invalid or has expired.
            Reset links are only valid for 1 hour.
          </p>
          <Link
            href="/forgot-password"
            className="block w-full py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-medium transition-colors text-sm text-center"
          >
            Request New Reset Link
          </Link>
          <Link
            href="/login"
            className="block mt-3 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
          >
            Back to login
          </Link>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center px-4">
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-8 w-full max-w-md text-center">
          <div className="w-16 h-16 bg-green-100 dark:bg-green-950 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
            Password Reset Successfully
          </h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm mb-4">
            Your password has been updated. You can now log in with your
            new password.
          </p>
          <p className="text-xs text-gray-400 mb-6">
            Redirecting to login in 3 seconds...
          </p>
          <Link
            href="/login"
            className="block w-full py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-medium transition-colors text-sm text-center"
          >
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center px-4">
      <div className="w-full max-w-md">

        <div className="mb-6">
          <Link
            href="/login"
            className="flex items-center gap-2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to login
          </Link>
        </div>

        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-8">
          <div className="text-center mb-8">
            <div className="w-14 h-14 bg-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Lock className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Set new password
            </h1>
            {maskedEmail && (
              <p className="text-gray-500 dark:text-gray-400 text-sm mt-2">
                Resetting password for{" "}
                <span className="text-purple-600 dark:text-purple-400">
                  {maskedEmail}
                </span>
              </p>
            )}
          </div>

          <div className="space-y-4">
            {/* New password */}
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">
                New Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type={showNew ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                  className="w-full h-11 pl-10 pr-10 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowNew(!showNew)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Confirm password */}
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">
                Confirm New Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type={showConfirm ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleReset()}
                  placeholder="Confirm new password"
                  className={`w-full h-11 pl-10 pr-10 rounded-lg border bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 text-sm ${
                    confirmPassword.length > 0 && confirmPassword !== newPassword
                      ? "border-red-400 focus:ring-red-400"
                      : "border-gray-200 dark:border-gray-700 focus:ring-purple-500"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Password requirements */}
            {newPassword.length > 0 && (
              <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 space-y-2">
                {[
                  { check: meetsLength, label: "At least 8 characters" },
                  { check: meetsUpper, label: "One uppercase letter" },
                  { check: meetsNumber, label: "One number" },
                  { check: meetsMatch, label: "Passwords match" },
                ].map((req, i) => (
                  <div
                    key={i}
                    className={`text-xs flex items-center gap-2 ${
                      req.check
                        ? "text-green-600 dark:text-green-400"
                        : "text-gray-400 dark:text-gray-500"
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 ${
                        req.check
                          ? "bg-green-100 dark:bg-green-950"
                          : "bg-gray-200 dark:bg-gray-700"
                      }`}
                    >
                      {req.check ? (
                        <CheckCircle className="w-3 h-3" />
                      ) : (
                        <div className="w-1.5 h-1.5 bg-gray-400 rounded-full" />
                      )}
                    </div>
                    {req.label}
                  </div>
                ))}
              </div>
            )}

            <button
              onClick={handleReset}
              disabled={loading || !allRequirementsMet}
              className="w-full h-12 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Resetting password...
                </>
              ) : (
                "Reset Password"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
          <div className="text-center">
            <div className="w-14 h-14 bg-purple-100 dark:bg-purple-950 rounded-full flex items-center justify-center mx-auto mb-4">
              <Loader className="w-7 h-7 text-purple-600 animate-spin" />
            </div>
            <p className="text-gray-500 dark:text-gray-400 text-sm">Loading...</p>
          </div>
        </div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}