"use client";

import { useState, useEffect, useRef } from "react";
import api from "@/lib/api";
import {
  Shield, CheckCircle, Clock, XCircle,
  Upload, AlertTriangle, FileText
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";

const DOCUMENT_TYPES = [
  { value: "international_passport", label: "🛂 International Passport" },
  { value: "drivers_license", label: "🚗 Driver's License" },
  { value: "national_id", label: "🪪 National ID Card" },
  { value: "voters_card", label: "🗳️ Voter's Card" },
  { value: "residence_permit", label: "🏠 Residence Permit" },
];

export default function KYCPage() {
  const { user, refreshUser } = useAuth();
  const [kycStatus, setKycStatus] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [documentType, setDocumentType] = useState("");
  const [documentNumber, setDocumentNumber] = useState("");
  const [documentCountry, setDocumentCountry] = useState(
    user?.country || ""
  );
  const [frontImage, setFrontImage] = useState<File | null>(null);
  const pollingRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    fetchKycStatus();
    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, []);

  // Poll for email verification every 5 seconds
  useEffect(() => {
    if (user?.is_email_verified) {
      if (pollingRef.current) clearInterval(pollingRef.current);
      return;
    }
    pollingRef.current = setInterval(async () => {
      await refreshUser();
    }, 5000);
    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, [user?.is_email_verified]);

  const fetchKycStatus = async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/v1/kyc/status");
      setKycStatus(res.data);
    } catch {
      toast.error("Failed to load KYC status");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!documentType || !documentNumber || !documentCountry || !frontImage) {
      toast.error("Please fill all fields and upload your document");
      return;
    }
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("document_type", documentType);
      formData.append("document_number", documentNumber);
      formData.append("document_country", documentCountry);
      formData.append("front_image", frontImage);
      await api.post("/api/v1/kyc/submit", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("KYC submitted successfully");
      await fetchKycStatus();
      await refreshUser();
    } catch (error: any) {
      toast.error(
        error.response?.data?.detail || "Submission failed. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resendVerificationEmail = async () => {
    setSendingEmail(true);
    try {
      const res = await api.post("/api/v1/kyc/send-verification-email");
      toast.success(
        res.data.message || "Verification email sent. Check your inbox."
      );
    } catch (error: any) {
      toast.error(
        error.response?.data?.detail || "Failed to send email"
      );
    } finally {
      setSendingEmail(false);
    }
  };

  const getStatusDisplay = () => {
    const s = kycStatus?.status;
    switch (s) {
      case "approved":
        return {
          icon: <CheckCircle className="w-8 h-8 text-green-500" />,
          title: "KYC Approved ✅",
          message:
            "Your identity has been verified. You have full platform access.",
          color:
            "border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950",
          textColor: "text-green-700 dark:text-green-300",
        };
      case "pending":
        return {
          icon: <Clock className="w-8 h-8 text-yellow-500" />,
          title: "Under Review",
          message:
            "Your documents are being reviewed. This takes 24-48 hours.",
          color:
            "border-yellow-200 dark:border-yellow-800 bg-yellow-50 dark:bg-yellow-950",
          textColor: "text-yellow-700 dark:text-yellow-300",
        };
      case "rejected":
        return {
          icon: <XCircle className="w-8 h-8 text-red-500" />,
          title: "KYC Rejected",
          message:
            kycStatus?.rejection_reason ||
            "Documents could not be verified. Please resubmit.",
          color:
            "border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950",
          textColor: "text-red-700 dark:text-red-300",
        };
      default:
        return null;
    }
  };

  const statusDisplay = getStatusDisplay();

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse max-w-2xl">
        <div className="h-40 bg-gray-200 dark:bg-gray-800 rounded-2xl" />
        <div className="h-64 bg-gray-200 dark:bg-gray-800 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl space-y-6">

      {/* Header */}
      <div className="bg-purple-600 rounded-2xl p-6 text-white">
        <div className="flex items-center gap-3 mb-4">
          <Shield className="w-8 h-8 text-purple-200" />
          <div>
            <h2 className="text-xl font-bold">Identity Verification (KYC)</h2>
            <p className="text-purple-200 text-sm">
              Required for withdrawals above $500
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Email Verified", done: user?.is_email_verified },
            {
              label: "KYC Submitted",
              done: kycStatus?.status !== "not_submitted",
            },
            { label: "KYC Approved", done: user?.is_kyc_verified },
          ].map((step, i) => (
            <div
              key={i}
              className={`p-3 rounded-xl text-center ${
                step.done ? "bg-white/20" : "bg-white/10"
              }`}
            >
              <div className="text-lg mb-1">{step.done ? "✅" : "⏳"}</div>
              <p className="text-xs text-white/80">{step.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Email verification banner */}
      {!user?.is_email_verified && (
        <div className="border border-yellow-200 dark:border-yellow-800 bg-yellow-50 dark:bg-yellow-950 rounded-2xl p-5">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold text-yellow-700 dark:text-yellow-300 text-sm">
                Email Not Verified
              </p>
              <p className="text-yellow-600 dark:text-yellow-400 text-sm mt-1">
                Please verify your email. Check your inbox for the link
                we sent when you registered.
              </p>
              <button
                onClick={resendVerificationEmail}
                disabled={sendingEmail}
                className="mt-3 px-4 py-2 bg-yellow-600 hover:bg-yellow-700 disabled:opacity-50 text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
              >
                {sendingEmail ? (
                  <>
                    <svg
                      className="animate-spin h-3 w-3"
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
                    Sending...
                  </>
                ) : (
                  "Resend Verification Email"
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Email verified success banner */}
      {user?.is_email_verified && kycStatus?.status === "not_submitted" && (
        <div className="border border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950 rounded-2xl p-4">
          <div className="flex items-center gap-3">
            <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
            <p className="text-sm font-medium text-green-700 dark:text-green-300">
              Email verified — you can now submit your KYC documents below
            </p>
          </div>
        </div>
      )}

      {/* KYC status display */}
      {statusDisplay && (
        <div className={`border rounded-2xl p-5 ${statusDisplay.color}`}>
          <div className="flex items-start gap-3">
            {statusDisplay.icon}
            <div>
              <p className={`font-bold text-lg ${statusDisplay.textColor}`}>
                {statusDisplay.title}
              </p>
              <p
                className={`text-sm mt-1 ${statusDisplay.textColor} opacity-80`}
              >
                {statusDisplay.message}
              </p>
              {kycStatus?.submitted_at && (
                <p
                  className={`text-xs mt-2 ${statusDisplay.textColor} opacity-60`}
                >
                  Submitted:{" "}
                  {new Date(kycStatus.submitted_at).toLocaleDateString(
                    "en-US",
                    { month: "long", day: "numeric", year: "numeric" }
                  )}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* KYC submission form */}
      {(kycStatus?.status === "not_submitted" ||
        kycStatus?.status === "rejected") && (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 space-y-5">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-purple-600" />
            <h3 className="font-semibold text-gray-900 dark:text-white">
              {kycStatus?.status === "rejected"
                ? "Resubmit KYC Documents"
                : "Submit KYC Documents"}
            </h3>
          </div>

          {/* Document type */}
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">
              Document Type <span className="text-red-500">*</span>
            </label>
            <select
              value={documentType}
              onChange={(e) => setDocumentType(e.target.value)}
              className="w-full h-11 px-4 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
            >
              <option value="">Select document type</option>
              {DOCUMENT_TYPES.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>

          {/* Document number */}
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">
              Document Number <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={documentNumber}
              onChange={(e) => setDocumentNumber(e.target.value)}
              placeholder="Enter document number"
              className="w-full h-11 px-4 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
            />
          </div>

          {/* Issuing country */}
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">
              Issuing Country <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={documentCountry}
              onChange={(e) =>
                setDocumentCountry(e.target.value.toUpperCase())
              }
              placeholder="e.g. NG"
              maxLength={2}
              className="w-full h-11 px-4 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
            />
          </div>

          {/* Document upload */}
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">
              Upload Document Image{" "}
              <span className="text-red-500">*</span>
            </label>
            <label className="flex flex-col items-center justify-center w-full h-36 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl cursor-pointer hover:border-purple-400 dark:hover:border-purple-600 transition-colors bg-gray-50 dark:bg-gray-800">
              <Upload className="w-8 h-8 text-gray-400 mb-2" />
              {frontImage ? (
                <div className="text-center px-4">
                  <p className="text-sm font-medium text-purple-600 dark:text-purple-400 truncate max-w-xs">
                    {frontImage.name}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    Click to change file
                  </p>
                </div>
              ) : (
                <div className="text-center">
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Click to upload document
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    JPG, PNG or PDF — max 10MB
                  </p>
                </div>
              )}
              <input
                type="file"
                className="hidden"
                accept=".jpg,.jpeg,.png,.pdf"
                onChange={(e) =>
                  setFrontImage(e.target.files?.[0] || null)
                }
              />
            </label>
          </div>

          {/* Tips */}
          <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-xl p-4">
            <p className="text-sm font-medium text-blue-700 dark:text-blue-300 mb-2">
              Tips for faster approval
            </p>
            <ul className="text-xs text-blue-600 dark:text-blue-400 space-y-1">
              <li>• All 4 corners of the document must be visible</li>
              <li>• Text must be clear and readable</li>
              <li>• Use good lighting — avoid shadows and glare</li>
              <li>• Accepted formats: JPG, PNG, PDF (max 10MB)</li>
            </ul>
          </div>

          {/* Submit button */}
          <button
            onClick={handleSubmit}
            disabled={
              submitting ||
              !documentType ||
              !documentNumber ||
              !documentCountry ||
              !frontImage
            }
            className="w-full h-12 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {submitting ? (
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
                Submitting documents...
              </>
            ) : (
              <>
                <Shield className="w-4 h-4" />
                Submit for Verification
              </>
            )}
          </button>

          {!user?.is_email_verified && (
            <p className="text-xs text-center text-yellow-500">
              ⚠ Please verify your email to keep full account access
            </p>
          )}
        </div>
      )}

      {/* Withdrawal limits */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5">
        <h3 className="font-semibold text-gray-900 dark:text-white mb-3">
          Withdrawal Limits
        </h3>
        <div className="space-y-3">
          {[
            {
              label: "Without KYC",
              limit: "Up to $500 per transaction",
              icon: "🔒",
              active: !user?.is_kyc_verified,
            },
            {
              label: "KYC Verified",
              limit: "Up to $50,000 per transaction",
              icon: "✅",
              active: user?.is_kyc_verified,
            },
          ].map((tier, i) => (
            <div
              key={i}
              className={`flex items-center justify-between p-3 rounded-xl ${
                tier.active
                  ? "bg-purple-50 dark:bg-purple-950 border border-purple-200 dark:border-purple-800"
                  : "bg-gray-50 dark:bg-gray-800"
              }`}
            >
              <div className="flex items-center gap-2">
                <span>{tier.icon}</span>
                <span className="text-sm text-gray-700 dark:text-gray-300">
                  {tier.label}
                </span>
              </div>
              <span className="text-sm font-medium text-gray-900 dark:text-white">
                {tier.limit}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}