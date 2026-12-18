"use client";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

interface DetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  columns: { key: string; label: string }[];
  data: Record<string, React.ReactNode>[];
  renderCell?: (item: Record<string, React.ReactNode>, columnKey: string) => React.ReactNode;
}

export default function DetailModal({
  isOpen,
  onClose,
  title,
  columns,
  data,
  renderCell,
}: DetailModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4">
          {/* Backdrop - lighter neutral */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 bg-[#0E1510]/70 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-detail-modal-title"
            onKeyDown={(event) => { if (event.key === "Escape") onClose(); }}
            className="relative bg-[var(--st-soft-surface)] text-[var(--st-forest-ink)] rounded-2xl shadow-2xl w-full max-w-5xl max-h-[min(88svh,900px)] flex flex-col overflow-hidden border border-[var(--st-line)]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header - BRIGHT sky/cyan gradient */}
            <div className="flex-shrink-0 flex items-center justify-between px-5 sm:px-6 py-4 bg-[#17211B] text-[#F1EFE6] border-b border-white/10">
              <h2 id="admin-detail-modal-title" className="text-lg font-semibold tracking-tight truncate pr-2 text-[#F1EFE6]">
                {title}
              </h2>
              <button
                onClick={onClose}
                className="flex-shrink-0 p-2 rounded-full hover:bg-[var(--st-soft-surface)]/10 transition-colors active:scale-90"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            {/* Scrollable Content Area */}
            <div className="flex-1 overflow-y-auto overscroll-contain p-3 sm:p-6">
              {data.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-slate-400">
                  <p className="text-lg font-medium">No data available.</p>
                </div>
              ) : (
                /* Horizontal scroll wrapper */
                <div className="overflow-x-auto rounded-xl border border-[var(--st-line)]">
                  {/* Table with min-width for mobile horizontal scroll */}
                  <table className="min-w-[560px] w-full text-sm">
                    <thead className="sticky top-0 z-10">
                      <tr className="border-b border-[var(--st-line)]">
                        {columns.map((col) => (
                          <th
                            key={col.key}
                            className="text-left px-4 sm:px-5 py-3 font-semibold text-[var(--st-muted-ink)] whitespace-nowrap"
                          >
                            {col.label}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {data.map((item, idx) => (
                        <motion.tr
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.02 }}
                          key={idx}
                          className="border-t border-[var(--st-line)] even:bg-[var(--st-paper-muted)]/35 hover:bg-[var(--st-paper-muted)] transition-colors"
                        >
                          {columns.map((col) => (
                            <td
                              key={col.key}
                              className="px-4 sm:px-5 py-3 text-[var(--st-forest-ink)] whitespace-nowrap"
                            >
                              {renderCell ? renderCell(item, col.key) : item[col.key]}
                            </td>
                          ))}
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}