"use client";

import { useState } from "react";
import api from "@/lib/api";
import { generateStatement, StatementData } from "@/lib/receipt";
import {
  FileText, Download, Calendar,
  TrendingUp, TrendingDown, DollarSign, RefreshCw
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";

export default function StatementPage() {
  const { user } = useAuth();
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(1);
    return d.toISOString().slice(0, 10);
  });
  const [endDate, setEndDate] = useState(() => {
    return new Date().toISOString().slice(0, 10);
  });
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<StatementData | null>(null);

  const quickRanges = [
    {
      label: "This Month",
      getRange: () => {
        const now = new Date();
        const start = new Date(now.getFullYear(), now.getMonth(), 1);
        return {
          start: start.toISOString().slice(0, 10),
          end: now.toISOString().slice(0, 10),
        };
      },
    },
    {
      label: "Last Month",
      getRange: () => {
        const now = new Date();
        const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const end = new Date(now.getFullYear(), now.getMonth(), 0);
        return {
          start: start.toISOString().slice(0, 10),
          end: end.toISOString().slice(0, 10),
        };
      },
    },
    {
      label: "Last 3 Months",
      getRange: () => {
        const now = new Date();
        const start = new Date(now);
        start.setMonth(start.getMonth() - 3);
        return {
          start: start.toISOString().slice(0, 10),
          end: now.toISOString().slice(0, 10),
        };
      },
    },
    {
      label: "Last 6 Months",
      getRange: () => {
        const now = new Date();
        const start = new Date(now);
        start.setMonth(start.getMonth() - 6);
        return {
          start: start.toISOString().slice(0, 10),
          end: now.toISOString().slice(0, 10),
        };
      },
    },
    {
      label: "This Year",
      getRange: () => {
        const now = new Date();
        return {
          start: `${now.getFullYear()}-01-01`,
          end: now.toISOString().slice(0, 10),
        };
      },
    },
  ];

  const fetchStatement = async () => {
    if (!startDate || !endDate) {
      toast.error("Please select start and end dates");
      return;
    }
    if (new Date(startDate) > new Date(endDate)) {
      toast.error("Start date must be before end date");
      return;
    }
    setLoading(true);
    try {
      const res = await api.get(
        `/api/v1/wallet/statement?start_date=${startDate}&end_date=${endDate}`
      );
      setPreview(res.data);
    } catch (error: any) {
      toast.error(
        error.response?.data?.detail || "Failed to generate statement"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!preview) return;
    generateStatement(preview);
    toast.success("Statement downloaded successfully");
  };

  const formatCurrency = (value: string) =>
    `$${parseFloat(value || "0").toLocaleString("en-US", {
      minimumFractionDigits: 2,
    })}`;

  return (
    <div className="max-w-3xl space-y-6">

      {/* Header */}
      <div className="bg-purple-600 rounded-2xl p-6 text-white">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
            <FileText className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold">Financial Statement</h2>
            <p className="text-purple-200 text-sm">
              Download your account statement for any date range
            </p>
          </div>
        </div>
      </div>

      {/* Date range selector */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 space-y-5">
        <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
          <Calendar className="w-4 h-4 text-purple-600" />
          Select Date Range
        </h3>

        {/* Quick range buttons */}
        <div className="flex flex-wrap gap-2">
          {quickRanges.map((range) => (
            <button
              key={range.label}
              onClick={() => {
                const { start, end } = range.getRange();
                setStartDate(start);
                setEndDate(end);
                setPreview(null);
              }}
              className="px-3 py-1.5 text-xs font-medium bg-purple-50 dark:bg-purple-950 text-purple-600 dark:text-purple-400 rounded-lg hover:bg-purple-100 dark:hover:bg-purple-900 transition-colors border border-purple-200 dark:border-purple-800"
            >
              {range.label}
            </button>
          ))}
        </div>

        {/* Custom date inputs */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">
              Start Date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setPreview(null);
              }}
              max={endDate}
              className="w-full h-11 px-4 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">
              End Date
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setPreview(null);
              }}
              min={startDate}
              max={new Date().toISOString().slice(0, 10)}
              className="w-full h-11 px-4 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
            />
          </div>
        </div>

        <button
          onClick={fetchStatement}
          disabled={loading}
          className="w-full h-12 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {loading ? (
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
              Generating statement...
            </>
          ) : (
            <>
              <RefreshCw className="w-4 h-4" />
              Generate Statement
            </>
          )}
        </button>
      </div>

      {/* Preview */}
      {preview && (
        <div className="space-y-4">

          {/* Summary cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {[
              {
                label: "Opening Balance",
                value: formatCurrency(preview.summary.opening_balance),
                icon: DollarSign,
                color: "text-gray-600 dark:text-gray-400",
                bg: "bg-gray-50 dark:bg-gray-800",
              },
              {
                label: "Total Money In",
                value: formatCurrency(preview.summary.total_credits),
                icon: TrendingDown,
                color: "text-green-600 dark:text-green-400",
                bg: "bg-green-50 dark:bg-green-950",
              },
              {
                label: "Total Money Out",
                value: formatCurrency(preview.summary.total_debits),
                icon: TrendingUp,
                color: "text-red-500 dark:text-red-400",
                bg: "bg-red-50 dark:bg-red-950",
              },
              {
                label: "Fees Paid",
                value: formatCurrency(preview.summary.total_fees),
                icon: DollarSign,
                color: "text-yellow-600 dark:text-yellow-400",
                bg: "bg-yellow-50 dark:bg-yellow-950",
              },
              {
                label: "Closing Balance",
                value: formatCurrency(preview.summary.closing_balance),
                icon: DollarSign,
                color: "text-purple-600 dark:text-purple-400",
                bg: "bg-purple-50 dark:bg-purple-950",
              },
              {
                label: "Transactions",
                value: preview.summary.transaction_count.toString(),
                icon: FileText,
                color: "text-blue-600 dark:text-blue-400",
                bg: "bg-blue-50 dark:bg-blue-950",
              },
            ].map((stat, i) => (
              <div
                key={i}
                className={`${stat.bg} rounded-xl p-4`}
              >
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                  {stat.label}
                </p>
                <p className={`text-lg font-bold ${stat.color}`}>
                  {stat.value}
                </p>
              </div>
            ))}
          </div>

          {/* Transaction preview */}
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-gray-800">
              <h3 className="font-semibold text-gray-900 dark:text-white text-sm">
                Transactions Preview
              </h3>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                {preview.transactions.length} transactions in period
              </span>
            </div>

            {preview.transactions.length === 0 ? (
              <div className="text-center py-10">
                <FileText className="w-10 h-10 text-gray-300 dark:text-gray-700 mx-auto mb-2" />
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  No transactions in this date range
                </p>
              </div>
            ) : (
              <div className="max-h-64 overflow-y-auto">
                {preview.transactions.slice(0, 10).map((tx, i) => (
                  <div
                    key={tx.id}
                    className="flex items-center gap-3 px-4 py-3 border-b border-gray-50 dark:border-gray-800 last:border-0"
                  >
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${
                        tx.type === "credit"
                          ? "bg-green-50 dark:bg-green-950"
                          : "bg-red-50 dark:bg-red-950"
                      }`}
                    >
                      {tx.type === "credit" ? (
                        <TrendingDown className="w-3.5 h-3.5 text-green-600 dark:text-green-400" />
                      ) : (
                        <TrendingUp className="w-3.5 h-3.5 text-red-500 dark:text-red-400" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-gray-900 dark:text-white truncate">
                        {tx.description}
                      </p>
                      <p className="text-xs text-gray-400 dark:text-gray-500">
                        {new Date(tx.date).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                    <p
                      className={`text-xs font-bold flex-shrink-0 ${
                        tx.type === "credit"
                          ? "text-green-600 dark:text-green-400"
                          : "text-red-500 dark:text-red-400"
                      }`}
                    >
                      {tx.type === "credit" ? "+" : "-"}$
                      {parseFloat(tx.amount).toFixed(2)}
                    </p>
                  </div>
                ))}
                {preview.transactions.length > 10 && (
                  <div className="px-4 py-3 text-center">
                    <p className="text-xs text-gray-400 dark:text-gray-500">
                      +{preview.transactions.length - 10} more transactions
                      in the PDF
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Download button */}
          <button
            onClick={handleDownload}
            className="w-full h-14 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-medium transition-colors flex items-center justify-center gap-3 text-base"
          >
            <Download className="w-5 h-5" />
            Download Statement PDF
            <span className="text-purple-200 text-sm">
              ({startDate} to {endDate})
            </span>
          </button>

          <p className="text-center text-xs text-gray-400 dark:text-gray-500">
            The PDF will include all{" "}
            {preview.summary.transaction_count} transactions with
            complete details and your account information.
          </p>
        </div>
      )}
    </div>
  );
}