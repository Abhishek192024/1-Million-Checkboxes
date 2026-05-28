import { useEffect } from 'react';
import { getSocket } from '../services/socket.js';
import { useAuthStore } from '../store/authStore.js';
import { useCheckboxStore } from '../store/checkboxStore.js';
import { useUiStore } from '../store/uiStore.js';

export const useSocket = () => {
  const token = useAuthStore((state) => state.accessToken);
  const applyUpdate = useCheckboxStore((state) => state.applyUpdate);
  const applyUpdates = useCheckboxStore((state) => state.applyUpdates);
  const setConnection = useUiStore((state) => state.setConnection);
  const setRateLimit = useUiStore((state) => state.setRateLimit);

  useEffect(() => {
    const socket = getSocket(token);
    socket.auth = { token };
    socket.connect();

    const sync = () => {
      setConnection('connected');
      socket.emit('checkbox:sync', { lastSeq: useCheckboxStore.getState().lastSeq }, (response) => {
        if (response?.ok) applyUpdates(response.updates);
      });
    };

    socket.on('connect', sync);
    socket.on('disconnect', () => setConnection('disconnected'));
    socket.io.on('reconnect_attempt', () => setConnection('reconnecting'));
    socket.on('checkbox:update', applyUpdate);
    socket.on('rate_limit_exceeded', setRateLimit);

    return () => {
      socket.off('connect', sync);
      socket.off('disconnect');
      socket.io.off('reconnect_attempt');
      socket.off('checkbox:update', applyUpdate);
      socket.off('rate_limit_exceeded', setRateLimit);
    };
  }, [token, applyUpdate, applyUpdates, setConnection, setRateLimit]);
};
