"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import {
  TrendingUp, TrendingDown, DollarSign, ArrowUpRight,
  ArrowDownRight, Wallet, CreditCard, Bot, ArrowRight,
  RefreshCw
} from "lucide-react";
import Link from "next/link";

interface WalletData {
  balance: string;
  currency: string;
}

interface Transaction {
  id: string;
  transaction_type: "credit" | "debit";
  amount: string;
  description: string;
  category: string;
  reference: string;
  status: string;
  created_at: string;
}

interface Insight {
  type: string;
  title: string;
  message: string;
}

interface InsightsData {
  balance: string;
  total_money_in: string;
  total_money_out: string;
  total_fees_paid: string;
  total_withdrawals: number;
  most_used_provider: string;
  current_ngn_rate: string;
  insights: Insight[];
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [wallet, setWallet] = useState<WalletData | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [insights, setInsights] = useState<InsightsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [walletRes, txRes, insightsRes] = await Promise.all([
        api.get("/api/v1/wallet/balance"),
        api.get("/api/v1/wallet/transactions?limit=5"),
        api.get("/api/v1/ai/insights"),
      ]);
      setWallet(walletRes.data);
      setTransactions(txRes.data.transactions || []);
      setInsights(insightsRes.data);
    } catch (error) {
      console.error("Failed to fetch dashboard data", error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: string | number, currency = "USD") => {
    const num = typeof amount === "string" ? parseFloat(amount) : amount;
    if (currency === "USD") return `$${num.toLocaleString("en-US", { minimumFractionDigits: 2 })}`;
    return `${num.toLocaleString("en-US", { minimumFractionDigits: 2 })} ${currency}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
    });
  };

  const getInsightColor = (type: string) => {
    switch (type) {
      case "opportunity": return "bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800 text-green-700 dark:text-green-300";
      case "warning": return "bg-yellow-50 dark:bg-yellow-950 border-yellow-200 dark:border-yellow-800 text-yellow-700 dark:text-yellow-300";
      case "action": return "bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300";
      case "tip": return "bg-purple-50 dark:bg-purple-950 border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300";
      default: return "bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300";
    }
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case "opportunity": return "💰";
      case "warning": return "⚠️";
      case "action": return "✅";
      case "tip": return "💡";
      default: return "ℹ️";
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 bg-gray-200 dark:bg-gray-800 rounded-xl" />
          ))}
        </div>
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="h-64 bg-gray-200 dark:bg-gray-800 rounded-xl" />
          <div className="h-64 bg-gray-200 dark:bg-gray-800 rounded-xl" />
        </div>
      </div>
    );
  }

  const firstName = user?.full_name?.split(" ")[0] || "there";
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div className="space-y-6">

      {/* Welcome header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            {greeting}, {firstName} 👋
          </h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
            Here is what is happening with your account today.
          </p>
        </div>
        <button
          onClick={fetchData}
          className="flex items-center gap-2 px-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

        {/* Balance card */}
        <div className="lg:col-span-2 bg-purple-600 rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Wallet className="w-5 h-5 text-purple-200" />
              <span className="text-purple-200 text-sm font-medium">
                USD Wallet Balance
              </span>
            </div>
            <span className="text-xs bg-white/20 text-white px-2 py-1 rounded-full">
              Live
            </span>
          </div>
          <div className="text-4xl font-bold mb-1">
            {wallet ? formatCurrency(wallet.balance) : "$0.00"}
          </div>
          <p className="text-purple-200 text-sm">
            Available for withdrawal or FX conversion
          </p>
          <div className="flex gap-3 mt-4">
            <Link
              href="/withdraw"
              className="flex-1 flex items-center justify-center gap-2 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-sm font-medium transition-colors"
            >
              <ArrowUpRight className="w-4 h-4" />
              Withdraw
            </Link>
            <Link
              href="/fx"
              className="flex-1 flex items-center justify-center gap-2 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-sm font-medium transition-colors"
            >
              <TrendingUp className="w-4 h-4" />
              Convert
            </Link>
          </div>
        </div>

        {/* Money In */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm text-gray-500 dark:text-gray-400 font-medium">
              Total Received
            </span>
            <div className="w-9 h-9 bg-green-50 dark:bg-green-950 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-green-600 dark:text-green-400" />
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {insights ? formatCurrency(insights.total_money_in) : "$0.00"}
          </div>
          <p className="text-xs text-green-600 dark:text-green-400 mt-1 flex items-center gap-1">
            <ArrowDownRight className="w-3 h-3" />
            Money received
          </p>
        </div>

        {/* Money Out */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm text-gray-500 dark:text-gray-400 font-medium">
              Total Withdrawn
            </span>
            <div className="w-9 h-9 bg-red-50 dark:bg-red-950 rounded-xl flex items-center justify-center">
              <TrendingDown className="w-4 h-4 text-red-500 dark:text-red-400" />
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {insights ? formatCurrency(insights.total_money_out) : "$0.00"}
          </div>
          <p className="text-xs text-red-500 dark:text-red-400 mt-1 flex items-center gap-1">
            <ArrowUpRight className="w-3 h-3" />
            Money sent out
          </p>
        </div>
      </div>

      {/* Quick actions */}
      <div>
        <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-3">
          Quick Actions
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { href: "/virtual-account", icon: CreditCard, label: "USD Account", desc: "Get account details", color: "blue" },
            { href: "/withdraw", icon: ArrowUpRight, label: "Withdraw", desc: "Send to bank", color: "purple" },
            { href: "/fx", icon: TrendingUp, label: "Convert FX", desc: "USD to NGN/GHS", color: "green" },
            { href: "/ai-assistant", icon: Bot, label: "Ask PayBot", desc: "AI financial help", color: "orange" },
          ].map((action, i) => (
            <Link
              key={i}
              href={action.href}
              className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-4 hover:border-purple-300 dark:hover:border-purple-700 hover:shadow-sm transition-all duration-200 group"
            >
              <div className="w-10 h-10 bg-purple-50 dark:bg-purple-950 rounded-xl flex items-center justify-center mb-3 group-hover:bg-purple-100 dark:group-hover:bg-purple-900 transition-colors">
                <action.icon className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              </div>
              <p className="text-sm font-semibold text-gray-900 dark:text-white">
                {action.label}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                {action.desc}
              </p>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent transactions + Insights */}
      <div className="grid lg:grid-cols-2 gap-6">

        {/* Recent Transactions */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-semibold text-gray-900 dark:text-white">
              Recent Transactions
            </h3>
            <Link
              href="/transactions"
              className="text-sm text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1"
            >
              View all
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {transactions.length === 0 ? (
            <div className="text-center py-8">
              <DollarSign className="w-10 h-10 text-gray-300 dark:text-gray-700 mx-auto mb-3" />
              <p className="text-sm text-gray-500 dark:text-gray-400">
                No transactions yet
              </p>
              <Link
                href="/wallet"
                className="text-sm text-purple-600 hover:underline mt-1 inline-block"
              >
                Make your first deposit
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {transactions.map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${
                      tx.transaction_type === "credit"
                        ? "bg-green-50 dark:bg-green-950"
                        : "bg-red-50 dark:bg-red-950"
                    }`}
                  >
                    {tx.transaction_type === "credit" ? (
                      <ArrowDownRight className="w-4 h-4 text-green-600 dark:text-green-400" />
                    ) : (
                      <ArrowUpRight className="w-4 h-4 text-red-500 dark:text-red-400" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                      {tx.description}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {formatDate(tx.created_at)}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p
                      className={`text-sm font-semibold ${
                        tx.transaction_type === "credit"
                          ? "text-green-600 dark:text-green-400"
                          : "text-red-500 dark:text-red-400"
                      }`}
                    >
                      {tx.transaction_type === "credit" ? "+" : "-"}
                      {formatCurrency(tx.amount)}
                    </p>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${
                        tx.status === "success"
                          ? "bg-green-50 text-green-600 dark:bg-green-950 dark:text-green-400"
                          : "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400"
                      }`}
                    >
                      {tx.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* AI Insights */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5 text-purple-600" />
              <h3 className="font-semibold text-gray-900 dark:text-white">
                PayBot Insights
              </h3>
            </div>
            <Link
              href="/ai-assistant"
              className="text-sm text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1"
            >
              Chat
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {/* NGN rate ticker */}
          {insights && (
            <div className="bg-purple-50 dark:bg-purple-950 border border-purple-200 dark:border-purple-800 rounded-xl p-4 mb-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-purple-600 dark:text-purple-400 font-medium">
                    Current USD/NGN Rate
                  </p>
                  <p className="text-xl font-bold text-purple-700 dark:text-purple-300 mt-1">
                    ₦{parseFloat(insights.current_ngn_rate).toLocaleString()}
                  </p>
                </div>
                <TrendingUp className="w-8 h-8 text-purple-400" />
              </div>
            </div>
          )}

          {insights && insights.insights.length > 0 ? (
            <div className="space-y-3">
              {insights.insights.slice(0, 3).map((insight, i) => (
                <div
                  key={i}
                  className={`border rounded-xl p-3 ${getInsightColor(insight.type)}`}
                >
                  <div className="flex items-start gap-2">
                    <span className="text-base flex-shrink-0">
                      {getInsightIcon(insight.type)}
                    </span>
                    <div>
                      <p className="text-sm font-semibold">{insight.title}</p>
                      <p className="text-xs mt-0.5 opacity-80">{insight.message}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6">
              <Bot className="w-10 h-10 text-gray-300 dark:text-gray-700 mx-auto mb-3" />
              <p className="text-sm text-gray-500 dark:text-gray-400">
                No insights yet. Make your first deposit to get started.
              </p>
            </div>
          )}

          <Link
            href="/ai-assistant"
            className="mt-4 w-full flex items-center justify-center gap-2 py-3 border border-purple-200 dark:border-purple-800 text-purple-600 dark:text-purple-400 rounded-xl text-sm font-medium hover:bg-purple-50 dark:hover:bg-purple-950 transition-colors"
          >
            <Bot className="w-4 h-4" />
            Ask PayBot a question
          </Link>
        </div>
      </div>

      {/* Stats row */}
      {insights && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Total Fees Paid", value: formatCurrency(insights.total_fees_paid), icon: "💸" },
            { label: "Total Withdrawals", value: insights.total_withdrawals.toString(), icon: "🏦" },
            { label: "Most Used Provider", value: insights.most_used_provider === "None yet" ? "None yet" : insights.most_used_provider.replace("_", " "), icon: "⚡" },
            { label: "KYC Status", value: user?.is_kyc_verified ? "Verified" : "Pending", icon: user?.is_kyc_verified ? "✅" : "⏳" },
          ].map((stat, i) => (
            <div
              key={i}
              className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-4"
            >
              <div className="text-2xl mb-2">{stat.icon}</div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">{stat.label}</p>
              <p className="text-sm font-semibold text-gray-900 dark:text-white capitalize">
                {stat.value}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}