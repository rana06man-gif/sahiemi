import { useEffect, useState } from 'react';
import { X, Trash2, ArrowUpRight, BookmarkPlus } from 'lucide-react';
import type { SavedPlan } from '../types';
import { LOAN_PRESETS, formatCompactINR, formatINR, formatTenure } from '../lib/loanMath';

interface SavedPlansDrawerProps {
  open: boolean;
  onClose: () => void;
  plans: SavedPlan[];
  onSaveCurrent: (name: string) => void;
  onLoadPlan: (plan: SavedPlan) => void;
  onDeletePlan: (id: string) => void;
  defaultPlanName: string;
}

export function SavedPlansDrawer({
  open,
  onClose,
  plans,
  onSaveCurrent,
  onLoadPlan,
  onDeletePlan,
  defaultPlanName,
}: SavedPlansDrawerProps) {
  const [planName, setPlanName] = useState(defaultPlanName);

  useEffect(() => {
    setPlanName(defaultPlanName);
  }, [defaultPlanName, open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = planName.trim() || defaultPlanName;
    onSaveCurrent(trimmed);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="saved-plans-title"
    >
      <div
        className="fixed inset-0 bg-[#0E1726]/35 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="relative z-10 w-full max-w-md bg-white h-full border-l border-[#E1E6EB] shadow-xl flex flex-col">
        <div className="px-6 py-5 border-b border-[#E1E6EB] flex items-center justify-between gap-4">
          <h2 id="saved-plans-title" className="text-lg font-bold text-[#0E1726]">
            Saved loan plans
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close saved plans"
            className="p-2 -mr-2 text-[#667085] hover:text-[#0E1726] rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Save current form */}
        <form onSubmit={handleSubmit} className="px-6 py-4 bg-[#F6F8F9] border-b border-[#E1E6EB] space-y-2.5">
          <label htmlFor="save-plan-name" className="block text-xs font-medium text-[#475467]">
            Save current calculator setup
          </label>
          <div className="flex items-center gap-2">
            <input
              id="save-plan-name"
              type="text"
              value={planName}
              onChange={(e) => setPlanName(e.target.value)}
              placeholder="e.g. 2BHK Flat Loan"
              className="flex-1 min-w-0 px-3 py-2 text-sm bg-white border border-[#D0D7DE] rounded-lg text-[#0E1726] focus:outline-none focus:border-[#0B6E4F]"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-white bg-[#0B6E4F] hover:bg-[#095940] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookmarkPlus className="w-4 h-4" aria-hidden="true" />
              <span>Save</span>
            </button>
          </div>
        </form>

        {/* List */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {plans.length === 0 ? (
            <div className="py-14 text-center">
              <p className="text-sm font-medium text-[#0E1726]">No saved plans yet</p>
              <p className="mt-1.5 text-sm text-[#667085] max-w-xs mx-auto">
                Save loan scenarios above to compare them later. Plans stay stored in this browser.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[#EEF1F4]">
              {plans.map((plan) => (
                <li key={plan.id} className="py-4 first:pt-1">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-[#0E1726] truncate">
                        {plan.name}
                      </h3>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-[#667085]">
                        <span>{LOAN_PRESETS[plan.loanType].label}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{formatCompactINR(plan.amount)}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{plan.rate.toFixed(2)}%</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{formatTenure(plan.tenureMonths)}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeletePlan(plan.id)}
                      aria-label={`Delete ${plan.name}`}
                      className="p-1.5 text-[#667085] hover:text-[#B42318] rounded-md transition-colors shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-3">
                    <div className="text-xs text-[#475467]">
                      EMI{' '}
                      <span className="font-mono tabular-nums font-semibold text-[#0E1726]">
                        {formatINR(plan.baseEmi)}
                      </span>
                      <span className="mx-1.5 text-[#98A2B3]" aria-hidden="true">·</span>
                      Saved {plan.savedAt}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onLoadPlan(plan);
                        onClose();
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B6E4F] hover:text-[#095940] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Load</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
}
