"use client";

import { useState, useEffect } from "react";
import api from "@/lib/api";
import { TrendingUp, ArrowRight, RefreshCw, CheckCircle } from "lucide-react";
import toast from "react-hot-toast";

interface Currency {
  code: string;
  name: string;
  symbol: string;
  indicative_rate: string;
}

interface Quote {
  from_currency: string;
  from_amount: string;
  to_currency: string;
  to_amount: string;
  interbank_rate: string;
  platform_rate: string;
  spread_percent: string;
  fee_usd: string;
  currency_symbol: string;
  currency_name: string;
  rate_note: string;
}

export default function FXPage() {
  const [currencies, setCurrencies] = useState<Currency[]>([]);
  const [amount, setAmount] = useState("");
  const [toCurrency, setToCurrency] = useState("NGN");
  const [quote, setQuote] = useState<Quote | null>(null);
  const [loading, setLoading] = useState(false);
  const [converting, setConverting] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    fetchCurrencies();
  }, []);

  const fetchCurrencies = async () => {
    try {
      const res = await api.get("/api/v1/fx/supported-currencies");
      setCurrencies(res.data.currencies || []);
    } catch {
      console.error("Failed to fetch currencies");
    }
  };

  const getQuote = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }
    setLoading(true);
    setQuote(null);
    try {
      const res = await api.post("/api/v1/fx/quote", {
        from_amount: parseFloat(amount),
        to_currency: toCurrency,
      });
      setQuote(res.data);
    } catch (error: any) {
      toast.error(error.response?.data?.detail?.message || "Failed to get quote");
    } finally {
      setLoading(false);
    }
  };

  const executeConversion = async () => {
    if (!quote) return;
    setConverting(true);
    try {
      await api.post("/api/v1/fx/convert", {
        from_amount: parseFloat(amount),
        to_currency: toCurrency,
      });
      setSuccess(true);
      toast.success("Conversion successful");
    } catch (error: any) {
      toast.error(error.response?.data?.detail || "Conversion failed");
    } finally {
      setConverting(false);
    }
  };

  const selectedCurrency = currencies.find((c) => c.code === toCurrency);

  return (
    <div className="max-w-xl space-y-6">
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-green-50 dark:bg-green-950 rounded-xl flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-green-600 dark:text-green-400" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900 dark:text-white">FX Conversion</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">Convert USD to local currency</p>
          </div>
        </div>

        {/* From */}
        <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">You send</p>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 flex-shrink-0">
              <span className="text-2xl">🇺🇸</span>
              <span className="font-semibold text-gray-900 dark:text-white">USD</span>
            </div>
            <input
              type="number"
              placeholder="0.00"
              value={amount}
              onChange={(e) => { setAmount(e.target.value); setQuote(null); setSuccess(false); }}
              className="flex-1 text-right text-2xl font-bold bg-transparent text-gray-900 dark:text-white focus:outline-none"
            />
          </div>
        </div>

        {/* Swap arrow */}
        <div className="flex justify-center">
          <div className="w-8 h-8 bg-purple-100 dark:bg-purple-950 rounded-full flex items-center justify-center">
            <ArrowRight className="w-4 h-4 text-purple-600 dark:text-purple-400 rotate-90" />
          </div>
        </div>

        {/* To */}
        <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Recipient gets</p>
          <div className="flex items-center gap-3">
            <select
              value={toCurrency}
              onChange={(e) => { setToCurrency(e.target.value); setQuote(null); setSuccess(false); }}
              className="bg-transparent font-semibold text-gray-900 dark:text-white focus:outline-none text-sm"
            >
              {currencies.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} — {c.name}
                </option>
              ))}
            </select>
            <div className="flex-1 text-right text-2xl font-bold text-gray-900 dark:text-white">
              {quote
                ? `${quote.currency_symbol}${parseFloat(quote.to_amount).toLocaleString("en-US", { minimumFractionDigits: 2 })}`
                : "—"}
            </div>
          </div>
        </div>

        {/* Quote details */}
        {quote && (
          <div className="border border-gray-200 dark:border-gray-700 rounded-xl p-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500 dark:text-gray-400">Exchange rate</span>
              <span className="font-medium text-gray-900 dark:text-white">
                1 USD = {quote.currency_symbol}{parseFloat(quote.platform_rate).toLocaleString()} {toCurrency}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500 dark:text-gray-400">Platform fee ({quote.spread_percent}%)</span>
              <span className="font-medium text-gray-900 dark:text-white">
                ${parseFloat(quote.fee_usd).toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between text-sm border-t border-gray-100 dark:border-gray-800 pt-2">
              <span className="font-semibold text-gray-900 dark:text-white">You receive</span>
              <span className="font-bold text-green-600 dark:text-green-400">
                {quote.currency_symbol}{parseFloat(quote.to_amount).toLocaleString("en-US", { minimumFractionDigits: 2 })} {toCurrency}
              </span>
            </div>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
              {quote.rate_note}
            </p>
          </div>
        )}

        {/* Success state */}
        {success && (
          <div className="flex items-center gap-3 p-4 bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-xl">
            <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
            <div>
              <p className="text-sm font-medium text-green-700 dark:text-green-300">
                Conversion Successful
              </p>
              <p className="text-xs text-green-600 dark:text-green-400">
                ${amount} USD converted to {selectedCurrency?.symbol}{quote ? parseFloat(quote.to_amount).toLocaleString() : ""} {toCurrency}
              </p>
            </div>
          </div>
        )}

        {/* Buttons */}
        {!quote ? (
          <button
            onClick={getQuote}
            disabled={loading}
            className="w-full h-12 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Getting quote...
              </>
            ) : (
              <>
                <RefreshCw className="w-4 h-4" />
                Get Quote
              </>
            )}
          </button>
        ) : success ? (
          <button
            onClick={() => { setQuote(null); setAmount(""); setSuccess(false); }}
            className="w-full h-12 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-medium transition-colors"
          >
            Convert Again
          </button>
        ) : (
          <div className="flex gap-3">
            <button
              onClick={() => setQuote(null)}
              className="px-5 h-12 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={executeConversion}
              disabled={converting}
              className="flex-1 h-12 bg-green-600 hover:bg-green-700 text-white rounded-xl font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {converting ? (
                <>
                  <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Converting...
                </>
              ) : (
                `Convert $${amount} Now`
              )}
            </button>
          </div>
        )}
      </div>

      {/* Rates table */}
      {currencies.length > 0 && (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
            Live Exchange Rates
          </h3>
          <div className="space-y-2">
            {currencies.map((currency) => (
              <div
                key={currency.code}
                onClick={() => { setToCurrency(currency.code); setQuote(null); }}
                className={`flex items-center justify-between p-3 rounded-xl cursor-pointer transition-colors ${
                  toCurrency === currency.code
                    ? "bg-purple-50 dark:bg-purple-950 border border-purple-200 dark:border-purple-800"
                    : "hover:bg-gray-50 dark:hover:bg-gray-800"
                }`}
              >
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {currency.code}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {currency.name}
                  </p>
                </div>
                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                  {currency.symbol}{parseFloat(currency.indicative_rate).toLocaleString()} per $1
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}