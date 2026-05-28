import { useEffect, useMemo, useRef } from 'react';
import clsx from 'clsx';
import { getSocket } from '../services/socket.js';
import { useAuthStore } from '../store/authStore.js';
import { useCheckboxStore } from '../store/checkboxStore.js';
import { CELL_SIZE, GRID_COLS } from '../utils/constants.js';
import { useVirtualGrid } from '../hooks/useVirtualGrid.js';
import LoadingSkeleton from './LoadingSkeleton.jsx';

export default function CheckboxGrid() {
  const containerRef = useRef(null);
  const { setViewport, virtual, totalWidth, totalHeight } = useVirtualGrid();
  const states = useCheckboxStore((state) => state.states);
  const loadRange = useCheckboxStore((state) => state.loadRange);
  const optimisticToggle = useCheckboxStore((state) => state.optimisticToggle);
  const user = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.accessToken);
  const loaded = states.size > 0;

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    const update = () => setViewport({ width: element.clientWidth, height: element.clientHeight, scrollLeft: element.scrollLeft, scrollTop: element.scrollTop });
    const observer = new ResizeObserver(update);
    observer.observe(element);
    update();
    element.addEventListener('scroll', update, { passive: true });
    return () => {
      observer.disconnect();
      element.removeEventListener('scroll', update);
    };
  }, [setViewport]);

  useEffect(() => {
    if (!virtual.cells.length) return;
    const start = Math.max(0, virtual.startRow * GRID_COLS + virtual.startCol);
    const end = Math.min((virtual.endRow + 1) * GRID_COLS, virtual.endRow * GRID_COLS + virtual.endCol + 1);
    loadRange(start, end - start);
  }, [virtual, loadRange]);

  const missing = useMemo(() => virtual.cells.some((cell) => !states.has(cell.index)), [virtual.cells, states]);

  const toggle = (index) => {
    if (!user) return;
    const checked = !states.get(index);
    optimisticToggle(index, checked);
    getSocket(token).emit('checkbox:update', { index, checked }, (response) => {
      if (!response?.ok) optimisticToggle(index, !checked);
    });
  };

  return (
    <section className="mx-auto max-w-7xl px-4 pb-6">
      <div className="overflow-hidden rounded border border-zinc-200 bg-white shadow-soft dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center justify-between gap-2 border-b border-zinc-200 px-3 py-2 text-sm text-zinc-600 dark:border-zinc-800 dark:text-zinc-300">
          <span>{user ? 'Click any visible cell to broadcast instantly.' : 'Anonymous view only. Login to toggle.'}</span>
          <span>{missing ? 'Loading window...' : 'Window synced'}</span>
        </div>
        <div ref={containerRef} className="relative h-[68vh] overflow-auto bg-grid-light dark:bg-grid-dark">
          {!loaded && <LoadingSkeleton />}
          <div style={{ width: totalWidth, height: totalHeight, position: 'relative' }}>
            {virtual.cells.map(({ row, col, index }) => {
              const checked = states.get(index) || false;
              return (
                <button
                  key={index}
                  type="button"
                  disabled={!user}
                  title={`#${index}`}
                  aria-label={`Checkbox ${index}`}
                  onClick={() => toggle(index)}
                  className={clsx('grid place-items-center border border-zinc-200 text-[10px] transition dark:border-zinc-800', checked ? 'bg-mint text-white' : 'bg-white text-transparent hover:bg-zinc-100 dark:bg-zinc-950 dark:hover:bg-zinc-800', !user && 'cursor-not-allowed opacity-80')}
                  style={{ position: 'absolute', width: CELL_SIZE, height: CELL_SIZE, transform: `translate(${col * CELL_SIZE}px, ${row * CELL_SIZE}px)` }}
                >
                  {checked ? '✓' : ''}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
