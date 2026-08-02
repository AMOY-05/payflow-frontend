"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import {
  Wallet, ArrowDownRight, ArrowUpRight,
  Plus, RefreshCw, TrendingUp
} from "lucide-react";
import toast from "react-hot-toast";
import { generateReceipt } from "@/lib/receipt";
import { Download } from "lucide-react";

interface WalletData {
  id: string;
  balance: string;
  currency: string;
  created_at: string;
}

interface Transaction {
  id: string;
  transaction_type: "credit" | "debit";
  amount: string;
  balance_before: string;
  balance_after: string;
  description: string;
  category: string;
  reference: string;
  status: string;
  created_at: string;
}

export default function WalletPage() {
  const [wallet, setWallet] = useState<WalletData | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [depositing, setDepositing] = useState(false);
  const [depositAmount, setDepositAmount] = useState("");
  const [depositDesc, setDepositDesc] = useState("");
  const [showDepositForm, setShowDepositForm] = useState(false);
  const [page, setPage] = useState(0);
  const limit = 10;

  useEffect(() => {
    fetchData();
  }, [page]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [walletRes, txRes] = await Promise.all([
        api.get("/api/v1/wallet/balance"),
        api.get(`/api/v1/wallet/transactions?limit=${limit}&offset=${page * limit}`),
      ]);
      setWallet(walletRes.data);
      setTransactions(txRes.data.transactions || []);
      setTotal(txRes.data.total || 0);
    } catch {
      toast.error("Failed to load wallet data");
    } finally {
      setLoading(false);
    }
  };

  const handleDeposit = async () => {
    if (!depositAmount || parseFloat(depositAmount) <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }
    setDepositing(true);
    try {
      await api.post("/api/v1/wallet/deposit", {
        amount: parseFloat(depositAmount),
        description: depositDesc || "Manual deposit",
      });
      toast.success(`$${depositAmount} deposited successfully`);
      setDepositAmount("");
      setDepositDesc("");
      setShowDepositForm(false);
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || "Deposit failed");
    } finally {
      setDepositing(false);
    }
  };

  const formatCurrency = (amount: string) => {
    return `$${parseFloat(amount).toLocaleString("en-US", { minimumFractionDigits: 2 })}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short", day: "numeric", year: "numeric",
      hour: "2-digit", minute: "2-digit",
    });
  };

  return (
    <div className="space-y-6">

      {/* Balance card */}
      <div className="bg-purple-600 rounded-2xl p-6 sm:p-8 text-white">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
              <Wallet className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-purple-200 text-sm">USD Wallet</p>
              <p className="text-white font-semibold">Available Balance</p>
            </div>
          </div>
          <button
            onClick={fetchData}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors"
          >
            <RefreshCw className="w-4 h-4 text-purple-200" />
          </button>
        </div>

        <div className="text-5xl font-bold mb-2">
          {loading ? "Loading..." : wallet ? formatCurrency(wallet.balance) : "$0.00"}
        </div>
        <p className="text-purple-200 text-sm">
          {total} total transactions
        </p>

        <div className="flex gap-3 mt-6">
          <button
            onClick={() => setShowDepositForm(!showDepositForm)}
            className="flex-1 flex items-center justify-center gap-2 py-3 bg-white text-purple-600 rounded-xl font-medium hover:bg-purple-50 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Simulate Deposit
          </button>
        </div>
      </div>

      {/* Deposit form */}
      {showDepositForm && (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
            Simulate Deposit
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
            This simulates receiving money from Amazon KDP, Upwork, or any client.
            In production this happens automatically via webhook when real money arrives.
          </p>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">
                Amount (USD)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-medium">$</span>
                <input
                  type="number"
                  placeholder="500.00"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  className="w-full h-11 pl-8 pr-4 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">
                Description (optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Amazon KDP royalty payment"
                value={depositDesc}
                onChange={(e) => setDepositDesc(e.target.value)}
                className="w-full h-11 px-4 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleDeposit}
                disabled={depositing}
                className="flex-1 h-11 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {depositing ? (
                  <>
                    <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Processing...
                  </>
                ) : (
                  "Deposit Funds"
                )}
              </button>
              <button
                onClick={() => setShowDepositForm(false)}
                className="px-4 h-11 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Transactions list */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-800">
          <h3 className="font-semibold text-gray-900 dark:text-white">
            Transaction History
          </h3>
          <span className="text-sm text-gray-500 dark:text-gray-400">
            {total} total
          </span>
        </div>

        {loading ? (
          <div className="p-6 space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 bg-gray-100 dark:bg-gray-800 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : transactions.length === 0 ? (
          <div className="text-center py-12">
            <TrendingUp className="w-12 h-12 text-gray-300 dark:text-gray-700 mx-auto mb-3" />
            <p className="text-gray-500 dark:text-gray-400">No transactions yet</p>
            <button
              onClick={() => setShowDepositForm(true)}
              className="mt-2 text-sm text-purple-600 hover:underline"
            >
              Make your first deposit
            </button>
          </div>
        ) : (
          <>
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {transactions.map((tx) => (
                <div key={tx.id} className="flex items-center gap-4 p-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                    tx.transaction_type === "credit"
                      ? "bg-green-50 dark:bg-green-950"
                      : "bg-red-50 dark:bg-red-950"
                  }`}>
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
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {formatDate(tx.created_at)}
                      </span>
                      <span className="text-xs text-gray-400">•</span>
                      <span className="text-xs text-gray-500 dark:text-gray-400 capitalize">
                        {tx.category}
                      </span>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className={`text-sm font-bold ${
                      tx.transaction_type === "credit"
                        ? "text-green-600 dark:text-green-400"
                        : "text-red-500 dark:text-red-400"
                    }`}>
                      {tx.transaction_type === "credit" ? "+" : "-"}
                      {formatCurrency(tx.amount)}
                    </p>
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                      Bal: {formatCurrency(tx.balance_after)}
                    </p>
                  </div>
                  <button
                    onClick={() =>
                      generateReceipt({
                        type:
                          tx.category === "withdrawal"
                            ? "withdrawal"
                            : tx.category === "fx_conversion"
                            ? "fx_conversion"
                            : "deposit",
                        reference: tx.reference,
                        date: tx.created_at,
                        amount: tx.amount,
                        currency: "USD",
                        status: tx.status,
                        description: tx.description,
                        balance_after: tx.balance_after,
                      })
                    }
                    className="p-1.5 hover:bg-purple-50 dark:hover:bg-purple-950 text-purple-400 rounded-lg transition-colors flex-shrink-0"
                    title="Download receipt"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {total > limit && (
              <div className="flex items-center justify-between p-4 border-t border-gray-100 dark:border-gray-800">
                <button
                  onClick={() => setPage(Math.max(0, page - 1))}
                  disabled={page === 0}
                  className="px-4 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg disabled:opacity-50 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-gray-600 dark:text-gray-400"
                >
                  Previous
                </button>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  Page {page + 1} of {Math.ceil(total / limit)}
                </span>
                <button
                  onClick={() => setPage(page + 1)}
                  disabled={(page + 1) * limit >= total}
                  className="px-4 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg disabled:opacity-50 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-gray-600 dark:text-gray-400"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}