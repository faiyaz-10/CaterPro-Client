'use client';

import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertTriangle, X } from 'lucide-react';

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = true,
  busy = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !busy) onCancel();
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, busy, onCancel]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[90] grid place-items-center bg-charcoal/55 p-4 backdrop-blur-xs"
          onClick={() => {
            if (!busy) onCancel();
          }}
        >
          <motion.div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-dialog-title"
            aria-describedby="confirm-dialog-description"
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 6 }}
            transition={{ duration: 0.16 }}
            onClick={(event) => event.stopPropagation()}
            className="panel w-full max-w-md p-6 shadow-elevated"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span
                  className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${
                    destructive ? 'bg-danger-soft text-danger' : 'bg-sagebg text-forest'
                  }`}
                >
                  <AlertTriangle size={18} />
                </span>
                <h3
                  id="confirm-dialog-title"
                  className="font-display text-2xl font-semibold text-charcoal"
                >
                  {title}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close dialog"
                disabled={busy}
                onClick={onCancel}
                className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-neutralwarm text-mutedcopy transition hover:border-charcoal hover:text-charcoal disabled:opacity-50"
              >
                <X size={15} />
              </button>
            </div>
            <p
              id="confirm-dialog-description"
              className="mt-3 text-sm leading-6 text-slatecopy"
            >
              {message}
            </p>
            <div className="mt-6 flex flex-col-reverse justify-end gap-2 sm:flex-row">
              <button
                type="button"
                disabled={busy}
                onClick={onCancel}
                className="btn-secondary !min-h-[40px] !px-4 !text-xs disabled:opacity-50"
              >
                {cancelLabel}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={onConfirm}
                className={`inline-flex min-h-[40px] items-center justify-center rounded-full px-5 text-xs font-semibold text-white transition disabled:opacity-50 ${
                  destructive
                    ? 'bg-danger hover:bg-red-800'
                    : 'bg-forest hover:bg-forest-soft'
                }`}
              >
                {busy ? 'Working…' : confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
