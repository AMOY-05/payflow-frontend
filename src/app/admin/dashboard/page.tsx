"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Users, DollarSign, TrendingUp, Shield,
  AlertTriangle, CheckCircle, Clock, LogOut,
  RefreshCw, Ban, UserCheck, XCircle, Eye,
  Mail, FileText
} from "lucide-react";
import toast from "react-hot-toast";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default function AdminDashboardPage() {
  const router = useRouter();
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [kycList, setKycList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedKyc, setSelectedKyc] = useState<any>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);

  const adminKey =
    typeof window !== "undefined"
      ? localStorage.getItem("admin_key") || ""
      : "";

  const headers = { "x-admin-key": adminKey };

  useEffect(() => {
    if (!adminKey) {
      router.push("/admin/login");
      return;
    }
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, wdRes, kycRes] = await Promise.all([
        fetch(`${API}/api/v1/admin/stats`, { headers }),
        fetch(`${API}/api/v1/admin/users?limit=50`, { headers }),
        fetch(`${API}/api/v1/admin/withdrawals?limit=20`, { headers }),
        fetch(`${API}/api/v1/admin/kyc/all`, { headers }),
      ]);
      const auditRes = await fetch(
        `${API}/api/v1/admin/audit-logs?limit=50`,
        { headers }
      );
      const auditData = await auditRes.json();
      setAuditLogs(auditData.logs || []);

      if (!statsRes.ok) {
        router.push("/admin/login");
        return;
      }

      setStats(await statsRes.json());
      const usersData = await usersRes.json();
      setUsers(usersData.users || []);
      const wdData = await wdRes.json();
      setWithdrawals(wdData.withdrawals || []);
      const kycData = await kycRes.json();
      setKycList(kycData.submissions || []);
    } catch {
      toast.error("Failed to load admin data");
    } finally {
      setLoading(false);
    }
  };

  const suspendUser = async (userId: string) => {
    setActionLoading(true);
    try {
      await fetch(`${API}/api/v1/admin/users/${userId}/suspend`, {
        method: "POST",
        headers,
      });
      toast.success("User suspended");
      fetchData();
    } catch {
      toast.error("Failed to suspend user");
    } finally {
      setActionLoading(false);
    }
  };

  const reactivateUser = async (userId: string) => {
    setActionLoading(true);
    try {
      await fetch(`${API}/api/v1/admin/users/${userId}/reactivate`, {
        method: "POST",
        headers,
      });
      toast.success("User reactivated");
      fetchData();
    } catch {
      toast.error("Failed to reactivate user");
    } finally {
      setActionLoading(false);
    }
  };

  const verifyUserEmail = async (userId: string) => {
    setActionLoading(true);
    try {
      await fetch(`${API}/api/v1/admin/users/${userId}/verify-email`, {
        method: "POST",
        headers,
      });
      toast.success("Email verified");
      fetchData();
    } catch {
      toast.error("Failed to verify email");
    } finally {
      setActionLoading(false);
    }
  };

  const approveKyc = async (userId: string) => {
    setActionLoading(true);
    try {
      await fetch(
        `${API}/api/v1/admin/kyc/${userId}/review?action=approve`,
        { method: "POST", headers }
      );
      toast.success("KYC approved");
      setSelectedKyc(null);
      fetchData();
    } catch {
      toast.error("Failed to approve KYC");
    } finally {
      setActionLoading(false);
    }
  };

  const rejectKyc = async (userId: string) => {
    if (!rejectReason.trim()) {
      toast.error("Please enter a rejection reason");
      return;
    }
    setActionLoading(true);
    try {
      await fetch(
        `${API}/api/v1/admin/kyc/${userId}/review?action=reject&reason=${encodeURIComponent(rejectReason)}`,
        { method: "POST", headers }
      );
      toast.success("KYC rejected");
      setSelectedKyc(null);
      setShowRejectModal(false);
      setRejectReason("");
      fetchData();
    } catch {
      toast.error("Failed to reject KYC");
    } finally {
      setActionLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("admin_key");
    router.push("/admin/login");
  };

  const formatMoney = (amount: number) =>
    `$${amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}`;

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
      case "approved":
        return "text-green-400 bg-green-950";
      case "processing":
      case "pending":
        return "text-yellow-400 bg-yellow-950";
      case "failed":
      case "rejected":
        return "text-red-400 bg-red-950";
      default:
        return "text-gray-400 bg-gray-800";
    }
  };

  const pendingKyc = kycList.filter((k) => k.status === "pending");
  const tabs = [
    { key: "overview", label: "Overview" },
    { key: "kyc", label: `KYC Review ${pendingKyc.length > 0 ? `(${pendingKyc.length})` : ""}` },
    { key: "users", label: "Users" },
    { key: "withdrawals", label: "Withdrawals" },
    { key: "audit", label: "Audit Log" },
  ];


  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 bg-purple-600 rounded-xl flex items-center justify-center mx-auto mb-4 animate-pulse">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <p className="text-gray-400">Loading admin data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white">

      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900 px-6 py-4">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-white">PayFlow Admin</h1>
              <p className="text-xs text-gray-400">
                Platform Management Console
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {pendingKyc.length > 0 && (
              <div className="flex items-center gap-2 px-3 py-1.5 bg-yellow-950 border border-yellow-800 rounded-lg">
                <AlertTriangle className="w-4 h-4 text-yellow-400" />
                <span className="text-xs text-yellow-400 font-medium">
                  {pendingKyc.length} KYC pending
                </span>
              </div>
            )}
            <button
              onClick={fetchData}
              className="flex items-center gap-2 px-3 py-2 text-sm text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </button>
            <button
              onClick={logout}
              className="flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-red-950 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">

        {/* Tabs */}
        <div className="flex gap-2 border-b border-gray-800 pb-4 flex-wrap">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeTab === tab.key
                  ? "bg-purple-600 text-white"
                  : "text-gray-400 hover:text-white hover:bg-gray-800"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Overview tab */}
        {activeTab === "overview" && stats && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  label: "Total Users",
                  value: stats.users.total.toLocaleString(),
                  sub: `${stats.users.new_today} new today`,
                  icon: Users,
                  color: "text-blue-400",
                  bg: "bg-blue-950",
                },
                {
                  label: "Total Volume",
                  value: formatMoney(stats.transactions.total_volume),
                  sub: `${formatMoney(stats.transactions.volume_30d)} last 30 days`,
                  icon: DollarSign,
                  color: "text-green-400",
                  bg: "bg-green-950",
                },
                {
                  label: "Total Revenue",
                  value: formatMoney(stats.revenue.total_revenue),
                  sub: "Fees + FX spreads",
                  icon: TrendingUp,
                  color: "text-purple-400",
                  bg: "bg-purple-950",
                },
                {
                  label: "Pending KYC",
                  value: pendingKyc.length.toString(),
                  sub: "Awaiting review",
                  icon: Shield,
                  color: "text-yellow-400",
                  bg: "bg-yellow-950",
                },
              ].map((metric, i) => (
                <div
                  key={i}
                  className="bg-gray-900 border border-gray-800 rounded-2xl p-5"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm text-gray-400">
                      {metric.label}
                    </span>
                    <div
                      className={`w-9 h-9 ${metric.bg} rounded-xl flex items-center justify-center`}
                    >
                      <metric.icon
                        className={`w-4 h-4 ${metric.color}`}
                      />
                    </div>
                  </div>
                  <p className="text-2xl font-bold text-white">
                    {metric.value}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">{metric.sub}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-4">
              {[
                {
                  label: "Processing",
                  value: stats.withdrawals.processing,
                  icon: Clock,
                  color: "text-yellow-400",
                },
                {
                  label: "Completed",
                  value: stats.withdrawals.completed,
                  icon: CheckCircle,
                  color: "text-green-400",
                },
                {
                  label: "Failed",
                  value: stats.withdrawals.failed,
                  icon: AlertTriangle,
                  color: "text-red-400",
                },
              ].map((s, i) => (
                <div
                  key={i}
                  className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex items-center gap-3"
                >
                  <s.icon className={`w-5 h-5 ${s.color}`} />
                  <div>
                    <p className="text-xs text-gray-400">{s.label}</p>
                    <p className="text-xl font-bold text-white">{s.value}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
              <h3 className="font-semibold text-white mb-4">
                Revenue Breakdown
              </h3>
              <div className="grid grid-cols-3 gap-4">
                {[
                  {
                    label: "Withdrawal Fees",
                    value: formatMoney(stats.revenue.total_fees),
                  },
                  {
                    label: "FX Spread Revenue",
                    value: formatMoney(stats.revenue.fx_revenue),
                  },
                  {
                    label: "Total Revenue",
                    value: formatMoney(stats.revenue.total_revenue),
                  },
                ].map((r, i) => (
                  <div
                    key={i}
                    className="text-center p-4 bg-gray-800 rounded-xl"
                  >
                    <p className="text-xs text-gray-400 mb-1">{r.label}</p>
                    <p className="text-xl font-bold text-purple-400">
                      {r.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* KYC Review tab */}
        {activeTab === "kyc" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-white">
                KYC Submissions ({kycList.length})
              </h3>
              {pendingKyc.length > 0 && (
                <span className="text-xs bg-yellow-950 text-yellow-400 border border-yellow-800 px-3 py-1 rounded-full">
                  {pendingKyc.length} pending review
                </span>
              )}
            </div>

            {kycList.length === 0 ? (
              <div className="bg-gray-900 border border-gray-800 rounded-2xl p-12 text-center">
                <FileText className="w-12 h-12 text-gray-700 mx-auto mb-3" />
                <p className="text-gray-500">No KYC submissions yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {kycList.map((kyc) => (
                  <div
                    key={kyc.kyc_id}
                    className="bg-gray-900 border border-gray-800 rounded-xl p-5"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-10 h-10 bg-purple-950 rounded-full flex items-center justify-center flex-shrink-0">
                            <span className="text-purple-400 font-bold text-sm">
                              {kyc.user_name?.charAt(0)?.toUpperCase()}
                            </span>
                          </div>
                          <div>
                            <p className="font-medium text-white">
                              {kyc.user_name}
                            </p>
                            <p className="text-xs text-gray-400">
                              {kyc.user_email}
                            </p>
                          </div>
                          <span
                            className={`ml-auto text-xs px-2 py-1 rounded-full ${getStatusColor(kyc.status)}`}
                          >
                            {kyc.status}
                          </span>
                        </div>

                        <div className="grid grid-cols-3 gap-3 mb-3">
                          <div>
                            <p className="text-xs text-gray-500">
                              Document Type
                            </p>
                            <p className="text-sm text-gray-300 capitalize">
                              {kyc.document_type?.replace(/_/g, " ")}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">
                              Document Number
                            </p>
                            <p className="text-sm text-gray-300 font-mono">
                              {kyc.document_number}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Country</p>
                            <p className="text-sm text-gray-300">
                              {kyc.document_country}
                            </p>
                          </div>
                        </div>

                        {kyc.submitted_at && (
                          <p className="text-xs text-gray-500 mb-3">
                            Submitted: {formatDate(kyc.submitted_at)}
                          </p>
                        )}

                        {kyc.rejection_reason && (
                          <div className="mb-3 p-3 bg-red-950 border border-red-800 rounded-lg">
                            <p className="text-xs text-red-400">
                              Rejection reason: {kyc.rejection_reason}
                            </p>
                          </div>
                        )}

                        {/* Document preview */}
                        {kyc.front_image_path && (
                          <div className="mb-3">
                            <p className="text-xs text-gray-500 mb-2">
                              Uploaded Document
                            </p>
                            {kyc.front_image_path
                              .toLowerCase()
                              .endsWith(".pdf") ? (
                              <a
                                href={`${API}/uploads/${kyc.front_image_path.replace("uploads/", "")}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-2 px-3 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm text-gray-300 transition-colors w-fit"
                              >
                                <FileText className="w-4 h-4" />
                                View PDF Document
                              </a>
                            ) : (
                              <div className="relative">
                                <img
                                  src={`${API}/uploads/${kyc.front_image_path.replace("uploads/", "")}`}
                                  alt="KYC Document"
                                  className="max-w-sm max-h-48 object-contain rounded-lg border border-gray-700"
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).style.display = "none";
                                  }}
                                />
                                <a
                                  href={`${API}/uploads/${kyc.front_image_path.replace("uploads/", "")}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="absolute top-2 right-2 p-1.5 bg-gray-900/80 hover:bg-gray-900 rounded-lg transition-colors"
                                >
                                  <Eye className="w-4 h-4 text-white" />
                                </a>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Action buttons — only for pending */}
                        {kyc.status === "pending" && (
                          <div className="flex gap-3 mt-3">
                            <button
                              onClick={() => approveKyc(kyc.user_id)}
                              disabled={actionLoading}
                              className="flex items-center gap-2 px-4 py-2 bg-green-700 hover:bg-green-600 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
                            >
                              <CheckCircle className="w-4 h-4" />
                              Approve KYC
                            </button>
                            <button
                              onClick={() => {
                                setSelectedKyc(kyc);
                                setShowRejectModal(true);
                              }}
                              disabled={actionLoading}
                              className="flex items-center gap-2 px-4 py-2 bg-red-900 hover:bg-red-800 text-red-300 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
                            >
                              <XCircle className="w-4 h-4" />
                              Reject
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Users tab */}
        {activeTab === "users" && (
          <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
            <div className="p-5 border-b border-gray-800">
              <h3 className="font-semibold text-white">
                All Users ({users.length})
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-800">
                    {[
                      "Name",
                      "Email",
                      "Country",
                      "Email ✓",
                      "KYC",
                      "Status",
                      "Joined",
                      "Actions",
                    ].map((h) => (
                      <th
                        key={h}
                        className="text-left text-xs font-medium text-gray-500 px-4 py-3"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {users.map((user) => (
                    <tr
                      key={user.id}
                      className="hover:bg-gray-800 transition-colors"
                    >
                      <td className="px-4 py-3 text-sm text-white font-medium">
                        {user.full_name}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-400">
                        {user.email}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-400">
                        {user.country || "—"}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`text-xs px-2 py-1 rounded-full ${
                            user.is_email_verified
                              ? "bg-green-950 text-green-400"
                              : "bg-gray-800 text-gray-400"
                          }`}
                        >
                          {user.is_email_verified ? "Yes" : "No"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`text-xs px-2 py-1 rounded-full ${
                            user.is_kyc_verified
                              ? "bg-green-950 text-green-400"
                              : "bg-yellow-950 text-yellow-400"
                          }`}
                        >
                          {user.is_kyc_verified ? "Verified" : "Pending"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`text-xs px-2 py-1 rounded-full ${
                            user.is_active
                              ? "bg-green-950 text-green-400"
                              : "bg-red-950 text-red-400"
                          }`}
                        >
                          {user.is_active ? "Active" : "Suspended"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-400">
                        {formatDate(user.created_at)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          {!user.is_email_verified && (
                            <button
                              onClick={() => verifyUserEmail(user.id)}
                              title="Verify email"
                              className="p-1.5 hover:bg-blue-950 text-blue-400 rounded-lg transition-colors"
                            >
                              <Mail className="w-4 h-4" />
                            </button>
                          )}
                          {!user.is_kyc_verified && (
                            <button
                              onClick={() => approveKyc(user.id)}
                              title="Approve KYC"
                              className="p-1.5 hover:bg-green-950 text-green-400 rounded-lg transition-colors"
                            >
                              <UserCheck className="w-4 h-4" />
                            </button>
                          )}
                          {user.is_active ? (
                            <button
                              onClick={() => suspendUser(user.id)}
                              title="Suspend user"
                              className="p-1.5 hover:bg-red-950 text-red-400 rounded-lg transition-colors"
                            >
                              <Ban className="w-4 h-4" />
                            </button>
                          ) : (
                            <button
                              onClick={() => reactivateUser(user.id)}
                              title="Reactivate user"
                              className="p-1.5 hover:bg-green-950 text-green-400 rounded-lg transition-colors"
                            >
                              <CheckCircle className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Withdrawals tab */}
        {activeTab === "withdrawals" && (
          <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
            <div className="p-5 border-b border-gray-800">
              <h3 className="font-semibold text-white">
                All Withdrawals ({withdrawals.length})
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-800">
                    {[
                      "Reference",
                      "Amount",
                      "Fee",
                      "Provider",
                      "Status",
                      "Country",
                      "Date",
                    ].map((h) => (
                      <th
                        key={h}
                        className="text-left text-xs font-medium text-gray-500 px-4 py-3"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {withdrawals.map((w) => (
                    <tr
                      key={w.id}
                      className="hover:bg-gray-800 transition-colors"
                    >
                      <td className="px-4 py-3 text-xs font-mono text-gray-300">
                        {w.reference}
                      </td>
                      <td className="px-4 py-3 text-sm font-medium text-white">
                        {formatMoney(w.amount)}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-400">
                        {formatMoney(w.fee)}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-400 capitalize">
                        {w.provider.replace(/_/g, " ")}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`text-xs px-2 py-1 rounded-full ${getStatusColor(w.status)}`}
                        >
                          {w.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-400">
                        {w.destination_country}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-400">
                        {formatDate(w.created_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
      
      {/* Audit Log tab */}
      {activeTab === "audit" && (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
          <div className="p-5 border-b border-gray-800">
            <h3 className="font-semibold text-white">
              Platform Audit Log ({auditLogs.length} recent events)
            </h3>
          </div>
          {auditLogs.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">No audit events yet</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-800">
              {auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-start gap-4 px-5 py-4 hover:bg-gray-800 transition-colors"
                >
                  {/* Risk level indicator */}
                  <div
                    className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${
                      log.risk_level === "critical"
                        ? "bg-red-500"
                        : log.risk_level === "high"
                        ? "bg-orange-500"
                        : log.risk_level === "medium"
                        ? "bg-yellow-500"
                        : "bg-green-500"
                    }`}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-medium text-white capitalize">
                        {log.action.replace(/_/g, " ")}
                      </span>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full ${
                          log.risk_level === "critical"
                            ? "bg-red-950 text-red-400"
                            : log.risk_level === "high"
                            ? "bg-orange-950 text-orange-400"
                            : log.risk_level === "medium"
                            ? "bg-yellow-950 text-yellow-400"
                            : "bg-green-950 text-green-400"
                        }`}
                      >
                        {log.risk_level}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 mt-1 flex-wrap">
                      {log.user_id && (
                        <span className="text-xs text-gray-500 font-mono">
                          User: {log.user_id.slice(0, 8)}...
                        </span>
                      )}
                      {log.ip_address && (
                        <span className="text-xs text-gray-500">
                          IP: {log.ip_address}
                        </span>
                      )}
                      {log.details && (
                        <span className="text-xs text-gray-600 truncate max-w-xs">
                          {log.details}
                        </span>
                      )}
                    </div>
                  </div>
                  <span className="text-xs text-gray-600 flex-shrink-0">
                    {log.created_at
                      ? new Date(log.created_at).toLocaleString("en-US", {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : ""}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Reject modal */}
      {showRejectModal && selectedKyc && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center px-4">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 w-full max-w-md">
            <h3 className="font-bold text-white mb-2">Reject KYC</h3>
            <p className="text-sm text-gray-400 mb-4">
              Rejecting KYC for{" "}
              <span className="text-white">{selectedKyc.user_name}</span>.
              Please provide a clear reason so the user can resubmit correctly.
            </p>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g. Document image is blurry. Please upload a clearer photo."
              rows={3}
              className="w-full px-4 py-3 rounded-xl border border-gray-700 bg-gray-800 text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500 text-sm mb-4 resize-none"
            />
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowRejectModal(false);
                  setRejectReason("");
                  setSelectedKyc(null);
                }}
                className="flex-1 py-2.5 border border-gray-700 text-gray-400 rounded-xl hover:bg-gray-800 transition-colors text-sm"
              >
                Cancel
              </button>
              <button
                onClick={() => rejectKyc(selectedKyc.user_id)}
                disabled={actionLoading || !rejectReason.trim()}
                className="flex-1 py-2.5 bg-red-700 hover:bg-red-600 text-white rounded-xl font-medium transition-colors disabled:opacity-50 text-sm"
              >
                {actionLoading ? "Rejecting..." : "Reject KYC"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}