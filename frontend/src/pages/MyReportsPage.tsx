import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import AppShell from '../components/AppShell';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { fetchMyReports, resolveImageUrl, type Report } from '../services/api';

export default function MyReportsPage() {
  const { token } = useAuth();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) return;
    let active = true;
    fetchMyReports(token)
      .then((data) => {
        if (active) setReports(data);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load reports');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  return (
    <AppShell
      title="My Reports"
      subtitle="History of road damage complaints you have submitted."
    >
      {error && (
        <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-16 text-slate-600">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-blue-600" />
          Loading your reports...
        </div>
      ) : reports.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-600">
          No reports submitted yet.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {reports.map((report) => (
            <div
              key={report.id}
              className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm sm:flex-row"
            >
              <img
                src={resolveImageUrl(report.image_url)}
                alt={`Report ${report.id}`}
                className="h-44 w-full bg-slate-900 object-cover sm:h-auto sm:w-40"
              />
              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-slate-500">Report #{report.id}</span>
                    <StatusBadge status={report.status} />
                  </div>
                  <h3 className="mt-1 text-base font-semibold text-slate-900">
                    {report.damage_type}
                  </h3>
                  {report.confidence != null && (
                    <p className="text-xs text-slate-600">
                      Confidence: {(report.confidence * 100).toFixed(1)}%
                    </p>
                  )}
                  <p className="mt-2 text-xs text-slate-600">
                    Location:{' '}
                    {report.latitude != null && report.longitude != null
                      ? `${report.latitude.toFixed(5)}, ${report.longitude.toFixed(5)}`
                      : 'Not provided'}
                  </p>
                </div>
                <p className="mt-3 text-[11px] text-slate-400">
                  Submitted {new Date(report.created_at).toLocaleString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </AppShell>
  );
}
