import type {
  AmortizationMonth,
  AmortizationYear,
  LoanPreset,
  LoanSummary,
  LoanType,
  PrepaymentConfig,
} from '../types';

export const MONTH_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
] as const;

export const LOAN_PRESETS: Record<LoanType, LoanPreset> = {
  home: {
    id: 'home',
    label: 'Home Loan',
    defaultAmount: 5000000,
    minAmount: 500000,
    maxAmount: 50000000,
    stepAmount: 100000,
    defaultRate: 8.5,
    minRate: 6.5,
    maxRate: 15,
    defaultTenureYears: 20,
    maxTenureYears: 30,
    quickAmounts: [
      { label: '₹25L', value: 2500000 },
      { label: '₹50L', value: 5000000 },
      { label: '₹75L', value: 7500000 },
      { label: '₹1Cr', value: 10000000 },
      { label: '₹2Cr', value: 20000000 },
    ],
    typicalFeePct: 0.5,
  },
  car: {
    id: 'car',
    label: 'Car Loan',
    defaultAmount: 1200000,
    minAmount: 100000,
    maxAmount: 10000000,
    stepAmount: 25000,
    defaultRate: 9.1,
    minRate: 7,
    maxRate: 16,
    defaultTenureYears: 5,
    maxTenureYears: 7,
    quickAmounts: [
      { label: '₹5L', value: 500000 },
      { label: '₹8L', value: 800000 },
      { label: '₹12L', value: 1200000 },
      { label: '₹20L', value: 2000000 },
      { label: '₹35L', value: 3500000 },
    ],
    typicalFeePct: 0.75,
  },
  personal: {
    id: 'personal',
    label: 'Personal Loan',
    defaultAmount: 500000,
    minAmount: 50000,
    maxAmount: 4000000,
    stepAmount: 10000,
    defaultRate: 11.5,
    minRate: 9,
    maxRate: 24,
    defaultTenureYears: 3,
    maxTenureYears: 7,
    quickAmounts: [
      { label: '₹2L', value: 200000 },
      { label: '₹5L', value: 500000 },
      { label: '₹10L', value: 1000000 },
      { label: '₹15L', value: 1500000 },
      { label: '₹25L', value: 2500000 },
    ],
    typicalFeePct: 1.5,
  },
  education: {
    id: 'education',
    label: 'Education Loan',
    defaultAmount: 1500000,
    minAmount: 100000,
    maxAmount: 15000000,
    stepAmount: 50000,
    defaultRate: 9.75,
    minRate: 7,
    maxRate: 15,
    defaultTenureYears: 10,
    maxTenureYears: 15,
    quickAmounts: [
      { label: '₹5L', value: 500000 },
      { label: '₹10L', value: 1000000 },
      { label: '₹15L', value: 1500000 },
      { label: '₹30L', value: 3000000 },
      { label: '₹50L', value: 5000000 },
    ],
    typicalFeePct: 1,
  },
};

export const EMPTY_PREPAYMENT: PrepaymentConfig = {
  extraMonthly: 0,
  annualLumpSum: 0,
  annualLumpMonth: 4, // April (typical Indian appraisal/bonus month)
  oneTimeLumpSum: 0,
  oneTimeMonthIndex: 12,
  annualStepUpPct: 0,
};

export function hasActivePrepayment(p: PrepaymentConfig): boolean {
  return (
    p.extraMonthly > 0 ||
    p.annualLumpSum > 0 ||
    p.oneTimeLumpSum > 0 ||
    p.annualStepUpPct > 0
  );
}

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const inrPlainFormatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 0,
});

export function formatINR(value: number): string {
  if (!Number.isFinite(value)) return '₹0';
  return inrFormatter.format(Math.round(value));
}

export function formatNumberIN(value: number): string {
  if (!Number.isFinite(value)) return '0';
  return inrPlainFormatter.format(Math.round(value));
}

export function formatCompactINR(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (abs >= 1e7) {
    const cr = abs / 1e7;
    return `${sign}₹${cr >= 10 ? cr.toFixed(1) : cr.toFixed(2).replace(/\.?0+$/, '')} Cr`;
  }
  if (abs >= 1e5) {
    const l = abs / 1e5;
    return `${sign}₹${l >= 10 ? l.toFixed(1) : l.toFixed(2).replace(/\.?0+$/, '')} L`;
  }
  if (abs >= 1e3) {
    return `${sign}₹${(abs / 1e3).toFixed(0)}k`;
  }
  return `${sign}₹${Math.round(abs)}`;
}

export function formatTenure(totalMonths: number): string {
  const clamped = Math.max(0, Math.round(totalMonths));
  const years = Math.floor(clamped / 12);
  const months = clamped % 12;
  if (years === 0) return `${months} mo`;
  if (months === 0) return `${years} ${years === 1 ? 'yr' : 'yrs'}`;
  return `${years} ${years === 1 ? 'yr' : 'yrs'} ${months} mo`;
}

export function calcBaseEmi(principal: number, annualRatePct: number, tenureMonths: number): number {
  if (principal <= 0 || tenureMonths <= 0) return 0;
  if (annualRatePct <= 0) return principal / tenureMonths;
  const r = annualRatePct / 12 / 100;
  const factor = Math.pow(1 + r, tenureMonths);
  return (principal * r * factor) / (factor - 1);
}

export function calcMaxPrincipalFromEmi(emi: number, annualRatePct: number, tenureMonths: number): number {
  if (emi <= 0 || tenureMonths <= 0) return 0;
  if (annualRatePct <= 0) return emi * tenureMonths;
  const r = annualRatePct / 12 / 100;
  const factor = Math.pow(1 + r, tenureMonths);
  return (emi * (factor - 1)) / (r * factor);
}

