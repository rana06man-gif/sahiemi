import { useState } from 'react';
import type { AmortizationYear } from '../types';
import { formatCompactINR, formatINR } from '../lib/loanMath';

interface DonutProps {
  principal: number;
  interest: number;
}

export function PrincipalInterestDonut({ principal, interest }: DonutProps) {
  const total = Math.max(1, principal + interest);
  const principalPct = (principal / total) * 100;
  const interestPct = (interest / total) * 100;

  const size = 168;
  const strokeWidth = 22;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const principalDash = (principal / total) * circumference;
  const interestDash = (interest / total) * circumference;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          role="img"
          aria-label={`Principal ${principalPct.toFixed(1)} percent, Total Interest ${interestPct.toFixed(1)} percent`}
          className="-rotate-90"
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#EEF1F4"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#1D4E89"
            strokeWidth={strokeWidth}
            strokeDasharray={`${principalDash} ${circumference}`}
            strokeDashoffset={0}
            className="transition-all duration-300 ease-out"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#C26D1F"
            strokeWidth={strokeWidth}
            strokeDasharray={`${interestDash} ${circumference}`}
            strokeDashoffset={-principalDash}
            className="transition-all duration-300 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
          <span className="text-[11px] font-medium text-[#667085]">Interest share</span>
          <span className="text-xl font-semibold text-[#0E1726] font-mono tabular-nums">
            {interestPct.toFixed(1)}%
          </span>
        </div>
      </div>

      <div className="w-full flex-1 space-y-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-3 h-3 rounded-sm bg-[#1D4E89] shrink-0" aria-hidden="true" />
            <span className="text-sm text-[#475467]">Principal amount</span>
          </div>
          <div className="text-right shrink-0">
            <div className="text-sm font-semibold font-mono tabular-nums text-[#0E1726]">
              {formatINR(principal)}
            </div>
            <div className="text-xs font-mono tabular-nums text-[#667085]">
              {principalPct.toFixed(1)}%
            </div>
          </div>
        </div>

        <div className="h-px bg-[#E1E6EB]" />

        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-3 h-3 rounded-sm bg-[#C26D1F] shrink-0" aria-hidden="true" />
            <span className="text-sm text-[#475467]">Total interest</span>
          </div>
          <div className="text-right shrink-0">
            <div className="text-sm font-semibold font-mono tabular-nums text-[#0E1726]">
              {formatINR(interest)}
            </div>
            <div className="text-xs font-mono tabular-nums text-[#667085]">
              {interestPct.toFixed(1)}%
            </div>
          </div>
        </div>

        <div className="h-px bg-[#E1E6EB]" />

        <div className="flex items-baseline justify-between gap-3 pt-0.5">
          <span className="text-sm font-medium text-[#0E1726]">Total payable</span>
          <span className="text-base font-semibold font-mono tabular-nums text-[#0E1726]">
            {formatINR(principal + interest)}
          </span>
        </div>
      </div>
    </div>
  );
}

interface StackedBarProps {
  yearlyRows: AmortizationYear[];
}

