export type LoanType = 'home' | 'car' | 'personal' | 'education';

export type TenureUnit = 'years' | 'months';

export interface LoanPreset {
  id: LoanType;
  label: string;
  defaultAmount: number;
  minAmount: number;
  maxAmount: number;
  stepAmount: number;
  defaultRate: number;
  minRate: number;
  maxRate: number;
  defaultTenureYears: number;
  maxTenureYears: number;
  quickAmounts: { label: string; value: number }[];
  typicalFeePct: number;
}

export interface PrepaymentConfig {
  extraMonthly: number;
  annualLumpSum: number;
  annualLumpMonth: number; // 1 = Jan ... 12 = Dec
  oneTimeLumpSum: number;
  oneTimeMonthIndex: number; // 1-based loan month
  annualStepUpPct: number;
}

export interface AmortizationMonth {
  monthIndex: number;
  year: number;
  month: number; // 0-indexed (0 = Jan, 11 = Dec)
  dateLabel: string;
  openingBalance: number;
  emiScheduled: number;
  principalPaid: number;
  interestPaid: number;
  prepaymentPaid: number;
  totalPayment: number;
  closingBalance: number;
  cumulativeInterest: number;
  cumulativePrincipal: number;
}

export interface AmortizationYear {
  year: number;
  openingBalance: number;
  principalPaid: number;
  interestPaid: number;
  prepaymentPaid: number;
  totalPayment: number;
  closingBalance: number;
  cumulativeInterest: number;
  months: AmortizationMonth[];
}

export interface LoanSummary {
  baseEmi: number;
  totalInterest: number;
  totalPrepayment: number;
  totalPayable: number;
  monthsCount: number;
  payoffDateLabel: string;
  monthlyRows: AmortizationMonth[];
  yearlyRows: AmortizationYear[];
}

export interface LoanOffer {
  id: string;
  name: string;
  amount: number;
  rate: number;
  tenureYears: number;
  feeType: 'percent' | 'flat';
  feeValue: number;
}

export interface SavedPlan {
  id: string;
  name: string;
  loanType: LoanType;
  amount: number;
  rate: number;
  tenureMonths: number;
  startYear: number;
  startMonth: number;
  prepayment: PrepaymentConfig;
  baseEmi: number;
  totalInterest: number;
  savedAt: string;
}
