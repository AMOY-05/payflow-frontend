"use client";

import { useState, useEffect, useRef } from "react";
import api from "@/lib/api";
import {
  ArrowUpRight,
  Building,
  Clock,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  Loader,
} from "lucide-react";
import toast from "react-hot-toast";

interface Bank {
  code: string;
  name: string;
}

interface RouteResult {
  provider: string;
  method: string;
  estimated_fee: string;
  estimated_delivery: string;
  delivery_note: string;
  reason: string;
  is_recommended: boolean;
}

interface WithdrawalReceipt {
  reference: string;
  status: string;
  amount: string;
  fee: string;
  amount_after_fee: string;
  provider: string;
  estimated_delivery: string;
  bank_name: string;
  account_number: string;
  account_name: string;
  message: string;
  created_at: string;
}

const COUNTRIES = [
  { code: "NG", name: "🇳🇬 Nigeria", currency: "NGN" },
  { code: "GH", name: "🇬🇭 Ghana", currency: "GHS" },
  { code: "KE", name: "🇰🇪 Kenya", currency: "KES" },
  { code: "ZA", name: "🇿🇦 South Africa", currency: "ZAR" },
  { code: "UG", name: "🇺🇬 Uganda", currency: "UGX" },
  { code: "TZ", name: "🇹🇿 Tanzania", currency: "TZS" },
  { code: "US", name: "🇺🇸 United States", currency: "USD" },
];

