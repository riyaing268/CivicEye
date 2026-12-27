import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import type { HealthResponse } from '../services/api';

export type ApiConnectionState =
  | { status: 'loading' }
  | { status: 'connected'; data: HealthResponse }
  | { status: 'offline'; message: string };

interface ApiStatusBadgeProps {
  health: ApiConnectionState;
}

export default function ApiStatusBadge({ health }: ApiStatusBadgeProps) {
  return (
    <div
      className="inline-flex items-center gap-2 rounded-full border border-slate-700/80 bg-slate-900/90 px-3 py-1.5 text-xs font-medium"
      role="status"
      aria-live="polite"
    >
      {health.status === 'loading' && (
        <>
          <Loader2 className="h-3.5 w-3.5 animate-spin text-sky-400" />
          <span className="text-slate-300">Checking API...</span>
        </>
      )}
      {health.status === 'connected' && (
        <>
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
          <span className="text-emerald-300">API Online (v{health.data.version})</span>
        </>
      )}
      {health.status === 'offline' && (
        <>
          <AlertCircle className="h-3.5 w-3.5 text-amber-400" />
          <span className="text-amber-300" title={health.message}>
            API Offline
          </span>
        </>
      )}
    </div>
  );
}
