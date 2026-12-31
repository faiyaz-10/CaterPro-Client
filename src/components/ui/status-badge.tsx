import { statusLabel } from '@/lib/api';

const LIVE_STATES = new Set(['pending', 'preparation', 'in_progress', 'in_review', 'open']);

export function StatusBadge({ value }: { value: string }) {
  const normalized = value || 'pending';
  const isLive = LIVE_STATES.has(normalized);
  return (
    <span className={`status-pill status-${normalized}`}>
      {isLive ? (
        <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-current opacity-65" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-current" />
        </span>
      ) : (
        <span className="h-1.5 w-1.5 rounded-full bg-current opacity-75" aria-hidden="true" />
      )}
      {statusLabel(normalized)}
    </span>
  );
}
