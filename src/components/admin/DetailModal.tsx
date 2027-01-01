"use client";

import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Inbox } from "lucide-react";

interface DetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  columns: { key: string; label: string }[];
  data: Record<string, React.ReactNode>[];
  renderCell?: (
    item: Record<string, React.ReactNode>,
    columnKey: string
  ) => React.ReactNode;
}

export default function DetailModal({
  isOpen,
  onClose,
  title,
  columns,
  data,
  renderCell,
}: DetailModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);

  /* ----- Focus management + scroll lock ------------------------------ */
  useEffect(() => {
    if (!isOpen) return;

    previouslyFocusedRef.current = document.activeElement as HTMLElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const timer = window.setTimeout(() => {
      const root = dialogRef.current;
      if (!root) return;
      const focusable = root.querySelector<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      focusable?.focus();
    }, 0);

    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = previousOverflow;
      previouslyFocusedRef.current?.focus?.();
    };
  }, [isOpen]);

  /* ----- Escape + focus trap ----------------------------------------- */
  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;

      const root = dialogRef.current;
      if (!root) return;

      const focusables = root.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4"
          role="presentation"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 bg-[#0E1510]/70 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden="true"
          />

          {/* Dialog */}
          <motion.div
            ref={dialogRef}
            initial={{ scale: 0.96, opacity: 0, y: 16 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.96, opacity: 0, y: 16 }}
            transition={{ type: "spring", damping: 26, stiffness: 320 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-detail-modal-title"
            className="relative flex max-h-[min(88svh,900px)] w-full max-w-5xl flex-col overflow-hidden rounded-[22px] border border-[var(--st-line)] bg-[var(--st-soft-surface)] text-[var(--st-forest-ink)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <header className="flex flex-shrink-0 items-center justify-between border-b border-[var(--st-line)] bg-[var(--st-action-primary-bg)] px-5 py-4 text-[var(--st-action-primary-fg)] sm:px-6">
              <div className="min-w-0 pr-2">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--st-action-primary-fg)]/75">
                  Detail view
                </p>
                <h2
                  id="admin-detail-modal-title"
                  className="truncate font-serif text-lg tracking-[-0.02em] sm:text-xl"
                >
                  {title}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex-shrink-0 rounded-full p-2 text-[var(--st-action-primary-fg)] transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] active:scale-90"
                aria-label="Close detail view"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </header>

            {/* Scrollable body */}
            <div className="flex-1 overflow-y-auto overscroll-contain p-3 sm:p-6">
              {data.length === 0 ? (
                <div
                  className="flex flex-col items-center justify-center gap-3 py-16 text-center"
                  role="status"
                >
                  <Inbox
                    size={40}
                    className="text-[var(--st-muted-ink)]"
                    aria-hidden="true"
                  />
                  <p className="font-serif text-lg text-[var(--st-forest-ink)]">
                    Nothing here yet
                  </p>
                  <p className="text-sm text-[var(--st-muted-ink)]">
                    There are no records to show for this view.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-[var(--st-line)]">
                  <table className="min-w-[560px] w-full text-sm">
                    <caption className="sr-only">{title}</caption>
                    <thead className="sticky top-0 z-10 bg-[var(--st-paper-muted)]">
                      <tr className="border-b border-[var(--st-line)]">
                        {columns.map((col) => (
                          <th
                            key={col.key}
                            scope="col"
                            className="whitespace-nowrap px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--st-muted-ink)] sm:px-5"
                          >
                            {col.label}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {data.map((item, idx) => (
                        <tr
                          key={idx}
                          className="border-t border-[var(--st-line)] transition-colors even:bg-[var(--st-paper-muted)]/35 hover:bg-[var(--st-paper-muted)]"
                        >
                          {columns.map((col) => (
                            <td
                              key={col.key}
                              className="whitespace-nowrap px-4 py-3 text-[var(--st-forest-ink)] sm:px-5"
                            >
                              {renderCell ? renderCell(item, col.key) : item[col.key]}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Footer */}
            {data.length > 0 && (
              <footer className="flex flex-shrink-0 items-center justify-between border-t border-[var(--st-line)] bg-[var(--st-paper-muted)]/40 px-5 py-3 text-xs text-[var(--st-muted-ink)] sm:px-6">
                <span aria-live="polite">
                  Showing{" "}
                  <strong className="text-[var(--st-forest-ink)]">{data.length}</strong>{" "}
                  {data.length === 1 ? "record" : "records"}
                </span>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--st-forest-ink)] transition hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
                >
                  Close
                </button>
              </footer>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}