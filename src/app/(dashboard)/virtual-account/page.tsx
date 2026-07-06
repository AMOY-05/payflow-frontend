"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import {
  CreditCard, Copy, CheckCircle, Building,
  ExternalLink, RefreshCw
} from "lucide-react";
import toast from "react-hot-toast";

interface AccountDetails {
  account_number: string;
  routing_number: string;
  account_name: string;
  bank_name: string;
  account_type: string;
  currency: string;
  swift_code: string;
  bank_address: string;
  how_to_use: {
    amazon_kdp: { platform: string; steps: string[] };
    upwork: { platform: string; steps: string[] };
    fiverr: { platform: string; steps: string[] };
    wire_transfer: { platform: string; steps: string[] };
  };
}

export default function VirtualAccountPage() {
  const [account, setAccount] = useState<AccountDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("amazon_kdp");

  useEffect(() => {
    fetchAccount();
  }, []);

  const fetchAccount = async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/v1/virtual-account/details");
      setAccount(res.data);
    } catch {
      toast.error("Failed to load account details");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    toast.success(`${label} copied to clipboard`);
    setTimeout(() => setCopied(null), 2000);
  };

  const platforms = [
    { key: "amazon_kdp", label: "Amazon KDP", emoji: "📚" },
    { key: "upwork", label: "Upwork", emoji: "💼" },
    { key: "fiverr", label: "Fiverr", emoji: "🎨" },
    { key: "wire_transfer", label: "Wire Transfer", emoji: "🌍" },
  ];

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-48 bg-gray-200 dark:bg-gray-800 rounded-2xl" />
        <div className="h-64 bg-gray-200 dark:bg-gray-800 rounded-2xl" />
      </div>
    );
  }

  if (!account) return null;

  const activeGuide = account.how_to_use[activeTab as keyof typeof account.how_to_use];

  return (
    <div className="space-y-6 max-w-3xl">

      {/* Header */}
      <div className="bg-purple-600 rounded-2xl p-6 text-white">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <p className="text-purple-200 text-sm">Your USD Virtual Account</p>
              <p className="font-semibold">{account.bank_name}</p>
            </div>
          </div>
          <button onClick={fetchAccount} className="p-2 hover:bg-white/20 rounded-lg">
            <RefreshCw className="w-4 h-4 text-purple-200" />
          </button>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          {[
            { label: "Account Name", value: account.account_name, key: "name" },
            { label: "Account Type", value: account.account_type.toUpperCase(), key: "type" },
            { label: "Account Number", value: account.account_number, key: "account" },
            { label: "Routing Number (ACH/Wire)", value: account.routing_number, key: "routing" },
            { label: "SWIFT Code", value: account.swift_code, key: "swift" },
            { label: "Currency", value: account.currency, key: "currency" },
          ].map((field) => (
            <div key={field.key} className="bg-white/10 rounded-xl p-4">
              <p className="text-purple-200 text-xs mb-1">{field.label}</p>
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono font-semibold text-white text-sm">
                  {field.value}
                </p>
                {["account", "routing", "swift"].includes(field.key) && (
                  <button
                    onClick={() => copyToClipboard(field.value, field.label)}
                    className="p-1.5 hover:bg-white/20 rounded-lg transition-colors flex-shrink-0"
                  >
                    {copied === field.label ? (
                      <CheckCircle className="w-4 h-4 text-green-300" />
                    ) : (
                      <Copy className="w-4 h-4 text-purple-200" />
                    )}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bank address */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-3">
          <Building className="w-5 h-5 text-gray-500" />
          <h3 className="font-semibold text-gray-900 dark:text-white">
            Bank Address
          </h3>
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {account.bank_address}
        </p>
      </div>

      {/* How to use guides */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6">
        <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
          How to Receive Payments
        </h3>

        {/* Platform tabs */}
        <div className="flex gap-2 flex-wrap mb-6">
          {platforms.map((platform) => (
            <button
              key={platform.key}
              onClick={() => setActiveTab(platform.key)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                activeTab === platform.key
                  ? "bg-purple-600 text-white"
                  : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700"
              }`}
            >
              <span>{platform.emoji}</span>
              {platform.label}
            </button>
          ))}
        </div>

        {/* Steps */}
        <div className="space-y-3">
          {activeGuide.steps.map((step, i) => (
            <div key={i} className="flex items-start gap-3">
              <div className="w-6 h-6 bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-400 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold mt-0.5">
                {i + 1}
              </div>
              <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                {step}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Copy all details button */}
      <button
        onClick={() => {
          const text = `PayFlow USD Account Details\n\nAccount Name: ${account.account_name}\nBank: ${account.bank_name}\nAccount Number: ${account.account_number}\nRouting Number: ${account.routing_number}\nSWIFT Code: ${account.swift_code}\nAccount Type: ${account.account_type}\nCurrency: ${account.currency}\nBank Address: ${account.bank_address}`;
          navigator.clipboard.writeText(text);
          toast.success("All account details copied to clipboard");
        }}
        className="w-full flex items-center justify-center gap-2 py-3 border border-purple-200 dark:border-purple-800 text-purple-600 dark:text-purple-400 rounded-xl font-medium hover:bg-purple-50 dark:hover:bg-purple-950 transition-colors"
      >
        <Copy className="w-4 h-4" />
        Copy All Account Details
      </button>
    </div>
  );
}