export function buildLoanSchedule(
  principal: number,
  annualRatePct: number,
  tenureMonths: number,
  startYear: number,
  startMonth: number,
  prepayment: PrepaymentConfig = EMPTY_PREPAYMENT
): LoanSummary {
  const safePrincipal = Math.max(0, principal);
  const safeMonths = Math.max(1, Math.min(600, Math.round(tenureMonths)));
  const monthlyRate = Math.max(0, annualRatePct) / 12 / 100;
  const baseEmi = calcBaseEmi(safePrincipal, annualRatePct, safeMonths);

  if (safePrincipal === 0) {
    return {
      baseEmi: 0,
      totalInterest: 0,
      totalPrepayment: 0,
      totalPayable: 0,
      monthsCount: 0,
      payoffDateLabel: `${MONTH_SHORT[startMonth]} ${startYear}`,
      monthlyRows: [],
      yearlyRows: [],
    };
  }

  const monthlyRows: AmortizationMonth[] = [];
  let balance = safePrincipal;
  let cumulativeInterest = 0;
  let cumulativePrincipal = 0;
  let totalPrepayment = 0;
  let currentEmi = baseEmi;

  // Hard cap to guard against floating-point leftovers
  const maxIter = safeMonths + 12;

  for (let i = 1; i <= maxIter && balance > 0.5; i++) {
    // Annual EMI step-up applied at start of each subsequent loan year (month 13, 25, ...)
    if (prepayment.annualStepUpPct > 0 && i > 1 && (i - 1) % 12 === 0) {
      currentEmi = currentEmi * (1 + prepayment.annualStepUpPct / 100);
    }

    const absMonth = startMonth + (i - 1);
    const calYear = startYear + Math.floor(absMonth / 12);
    const calMonth = ((absMonth % 12) + 12) % 12;
    const dateLabel = `${MONTH_SHORT[calMonth]} ${calYear}`;

    const interest = balance * monthlyRate;
    let principalFromEmi = currentEmi - interest;

    if (principalFromEmi < 0) principalFromEmi = 0;
    if (principalFromEmi > balance) {
      principalFromEmi = balance;
    }

    let extra = 0;
    if (prepayment.extraMonthly > 0) extra += prepayment.extraMonthly;
    if (prepayment.annualLumpSum > 0 && calMonth + 1 === prepayment.annualLumpMonth) {
      extra += prepayment.annualLumpSum;
    }
    if (prepayment.oneTimeLumpSum > 0 && i === Math.round(prepayment.oneTimeMonthIndex)) {
      extra += prepayment.oneTimeLumpSum;
    }

    const remainingAfterEmi = Math.max(0, balance - principalFromEmi);
    const appliedPrepay = Math.min(extra, remainingAfterEmi);

    const totalPrincipalReduction = principalFromEmi + appliedPrepay;
    const closingBalance = Math.max(0, balance - totalPrincipalReduction);

    cumulativeInterest += interest;
    cumulativePrincipal += totalPrincipalReduction;
    totalPrepayment += appliedPrepay;

    monthlyRows.push({
      monthIndex: i,
      year: calYear,
      month: calMonth,
      dateLabel,
      openingBalance: balance,
      emiScheduled: principalFromEmi + interest,
      principalPaid: principalFromEmi,
      interestPaid: interest,
      prepaymentPaid: appliedPrepay,
      totalPayment: principalFromEmi + interest + appliedPrepay,
      closingBalance,
      cumulativeInterest,
      cumulativePrincipal,
    });

    balance = closingBalance;
  }

  // Group into calendar years
  const yearMap = new Map<number, AmortizationYear>();
  for (const row of monthlyRows) {
    let bucket = yearMap.get(row.year);
    if (!bucket) {
      bucket = {
        year: row.year,
        openingBalance: row.openingBalance,
        principalPaid: 0,
        interestPaid: 0,
        prepaymentPaid: 0,
        totalPayment: 0,
        closingBalance: row.closingBalance,
        cumulativeInterest: row.cumulativeInterest,
        months: [],
      };
      yearMap.set(row.year, bucket);
    }
    bucket.principalPaid += row.principalPaid;
    bucket.interestPaid += row.interestPaid;
    bucket.prepaymentPaid += row.prepaymentPaid;
    bucket.totalPayment += row.totalPayment;
    bucket.closingBalance = row.closingBalance;
    bucket.cumulativeInterest = row.cumulativeInterest;
    bucket.months.push(row);
  }

  const yearlyRows = Array.from(yearMap.values());
  const lastRow = monthlyRows[monthlyRows.length - 1];

  return {
    baseEmi,
    totalInterest: cumulativeInterest,
    totalPrepayment,
    totalPayable: safePrincipal + cumulativeInterest,
    monthsCount: monthlyRows.length,
    payoffDateLabel: lastRow ? lastRow.dateLabel : `${MONTH_SHORT[startMonth]} ${startYear}`,
    monthlyRows,
    yearlyRows,
  };
}

export function exportScheduleCsv(rows: AmortizationMonth[], filename: string): void {
  const header = [
    'Month #',
    'Date',
    'Opening Balance (INR)',
    'Principal (INR)',
    'Interest (INR)',
    'Prepayment (INR)',
    'Total Payment (INR)',
    'Closing Balance (INR)',
  ].join(',');

  const lines = rows.map((r) =>
    [
      r.monthIndex,
      `"${r.dateLabel}"`,
      Math.round(r.openingBalance),
      Math.round(r.principalPaid),
      Math.round(r.interestPaid),
      Math.round(r.prepaymentPaid),
      Math.round(r.totalPayment),
      Math.round(r.closingBalance),
    ].join(',')
  );

  const csvContent = [header, ...lines].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
