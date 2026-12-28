import { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, Download } from 'lucide-react';
import type { LoanSummary } from '../types';
import { exportScheduleCsv, formatINR } from '../lib/loanMath';
import { YearlyStackedBarChart } from './Charts';

interface AmortizationTableProps {
  baseSummary: LoanSummary;
  prepaySummary: LoanSummary;
  hasPrepay: boolean;
  loanLabel: string;
}

export function AmortizationTable({
  baseSummary,
  prepaySummary,
  hasPrepay,
  loanLabel,
}: AmortizationTableProps) {
  const [viewMode, setViewMode] = useState<'yearly' | 'monthly'>('yearly');
  const [usePrepay, setUsePrepay] = useState(true);
  const [expandedYears, setExpandedYears] = useState<number[]>([]);
  const [selectedYear, setSelectedYear] = useState<string>('all');

  const activeSummary = hasPrepay && usePrepay ? prepaySummary : baseSummary;

  const filteredMonths = useMemo(() => {
    if (selectedYear === 'all') return activeSummary.monthlyRows;
    return activeSummary.monthlyRows.filter((r) => String(r.year) === selectedYear);
  }, [activeSummary.monthlyRows, selectedYear]);

  const toggleYear = (year: number) => {
    setExpandedYears((prev) =>
      prev.includes(year) ? prev.filter((y) => y !== year) : [...prev, year]
    );
  };

  const handleExport = () => {
    const slug = loanLabel.toLowerCase().replace(/\s+/g, '-');
    const suffix = hasPrepay && usePrepay ? 'with-prepayment' : 'standard';
    exportScheduleCsv(activeSummary.monthlyRows, `sahiemi-${slug}-${suffix}.csv`);
  };

  return (
    <section id="schedule" className="scroll-mt-24 pt-14 pb-16 border-t border-[#E1E6EB]">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#0E1726]">
            Amortization schedule
          </h2>
          <p className="mt-1.5 text-sm sm:text-base text-[#475467]">
            Track how every rupee splits between principal reduction, prepayments, and interest over time.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExport}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-[#0E1726] bg-white border border-[#D0D7DE] hover:border-[#0B6E4F] hover:text-[#0B6E4F] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B6E4F]"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Chart panel */}
      <div className="bg-white border border-[#E1E6EB] rounded-xl p-5 sm:p-6 mb-6">
        <YearlyStackedBarChart yearlyRows={activeSummary.yearlyRows} />
      </div>

      {/* Controls bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center p-1 bg-[#EBF0F4] rounded-lg" role="group" aria-label="Schedule view">
            <button
              type="button"
              onClick={() => setViewMode('yearly')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'yearly'
                  ? 'bg-white text-[#0E1726] shadow-xs'
                  : 'text-[#475467] hover:text-[#0E1726]'
              }`}
            >
              Yearly breakdown
            </button>
            <button
              type="button"
              onClick={() => setViewMode('monthly')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'monthly'
                  ? 'bg-white text-[#0E1726] shadow-xs'
                  : 'text-[#475467] hover:text-[#0E1726]'
              }`}
            >
              Monthly rows
            </button>
          </div>

          {viewMode === 'monthly' && (
            <select
              aria-label="Filter by year"
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="px-3 py-1.5 text-xs font-medium bg-white border border-[#D0D7DE] rounded-lg text-[#0E1726] focus-visible:outline-2 focus-visible:outline-[#0B6E4F]"
            >
              <option value="all">All years ({activeSummary.monthlyRows.length} mo)</option>
              {activeSummary.yearlyRows.map((y) => (
                <option key={y.year} value={String(y.year)}>
                  {y.year} ({y.months.length} mo)
                </option>
              ))}
            </select>
          )}
        </div>

        {hasPrepay && (
          <div className="inline-flex items-center p-1 bg-[#EBF0F4] rounded-lg" role="group" aria-label="Schedule basis">
            <button
              type="button"
              onClick={() => setUsePrepay(true)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                usePrepay
                  ? 'bg-white text-[#0B6E4F] shadow-xs'
                  : 'text-[#475467] hover:text-[#0E1726]'
              }`}
            >
              With prepayments
            </button>
            <button
              type="button"
              onClick={() => setUsePrepay(false)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                !usePrepay
                  ? 'bg-white text-[#0E1726] shadow-xs'
                  : 'text-[#475467] hover:text-[#0E1726]'
              }`}
            >
              Standard loan
            </button>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="bg-white border border-[#E1E6EB] rounded-xl overflow-hidden">
        <div className="overflow-x-auto max-h-[520px] overflow-y-auto">
          <table className="w-full text-sm border-collapse min-w-[680px]">
            <thead className="bg-[#F6F8F9] sticky top-0 z-10 border-b border-[#E1E6EB]">
              <tr className="text-left text-xs font-semibold text-[#475467]">
                <th className="py-3 px-4 w-[140px]">Period</th>
                <th className="py-3 px-4 text-right">Principal</th>
                <th className="py-3 px-4 text-right">Interest</th>
                {activeSummary.totalPrepayment > 0 && (
                  <th className="py-3 px-4 text-right text-[#0B6E4F]">Prepayment</th>
                )}
                <th className="py-3 px-4 text-right">Total paid</th>
                <th className="py-3 px-4 text-right">Ending balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF1F4]">
              {viewMode === 'yearly'
                ? activeSummary.yearlyRows.map((yr) => {
                    const isOpen = expandedYears.includes(yr.year);
                    return (
                      <FragmentYear
                        key={yr.year}
                        yearRow={yr}
                        isOpen={isOpen}
                        showPrepayCol={activeSummary.totalPrepayment > 0}
                        onToggle={() => toggleYear(yr.year)}
                      />
                    );
                  })
                : filteredMonths.map((row) => (
                    <tr key={row.monthIndex} className="hover:bg-[#F9FAFB] transition-colors">
                      <td className="py-2.5 px-4 font-medium text-[#0E1726] whitespace-nowrap">
                        <span>{row.dateLabel}</span>
                        <span className="ml-2 text-xs font-mono text-[#667085]">#{row.monthIndex}</span>
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums text-[#0E1726]">
                        {formatINR(row.principalPaid)}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums text-[#475467]">
                        {formatINR(row.interestPaid)}
                      </td>
                      {activeSummary.totalPrepayment > 0 && (
                        <td className="py-2.5 px-4 text-right font-mono tabular-nums text-[#0B6E4F]">
                          {row.prepaymentPaid > 0 ? formatINR(row.prepaymentPaid) : '—'}
                        </td>
                      )}
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums text-[#0E1726]">
                        {formatINR(row.totalPayment)}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums text-[#475467]">
                        {formatINR(row.closingBalance)}
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function FragmentYear({
  yearRow,
  isOpen,
  showPrepayCol,
  onToggle,
}: {
  yearRow: LoanSummary['yearlyRows'][number];
  isOpen: boolean;
  showPrepayCol: boolean;
  onToggle: () => void;
}) {
  return (
    <>
      <tr
        onClick={onToggle}
        className="hover:bg-[#F6F8F9] transition-colors cursor-pointer select-none"
      >
        <td className="py-3 px-4 font-semibold text-[#0E1726] whitespace-nowrap">
          <button
            type="button"
            className="inline-flex items-center gap-1.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0B6E4F] rounded-sm"
            aria-expanded={isOpen}
          >
            {isOpen ? (
              <ChevronDown className="w-4 h-4 text-[#667085]" aria-hidden="true" />
            ) : (
              <ChevronRight className="w-4 h-4 text-[#667085]" aria-hidden="true" />
            )}
            <span className="font-mono tabular-nums">{yearRow.year}</span>
          </button>
        </td>
        <td className="py-3 px-4 text-right font-mono tabular-nums font-medium text-[#0E1726]">
          {formatINR(yearRow.principalPaid)}
        </td>
        <td className="py-3 px-4 text-right font-mono tabular-nums text-[#475467]">
          {formatINR(yearRow.interestPaid)}
        </td>
        {showPrepayCol && (
          <td className="py-3 px-4 text-right font-mono tabular-nums font-medium text-[#0B6E4F]">
            {yearRow.prepaymentPaid > 0 ? formatINR(yearRow.prepaymentPaid) : '—'}
          </td>
        )}
        <td className="py-3 px-4 text-right font-mono tabular-nums font-medium text-[#0E1726]">
          {formatINR(yearRow.totalPayment)}
        </td>
        <td className="py-3 px-4 text-right font-mono tabular-nums text-[#475467]">
          {formatINR(yearRow.closingBalance)}
        </td>
      </tr>
      {isOpen &&
        yearRow.months.map((m) => (
          <tr key={m.monthIndex} className="bg-[#FAFBFB] text-xs">
            <td className="py-2 pl-10 pr-4 text-[#475467] whitespace-nowrap">
              {m.dateLabel}
            </td>
            <td className="py-2 px-4 text-right font-mono tabular-nums text-[#0E1726]">
              {formatINR(m.principalPaid)}
            </td>
            <td className="py-2 px-4 text-right font-mono tabular-nums text-[#475467]">
              {formatINR(m.interestPaid)}
            </td>
            {showPrepayCol && (
              <td className="py-2 px-4 text-right font-mono tabular-nums text-[#0B6E4F]">
                {m.prepaymentPaid > 0 ? formatINR(m.prepaymentPaid) : '—'}
              </td>
            )}
            <td className="py-2 px-4 text-right font-mono tabular-nums text-[#0E1726]">
              {formatINR(m.totalPayment)}
            </td>
            <td className="py-2 px-4 text-right font-mono tabular-nums text-[#667085]">
              {formatINR(m.closingBalance)}
            </td>
          </tr>
        ))}
    </>
  );
}
