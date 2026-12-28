import { useState } from 'react';
import { ArrowUpRight, CheckCircle2, AlertTriangle, AlertOctagon } from 'lucide-react';
import {
  calcMaxPrincipalFromEmi,
  formatCompactINR,
  formatINR,
  formatNumberIN,
} from '../lib/loanMath';

interface AffordabilitySectionProps {
  currentEmi: number;
  annualRate: number;
  tenureMonths: number;
  onApplySafeLoan: (amount: number) => void;
}

export function AffordabilitySection({
  currentEmi,
  annualRate,
  tenureMonths,
  onApplySafeLoan,
}: AffordabilitySectionProps) {
  const [monthlyIncome, setMonthlyIncome] = useState(150000);
  const [existingEmis, setExistingEmis] = useState(12000);
  const [monthlyExpenses, setMonthlyExpenses] = useState(45000);

  const totalEmis = existingEmis + currentEmi;
  const foirPct = monthlyIncome > 0 ? (totalEmis / monthlyIncome) * 100 : 100;
  const safeEmiCeilingTotal = monthlyIncome * 0.4;
  const availableSafeEmi = Math.max(0, safeEmiCeilingTotal - existingEmis);
  const stretchEmiCeiling = Math.max(0, monthlyIncome * 0.5 - existingEmis);
  const surplusAfterAll = monthlyIncome - totalEmis - monthlyExpenses;

  const maxSafeLoan = calcMaxPrincipalFromEmi(availableSafeEmi, annualRate, tenureMonths);
  const roundedSafeLoan = Math.max(0, Math.floor(maxSafeLoan / 10000) * 10000);

  const verdict =
    foirPct <= 35
      ? {
          label: 'Comfortable',
          detail: 'All EMIs stay within 35% of take-home income, leaving healthy room for savings and goals.',
          textClass: 'text-[#0B6E4F]',
          bgClass: 'bg-[#EBF5F1]',
          borderClass: 'border-[#BFE0D4]',
          barColor: '#0B6E4F',
          Icon: CheckCircle2,
        }
      : foirPct <= 45
      ? {
          label: 'Manageable',
          detail: 'EMIs sit between 35% and 45% of income. Keep a 6-month emergency fund before committing.',
          textClass: 'text-[#9A5B06]',
          bgClass: 'bg-[#FEF7EC]',
          borderClass: 'border-[#F3D7AB]',
          barColor: '#C26D1F',
          Icon: AlertTriangle,
        }
      : {
          label: 'Stretched',
          detail: 'Total EMIs exceed 45% of take-home pay. Consider a smaller loan, longer tenure, or higher down payment.',
          textClass: 'text-[#B42318]',
          bgClass: 'bg-[#FEF3F2]',
          borderClass: 'border-[#F5C5C0]',
          barColor: '#B42318',
          Icon: AlertOctagon,
        };

  const VerdictIcon = verdict.Icon;
  const barPercent = Math.min(100, Math.max(0, foirPct));
  const existingShare = monthlyIncome > 0 ? Math.min(100, (existingEmis / monthlyIncome) * 100) : 0;
  const newEmiShare = Math.max(0, Math.min(100 - existingShare, barPercent - existingShare));

  return (
    <section id="affordability" className="scroll-mt-24 pt-14 pb-12 border-t border-[#E1E6EB]">
      <div className="mb-6 max-w-2xl">
        <h2 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#0E1726]">
          Check if this is the right EMI for your income
        </h2>
        <p className="mt-1.5 text-sm sm:text-base text-[#475467]">
          Most Indian lenders cap total monthly EMIs at 40–50% of net take-home pay. Test how this loan fits alongside your existing commitments.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Inputs */}
        <div className="lg:col-span-5 bg-white border border-[#E1E6EB] rounded-xl p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="space-y-5">
            <label className="block">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-sm font-medium text-[#0E1726]">Net monthly take-home income</span>
                <span className="text-xs font-mono text-[#667085]">{formatCompactINR(monthlyIncome)}</span>
              </div>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-mono text-[#667085]">₹</span>
                <input
                  type="number"
                  min={10000}
                  step={5000}
                  value={monthlyIncome}
                  onChange={(e) => setMonthlyIncome(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full pl-7 pr-3 py-2.5 text-sm font-mono tabular-nums text-[#0E1726] bg-[#FAFBFB] border border-[#D0D7DE] rounded-lg focus:outline-none focus:border-[#0B6E4F] focus:bg-white transition-colors"
                />
              </div>
              <input
                type="range"
                min={25000}
                max={1000000}
                step={5000}
                value={Math.min(1000000, monthlyIncome)}
                onChange={(e) => setMonthlyIncome(Number(e.target.value))}
                aria-label="Net monthly income slider"
                className="sahi-slider mt-2.5"
                style={{
                  background: `linear-gradient(to right, #0B6E4F ${((Math.min(1000000, monthlyIncome) - 25000) / (1000000 - 25000)) * 100}%, #E1E6EB 0%)`,
                }}
              />
            </label>

            <label className="block">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-sm font-medium text-[#0E1726]">Existing monthly EMIs</span>
                <span className="text-xs font-mono text-[#667085]">{formatINR(existingEmis)}</span>
              </div>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-mono text-[#667085]">₹</span>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  value={existingEmis}
                  onChange={(e) => setExistingEmis(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full pl-7 pr-3 py-2.5 text-sm font-mono tabular-nums text-[#0E1726] bg-[#FAFBFB] border border-[#D0D7DE] rounded-lg focus:outline-none focus:border-[#0B6E4F] focus:bg-white transition-colors"
                />
              </div>
            </label>

            <label className="block">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-sm font-medium text-[#0E1726]">Essential living expenses</span>
                <span className="text-xs font-mono text-[#667085]">{formatINR(monthlyExpenses)}</span>
              </div>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-mono text-[#667085]">₹</span>
                <input
                  type="number"
                  min={0}
                  step={2000}
                  value={monthlyExpenses}
                  onChange={(e) => setMonthlyExpenses(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full pl-7 pr-3 py-2.5 text-sm font-mono tabular-nums text-[#0E1726] bg-[#FAFBFB] border border-[#D0D7DE] rounded-lg focus:outline-none focus:border-[#0B6E4F] focus:bg-white transition-colors"
                />
              </div>
            </label>
          </div>

          <p className="text-xs text-[#667085] pt-3 border-t border-[#EEF1F4]">
            Current calculator EMI of <span className="font-mono font-medium text-[#0E1726]">{formatINR(currentEmi)}</span> is included automatically.
          </p>
        </div>

        {/* Verdict & Safe Ceiling */}
        <div className="lg:col-span-7 bg-white border border-[#E1E6EB] rounded-xl p-5 sm:p-6 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div className={`flex items-start gap-3 p-4 rounded-lg border ${verdict.bgClass} ${verdict.borderClass}`}>
              <VerdictIcon className={`w-5 h-5 mt-0.5 shrink-0 ${verdict.textClass}`} aria-hidden="true" />
              <div className="min-w-0">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <span className={`text-sm font-semibold ${verdict.textClass}`}>
                    {verdict.label} ratio
                  </span>
                  <span className="text-sm font-mono tabular-nums font-semibold text-[#0E1726]">
                    {foirPct.toFixed(1)}% of take-home income
                  </span>
                </div>
                <p className="mt-1 text-sm text-[#344054]">{verdict.detail}</p>
              </div>
            </div>

            {/* Horizontal Income Allocation Bar */}
            <div>
              <div className="flex items-center justify-between text-xs text-[#475467] mb-2">
                <span>Monthly EMI load vs. take-home pay</span>
                <span className="font-mono tabular-nums">
                  {formatINR(totalEmis)} / {formatINR(monthlyIncome)}
                </span>
              </div>
              <div className="relative h-3.5 w-full bg-[#EEF1F4] rounded-full overflow-hidden">
                <div
                  className="absolute top-0 bottom-0 left-0 bg-[#667085] transition-all duration-200"
                  style={{ width: `${existingShare}%` }}
                  title="Existing EMIs"
                />
                <div
                  className="absolute top-0 bottom-0 transition-all duration-200"
                  style={{
                    left: `${existingShare}%`,
                    width: `${newEmiShare}%`,
                    backgroundColor: verdict.barColor,
                  }}
                  title="New Loan EMI"
                />
                {/* 40% safe threshold line */}
                <div
                  className="absolute top-0 bottom-0 w-0.5 bg-[#0E1726]/45"
                  style={{ left: '40%' }}
                  aria-hidden="true"
                />
              </div>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#667085]">
                <div className="flex items-center gap-4">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-[#667085]" aria-hidden="true" />
                    Existing ({formatCompactINR(existingEmis)})
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-sm"
                      style={{ backgroundColor: verdict.barColor }}
                      aria-hidden="true"
                    />
                    This loan ({formatCompactINR(currentEmi)})
                  </span>
                </div>
                <span className="font-mono">40% recommended guide</span>
              </div>
            </div>

            {/* Key readouts grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-4 border-t border-[#E1E6EB]">
              <div>
                <div className="text-xs text-[#667085]">Safe new EMI (40% rule)</div>
                <div className="mt-1 text-lg font-semibold font-mono tabular-nums text-[#0E1726]">
                  {formatINR(availableSafeEmi)}
                </div>
                <div className="text-xs text-[#667085] mt-0.5">
                  Max 50%: <span className="font-mono tabular-nums">{formatINR(stretchEmiCeiling)}</span>
                </div>
              </div>

              <div>
                <div className="text-xs text-[#667085]">Monthly surplus left</div>
                <div
                  className={`mt-1 text-lg font-semibold font-mono tabular-nums ${
                    surplusAfterAll < 0 ? 'text-[#B42318]' : 'text-[#0E1726]'
                  }`}
                >
                  {formatINR(surplusAfterAll)}
                </div>
                <div className="text-xs text-[#667085] mt-0.5">
                  After EMIs &amp; expenses
                </div>
              </div>

              <div>
                <div className="text-xs text-[#667085]">Recommended max loan</div>
                <div className="mt-1 text-lg font-semibold font-mono tabular-nums text-[#0B6E4F]">
                  {formatCompactINR(roundedSafeLoan)}
                </div>
                <div className="text-xs font-mono tabular-nums text-[#667085] mt-0.5">
                  ₹{formatNumberIN(roundedSafeLoan)}
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#EEF1F4] flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-[#667085]">
              At <span className="font-mono">{annualRate.toFixed(2)}%</span> for{' '}
              <span className="font-mono">{(tenureMonths / 12).toFixed(tenureMonths % 12 === 0 ? 0 : 1)} yrs</span>
            </span>

            {roundedSafeLoan > 0 && (
              <button
                type="button"
                onClick={() => {
                  onApplySafeLoan(roundedSafeLoan);
                  document.getElementById('calculator')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-[#0B6E4F] bg-[#EBF5F1] hover:bg-[#DCEEE7] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B6E4F]"
              >
                <span>Apply recommended loan</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
