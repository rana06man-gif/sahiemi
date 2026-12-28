import { useState } from 'react';
import { Plus, Trash2, ArrowUpRight } from 'lucide-react';
import type { LoanOffer } from '../types';
import { calcBaseEmi, formatINR, formatTenure } from '../lib/loanMath';

interface CompareSectionProps {
  currentAmount: number;
  currentRate: number;
  currentTenureYears: number;
  onLoadOffer: (offer: { amount: number; rate: number; tenureMonths: number }) => void;
}

export function CompareSection({
  currentAmount,
  currentRate,
  currentTenureYears,
  onLoadOffer,
}: CompareSectionProps) {
  const [offers, setOffers] = useState<LoanOffer[]>([
    {
      id: 'offer-a',
      name: 'Offer A (PSU Bank)',
      amount: currentAmount,
      rate: currentRate,
      tenureYears: currentTenureYears,
      feeType: 'percent',
      feeValue: 0.25,
    },
    {
      id: 'offer-b',
      name: 'Offer B (Private Bank)',
      amount: currentAmount,
      rate: Number(Math.max(6.5, currentRate - 0.15).toFixed(2)),
      tenureYears: currentTenureYears,
      feeType: 'percent',
      feeValue: 0.75,
    },
  ]);

  const computed = offers.map((offer) => {
    const months = Math.max(1, Math.round(offer.tenureYears * 12));
    const emi = calcBaseEmi(offer.amount, offer.rate, months);
    const totalPayment = emi * months;
    const totalInterest = Math.max(0, totalPayment - offer.amount);
    const fee =
      offer.feeType === 'percent' ? (offer.amount * offer.feeValue) / 100 : offer.feeValue;
    const effectiveCost = offer.amount + totalInterest + fee;
    return {
      ...offer,
      months,
      emi,
      totalInterest,
      fee,
      effectiveCost,
    };
  });

  const lowestCost = computed.length > 0 ? Math.min(...computed.map((c) => c.effectiveCost)) : 0;

  const updateOffer = (id: string, patch: Partial<LoanOffer>) => {
    setOffers((prev) => prev.map((o) => (o.id === id ? { ...o, ...patch } : o)));
  };

  const addOffer = () => {
    if (offers.length >= 3) return;
    const nextLetter = String.fromCharCode(65 + offers.length);
    setOffers((prev) => [
      ...prev,
      {
        id: `offer-${Date.now()}`,
        name: `Offer ${nextLetter} (Shorter Tenure)`,
        amount: currentAmount,
        rate: Number((currentRate + 0.1).toFixed(2)),
        tenureYears: Math.max(1, currentTenureYears - 5),
        feeType: 'flat',
        feeValue: 5000,
      },
    ]);
  };

  const removeOffer = (id: string) => {
    if (offers.length <= 2) return;
    setOffers((prev) => prev.filter((o) => o.id !== id));
  };

  return (
    <section id="compare" className="scroll-mt-24 pt-14 pb-12 border-t border-[#E1E6EB]">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div className="max-w-2xl">
          <h2 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#0E1726]">
            Compare loan offers side by side
          </h2>
          <p className="mt-1.5 text-sm sm:text-base text-[#475467]">
            A lower interest rate isn’t always cheaper once tenure and processing fees are factored in. Compare the true total cost.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() =>
              updateOffer(offers[0].id, {
                amount: currentAmount,
                rate: currentRate,
                tenureYears: currentTenureYears,
              })
            }
            className="px-3.5 py-2 text-sm font-medium text-[#475467] bg-white border border-[#D0D7DE] hover:text-[#0E1726] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Sync Offer A
          </button>
          {offers.length < 3 && (
            <button
              type="button"
              onClick={addOffer}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-[#0B6E4F] bg-[#EBF5F1] hover:bg-[#DCEEE7] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Add 3rd offer</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {computed.map((offer) => {
          const isLowest = computed.length > 1 && Math.abs(offer.effectiveCost - lowestCost) < 1;
          const extraVsLowest = Math.max(0, offer.effectiveCost - lowestCost);

          return (
            <div
              key={offer.id}
              className={`bg-white rounded-xl p-5 flex flex-col justify-between gap-5 border transition-colors ${
                isLowest ? 'border-[#0B6E4F]' : 'border-[#E1E6EB]'
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <input
                      type="text"
                      value={offer.name}
                      onChange={(e) => updateOffer(offer.id, { name: e.target.value })}
                      aria-label="Offer name"
                      className="w-full text-base font-semibold text-[#0E1726] bg-transparent border-b border-transparent hover:border-[#D0D7DE] focus:border-[#0B6E4F] focus:outline-none pb-0.5 truncate"
                    />
                    <div className="mt-1 text-xs font-medium">
                      {isLowest ? (
                        <span className="text-[#0B6E4F]">Lowest total cost</span>
                      ) : (
                        <span className="text-[#667085] font-mono tabular-nums">
                          +{formatINR(extraVsLowest)} vs lowest
                        </span>
                      )}
                    </div>
                  </div>
                  {offers.length > 2 && (
                    <button
                      type="button"
                      onClick={() => removeOffer(offer.id)}
                      aria-label={`Remove ${offer.name}`}
                      className="p-1.5 text-[#667085] hover:text-[#B42318] rounded-md transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>

                {/* Editable params */}
                <div className="grid grid-cols-2 gap-3">
                  <label className="block col-span-2">
                    <span className="block text-xs text-[#667085] mb-1">Loan amount (₹)</span>
                    <input
                      type="number"
                      min={10000}
                      step={50000}
                      value={offer.amount}
                      onChange={(e) =>
                        updateOffer(offer.id, { amount: Math.max(0, Number(e.target.value) || 0) })
                      }
                      className="w-full px-3 py-2 text-sm font-mono tabular-nums text-[#0E1726] bg-[#FAFBFB] border border-[#D0D7DE] rounded-lg focus:outline-none focus:border-[#0B6E4F] focus:bg-white"
                    />
                  </label>

                  <label className="block">
                    <span className="block text-xs text-[#667085] mb-1">Interest (% p.a.)</span>
                    <input
                      type="number"
                      min={0}
                      max={30}
                      step={0.05}
                      value={offer.rate}
                      onChange={(e) =>
                        updateOffer(offer.id, { rate: Math.max(0, Number(e.target.value) || 0) })
                      }
                      className="w-full px-3 py-2 text-sm font-mono tabular-nums text-[#0E1726] bg-[#FAFBFB] border border-[#D0D7DE] rounded-lg focus:outline-none focus:border-[#0B6E4F] focus:bg-white"
                    />
                  </label>

                  <label className="block">
                    <span className="block text-xs text-[#667085] mb-1">Tenure (years)</span>
                    <input
                      type="number"
                      min={0.5}
                      max={35}
                      step={0.5}
                      value={offer.tenureYears}
                      onChange={(e) =>
                        updateOffer(offer.id, {
                          tenureYears: Math.max(0.5, Number(e.target.value) || 1),
                        })
                      }
                      className="w-full px-3 py-2 text-sm font-mono tabular-nums text-[#0E1726] bg-[#FAFBFB] border border-[#D0D7DE] rounded-lg focus:outline-none focus:border-[#0B6E4F] focus:bg-white"
                    />
                  </label>

                  <label className="block col-span-2">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-[#667085]">Processing fee</span>
                      <div className="inline-flex text-[11px] font-medium text-[#475467] gap-2">
                        <button
                          type="button"
                          onClick={() => updateOffer(offer.id, { feeType: 'percent' })}
                          className={`cursor-pointer ${offer.feeType === 'percent' ? 'text-[#0B6E4F] underline underline-offset-2' : ''}`}
                        >
                          %
                        </button>
                        <button
                          type="button"
                          onClick={() => updateOffer(offer.id, { feeType: 'flat' })}
                          className={`cursor-pointer ${offer.feeType === 'flat' ? 'text-[#0B6E4F] underline underline-offset-2' : ''}`}
                        >
                          Flat ₹
                        </button>
                      </div>
                    </div>
                    <input
                      type="number"
                      min={0}
                      step={offer.feeType === 'percent' ? 0.1 : 500}
                      value={offer.feeValue}
                      onChange={(e) =>
                        updateOffer(offer.id, {
                          feeValue: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="w-full px-3 py-2 text-sm font-mono tabular-nums text-[#0E1726] bg-[#FAFBFB] border border-[#D0D7DE] rounded-lg focus:outline-none focus:border-[#0B6E4F] focus:bg-white"
                    />
                  </label>
                </div>

                {/* Output summary rows */}
                <dl className="pt-4 border-t border-[#E1E6EB] space-y-2.5 text-sm">
                  <div className="flex items-baseline justify-between gap-2">
                    <dt className="text-[#475467]">Monthly EMI</dt>
                    <dd className="font-mono tabular-nums font-semibold text-[#0E1726]">
                      {formatINR(offer.emi)}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <dt className="text-[#475467]">Total interest ({formatTenure(offer.months)})</dt>
                    <dd className="font-mono tabular-nums text-[#0E1726]">
                      {formatINR(offer.totalInterest)}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <dt className="text-[#475467]">Processing fee</dt>
                    <dd className="font-mono tabular-nums text-[#475467]">
                      {formatINR(offer.fee)}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-2 pt-2.5 border-t border-[#EEF1F4]">
                    <dt className="font-medium text-[#0E1726]">Effective total cost</dt>
                    <dd className={`font-mono tabular-nums font-bold ${isLowest ? 'text-[#0B6E4F]' : 'text-[#0E1726]'}`}>
                      {formatINR(offer.effectiveCost)}
                    </dd>
                  </div>
                </dl>
              </div>

              <button
                type="button"
                onClick={() => {
                  onLoadOffer({
                    amount: offer.amount,
                    rate: offer.rate,
                    tenureMonths: offer.months,
                  });
                  document.getElementById('calculator')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium text-[#0E1726] bg-[#F6F8F9] hover:bg-[#EBF5F1] hover:text-[#0B6E4F] rounded-lg transition-colors cursor-pointer"
              >
                <span>Load into calculator</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
