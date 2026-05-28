import { Wifi, WifiOff, RefreshCw } from 'lucide-react';
import clsx from 'clsx';
import { useUiStore } from '../store/uiStore.js';

export default function ConnectionStatus() {
  const connection = useUiStore((state) => state.connection);
  const map = {
    connected: { icon: Wifi, label: 'Live', className: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950' },
    reconnecting: { icon: RefreshCw, label: 'Reconnecting', className: 'text-amber-600 bg-amber-50 dark:bg-amber-950' },
    disconnected: { icon: WifiOff, label: 'Offline', className: 'text-red-600 bg-red-50 dark:bg-red-950' },
    connecting: { icon: RefreshCw, label: 'Connecting', className: 'text-zinc-600 bg-zinc-100 dark:bg-zinc-900' }
  };
  const item = map[connection] || map.connecting;
  const Icon = item.icon;
  return (
    <span className={clsx('hidden items-center gap-1 rounded px-2.5 py-2 text-xs font-semibold sm:flex', item.className)}>
      <Icon size={15} className={connection === 'reconnecting' || connection === 'connecting' ? 'animate-spin' : ''} />
      {item.label}
    </span>
  );
}
