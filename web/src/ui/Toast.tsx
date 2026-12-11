import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';

type ToastFn = (text: string, undo?: () => void) => void;
const ToastContext = createContext<ToastFn>(() => undefined);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ text: string; undo?: () => void } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const show = useCallback<ToastFn>((text, undo) => {
    clearTimeout(timer.current);
    setToast({ text, undo });
    timer.current = setTimeout(() => setToast(null), undo ? 5000 : 2500);
  }, []);
  return (
    <ToastContext.Provider value={show}>
      {children}
      <div className={toast ? 'toast on' : 'toast'} role="status" style={{ pointerEvents: toast?.undo ? 'auto' : 'none' }}>
        {toast?.text}
        {toast?.undo && (
          <button type="button" onClick={() => { toast.undo!(); setToast(null); }}>Deshacer</button>
        )}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
