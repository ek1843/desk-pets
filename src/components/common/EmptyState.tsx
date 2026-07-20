import type { ReactNode } from 'react';

interface Props {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: ReactNode;
}

export default function EmptyState({ title, description, action, icon }: Props) {
  return (
    <div className="flex flex-col items-center text-center gap-2 py-14 px-6 rounded-2xl border border-dashed border-[var(--color-sky-200)] bg-[var(--color-cloud-50)]">
      {icon && <div className="mb-1 text-[var(--color-sky-300)]">{icon}</div>}
      <h3 className="font-display font-semibold text-[var(--color-ink-900)]">{title}</h3>
      {description && (
        <p className="text-sm text-[var(--color-ink-700)] max-w-sm">{description}</p>
      )}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
