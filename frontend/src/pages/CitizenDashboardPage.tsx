import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Camera, CheckCircle2, Clock, FileText, Loader2 } from 'lucide-react';
import AppShell from '../components/AppShell';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import {
  fetchMyReports,
  fetchMyStats,
  type Report,
  type ReportStats,
} from '../services/api';

export default function CitizenDashboardPage() {
  const { token, user } = useAuth();
  const [stats, setStats] = useState<ReportStats | null>(null);
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) return;
    let active = true;
    Promise.all([fetchMyStats(token), fetchMyReports(token)])
      .then(([s, r]) => {
        if (active) {
          setStats(s);
          setReports(r.slice(0, 5));
        }
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load dashboard');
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
      title={`Welcome, ${user?.name ?? 'Citizen'}`}
      subtitle="Track your submitted road damage reports and submit new ones."
    >
      {error && (
        <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-16 text-slate-600">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-blue-600" />
          Loading dashboard...
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-600">Total Reports</span>
                <FileText className="h-5 w-5 text-blue-700" />
              </div>
              <p className="mt-2 text-3xl font-bold text-slate-900">{stats?.total ?? 0}</p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-600">Pending</span>
                <Clock className="h-5 w-5 text-amber-600" />
              </div>
              <p className="mt-2 text-3xl font-bold text-slate-900">{stats?.pending ?? 0}</p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-600">Resolved</span>
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              </div>
              <p className="mt-2 text-3xl font-bold text-slate-900">{stats?.resolved ?? 0}</p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-900">Recent Reports</h2>
            <Link
              to="/report"
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-sky-600 to-blue-700 px-4 py-2 text-sm font-semibold text-white transition hover:from-sky-500 hover:to-blue-600"
            >
              <Camera className="h-4 w-4" />
              Report Damage
            </Link>
          </div>

          <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            {reports.length === 0 ? (
              <div className="p-10 text-center">
                <p className="text-sm text-slate-600">You haven&apos;t submitted any reports yet.</p>
                <Link
                  to="/report"
                  className="mt-3 inline-block text-sm font-semibold text-blue-700 hover:underline"
                >
                  Submit your first road report →
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-3">ID</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3">Location</th>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {reports.map((report) => (
                      <tr key={report.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-mono text-xs text-slate-600">#{report.id}</td>
                        <td className="px-4 py-3 font-medium text-slate-900">{report.damage_type}</td>
                        <td className="px-4 py-3 text-slate-600">
                          {report.latitude != null && report.longitude != null
                            ? `${report.latitude.toFixed(4)}, ${report.longitude.toFixed(4)}`
                            : 'Not provided'}
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {new Date(report.created_at).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={report.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </AppShell>
  );
}
