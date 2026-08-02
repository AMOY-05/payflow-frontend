"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { ArrowDownRight, ArrowUpRight, Search, Filter, Download } from "lucide-react";
import toast from "react-hot-toast";
import { generateReceipt } from "@/lib/receipt";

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

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const limit = 15;

  useEffect(() => {
    fetchTransactions();
  }, [page]);

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const res = await api.get(
        `/api/v1/wallet/transactions?limit=${limit}&offset=${page * limit}`
      );
      setTransactions(res.data.transactions || []);
      setTotal(res.data.total || 0);
    } catch {
      toast.error("Failed to load transactions");
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: string) =>
    `$${parseFloat(amount).toLocaleString("en-US", {
      minimumFractionDigits: 2,
    })}`;

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  const filtered = transactions.filter((tx) => {
    const matchesSearch =
      tx.description.toLowerCase().includes(search.toLowerCase()) ||
      tx.reference.toLowerCase().includes(search.toLowerCase()) ||
      tx.category.toLowerCase().includes(search.toLowerCase());
    const matchesFilter =
      filter === "all" ||
      (filter === "credit" && tx.transaction_type === "credit") ||
      (filter === "debit" && tx.transaction_type === "debit");
    return matchesSearch && matchesFilter;
  });

  const CATEGORIES: Record<string, string> = {
    deposit: "💰",
    withdrawal: "🏦",
    fx_conversion: "💱",
    refund: "↩️",
  };

  const handleDownload = (tx: Transaction) => {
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
    });
  };

  return (
    <div className="space-y-5">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by description, reference..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-10 pl-9 pr-4 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>
        <div className="flex gap-2">
          {["all", "credit", "debit"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 h-10 rounded-lg text-sm font-medium transition-colors capitalize ${
                filter === f
                  ? "bg-purple-600 text-white"
                  : "bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Transactions */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-gray-800">
          <h3 className="font-semibold text-gray-900 dark:text-white">
            All Transactions
          </h3>
          <span className="text-sm text-gray-500 dark:text-gray-400">
            {total} total
          </span>
        </div>

        {loading ? (
          <div className="p-5 space-y-3">
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                className="h-16 bg-gray-100 dark:bg-gray-800 rounded-xl animate-pulse"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <Filter className="w-12 h-12 text-gray-300 dark:text-gray-700 mx-auto mb-3" />
            <p className="text-gray-500 dark:text-gray-400">
              No transactions found
            </p>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100 dark:border-gray-800">
                    {[
                      "Type",
                      "Description",
                      "Amount",
                      "Balance After",
                      "Date",
                      "Status",
                      "Receipt",
                    ].map((h) => (
                      <th
                        key={h}
                        className="text-left text-xs font-medium text-gray-500 dark:text-gray-400 px-5 py-3"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                  {filtered.map((tx) => (
                    <tr
                      key={tx.id}
                      className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                    >
                      <td className="px-5 py-4">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center ${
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
                      </td>
                      <td className="px-5 py-4">
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {CATEGORIES[tx.category] || "💳"} {tx.description}
                          </p>
                          <p className="text-xs text-gray-400 dark:text-gray-500 font-mono mt-0.5">
                            {tx.reference}
                          </p>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`text-sm font-bold ${
                            tx.transaction_type === "credit"
                              ? "text-green-600 dark:text-green-400"
                              : "text-red-500 dark:text-red-400"
                          }`}
                        >
                          {tx.transaction_type === "credit" ? "+" : "-"}
                          {formatCurrency(tx.amount)}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-sm text-gray-600 dark:text-gray-400">
                        {formatCurrency(tx.balance_after)}
                      </td>
                      <td className="px-5 py-4 text-sm text-gray-500 dark:text-gray-400 whitespace-nowrap">
                        {formatDate(tx.created_at)}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`text-xs px-2 py-1 rounded-full font-medium ${
                            tx.status === "success"
                              ? "bg-green-50 text-green-600 dark:bg-green-950 dark:text-green-400"
                              : "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400"
                          }`}
                        >
                          {tx.status}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <button
                          onClick={() => handleDownload(tx)}
                          className="p-1.5 hover:bg-purple-50 dark:hover:bg-purple-950 text-purple-600 dark:text-purple-400 rounded-lg transition-colors"
                          title="Download receipt"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile list */}
            <div className="sm:hidden divide-y divide-gray-100 dark:divide-gray-800">
              {filtered.map((tx) => (
                <div key={tx.id} className="p-4 flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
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
                  <div className="text-right flex items-center gap-2">
                    <div>
                      <p
                        className={`text-sm font-bold ${
                          tx.transaction_type === "credit"
                            ? "text-green-600 dark:text-green-400"
                            : "text-red-500 dark:text-red-400"
                        }`}
                      >
                        {tx.transaction_type === "credit" ? "+" : "-"}
                        {formatCurrency(tx.amount)}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDownload(tx)}
                      className="p-1.5 hover:bg-purple-50 dark:hover:bg-purple-950 text-purple-400 rounded-lg transition-colors"
                      title="Download receipt"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {total > limit && (
              <div className="flex items-center justify-between p-4 border-t border-gray-100 dark:border-gray-800">
                <button
                  onClick={() => setPage(Math.max(0, page - 1))}
                  disabled={page === 0}
                  className="px-4 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg disabled:opacity-50 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  Previous
                </button>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  Page {page + 1} of {Math.ceil(total / limit)}
                </span>
                <button
                  onClick={() => setPage(page + 1)}
                  disabled={(page + 1) * limit >= total}
                  className="px-4 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg disabled:opacity-50 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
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