import { useMemo } from 'react';
import { useStore } from '../store/useStore';
import { obtenerAhorroAcumulado } from '../utils/calculos';

export function useAhorroAcumulado() {
  const quincenas = useStore((s) => s.quincenas);

  return useMemo(
    () => obtenerAhorroAcumulado(quincenas),
    [quincenas]
  );
}
