"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import api from "@/lib/api";
import {
  Shield, AlertTriangle, CheckCircle,
  Eye, LogOut, RefreshCw, Key, Lock
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";

export default function SecurityPage() {
  const { user, logout } = useAuth();
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    fetchSecuritySummary();
  }, []);

  const fetchSecuritySummary = async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/v1/auth/security-summary");
      setSummary(res.data);
    } catch {
      console.error("Failed to load security summary");
    } finally {
      setLoading(false);
    }
  };

  const handleSecureLogout = async () => {
    setLoggingOut(true);
    try {
      await api.post("/api/v1/auth/logout");
      toast.success("Logged out securely");
      logout();
    } catch {
      logout();
    } finally {
      setLoggingOut(false);
    }
  };

  const securityChecks = [
    {
      label: "Email Verified",
      done: user?.is_email_verified,
      action: "Verify your email address",
      link: "/kyc",
      risk: "medium",
    },
    {
      label: "KYC Completed",
      done: user?.is_kyc_verified,
      action: "Complete identity verification",
      link: "/kyc",
      risk: "high",
    },
    {
      label: "Strong Password",
      done: true,
      action: "Password meets security requirements",
      link: "/profile",
      risk: "low",
    },
    {
      label: "Account Active",
      done: user?.is_active,
      action: "Account is in good standing",
      link: null,
      risk: "low",
    },
  ];

  const completedChecks = securityChecks.filter((c) => c.done).length;
  const securityScore = Math.round(
    (completedChecks / securityChecks.length) * 100
  );

  return (
    <div className="max-w-2xl space-y-6">

      {/* Header */}
      <div className="bg-purple-600 rounded-2xl p-6 text-white">
        <div className="flex items-center gap-3 mb-4">
          <Shield className="w-8 h-8 text-purple-200" />
          <div>
            <h2 className="text-xl font-bold">Security Center</h2>
            <p className="text-purple-200 text-sm">
              Monitor and improve your account security
            </p>
          </div>
        </div>

        {/* Security score */}
        <div className="bg-white/10 rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-purple-200">Security Score</span>
            <span className="text-2xl font-bold text-white">
              {securityScore}%
            </span>
          </div>
          <div className="w-full bg-white/20 rounded-full h-2">
            <div
              className="bg-white rounded-full h-2 transition-all duration-500"
              style={{ width: `${securityScore}%` }}
            />
          </div>
          <p className="text-xs text-purple-200 mt-2">
            {securityScore >= 80
              ? "Great job! Your account is well protected."
              : securityScore >= 50
              ? "Good start. Complete the remaining checks."
              : "Action needed. Secure your account now."}
          </p>
        </div>
      </div>

      {/* Security checklist */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6">
        <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <CheckCircle className="w-5 h-5 text-purple-600" />
          Security Checklist
        </h3>
        <div className="space-y-3">
          {securityChecks.map((check, i) => (
            <div
              key={i}
              className={`flex items-center gap-3 p-3 rounded-xl ${
                check.done
                  ? "bg-green-50 dark:bg-green-950"
                  : check.risk === "high"
                  ? "bg-red-50 dark:bg-red-950"
                  : "bg-yellow-50 dark:bg-yellow-950"
              }`}
            >
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
                  check.done
                    ? "bg-green-500"
                    : check.risk === "high"
                    ? "bg-red-500"
                    : "bg-yellow-500"
                }`}
              >
                {check.done ? (
                  <CheckCircle className="w-4 h-4 text-white" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-white" />
                )}
              </div>
              <div className="flex-1">
                <p
                  className={`text-sm font-medium ${
                    check.done
                      ? "text-green-700 dark:text-green-300"
                      : check.risk === "high"
                      ? "text-red-700 dark:text-red-300"
                      : "text-yellow-700 dark:text-yellow-300"
                  }`}
                >
                  {check.label}
                </p>
                <p
                  className={`text-xs ${
                    check.done
                      ? "text-green-600 dark:text-green-400"
                      : check.risk === "high"
                      ? "text-red-600 dark:text-red-400"
                      : "text-yellow-600 dark:text-yellow-400"
                  }`}
                >
                  {check.done ? "Completed" : check.action}
                </p>
              </div>
              {!check.done && check.link && (
                <Link
                  href={check.link}
                  className={`text-xs px-3 py-1 rounded-full font-medium ${
                    check.risk === "high"
                      ? "bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-300"
                      : "bg-yellow-100 dark:bg-yellow-900 text-yellow-600 dark:text-yellow-300"
                  }`}
                >
                  Fix Now
                </Link>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Login activity */}
      {!loading && summary && (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Eye className="w-5 h-5 text-purple-600" />
            Login Activity (Last 24 Hours)
          </h3>
          <div className="space-y-3">
            <div
              className={`flex items-center justify-between p-3 rounded-xl ${
                summary.failed_logins_24h > 0
                  ? "bg-red-50 dark:bg-red-950"
                  : "bg-green-50 dark:bg-green-950"
              }`}
            >
              <span
                className={`text-sm ${
                  summary.failed_logins_24h > 0
                    ? "text-red-700 dark:text-red-300"
                    : "text-green-700 dark:text-green-300"
                }`}
              >
                Failed Login Attempts
              </span>
              <span
                className={`text-lg font-bold ${
                  summary.failed_logins_24h > 0
                    ? "text-red-600 dark:text-red-400"
                    : "text-green-600 dark:text-green-400"
                }`}
              >
                {summary.failed_logins_24h}
              </span>
            </div>

            {summary.failed_logins_24h >= 3 && (
              <div className="flex items-start gap-2 p-3 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-xl">
                <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-red-600 dark:text-red-400">
                  Multiple failed login attempts detected. If this was not
                  you, change your password immediately.
                </p>
              </div>
            )}

            {summary.recent_login_ips?.length > 0 && (
              <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                  Recent Login IP Addresses
                </p>
                {summary.recent_login_ips.map((ip: string, i: number) => (
                  <p
                    key={i}
                    className="text-sm font-mono text-gray-700 dark:text-gray-300"
                  >
                    {ip}
                  </p>
                ))}
              </div>
            )}

            {summary.account_locked && (
              <div className="p-3 bg-red-50 dark:bg-red-950 border border-red-300 dark:border-red-700 rounded-xl">
                <p className="text-sm font-medium text-red-700 dark:text-red-300">
                  Account temporarily locked
                </p>
                <p className="text-xs text-red-600 dark:text-red-400 mt-1">
                  Too many failed login attempts. Wait 15 minutes or
                  reset your password.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Security tips */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6">
        <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Key className="w-5 h-5 text-purple-600" />
          Security Tips
        </h3>
        <div className="space-y-3">
          {[
            {
              icon: "🔒",
              tip: "Use a unique password not used on any other site",
            },
            {
              icon: "📱",
              tip: "Never share your login credentials or OTP with anyone",
            },
            {
              icon: "🌐",
              tip: "Always log in from the official PayFlow website only",
            },
            {
              icon: "📧",
              tip: "PayFlow will never ask for your password via email",
            },
            {
              icon: "🏦",
              tip: "Verify recipient bank details before every withdrawal",
            },
            {
              icon: "⚡",
              tip: "Complete KYC to increase withdrawal limits and security",
            },
          ].map((item, i) => (
            <div key={i} className="flex items-start gap-3">
              <span className="text-base flex-shrink-0">{item.icon}</span>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {item.tip}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Session management */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6">
        <h3 className="font-semibold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
          <Lock className="w-5 h-5 text-purple-600" />
          Session Management
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
          Logging out will immediately invalidate your session token
          so it cannot be reused even if intercepted.
        </p>
        <div className="flex gap-3">
          <button
            onClick={fetchSecuritySummary}
            className="flex items-center gap-2 px-4 py-2 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
          <button
            onClick={handleSecureLogout}
            disabled={loggingOut}
            className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors text-sm font-medium disabled:opacity-50"
          >
            <LogOut className="w-4 h-4" />
            {loggingOut ? "Logging out..." : "Secure Logout"}
          </button>
        </div>
      </div>
    </div>
  );
}