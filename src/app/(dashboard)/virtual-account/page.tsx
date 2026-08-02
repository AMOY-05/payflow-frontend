"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import {
  Copy, CheckCircle, CreditCard, Info,
  RefreshCw, Building, ArrowRight
} from "lucide-react";
import toast from "react-hot-toast";
import Link from "next/link";

interface VirtualAccount {
  account_number: string;
  routing_number: string;
  bank_name: string;
  account_type: string;
  account_holder_name: string;
  swift_code?: string;
  bank_address?: string;
  status: string;
}

export default function VirtualAccountPage() {
  const { user } = useAuth();
  const [account, setAccount] = useState<VirtualAccount | null>(null);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  useEffect(() => {
    fetchAccount();
  }, []);

  const fetchAccount = async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/v1/virtual-account/details");
      setAccount(res.data);
    } catch (error: any) {
      if (error.response?.status === 404) {
        setAccount(null);
      } else {
        toast.error("Failed to load virtual account");
      }
    } finally {
      setLoading(false);
    }
  };

  const createAccount = async () => {
    setCreating(true);
    try {
      const res = await api.post("/api/v1/virtual-account/create");
      setAccount(res.data);
      toast.success("USD virtual account created successfully");
    } catch (error: any) {
      toast.error(
        error.response?.data?.detail || "Failed to create account"
      );
    } finally {
      setCreating(false);
    }
  };

  const copyToClipboard = async (value: string, field: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      toast.success(`${field} copied`);
      setTimeout(() => setCopiedField(null), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  const CopyButton = ({
    value,
    field,
  }: {
    value: string;
    field: string;
  }) => (
    <button
      onClick={() => copyToClipboard(value, field)}
      className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-purple-50 dark:bg-purple-950 text-purple-600 dark:text-purple-400 rounded-lg hover:bg-purple-100 dark:hover:bg-purple-900 transition-colors"
    >
      {copiedField === field ? (
        <>
          <CheckCircle className="w-3 h-3" />
          Copied
        </>
      ) : (
        <>
          <Copy className="w-3 h-3" />
          Copy
        </>
      )}
    </button>
  );

  if (loading) {
    return (
      <div className="space-y-4 max-w-2xl animate-pulse">
        <div className="h-48 bg-gray-200 dark:bg-gray-800 rounded-2xl" />
        <div className="h-64 bg-gray-200 dark:bg-gray-800 rounded-2xl" />
      </div>
    );
  }

  if (!account) {
    return (
      <div className="max-w-2xl">
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-8 text-center">
          <div className="w-16 h-16 bg-purple-100 dark:bg-purple-950 rounded-full flex items-center justify-center mx-auto mb-4">
            <CreditCard className="w-8 h-8 text-purple-600 dark:text-purple-400" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
            Get Your USD Virtual Account
          </h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm mb-6 max-w-sm mx-auto">
            Create your free USD virtual account to receive payments from
            Amazon KDP, Upwork, Fiverr, and any international client.
          </p>
          <div className="grid grid-cols-3 gap-4 mb-8">
            {[
              { icon: "📚", label: "Amazon KDP Royalties" },
              { icon: "💼", label: "Upwork & Fiverr" },
              { icon: "🌍", label: "International Clients" },
            ].map((item, i) => (
              <div
                key={i}
                className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3 text-center"
              >
                <span className="text-2xl block mb-1">{item.icon}</span>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
          <button
            onClick={createAccount}
            disabled={creating}
            className="w-full h-12 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {creating ? (
              <>
                <svg
                  className="animate-spin h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                Creating your account...
              </>
            ) : (
              <>
                <CreditCard className="w-4 h-4" />
                Create USD Virtual Account
              </>
            )}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl space-y-6">

      {/* Header card */}
      <div className="bg-purple-600 rounded-2xl p-6 text-white">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
              <CreditCard className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-lg">USD Virtual Account</h2>
              <p className="text-purple-200 text-sm">
                {account.bank_name}
              </p>
            </div>
          </div>
          <span
            className={`text-xs px-3 py-1 rounded-full font-medium ${
              account.status === "active"
                ? "bg-green-400/20 text-green-200"
                : "bg-yellow-400/20 text-yellow-200"
            }`}
          >
            {account.status === "active" ? "✓ Active" : account.status}
          </span>
        </div>

        <div className="bg-white/10 rounded-xl p-4">
          <p className="text-purple-200 text-xs mb-1">Account Holder</p>
          <p className="font-bold text-lg">{account.account_holder_name}</p>
        </div>
      </div>

      {/* Account details */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-5">
          <Building className="w-5 h-5 text-purple-600" />
          <h3 className="font-semibold text-gray-900 dark:text-white">
            Account Details
          </h3>
        </div>

        <div className="space-y-4">
          {[
            {
              label: "Account Number",
              value: account.account_number,
              field: "Account Number",
              mono: true,
            },
            {
              label: "Routing Number (ACH)",
              value: account.routing_number,
              field: "Routing Number",
              mono: true,
            },
            {
              label: "Bank Name",
              value: account.bank_name,
              field: "Bank Name",
              mono: false,
            },
            {
              label: "Account Type",
              value: account.account_type,
              field: "Account Type",
              mono: false,
            },
            ...(account.swift_code
              ? [
                  {
                    label: "SWIFT Code",
                    value: account.swift_code,
                    field: "SWIFT Code",
                    mono: true,
                  },
                ]
              : []),
            ...(account.bank_address
              ? [
                  {
                    label: "Bank Address",
                    value: account.bank_address,
                    field: "Bank Address",
                    mono: false,
                  },
                ]
              : []),
          ].map((item, i) => (
            <div
              key={i}
              className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-xl"
            >
              <div className="flex-1 min-w-0">
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                  {item.label}
                </p>
                <p
                  className={`text-sm font-semibold text-gray-900 dark:text-white ${
                    item.mono ? "font-mono tracking-wider" : ""
                  }`}
                >
                  {item.value}
                </p>
              </div>
              <CopyButton value={item.value} field={item.field} />
            </div>
          ))}
        </div>

        {/* Copy all button */}
        <button
          onClick={() => {
            const allDetails = `PayFlow USD Account Details
Account Holder: ${account.account_holder_name}
Account Number: ${account.account_number}
Routing Number: ${account.routing_number}
Bank Name: ${account.bank_name}
Account Type: ${account.account_type}${account.swift_code ? `\nSWIFT Code: ${account.swift_code}` : ""}${account.bank_address ? `\nBank Address: ${account.bank_address}` : ""}`;
            copyToClipboard(allDetails, "All Details");
          }}
          className="w-full mt-4 h-11 border border-purple-200 dark:border-purple-800 text-purple-600 dark:text-purple-400 rounded-xl text-sm font-medium hover:bg-purple-50 dark:hover:bg-purple-950 transition-colors flex items-center justify-center gap-2"
        >
          <Copy className="w-4 h-4" />
          Copy All Account Details
        </button>
      </div>

      {/* Setup guides */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6">
        <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
          How to receive payments
        </h3>
        <div className="space-y-3">
          {[
            {
              icon: "📚",
              title: "Amazon KDP",
              steps: [
                "Go to kdp.amazon.com → Your Account → Payment Information",
                "Select Bank Transfer as payment method",
                "Enter your routing number and account number above",
                "Set currency to USD",
              ],
            },
            {
              icon: "💼",
              title: "Upwork",
              steps: [
                "Go to Settings → Get Paid",
                "Click Add Direct to Local Bank",
                "Enter your account details above",
              ],
            },
            {
              icon: "🎯",
              title: "Fiverr",
              steps: [
                "Go to Selling → Earnings → Withdraw",
                "Select Direct Deposit",
                "Enter your account details above",
              ],
            },
            {
              icon: "🌍",
              title: "Any International Client",
              steps: [
                "Share your account number and routing number",
                "For international wire: share SWIFT code",
                "Funds arrive within 1-2 business days",
              ],
            },
          ].map((guide, i) => (
            <div
              key={i}
              className="border border-gray-100 dark:border-gray-800 rounded-xl p-4"
            >
              <div className="flex items-center gap-2 mb-3">
                <span className="text-xl">{guide.icon}</span>
                <h4 className="font-medium text-gray-900 dark:text-white text-sm">
                  {guide.title}
                </h4>
              </div>
              <ol className="space-y-1">
                {guide.steps.map((step, j) => (
                  <li
                    key={j}
                    className="text-xs text-gray-600 dark:text-gray-400 flex items-start gap-2"
                  >
                    <span className="text-purple-600 dark:text-purple-400 font-bold flex-shrink-0">
                      {j + 1}.
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </div>

      {/* Important notice */}
      <div className="flex items-start gap-3 p-4 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-2xl">
        <Info className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-medium text-blue-700 dark:text-blue-300 mb-1">
            Important Information
          </p>
          <ul className="text-xs text-blue-600 dark:text-blue-400 space-y-1">
            <li>• Only send USD to this account</li>
            <li>• Funds typically arrive within 1-2 business days</li>
            <li>
              • Complete KYC verification to unlock withdrawals above $500
            </li>
            <li>• This account is for receiving only — not for spending</li>
          </ul>
        </div>
      </div>

      {/* Refresh button */}
      <button
        onClick={fetchAccount}
        className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
      >
        <RefreshCw className="w-4 h-4" />
        Refresh account details
      </button>
    </div>
  );
}