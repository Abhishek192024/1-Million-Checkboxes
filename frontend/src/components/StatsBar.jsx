import { Activity, CheckSquare, Square } from 'lucide-react';
import { useCheckboxStore } from '../store/checkboxStore.js';
import { useUiStore } from '../store/uiStore.js';

const format = (value) => new Intl.NumberFormat().format(value || 0);

export default function StatsBar() {
  const stats = useCheckboxStore((state) => state.stats);
  const rateLimit = useUiStore((state) => state.rateLimit);
  return (
    <section className="mx-auto grid max-w-7xl grid-cols-1 gap-3 px-4 py-4 sm:grid-cols-3">
      <div className="stat"><Activity size={18} /><span>{format(stats?.total)} total</span></div>
      <div className="stat"><CheckSquare size={18} /><span>{format(stats?.checked)} checked</span></div>
      <div className="stat"><Square size={18} /><span>{format(stats?.unchecked)} unchecked</span></div>
      {rateLimit && <div className="sm:col-span-3 rounded border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200">Rate limit reached. Try again in {rateLimit.retryAfter}s.</div>}
    </section>
  );
}
