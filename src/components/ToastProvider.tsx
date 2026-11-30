'use client';

import React, { createContext, useCallback, useContext, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

type ToastKind = 'success' | 'error' | 'info';

interface ToastItem {
  id: string;
  title: string;
  description?: string;
  kind: ToastKind;
}

interface ConfirmOptions {
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
}

interface ToastContextValue {
  showToast: (toast: Omit<ToastItem, 'id'>) => void;
  confirmAction: (opts: ConfirmOptions) => Promise<boolean>;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [confirmState, setConfirmState] = useState<{
    opts: ConfirmOptions;
    resolve: (value: boolean) => void;
  } | null>(null);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (toast: Omit<ToastItem, 'id'>) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
      setTimeout(() => {
        dismiss(id);
      }, 4500);
    },
    [dismiss]
  );

  const confirmAction = useCallback((opts: ConfirmOptions) => {
    return new Promise<boolean>((resolve) => {
      setConfirmState({ opts, resolve });
    });
  }, []);

  function handleConfirmResolve(result: boolean) {
    if (confirmState) {
      confirmState.resolve(result);
      setConfirmState(null);
    }
  }

  return (
    <ToastContext.Provider value={{ showToast, confirmAction }}>
      {children}

      {/* Accessible Toast Stack */}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="fixed top-20 right-4 z-50 flex flex-col gap-2.5 w-[calc(100vw-2rem)] max-w-sm pointer-events-none"
      >
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.18 }}
              role="status"
              className={`pointer-events-auto rounded-xl border bg-white p-3.5 shadow-lg flex items-start gap-3 ${
                t.kind === 'error'
                  ? 'border-red-200'
                  : t.kind === 'success'
                  ? 'border-emerald-200'
                  : 'border-slate-200'
              }`}
            >
              {t.kind === 'error' ? (
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              ) : t.kind === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <Info className="w-4 h-4 text-[#0F1F3D] shrink-0 mt-0.5" />
              )}
              <div className="flex-1 min-w-0">
                <p className="text-[14px] font-semibold text-[#0F1F3D]">{t.title}</p>
                {t.description && <p className="text-[12px] font-normal text-slate-600 mt-0.5">{t.description}</p>}
              </div>
              <button
                type="button"
                onClick={() => dismiss(t.id)}
                aria-label="Close notification"
                className="p-1 text-slate-400 hover:text-slate-700 rounded"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Accessible Confirmation Dialog */}
      <AnimatePresence>
        {confirmState && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-dialog-title"
            className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.16 }}
              className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4"
            >
              <div className="space-y-1.5">
                <h2 id="confirm-dialog-title" className="text-[18px] sm:text-[20px] font-semibold tracking-[-0.015em] text-[#0F1F3D]">
                  {confirmState.opts.title}
                </h2>
                <p className="text-[15px] font-normal text-slate-600 leading-[1.6]">
                  {confirmState.opts.description}
                </p>
              </div>
              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => handleConfirmResolve(false)}
                  className="px-4 py-2.5 min-h-[42px] text-[14px] font-semibold text-[#0F1F3D] border border-slate-200 rounded-lg hover:bg-slate-50"
                >
                  {confirmState.opts.cancelLabel || 'Keep Order'}
                </button>
                <button
                  type="button"
                  onClick={() => handleConfirmResolve(true)}
                  className={`px-4 py-2.5 min-h-[42px] text-[14px] font-semibold text-white rounded-lg ${
                    confirmState.opts.destructive
                      ? 'bg-red-600 hover:bg-red-700'
                      : 'bg-[#01A039] hover:bg-[#01822E]'
                  }`}
                >
                  {confirmState.opts.confirmLabel || 'Confirm'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
