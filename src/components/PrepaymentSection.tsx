import { RotateCcw } from 'lucide-react';
import type { LoanSummary, PrepaymentConfig } from '../types';
import {
  EMPTY_PREPAYMENT,
  MONTH_SHORT,
  formatCompactINR,
  formatINR,
  formatTenure,
} from '../lib/loanMath';
import { BalanceComparisonChart } from './Charts';

interface PrepaymentSectionProps {
  principal: number;
  tenureMonths: number;
  prepayment: PrepaymentConfig;
  onChange: (next: PrepaymentConfig) => void;
  baseSummary: LoanSummary;
  prepaySummary: LoanSummary;
  hasPrepay: boolean;
}

export function PrepaymentSection({
  principal,
  tenureMonths,
  prepayment,
  onChange,
  baseSummary,
  prepaySummary,
  hasPrepay,
}: PrepaymentSectionProps) {
  const interestSaved = Math.max(0, baseSummary.totalInterest - prepaySummary.totalInterest);
  const monthsSaved = Math.max(0, baseSummary.monthsCount - prepaySummary.monthsCount);

  const update = <K extends keyof PrepaymentConfig>(key: K, value: PrepaymentConfig[K]) => {
    onChange({ ...prepayment, [key]: value });
  };

  return (
    <section id="prepayment" className="scroll-mt-24 pt-14 pb-12 border-t border-[#E1E6EB]">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div className="max-w-2xl">
          <h2 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#0E1726]">
            Simulate prepayments &amp; annual step-up
          </h2>
          <p className="mt-1.5 text-sm sm:text-base text-[#475467]">
            Extra payments go directly toward reducing principal, compounding interest savings across every remaining month.
          </p>
        </div>

        {hasPrepay && (
          <button
            type="button"
            onClick={() => onChange(EMPTY_PREPAYMENT)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-[#475467] bg-white border border-[#D0D7DE] hover:text-[#0E1726] hover:border-[#98A2B3] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Reset extras</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Controls */}
        <div className="lg:col-span-5 bg-white border border-[#E1E6EB] rounded-xl p-5 sm:p-6 space-y-5">
          <label className="block">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-sm font-medium text-[#0E1726]">Extra monthly payment</span>
              <span className="text-xs font-mono text-[#0B6E4F]">
                {prepayment.extraMonthly > 0 ? `+${formatINR(prepayment.extraMonthly)}/mo` : 'Off'}
              </span>
            </div>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-mono text-[#667085]">₹</span>
              <input
                type="number"
                min={0}
                step={1000}
                value={prepayment.extraMonthly}
                onChange={(e) => update('extraMonthly', Math.max(0, Number(e.target.value) || 0))}
                className="w-full pl-7 pr-3 py-2.5 text-sm font-mono tabular-nums text-[#0E1726] bg-[#FAFBFB] border border-[#D0D7DE] rounded-lg focus:outline-none focus:border-[#0B6E4F] focus:bg-white transition-colors"
              />
            </div>
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block sm:col-span-2">
              <span className="block text-sm font-medium text-[#0E1726] mb-1.5">Annual extra lump sum</span>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-mono text-[#667085]">₹</span>
                <input
                  type="number"
                  min={0}
                  step={10000}
                  value={prepayment.annualLumpSum}
                  onChange={(e) => update('annualLumpSum', Math.max(0, Number(e.target.value) || 0))}
                  className="w-full pl-7 pr-3 py-2.5 text-sm font-mono tabular-nums text-[#0E1726] bg-[#FAFBFB] border border-[#D0D7DE] rounded-lg focus:outline-none focus:border-[#0B6E4F] focus:bg-white transition-colors"
                />
              </div>
            </label>
            <label className="block">
              <span className="block text-sm font-medium text-[#0E1726] mb-1.5">Paid in</span>
              <select
                value={prepayment.annualLumpMonth}
                onChange={(e) => update('annualLumpMonth', Number(e.target.value))}
                className="w-full px-3 py-2.5 text-sm bg-[#FAFBFB] border border-[#D0D7DE] rounded-lg text-[#0E1726] focus:outline-none focus:border-[#0B6E4F] focus:bg-white"
              >
                {MONTH_SHORT.map((m, idx) => (
                  <option key={m} value={idx + 1}>
                    {m}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block sm:col-span-2">
              <span className="block text-sm font-medium text-[#0E1726] mb-1.5">One-time lump sum</span>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-mono text-[#667085]">₹</span>
                <input
                  type="number"
                  min={0}
                  step={25000}
                  value={prepayment.oneTimeLumpSum}
                  onChange={(e) => update('oneTimeLumpSum', Math.max(0, Number(e.target.value) || 0))}
                  className="w-full pl-7 pr-3 py-2.5 text-sm font-mono tabular-nums text-[#0E1726] bg-[#FAFBFB] border border-[#D0D7DE] rounded-lg focus:outline-none focus:border-[#0B6E4F] focus:bg-white transition-colors"
                />
              </div>
            </label>
            <label className="block">
              <span className="block text-sm font-medium text-[#0E1726] mb-1.5">Month #</span>
              <input
                type="number"
                min={1}
                max={tenureMonths}
                value={prepayment.oneTimeMonthIndex}
                onChange={(e) =>
                  update(
                    'oneTimeMonthIndex',
                    Math.max(1, Math.min(tenureMonths, Number(e.target.value) || 1))
                  )
                }
                className="w-full px-3 py-2.5 text-sm font-mono tabular-nums text-[#0E1726] bg-[#FAFBFB] border border-[#D0D7DE] rounded-lg focus:outline-none focus:border-[#0B6E4F] focus:bg-white transition-colors"
              />
            </label>
          </div>

          <label className="block pt-1">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-sm font-medium text-[#0E1726]">Annual EMI step-up</span>
              <span className="text-xs font-mono tabular-nums text-[#0B6E4F]">
                {prepayment.annualStepUpPct > 0 ? `${prepayment.annualStepUpPct}% / yr` : '0%'}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={20}
              step={1}
              value={prepayment.annualStepUpPct}
              onChange={(e) => update('annualStepUpPct', Number(e.target.value))}
              aria-label="Annual EMI step-up percentage"
              className="sahi-slider"
              style={{
                background: `linear-gradient(to right, #0B6E4F ${(prepayment.annualStepUpPct / 20) * 100}%, #E1E6EB 0%)`,
              }}
            />
            <div className="mt-1.5 flex justify-between text-[11px] font-mono text-[#667085]">
              <span>0%</span>
              <span>5%</span>
              <span>10%</span>
              <span>15%</span>
              <span>20%</span>
            </div>
          </label>

          {/* Quick strategies */}
          <div className="pt-4 border-t border-[#EEF1F4]">
            <div className="text-xs text-[#667085] mb-2">Quick scenarios</div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...prepayment,
                    extraMonthly: Math.round(baseSummary.baseEmi * 0.1 / 500) * 500,
                  })
                }
                className="px-3 py-1.5 text-xs font-medium text-[#0E1726] bg-[#F0F3F5] hover:bg-[#E1E6EB] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                +10% EMI monthly
              </button>
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...prepayment,
                    annualLumpSum: Math.round(baseSummary.baseEmi / 1000) * 1000,
                  })
                }
                className="px-3 py-1.5 text-xs font-medium text-[#0E1726] bg-[#F0F3F5] hover:bg-[#E1E6EB] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                1 extra EMI / yr
              </button>
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...prepayment,
                    annualStepUpPct: 5,
                  })
                }
                className="px-3 py-1.5 text-xs font-medium text-[#0E1726] bg-[#F0F3F5] hover:bg-[#E1E6EB] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                5% yearly step-up
              </button>
            </div>
          </div>
        </div>

        {/* Impact Summary & Chart */}
        <div className="lg:col-span-7 bg-white border border-[#E1E6EB] rounded-xl p-5 sm:p-6 flex flex-col justify-between gap-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pb-5 border-b border-[#E1E6EB]">
            <div>
              <div className="text-xs text-[#667085]">Interest saved</div>
              <div className={`mt-1 text-2xl font-bold font-mono tabular-nums ${interestSaved > 0 ? 'text-[#0B6E4F]' : 'text-[#0E1726]'}`}>
                {formatCompactINR(interestSaved)}
              </div>
              <div className="text-xs font-mono tabular-nums text-[#667085] mt-0.5">
                {formatINR(interestSaved)}
              </div>
            </div>

            <div>
              <div className="text-xs text-[#667085]">Tenure reduced by</div>
              <div className={`mt-1 text-2xl font-bold font-mono tabular-nums ${monthsSaved > 0 ? 'text-[#0B6E4F]' : 'text-[#0E1726]'}`}>
                {monthsSaved > 0 ? formatTenure(monthsSaved) : '0 mo'}
              </div>
              <div className="text-xs text-[#667085] mt-0.5">
                {hasPrepay
                  ? `From ${formatTenure(baseSummary.monthsCount)} to ${formatTenure(prepaySummary.monthsCount)}`
                  : 'Add an extra payment'}
              </div>
            </div>

            <div>
              <div className="text-xs text-[#667085]">New debt-free date</div>
              <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-[#0E1726]">
                {prepaySummary.payoffDateLabel}
              </div>
              <div className="text-xs text-[#667085] mt-0.5">
                Original: <span className="font-mono">{baseSummary.payoffDateLabel}</span>
              </div>
            </div>
          </div>

          <BalanceComparisonChart
            principal={principal}
            baseYearly={baseSummary.yearlyRows}
            prepayYearly={prepaySummary.yearlyRows}
            hasPrepay={hasPrepay}
          />
        </div>
      </div>
    </section>
  );
}
