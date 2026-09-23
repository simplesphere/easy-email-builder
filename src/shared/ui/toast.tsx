import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { cn } from '@shared/lib/cn';
import type { ToastContextValue, ToastItem } from './types';

const ToastContext = createContext<ToastContextValue>({ toast: () => undefined });

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const counter = useRef(0);

  const toast = useCallback((message: string, icon?: ReactNode) => {
    const id = ++counter.current;
    setItems((prev) => [...prev, { id, message, icon }]);
    setTimeout(() => {
      setItems((prev) => prev.map((item) => (item.id === id ? { ...item, leaving: true } : item)));
      setTimeout(() => setItems((prev) => prev.filter((item) => item.id !== id)), 200);
    }, 2400);
  }, []);

  const value = useMemo(() => ({ toast }), [toast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed top-20 left-1/2 z-[300] flex -translate-x-1/2 flex-col items-center gap-2">
        {items.map((item) => (
          <div
            key={item.id}
            role="status"
            className={cn(
              'pointer-events-auto flex items-center gap-2.5 rounded-[10px] bg-inverse px-4 py-2.5 text-[13px] font-medium text-inverse-foreground shadow-menu',
              item.leaving ? 'animate-toast-out' : 'animate-toast-in',
            )}
          >
            <span className="text-success">{item.icon ?? <CheckCircle2 size={16} />}</span>
            {item.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  return useContext(ToastContext);
}
