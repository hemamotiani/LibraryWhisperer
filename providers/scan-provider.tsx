import { createContext, PropsWithChildren, useContext, useState } from 'react';
import type { ScanState } from '@/types/scan';

type ScanContextValue = { scan: ScanState | null; setScan: React.Dispatch<React.SetStateAction<ScanState | null>> };
const ScanContext = createContext<ScanContextValue | undefined>(undefined);

export function ScanProvider({ children }: PropsWithChildren) {
  const [scan, setScan] = useState<ScanState | null>(null);
  return <ScanContext.Provider value={{ scan, setScan }}>{children}</ScanContext.Provider>;
}
export function useScan() {
  const value = useContext(ScanContext);
  if (!value) throw new Error('useScan must be used inside ScanProvider');
  return value;
}