export default function WithdrawPage() {
  const [step, setStep] = useState(1);
  const [amount, setAmount] = useState("");
  const [country, setCountry] = useState("NG");
  const [urgent, setUrgent] = useState(false);
  const [banks, setBanks] = useState<Bank[]>([]);
  const [bankName, setBankName] = useState("");
  const [bankCode, setBankCode] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [accountName, setAccountName] = useState("");
  const [accountVerified, setAccountVerified] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [route, setRoute] = useState<RouteResult | null>(null);
  const [allRoutes, setAllRoutes] = useState<RouteResult[]>([]);
  const [showAllRoutes, setShowAllRoutes] = useState(false);
  const [preferredProvider, setPreferredProvider] = useState("");
  const [loading, setLoading] = useState(false);
  const [receipt, setReceipt] = useState<WithdrawalReceipt | null>(null);

  // Debounce timer ref
  const verifyTimer = useRef<NodeJS.Timeout | null>(null);

  const selectedCountry = COUNTRIES.find((c) => c.code === country);

  useEffect(() => {
    if (country) fetchBanks();
  }, [country]);

  // Auto verify when both bank code and 10-digit account number are ready
  useEffect(() => {
  if (verifyTimer.current) clearTimeout(verifyTimer.current);
  setAccountName("");
  setAccountVerified(false);

  // Trigger auto-detection as soon as 10 digits entered
  // No bank selection required
  if (accountNumber.length === 10) {
    verifyTimer.current = setTimeout(() => {
      verifyAccount();
    }, 600);
  }

  return () => {
    if (verifyTimer.current) clearTimeout(verifyTimer.current);
  };
}, [accountNumber, bankCode]);

  const fetchBanks = async () => {
    try {
      const res = await api.get(`/api/v1/banks/${country}`);
      setBanks(res.data.banks || []);
    } catch {
      setBanks([]);
    }
  };

  const verifyAccount = async () => {
    if (accountNumber.length !== 10) return;

    setVerifying(true);
    setAccountName("");
    setAccountVerified(false);

    try {
      const res = await api.post("/api/v1/virtual-account/verify-bank", {
        account_number: accountNumber,
        bank_code: bankCode || "",  // Empty = auto-detect
      });

      if (res.data.success && res.data.account_name) {
        setAccountName(res.data.account_name);
        setAccountVerified(true);

        // Auto-fill bank name if auto-detected
        if (res.data.bank_name && !bankName) {
          setBankName(res.data.bank_name);
        }
        if (res.data.bank_code && !bankCode) {
          setBankCode(res.data.bank_code);
        }

        toast.success(`✓ ${res.data.account_name}`);
      } else {
        setAccountVerified(false);
      }
    } catch {
      setAccountVerified(false);
    } finally {
      setVerifying(false);
    }
  };

  const getRoute = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }
    setLoading(true);
    try {
      const [routeRes, allRoutesRes] = await Promise.all([
        api.post("/api/v1/payout/route", {
          amount: parseFloat(amount),
          destination_country: country,
          urgent,
          preferred_provider: preferredProvider || null,
        }),
        api.post("/api/v1/payout/routes/compare", {
          amount: parseFloat(amount),
          destination_country: country,
        }),
      ]);
      setRoute(routeRes.data.recommended_route);
      setAllRoutes(allRoutesRes.data.routes || []);
      setStep(2);
    } catch (error: any) {
      toast.error(error.response?.data?.detail || "Failed to get route");
    } finally {
      setLoading(false);
    }
  };

  const submitWithdrawal = async () => {
    if (!bankName || !accountNumber || !accountName) {
      toast.error("Please fill in all bank details");
      return;
    }
    setLoading(true);
    try {
      const res = await api.post("/api/v1/withdraw/initiate", {
        amount: parseFloat(amount),
        bank_details: {
          bank_name: bankName,
          account_number: accountNumber,
          account_name: accountName,
          bank_code: bankCode,
          destination_country: country,
          destination_currency: selectedCountry?.currency || "NGN",
        },
        urgent,
        preferred_provider: preferredProvider || null,
      });
      setReceipt(res.data);
      setStep(3);
      toast.success("Withdrawal initiated successfully");
    } catch (error: any) {
      toast.error(error.response?.data?.detail || "Withdrawal failed");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setStep(1);
    setAmount("");
    setCountry("NG");
    setUrgent(false);
    setBankName("");
    setBankCode("");
    setAccountNumber("");
    setAccountName("");
    setAccountVerified(false);
    setRoute(null);
    setAllRoutes([]);
    setReceipt(null);
    setPreferredProvider("");
  };

  const providerLabel = (provider: string) =>
    provider.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

  return (
    <div className="max-w-2xl space-y-6">
      {/* Steps indicator */}
      <div className="flex items-center gap-2">
        {["Amount & Route", "Bank Details", "Receipt"].map((label, i) => (
          <div key={i} className="flex items-center gap-2">
            <div
              className={`flex items-center gap-2 ${
                i + 1 === step
                  ? "text-purple-600 dark:text-purple-400"
                  : i + 1 < step
                  ? "text-green-600 dark:text-green-400"
                  : "text-gray-400"
              }`}
            >
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                  i + 1 === step
                    ? "bg-purple-600 text-white"
                    : i + 1 < step
                    ? "bg-green-100 dark:bg-green-950 text-green-600"
                    : "bg-gray-100 dark:bg-gray-800 text-gray-400"
                }`}
              >
                {i + 1 < step ? <CheckCircle className="w-4 h-4" /> : i + 1}
              </div>
              <span className="text-sm font-medium hidden sm:block">
                {label}
              </span>
            </div>
            {i < 2 && (
              <div className="h-px bg-gray-200 dark:bg-gray-700 w-8" />
            )}
          </div>
        ))}
      </div>

      {/* Step 1 — Amount */}
      {step === 1 && (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 space-y-5">
          <h3 className="font-semibold text-gray-900 dark:text-white">
            How much do you want to withdraw?
          </h3>

          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">
              Amount (USD)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-medium text-lg">
                $
              </span>
              <input
                type="number"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full h-14 pl-8 pr-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-2xl font-bold focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">
              Destination Country
            </label>
            <select
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full h-11 px-4 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
            >
              {COUNTRIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-white">
                Urgent Transfer
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Routes via Wire — flat $25 fee, fastest delivery
              </p>
            </div>
            <button
              onClick={() => setUrgent(!urgent)}
              className={`relative w-11 h-6 rounded-full transition-colors ${
                urgent ? "bg-purple-600" : "bg-gray-300 dark:bg-gray-600"
              }`}
            >
              <div
                className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform shadow ${
                  urgent ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>

          <button
            onClick={getRoute}
            disabled={loading}
            className="w-full h-12 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Finding best route...
              </>
            ) : (
              <>
                <ArrowUpRight className="w-4 h-4" />
                Get Best Route
              </>
            )}
          </button>
        </div>
      )}

      {/* Step 2 — Bank details */}
      {step === 2 && route && (
        <div className="space-y-4">
          {/* Recommended route */}
          <div className="bg-purple-50 dark:bg-purple-950 border border-purple-200 dark:border-purple-800 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                <span className="font-semibold text-purple-700 dark:text-purple-300">
                  Recommended Route
                </span>
              </div>
              <span className="text-xs bg-purple-100 dark:bg-purple-900 text-purple-600 dark:text-purple-300 px-2 py-1 rounded-full">
                Best option
              </span>
            </div>
            <div className="grid grid-cols-3 gap-4 mb-2">
              <div>
                <p className="text-xs text-purple-500 dark:text-purple-400">Provider</p>
                <p className="font-semibold text-purple-700 dark:text-purple-300 capitalize">
                  {providerLabel(route.provider)}
                </p>
              </div>
              <div>
                <p className="text-xs text-purple-500 dark:text-purple-400">Fee</p>
                <p className="font-semibold text-purple-700 dark:text-purple-300">
                  ${parseFloat(route.estimated_fee).toFixed(2)}
                </p>
              </div>
              <div>
                <p className="text-xs text-purple-500 dark:text-purple-400">Delivery</p>
                <p className="font-semibold text-purple-700 dark:text-purple-300 text-xs">
                  {route.estimated_delivery}
                </p>
              </div>
            </div>
            <p className="text-xs text-purple-500 dark:text-purple-400">
              {route.reason}
            </p>
          </div>

          {/* Compare routes */}
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden">
            <button
              onClick={() => setShowAllRoutes(!showAllRoutes)}
              className="w-full flex items-center justify-between p-4 text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              <span>Compare all providers ({allRoutes.length})</span>
              {showAllRoutes ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>

            {showAllRoutes && (
              <div className="border-t border-gray-100 dark:border-gray-800">
                {allRoutes.map((r, i) => (
                  <div
                    key={i}
                    onClick={() => {
                      setPreferredProvider(r.provider);
                      setRoute(r);
                      setShowAllRoutes(false);
                      toast.success(`Selected ${providerLabel(r.provider)}`);
                    }}
                    className={`flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer transition-colors ${
                      i < allRoutes.length - 1
                        ? "border-b border-gray-100 dark:border-gray-800"
                        : ""
                    }`}
                  >
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white capitalize">
                        {providerLabel(r.provider)}
                        {r.is_recommended && (
                          <span className="ml-2 text-xs bg-green-100 dark:bg-green-950 text-green-600 dark:text-green-400 px-2 py-0.5 rounded-full">
                            Cheapest
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {r.estimated_delivery}
                      </p>
                    </div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      ${parseFloat(r.estimated_fee).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Bank details form */}
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 space-y-4">
            <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <Building className="w-5 h-5 text-gray-400" />
              Recipient Bank Details
            </h3>

            {/* Bank selector */}
            {banks.length > 0 && (
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">
                  Bank
                  {bankName && (
                    <span className="ml-2 text-xs text-green-500">
                      ✓ Auto-detected: {bankName}
                    </span>
                  )}
                  {!bankName && (
                    <span className="ml-2 text-xs text-gray-400 font-normal">
                      (optional — auto-detected from account number)
                    </span>
                  )}
                </label>
                <select
                  value={bankCode}
                  onChange={(e) => {
                    const bank = banks.find((b) => b.code === e.target.value);
                    setBankCode(e.target.value);
                    setBankName(bank?.name || "");
                    setAccountName("");
                    setAccountVerified(false);
                  }}
                  className="w-full h-11 px-4 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                >
                  <option value="">Auto-detect bank</option>
                  {banks.map((bank, index) => (
                    <option key={`bank-${index}-${bank.code}`} value={bank.code}>
                      {bank.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Account Number */}
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">
                Account Number
                <span className="ml-2 text-xs text-gray-400 font-normal">
                  We will detect your bank automatically
                </span>
              </label>
              <input
                type="text"
                placeholder="Enter your 10-digit account number"
                value={accountNumber}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, "").slice(0, 10);
                  setAccountNumber(val);
                }}
                maxLength={10}
                className="w-full h-11 px-4 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm font-mono tracking-widest"
              />
              {accountNumber.length > 0 && accountNumber.length < 10 && (
                <p className="text-xs text-gray-400 mt-1">
                  {10 - accountNumber.length} more digit{10 - accountNumber.length !== 1 ? "s" : ""}
                </p>
              )}
            </div>

            {/* Account Name — auto-filled */}
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2 mb-1.5">
                Account Name
                {verifying && (
                  <span className="flex items-center gap-1 text-xs text-purple-500">
                    <Loader className="w-3 h-3 animate-spin" />
                    Verifying...
                  </span>
                )}
                {accountVerified && !verifying && (
                  <span className="flex items-center gap-1 text-xs text-green-500">
                    <CheckCircle className="w-3 h-3" />
                    Verified
                  </span>
                )}
                {!accountVerified && !verifying && accountName.length > 0 && (
                  <span className="text-xs text-yellow-500">
                    Entered manually
                  </span>
                )}
              </label>
              <input
                type="text"
                placeholder={
                  verifying
                    ? "Fetching account name..."
                    : bankCode && accountNumber.length === 10
                    ? "Fetching name from bank..."
                    : "Select bank and enter account number first"
                }
                value={accountName}
                onChange={(e) => {
                  setAccountName(e.target.value);
                  setAccountVerified(false);
                }}
                readOnly={verifying}
                className={`w-full h-11 px-4 rounded-lg border text-sm transition-all ${
                  accountVerified
                    ? "border-green-400 bg-green-50 dark:bg-green-950 text-green-700 dark:text-green-300 focus:ring-green-400 font-medium"
                    : verifying
                    ? "border-purple-300 bg-purple-50 dark:bg-purple-950 text-purple-600 cursor-wait"
                    : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                }`}
              />
              {!accountVerified && !verifying && bankCode && accountNumber.length === 10 && !accountName && (
                <p className="text-xs text-yellow-600 dark:text-yellow-400 mt-1">
                  ⚠ Auto-verification failed. You can type the account name manually.
                </p>
              )}
            </div>

            {/* Summary */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500 dark:text-gray-400">You send</span>
                <span className="font-medium text-gray-900 dark:text-white">
                  ${parseFloat(amount || "0").toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500 dark:text-gray-400">
                  Fee ({providerLabel(route.provider)})
                </span>
                <span className="font-medium text-red-500">
                  -${parseFloat(route.estimated_fee).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between text-sm border-t border-gray-200 dark:border-gray-700 pt-2">
                <span className="font-semibold text-gray-900 dark:text-white">
                  Recipient gets
                </span>
                <span className="font-bold text-green-600 dark:text-green-400">
                  $
                  {(
                    parseFloat(amount || "0") -
                    parseFloat(route.estimated_fee)
                  ).toFixed(2)}
                </span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setStep(1)}
                className="px-6 h-12 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                Back
              </button>
              <button
                onClick={submitWithdrawal}
                disabled={
                  loading ||
                  !bankName ||
                  !accountNumber ||
                  !accountName
                }
                className="flex-1 h-12 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Processing...
                  </>
                ) : (
                  "Confirm Withdrawal"
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Step 3 — Receipt */}
      {step === 3 && receipt && (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 space-y-6">
          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 dark:bg-green-950 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">
              Withdrawal Initiated
            </h3>
            <p className="text-gray-500 dark:text-gray-400 text-sm max-w-sm mx-auto">
              {receipt.message}
            </p>
          </div>

          <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 space-y-3">
            {[
              { label: "Reference", value: receipt.reference },
              { label: "Status", value: receipt.status },
              { label: "Amount Sent", value: `$${parseFloat(receipt.amount).toFixed(2)}` },
              { label: "Fee", value: `$${parseFloat(receipt.fee).toFixed(2)}` },
              { label: "Recipient Gets", value: `$${parseFloat(receipt.amount_after_fee).toFixed(2)}` },
              { label: "Provider", value: providerLabel(receipt.provider) },
              { label: "Expected Delivery", value: receipt.estimated_delivery },
              { label: "Bank", value: receipt.bank_name },
              { label: "Account Number", value: receipt.account_number },
              { label: "Account Name", value: receipt.account_name },
            ].map((item, i) => (
              <div key={i} className="flex justify-between text-sm">
                <span className="text-gray-500 dark:text-gray-400">
                  {item.label}
                </span>
                <span className="font-medium text-gray-900 dark:text-white text-right max-w-xs">
                  {item.value}
                </span>
              </div>
            ))}
          </div>

          <div className="flex items-start gap-3 p-4 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-xl">
            <Clock className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-blue-700 dark:text-blue-300">
                Processing Time
              </p>
              <p className="text-xs text-blue-600 dark:text-blue-400 mt-0.5">
                {receipt.estimated_delivery}. You will receive an email
                when the transfer completes.
              </p>
            </div>
          </div>

          <button
            onClick={resetForm}
            className="w-full h-12 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-medium transition-colors"
          >
            Make Another Withdrawal
          </button>
        </div>
      )}
    </div>
  );
}