import { useEffect } from 'react';
import { useAuthStore } from '../store/authStore.js';

export const useAuthBootstrap = () => {
  const bootstrap = useAuthStore((state) => state.bootstrap);
  useEffect(() => {
    bootstrap();
  }, [bootstrap]);
};
