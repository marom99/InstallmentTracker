import type { Installment } from "@shared/schema";

export const formatIDR = (amount: number): string => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
};

export const parseNumber = (value: string | number): number => {
  if (typeof value === "number") return value;
  if (!value) return 0;
  const cleaned = String(value).replace(/[^0-9.-]/g, "");
  const parsed = Number(cleaned);
  return isNaN(parsed) ? 0 : parsed;
};

export interface InstallmentMetrics {
  totalMonthly: number;
  totalRemaining: number;
  activeCount: number;
  completedCount: number;
  dueSoonCount: number;
  avgMonthsLeft: number;
  completionRate: number;
}

export const calculateInstallmentMetrics = (
  installments: Installment[]
): InstallmentMetrics => {
  const active = installments.filter(i => i.monthsPaid < i.totalMonths);
  const completed = installments.filter(i => i.monthsPaid >= i.totalMonths);
  
  const totalMonthly = active.reduce((sum, i) => sum + i.monthlyPayment, 0);
  const totalRemaining = active.reduce((sum, i) => {
    const monthsLeft = i.totalMonths - i.monthsPaid;
    return sum + (monthsLeft * i.monthlyPayment);
  }, 0);
  
  const dueSoonCount = active.filter(i => {
    const monthsLeft = i.totalMonths - i.monthsPaid;
    return monthsLeft === 1;
  }).length;
  
  const totalMonthsLeft = active.reduce((sum, i) => {
    return sum + (i.totalMonths - i.monthsPaid);
  }, 0);
  
  const avgMonthsLeft = active.length > 0 ? totalMonthsLeft / active.length : 0;
  const completionRate = installments.length > 0 ? (completed.length / installments.length) * 100 : 0;

  return {
    totalMonthly,
    totalRemaining,
    activeCount: active.length,
    completedCount: completed.length,
    dueSoonCount,
    avgMonthsLeft,
    completionRate,
  };
};

export const enrichInstallment = (installment: Installment) => {
  const monthsLeft = Math.max(0, installment.totalMonths - installment.monthsPaid);
  const isCompleted = installment.monthsPaid >= installment.totalMonths;
  const progress = (installment.monthsPaid / installment.totalMonths) * 100;
  const remainingBill = monthsLeft * installment.monthlyPayment;
  const isDueSoon = monthsLeft === 1;
  const currentInstallment = Math.min(installment.totalMonths, installment.monthsPaid + 1);
  
  return {
    ...installment,
    monthsLeft,
    isCompleted,
    progress,
    remainingBill,
    isDueSoon,
    currentInstallment,
  };
};

export const addMonths = (date: Date, months: number): Date => {
  const result = new Date(date);
  result.setMonth(result.getMonth() + months);
  return result;
};

export const formatMonth = (date: Date): string => {
  return date.toLocaleDateString("en-US", { month: "long", year: "numeric" });
};

export const generateCSV = (installments: Installment[]): string => {
  const headers = [
    "bank",
    "transaction", 
    "monthlyPayment",
    "monthsPaid",
    "totalMonths",
    "monthsLeft",
    "remainingBill",
    "note"
  ];
  
  const rows = installments.map(installment => {
    const enriched = enrichInstallment(installment);
    return [
      installment.bank,
      `"${installment.transaction.replace(/"/g, '""')}"`,
      installment.monthlyPayment,
      installment.monthsPaid,
      installment.totalMonths,
      enriched.monthsLeft,
      enriched.remainingBill,
      `"${(installment.note || "").replace(/"/g, '""')}"`
    ];
  });
  
  return [headers.join(","), ...rows.map(row => row.join(","))].join("\n");
};

export const downloadCSV = (content: string, filename: string = "installments.csv") => {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
