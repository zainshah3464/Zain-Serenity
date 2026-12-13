import type { ReactNode } from "react";
import { Inbox } from "lucide-react";

type EmptyStateProps = {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
};

export default function EmptyState({
  title,
  description,
  icon,
  action,
  className = "",
}: EmptyStateProps) {
  return (
    <section
      role="status"
      className={`still-empty-state flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--st-line)] bg-[var(--st-soft-surface)] px-5 py-12 text-center ${className}`}
    >
      <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-[var(--st-paper-muted)] text-[var(--st-muted-ink)]">
        {icon ?? <Inbox aria-hidden="true" size={21} strokeWidth={1.6} />}
      </div>
      <h2 className="font-serif text-xl tracking-tight text-[var(--st-forest-ink)]">{title}</h2>
      {description ? <p className="mt-2 max-w-md text-sm leading-6 text-[var(--st-muted-ink)]">{description}</p> : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </section>
  );
}
