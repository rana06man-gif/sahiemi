import { useEffect, useMemo, useState } from 'react';
import { Bookmark, Check, Download } from 'lucide-react';
import type { LoanType, PrepaymentConfig, SavedPlan, TenureUnit } from './types';
import {
  EMPTY_PREPAYMENT,
  LOAN_PRESETS,
  MONTH_SHORT,
  buildLoanSchedule,
  exportScheduleCsv,
  formatCompactINR,
  formatINR,
  formatTenure,
  hasActivePrepayment,
} from './lib/loanMath';
import { Header } from './components/Header';
import { PrincipalInterestDonut } from './components/Charts';
import { AffordabilitySection } from './components/AffordabilitySection';
import { PrepaymentSection } from './components/PrepaymentSection';
import { CompareSection } from './components/CompareSection';
import { AmortizationTable } from './components/AmortizationTable';
import { SavedPlansDrawer } from './components/SavedPlansDrawer';

const STORAGE_KEY = 'sahiemi_saved_plans_v1';

function loadSavedPlans(): SavedPlan[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const now = new Date();
  const [loanType, setLoanType] = useState<LoanType>('home');
  const [amount, setAmount] = useState<number>(LOAN_PRESETS.home.defaultAmount);
  const [rate, setRate] = useState<number>(LOAN_PRESETS.home.defaultRate);
  const [tenureMonths, setTenureMonths] = useState<number>(LOAN_PRESETS.home.defaultTenureYears * 12);
  const [tenureUnit, setTenureUnit] = useState<TenureUnit>('years');
  const [startMonth, setStartMonth] = useState<number>(now.getMonth());
  const [startYear, setStartYear] = useState<number>(now.getFullYear());
  const [prepayment, setPrepayment] = useState<PrepaymentConfig>(EMPTY_PREPAYMENT);

  const [savedPlans, setSavedPlans] = useState<SavedPlan[]>(() => loadSavedPlans());
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(savedPlans));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [savedPlans]);

  const preset = LOAN_PRESETS[loanType];
  const isPrepayActive = hasActivePrepayment(prepayment);

  const baseSummary = useMemo(
    () => buildLoanSchedule(amount, rate, tenureMonths, startYear, startMonth, EMPTY_PREPAYMENT),
    [amount, rate, tenureMonths, startYear, startMonth]
  );

  const prepaySummary = useMemo(
    () =>
      isPrepayActive
        ? buildLoanSchedule(amount, rate, tenureMonths, startYear, startMonth, prepayment)
        : baseSummary,
    [amount, rate, tenureMonths, startYear, startMonth, prepayment, isPrepayActive, baseSummary]
  );

  const activeSummary = isPrepayActive ? prepaySummary : baseSummary;
  const interestSaved = Math.max(0, baseSummary.totalInterest - prepaySummary.totalInterest);
  const monthsSaved = Math.max(0, baseSummary.monthsCount - prepaySummary.monthsCount);

  const handleSelectLoanType = (nextType: LoanType) => {
    const nextPreset = LOAN_PRESETS[nextType];
    setLoanType(nextType);
    setAmount(nextPreset.defaultAmount);
    setRate(nextPreset.defaultRate);
    setTenureMonths(nextPreset.defaultTenureYears * 12);
    setPrepayment(EMPTY_PREPAYMENT);
  };

  const displayedTenureValue =
    tenureUnit === 'years'
      ? Number((tenureMonths / 12).toFixed(tenureMonths % 12 === 0 ? 0 : 1))
      : tenureMonths;

  const handleTenureChange = (rawVal: number) => {
    if (!Number.isFinite(rawVal) || rawVal <= 0) return;
    const months = tenureUnit === 'years' ? Math.round(rawVal * 12) : Math.round(rawVal);
    setTenureMonths(Math.max(1, Math.min(preset.maxTenureYears * 12, months)));
  };

  const handleSavePlan = (customName?: string) => {
    const label =
      customName?.trim() ||
      `${preset.label} · ${formatCompactINR(amount)} @ ${rate.toFixed(2)}%`;

    const newPlan: SavedPlan = {
      id: `plan-${Date.now()}`,
      name: label,
      loanType,
      amount,
      rate,
      tenureMonths,
      startYear,
      startMonth,
      prepayment: { ...prepayment },
      baseEmi: baseSummary.baseEmi,
      totalInterest: activeSummary.totalInterest,
      savedAt: `${MONTH_SHORT[new Date().getMonth()]} ${new Date().getDate()}`,
    };

    setSavedPlans((prev) => [newPlan, ...prev]);
    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 1800);
  };

  const handleLoadPlan = (plan: SavedPlan) => {
    setLoanType(plan.loanType);
    setAmount(plan.amount);
    setRate(plan.rate);
    setTenureMonths(plan.tenureMonths);
    setStartYear(plan.startYear);
    setStartMonth(plan.startMonth);
    setPrepayment(plan.prepayment);
    document.getElementById('calculator')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDeletePlan = (id: string) => {
    setSavedPlans((prev) => prev.filter((p) => p.id !== id));
  };

  const handleHeroCsvExport = () => {
    const slug = preset.label.toLowerCase().replace(/\s+/g, '-');
    exportScheduleCsv(activeSummary.monthlyRows, `sahiemi-${slug}-schedule.csv`);
  };

  const amountProgress = Math.min(
    100,
    Math.max(0, ((amount - preset.minAmount) / (preset.maxAmount - preset.minAmount)) * 100)
  );
  const rateProgress = Math.min(
    100,
    Math.max(0, ((rate - preset.minRate) / (preset.maxRate - preset.minRate)) * 100)
  );
  const tenureProgress = Math.min(
    100,
    Math.max(0, ((tenureMonths - 6) / (preset.maxTenureYears * 12 - 6)) * 100)
  );

  const interestToPrincipal = amount > 0 ? activeSummary.totalInterest / amount : 0;

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8F9] text-[#0E1726]">
      <Header
        savedCount={savedPlans.length}
        onOpenSaved={() => setDrawerOpen(true)}
      />

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero & Calculator */}
        <section id="calculator" className="scroll-mt-24 pt-8 sm:pt-11 pb-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-7">
            <div className="max-w-2xl">
              <h1
                className="text-[clamp(2rem,3.6vw,2.9rem)] font-bold tracking-[-0.025em] leading-[1.12] text-[#0E1726]"
                style={{ textWrap: 'balance' }}
              >
                Find the right EMI before you sign a loan.
              </h1>
              <p className="mt-3 text-base text-[#475467] leading-relaxed max-w-xl">
                Calculate accurate monthly payments in Indian rupees, check how much fits your take-home salary, and plan prepayments to cut years of interest.
              </p>
            </div>

            {/* Interactive Loan Type Tabs */}
            <div
              className="inline-flex flex-wrap sm:flex-nowrap items-center gap-1 p-1 bg-[#EBF0F4] rounded-lg self-start lg:self-end"
              role="tablist"
              aria-label="Loan type"
            >
              {(Object.keys(LOAN_PRESETS) as LoanType[]).map((typeKey) => {
                const active = loanType === typeKey;
                return (
                  <button
                    key={typeKey}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleSelectLoanType(typeKey)}
                    className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0B6E4F] ${
                      active
                        ? 'bg-white text-[#0E1726] shadow-xs'
                        : 'text-[#475467] hover:text-[#0E1726]'
                    }`}
                  >
                    {LOAN_PRESETS[typeKey].label.replace(' Loan', '')}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Primary 2-column workspace */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left: Inputs */}
            <div className="lg:col-span-6 bg-white border border-[#E1E6EB] rounded-xl p-5 sm:p-7 flex flex-col justify-between gap-7">
              <div className="space-y-6">
                {/* Loan Amount */}
                <div>
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <label htmlFor="loan-amount-input" className="text-sm font-medium text-[#0E1726]">
                      {preset.label} amount
                    </label>
                    <div className="relative w-44 sm:w-48">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-mono text-[#667085]">
                        ₹
                      </span>
                      <input
                        id="loan-amount-input"
                        type="number"
                        min={10000}
                        max={preset.maxAmount}
                        step={preset.stepAmount}
                        value={amount}
                        onChange={(e) => setAmount(Math.max(0, Number(e.target.value) || 0))}
                        className="w-full pl-7 pr-3 py-2 text-right text-sm font-mono font-semibold tabular-nums text-[#0E1726] bg-[#FAFBFB] border border-[#D0D7DE] rounded-lg focus:outline-none focus:border-[#0B6E4F] focus:bg-white transition-colors"
                      />
                    </div>
                  </div>
                  <input
                    type="range"
                    min={preset.minAmount}
                    max={preset.maxAmount}
                    step={preset.stepAmount}
                    value={Math.min(preset.maxAmount, Math.max(preset.minAmount, amount))}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    aria-label="Loan amount slider"
                    className="sahi-slider"
                    style={{
                      background: `linear-gradient(to right, #0B6E4F ${amountProgress}%, #E1E6EB 0%)`,
                    }}
                  />
                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    {preset.quickAmounts.map((q) => (
                      <button
                        key={q.label}
                        type="button"
                        onClick={() => setAmount(q.value)}
                        className={`px-2.5 py-1 text-xs font-mono font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          amount === q.value
                            ? 'bg-[#EBF5F1] text-[#0B6E4F]'
                            : 'bg-[#F0F3F5] text-[#475467] hover:text-[#0E1726]'
                        }`}
                      >
                        {q.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Interest Rate */}
                <div>
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <label htmlFor="loan-rate-input" className="text-sm font-medium text-[#0E1726]">
                      Interest rate (p.a.)
                    </label>
                    <div className="relative w-32">
                      <input
                        id="loan-rate-input"
                        type="number"
                        min={0}
                        max={30}
                        step={0.05}
                        value={rate}
                        onChange={(e) => setRate(Math.max(0, Math.min(30, Number(e.target.value) || 0)))}
                        className="w-full pl-3 pr-8 py-2 text-right text-sm font-mono font-semibold tabular-nums text-[#0E1726] bg-[#FAFBFB] border border-[#D0D7DE] rounded-lg focus:outline-none focus:border-[#0B6E4F] focus:bg-white transition-colors"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-mono text-[#667085]">
                        %
                      </span>
                    </div>
                  </div>
                  <input
                    type="range"
                    min={preset.minRate}
                    max={preset.maxRate}
                    step={0.05}
                    value={Math.min(preset.maxRate, Math.max(preset.minRate, rate))}
                    onChange={(e) => setRate(Number(e.target.value))}
                    aria-label="Interest rate slider"
                    className="sahi-slider"
                    style={{
                      background: `linear-gradient(to right, #0B6E4F ${rateProgress}%, #E1E6EB 0%)`,
                    }}
                  />
                  <div className="mt-1.5 flex justify-between text-[11px] font-mono text-[#667085]">
                    <span>{preset.minRate}%</span>
                    <span>{preset.maxRate}%</span>
                  </div>
                </div>

                {/* Tenure */}
                <div>
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <label htmlFor="loan-tenure-input" className="text-sm font-medium text-[#0E1726]">
                      Loan tenure
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        id="loan-tenure-input"
                        type="number"
                        min={tenureUnit === 'years' ? 0.5 : 6}
                        max={tenureUnit === 'years' ? preset.maxTenureYears : preset.maxTenureYears * 12}
                        step={tenureUnit === 'years' ? 0.5 : 1}
                        value={displayedTenureValue}
                        onChange={(e) => handleTenureChange(Number(e.target.value))}
                        className="w-20 px-2.5 py-2 text-right text-sm font-mono font-semibold tabular-nums text-[#0E1726] bg-[#FAFBFB] border border-[#D0D7DE] rounded-lg focus:outline-none focus:border-[#0B6E4F] focus:bg-white transition-colors"
                      />
                      <div className="inline-flex p-0.5 bg-[#EBF0F4] rounded-md" role="group" aria-label="Tenure unit">
                        <button
                          type="button"
                          onClick={() => setTenureUnit('years')}
                          className={`px-2.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            tenureUnit === 'years'
                              ? 'bg-white text-[#0E1726] shadow-xs'
                              : 'text-[#475467] hover:text-[#0E1726]'
                          }`}
                        >
                          Yr
                        </button>
                        <button
                          type="button"
                          onClick={() => setTenureUnit('months')}
                          className={`px-2.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            tenureUnit === 'months'
                              ? 'bg-white text-[#0E1726] shadow-xs'
                              : 'text-[#475467] hover:text-[#0E1726]'
                          }`}
                        >
                          Mo
                        </button>
                      </div>
                    </div>
                  </div>
                  <input
                    type="range"
                    min={6}
                    max={preset.maxTenureYears * 12}
                    step={tenureUnit === 'years' ? 6 : 1}
                    value={tenureMonths}
                    onChange={(e) => setTenureMonths(Number(e.target.value))}
                    aria-label="Loan tenure slider"
                    className="sahi-slider"
                    style={{
                      background: `linear-gradient(to right, #0B6E4F ${tenureProgress}%, #E1E6EB 0%)`,
                    }}
                  />
                  <div className="mt-1.5 flex justify-between text-[11px] font-mono text-[#667085]">
                    <span>6 mo</span>
                    <span>{formatTenure(tenureMonths)} selected</span>
                    <span>{preset.maxTenureYears} yrs</span>
                  </div>
                </div>
              </div>

              {/* Start Month/Year */}
              <div className="pt-4 border-t border-[#EEF1F4] flex flex-wrap items-center justify-between gap-3">
                <span className="text-sm text-[#475467]">EMI starts in</span>
                <div className="flex items-center gap-2">
                  <select
                    aria-label="Start month"
                    value={startMonth}
                    onChange={(e) => setStartMonth(Number(e.target.value))}
                    className="px-3 py-1.5 text-sm bg-[#FAFBFB] border border-[#D0D7DE] rounded-lg text-[#0E1726] focus:outline-none focus:border-[#0B6E4F]"
                  >
                    {MONTH_SHORT.map((m, i) => (
                      <option key={m} value={i}>
                        {m}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="Start year"
                    value={startYear}
                    onChange={(e) => setStartYear(Number(e.target.value))}
                    className="px-3 py-1.5 text-sm font-mono bg-[#FAFBFB] border border-[#D0D7DE] rounded-lg text-[#0E1726] focus:outline-none focus:border-[#0B6E4F]"
                  >
                    {Array.from({ length: 8 }, (_, idx) => now.getFullYear() - 1 + idx).map((yr) => (
                      <option key={yr} value={yr}>
                        {yr}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Right: Dominant Output & Donut */}
            <div className="lg:col-span-6 bg-white border border-[#E1E6EB] rounded-xl p-5 sm:p-7 flex flex-col justify-between gap-6">
              <div>
                <div className="text-sm font-medium text-[#475467]">
                  Monthly EMI
                </div>
                <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <div className="text-4xl sm:text-[46px] font-bold tracking-tight font-mono tabular-nums text-[#0E1726] leading-none">
                    {formatINR(baseSummary.baseEmi)}
                  </div>
                  <span className="text-sm text-[#667085]">per month</span>
                </div>

                <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-[#667085]">
                  <span>{formatTenure(activeSummary.monthsCount)}</span>
                  <span aria-hidden="true">·</span>
                  <span>Debt-free by {activeSummary.payoffDateLabel}</span>
                  {isPrepayActive && interestSaved > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-[#0B6E4F]">
                        Saving {formatCompactINR(interestSaved)} ({formatTenure(monthsSaved)} faster)
                      </span>
                    </>
                  )}
                </div>
              </div>

              <div className="py-5 border-y border-[#EEF1F4]">
                <PrincipalInterestDonut
                  principal={amount}
                  interest={activeSummary.totalInterest}
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleSavePlan()}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#0B6E4F] hover:bg-[#095940] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B6E4F]"
                >
                  {justSaved ? (
                    <>
                      <Check className="w-4 h-4" aria-hidden="true" />
                      <span>Plan saved</span>
                    </>
                  ) : (
                    <>
                      <Bookmark className="w-4 h-4" aria-hidden="true" />
                      <span>Save plan</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleHeroCsvExport}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-[#0E1726] bg-white border border-[#D0D7DE] hover:border-[#0B6E4F] hover:text-[#0B6E4F] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B6E4F]"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>Download CSV</span>
                </button>

                <a
                  href="#affordability"
                  className="ml-auto text-sm font-medium text-[#0B6E4F] hover:text-[#095940] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
                >
                  Check affordability
                </a>
              </div>
            </div>
          </div>

          {/* 4-column full-width metric strip */}
          <div className="mt-6 bg-white border border-[#E1E6EB] rounded-xl grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#E1E6EB]">
            <div className="p-5">
              <div className="text-xs text-[#667085]">Principal borrowed</div>
              <div className="mt-1 text-lg sm:text-xl font-semibold font-mono tabular-nums text-[#0E1726]">
                {formatCompactINR(amount)}
              </div>
              <div className="mt-0.5 text-xs font-mono tabular-nums text-[#667085]">
                {formatINR(amount)}
              </div>
            </div>

            <div className="p-5 border-l border-[#E1E6EB] lg:border-l-0">
              <div className="text-xs text-[#667085]">Total interest payable</div>
              <div className="mt-1 text-lg sm:text-xl font-semibold font-mono tabular-nums text-[#0E1726]">
                {formatCompactINR(activeSummary.totalInterest)}
              </div>
              <div className="mt-0.5 text-xs font-mono tabular-nums text-[#667085]">
                {formatINR(activeSummary.totalInterest)}
              </div>
            </div>

            <div className="p-5">
              <div className="text-xs text-[#667085]">Interest-to-principal</div>
              <div className="mt-1 text-lg sm:text-xl font-semibold font-mono tabular-nums text-[#0E1726]">
                {(interestToPrincipal * 100).toFixed(1)}%
              </div>
              <div className="mt-0.5 text-xs text-[#667085]">
                ₹{interestToPrincipal.toFixed(2)} interest per ₹1
              </div>
            </div>

            <div className="p-5 border-l border-[#E1E6EB] lg:border-l-0">
              <div className="text-xs text-[#667085]">Estimated payoff</div>
              <div className="mt-1 text-lg sm:text-xl font-semibold font-mono tabular-nums text-[#0E1726]">
                {activeSummary.payoffDateLabel}
              </div>
              <div className="mt-0.5 text-xs font-mono tabular-nums text-[#667085]">
                {activeSummary.monthsCount} monthly payments
              </div>
            </div>
          </div>
        </section>

        <AffordabilitySection
          currentEmi={baseSummary.baseEmi}
          annualRate={rate}
          tenureMonths={tenureMonths}
          onApplySafeLoan={(safeAmount) => setAmount(safeAmount)}
        />

        <PrepaymentSection
          principal={amount}
          tenureMonths={tenureMonths}
          prepayment={prepayment}
          onChange={setPrepayment}
          baseSummary={baseSummary}
          prepaySummary={prepaySummary}
          hasPrepay={isPrepayActive}
        />

        <CompareSection
          currentAmount={amount}
          currentRate={rate}
          currentTenureYears={Math.max(0.5, Number((tenureMonths / 12).toFixed(1)))}
          onLoadOffer={({ amount: nextAmt, rate: nextRate, tenureMonths: nextMo }) => {
            setAmount(nextAmt);
            setRate(nextRate);
            setTenureMonths(nextMo);
          }}
        />

        <AmortizationTable
          baseSummary={baseSummary}
          prepaySummary={prepaySummary}
          hasPrepay={isPrepayActive}
          loanLabel={preset.label}
        />
      </main>

      <footer className="border-t border-[#E1E6EB] bg-white">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#667085]">
          <div className="space-y-1 max-w-xl">
            <div className="font-semibold text-[#0E1726]">SahiEMI · sahiemi.com</div>
            <p>
              Estimates use standard monthly reducing-balance compounding. Actual EMIs, taxes on processing fees, and floating-rate resets vary by lender.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5 shrink-0">
            <a href="#calculator" className="hover:text-[#0E1726] transition-colors">Calculator</a>
            <a href="#affordability" className="hover:text-[#0E1726] transition-colors">Affordability</a>
            <a href="#prepayment" className="hover:text-[#0E1726] transition-colors">Prepayment</a>
            <a href="#compare" className="hover:text-[#0E1726] transition-colors">Compare</a>
            <a href="#schedule" className="hover:text-[#0E1726] transition-colors">Schedule</a>
          </div>
        </div>
      </footer>

      <SavedPlansDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        plans={savedPlans}
        onSaveCurrent={handleSavePlan}
        onLoadPlan={handleLoadPlan}
        onDeletePlan={handleDeletePlan}
        defaultPlanName={`${preset.label} · ${formatCompactINR(amount)}`}
      />
    </div>
  );
}
