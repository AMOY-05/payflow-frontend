import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(
  amount: string | number,
  currency: string = "USD"
): string {
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency,
    minimumFractionDigits: 2,
  }).format(num);
}

export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function getStatusColor(status: string): string {
  switch (status.toLowerCase()) {
    case "completed":
    case "success":
      return "text-green-600 bg-green-50 dark:text-green-400 dark:bg-green-950";
    case "processing":
    case "pending":
      return "text-yellow-600 bg-yellow-50 dark:text-yellow-400 dark:bg-yellow-950";
    case "failed":
    case "cancelled":
      return "text-red-600 bg-red-50 dark:text-red-400 dark:bg-red-950";
    default:
      return "text-gray-600 bg-gray-50 dark:text-gray-400 dark:bg-gray-900";
  }
}

export function getProviderColor(provider: string): string {
  const colors: Record<string, string> = {
    grey: "bg-blue-500",
    flutterwave: "bg-orange-500",
    chipper_cash: "bg-green-500",
    lemfi: "bg-purple-500",
    wise: "bg-teal-500",
    wire: "bg-gray-500",
    ach: "bg-indigo-500",
    payoneer: "bg-red-500",
  };
  return colors[provider] || "bg-purple-500";
}