export function YearlyStackedBarChart({ yearlyRows }: StackedBarProps) {
  const [hoveredYear, setHoveredYear] = useState<number | null>(null);

  if (yearlyRows.length === 0) return null;

  const maxAnnual = Math.max(
    1,
    ...yearlyRows.map((y) => y.principalPaid + y.prepaymentPaid + y.interestPaid)
  );

  const activeRow =
    hoveredYear !== null
      ? yearlyRows.find((y) => y.year === hoveredYear) ?? yearlyRows[0]
      : yearlyRows[0];

  const chartHeight = 190;
  const chartWidth = 760;
  const padLeft = 56;
  const padRight = 14;
  const padTop = 14;
  const padBottom = 28;
  const innerW = chartWidth - padLeft - padRight;
  const innerH = chartHeight - padTop - padBottom;

  const barStep = innerW / yearlyRows.length;
  const barWidth = Math.max(6, Math.min(34, barStep * 0.64));

  const ticks = [0, 0.5, 1].map((t) => ({
    val: maxAnnual * t,
    y: padTop + innerH * (1 - t),
  }));

  const labelInterval =
    yearlyRows.length > 22 ? 4 : yearlyRows.length > 14 ? 3 : yearlyRows.length > 9 ? 2 : 1;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-xs">
        <div className="flex flex-wrap items-center gap-4 text-[#475467]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#1D4E89]" aria-hidden="true" />
            Principal
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#0B6E4F]" aria-hidden="true" />
            Prepayment
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#C26D1F]" aria-hidden="true" />
            Interest
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono tabular-nums text-[#475467]">
          <span className="font-semibold text-[#0E1726]">{activeRow.year}:</span>
          <span>P {formatCompactINR(activeRow.principalPaid)}</span>
          {activeRow.prepaymentPaid > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#0B6E4F]">Extra {formatCompactINR(activeRow.prepaymentPaid)}</span>
            </>
          )}
          <span aria-hidden="true">·</span>
          <span>I {formatCompactINR(activeRow.interestPaid)}</span>
          <span aria-hidden="true">·</span>
          <span>Bal {formatCompactINR(activeRow.closingBalance)}</span>
        </div>
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          className="w-full min-w-[480px] h-auto"
          role="img"
          aria-label="Yearly principal, prepayment, and interest breakdown bar chart"
        >
          {ticks.map((tick, idx) => (
            <g key={idx}>
              <line
                x1={padLeft}
                x2={chartWidth - padRight}
                y1={tick.y}
                y2={tick.y}
                stroke="#E9EDF2"
                strokeWidth="1"
              />
              <text
                x={padLeft - 8}
                y={tick.y + 4}
                textAnchor="end"
                fontSize="10"
                fill="#667085"
                fontFamily="IBM Plex Mono, monospace"
              >
                {formatCompactINR(tick.val)}
              </text>
            </g>
          ))}

          {yearlyRows.map((row, idx) => {
            const xCenter = padLeft + idx * barStep + barStep / 2;
            const x = xCenter - barWidth / 2;

            const hPrincipal = (row.principalPaid / maxAnnual) * innerH;
            const hPrepay = (row.prepaymentPaid / maxAnnual) * innerH;
            const hInterest = (row.interestPaid / maxAnnual) * innerH;

            const baseY = padTop + innerH;
            const isHovered = hoveredYear === row.year;

            return (
              <g
                key={row.year}
                onMouseEnter={() => setHoveredYear(row.year)}
                onMouseLeave={() => setHoveredYear(null)}
                className="cursor-pointer"
              >
                {/* Invisible hit column */}
                <rect
                  x={padLeft + idx * barStep}
                  y={padTop}
                  width={barStep}
                  height={innerH}
                  fill={isHovered ? 'rgba(14,23,38,0.035)' : 'transparent'}
                />
                {/* Principal bottom */}
                <rect
                  x={x}
                  y={baseY - hPrincipal}
                  width={barWidth}
                  height={Math.max(0, hPrincipal)}
                  fill="#1D4E89"
                  opacity={hoveredYear === null || isHovered ? 1 : 0.45}
                />
                {/* Prepayment middle */}
                {hPrepay > 0 && (
                  <rect
                    x={x}
                    y={baseY - hPrincipal - hPrepay}
                    width={barWidth}
                    height={Math.max(0, hPrepay)}
                    fill="#0B6E4F"
                    opacity={hoveredYear === null || isHovered ? 1 : 0.45}
                  />
                )}
                {/* Interest top */}
                <rect
                  x={x}
                  y={baseY - hPrincipal - hPrepay - hInterest}
                  width={barWidth}
                  height={Math.max(0, hInterest)}
                  fill="#C26D1F"
                  opacity={hoveredYear === null || isHovered ? 1 : 0.45}
                  rx="2"
                />

                {(idx % labelInterval === 0 || idx === yearlyRows.length - 1) && (
                  <text
                    x={xCenter}
                    y={chartHeight - 8}
                    textAnchor="middle"
                    fontSize="10"
                    fill={isHovered ? '#0E1726' : '#667085'}
                    fontWeight={isHovered ? 600 : 400}
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {row.year}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

interface BalanceCurveProps {
  principal: number;
  baseYearly: AmortizationYear[];
  prepayYearly: AmortizationYear[];
  hasPrepay: boolean;
}

export function BalanceComparisonChart({
  principal,
  baseYearly,
  prepayYearly,
  hasPrepay,
}: BalanceCurveProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  if (baseYearly.length === 0 || principal <= 0) return null;

  const startYear = baseYearly[0].year - 1;
  const maxYears = baseYearly.length;

  const pointsBase = [
    { year: startYear, balance: principal },
    ...baseYearly.map((y) => ({ year: y.year, balance: y.closingBalance })),
  ];

  const prepayMap = new Map(prepayYearly.map((y) => [y.year, y.closingBalance]));
  const pointsPrepay = pointsBase.map((pt, i) => ({
    year: pt.year,
    balance: i === 0 ? principal : prepayMap.get(pt.year) ?? 0,
  }));

  const width = 640;
  const height = 220;
  const padLeft = 58;
  const padRight = 18;
  const padTop = 16;
  const padBottom = 30;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const xOf = (idx: number) => padLeft + (idx / Math.max(1, maxYears)) * innerW;
  const yOf = (val: number) => padTop + innerH * (1 - val / Math.max(1, principal));

  const toLinePath = (pts: { balance: number }[]) =>
    pts
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xOf(i).toFixed(1)} ${yOf(p.balance).toFixed(1)}`)
      .join(' ');

  const prepayAreaPath = `${toLinePath(pointsPrepay)} L ${xOf(pointsPrepay.length - 1).toFixed(1)} ${yOf(0).toFixed(1)} L ${xOf(0).toFixed(1)} ${yOf(0).toFixed(1)} Z`;

  const displayIdx = hoverIdx !== null ? hoverIdx : Math.floor(pointsBase.length / 2);
  const activeBase = pointsBase[displayIdx];
  const activePrepay = pointsPrepay[displayIdx];
  const gapSaved = Math.max(0, activeBase.balance - activePrepay.balance);

  const yTicks = [0, 0.5, 1];
  const xLabelStep = maxYears > 22 ? 5 : maxYears > 14 ? 3 : maxYears > 8 ? 2 : 1;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-xs">
        <div className="flex items-center gap-4 text-[#475467]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-[#667085]" aria-hidden="true" />
            Standard loan
          </span>
          {hasPrepay && (
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-[#0B6E4F]" aria-hidden="true" />
              With prepayments
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono tabular-nums text-[#475467]">
          <span className="font-semibold text-[#0E1726]">
            {displayIdx === 0 ? 'Start' : activeBase.year}:
          </span>
          <span>Std {formatCompactINR(activeBase.balance)}</span>
          {hasPrepay && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#0B6E4F]">Plan {formatCompactINR(activePrepay.balance)}</span>
              <span aria-hidden="true">·</span>
              <span>Lower by {formatCompactINR(gapSaved)}</span>
            </>
          )}
        </div>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto"
        role="img"
        aria-label="Remaining loan balance comparison curve"
        onMouseLeave={() => setHoverIdx(null)}
      >
        {yTicks.map((t) => {
          const y = yOf(principal * t);
          return (
            <g key={t}>
              <line
                x1={padLeft}
                x2={width - padRight}
                y1={y}
                y2={y}
                stroke="#E9EDF2"
                strokeWidth="1"
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="10"
                fill="#667085"
                fontFamily="IBM Plex Mono, monospace"
              >
                {formatCompactINR(principal * t)}
              </text>
            </g>
          );
        })}

        {hasPrepay && (
          <path d={prepayAreaPath} fill="#0B6E4F" fillOpacity="0.08" />
        )}

        <path
          d={toLinePath(pointsBase)}
          fill="none"
          stroke={hasPrepay ? '#667085' : '#1D4E89'}
          strokeWidth={hasPrepay ? '2' : '2.5'}
          strokeDasharray={hasPrepay ? '5 4' : undefined}
        />

        {hasPrepay && (
          <path
            d={toLinePath(pointsPrepay)}
            fill="none"
            stroke="#0B6E4F"
            strokeWidth="2.5"
          />
        )}

        {/* Active vertical guide */}
        <line
          x1={xOf(displayIdx)}
          x2={xOf(displayIdx)}
          y1={padTop}
          y2={padTop + innerH}
          stroke="#CBD5E1"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
        <circle
          cx={xOf(displayIdx)}
          cy={yOf(activeBase.balance)}
          r="4"
          fill="#FFFFFF"
          stroke={hasPrepay ? '#667085' : '#1D4E89'}
          strokeWidth="2"
        />
        {hasPrepay && (
          <circle
            cx={xOf(displayIdx)}
            cy={yOf(activePrepay.balance)}
            r="4.5"
            fill="#0B6E4F"
            stroke="#FFFFFF"
            strokeWidth="2"
          />
        )}

        {/* X labels & interactive hover slices */}
        {pointsBase.map((pt, idx) => {
          const stepW = innerW / Math.max(1, maxYears);
          const showLabel =
            idx === 0 || idx === pointsBase.length - 1 || idx % xLabelStep === 0;
          return (
            <g key={pt.year} onMouseEnter={() => setHoverIdx(idx)}>
              <rect
                x={Math.max(padLeft, xOf(idx) - stepW / 2)}
                y={padTop}
                width={stepW}
                height={innerH}
                fill="transparent"
                className="cursor-crosshair"
              />
              {showLabel && (
                <text
                  x={xOf(idx)}
                  y={height - 8}
                  textAnchor="middle"
                  fontSize="10"
                  fill="#667085"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {idx === 0 ? 'Start' : pt.year}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
