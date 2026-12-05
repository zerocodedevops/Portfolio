import { useEffect } from 'react';
import { useAuthStore } from '../store/auth.store';
import { demoEvents } from '../api/client';
import { playAlertSound } from '../utils/audio';

export function useIncidentEvents({ soundEnabled = false } = {}) {
  const isConnected = useAuthStore((state) => state.isAuthenticated);
  useEffect(() => {
    if (!isConnected || !soundEnabled) return;
    function onChange(event: Event) {
      const { resource, id, method, data } = (event as CustomEvent).detail;
      if (resource !== 'incidents' || id || method !== 'post') return;
      if (data.severity === 'critica') playAlertSound('critica');
      else if (data.type === 'alarma' || data.type === 'sabotaje') playAlertSound('alarma');
    }
    demoEvents.addEventListener('changed', onChange);
    return () => demoEvents.removeEventListener('changed', onChange);
  }, [isConnected, soundEnabled]);
  return { isConnected };
}
