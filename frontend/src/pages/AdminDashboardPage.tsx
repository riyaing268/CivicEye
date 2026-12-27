import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  FileText,
  Loader2,
  Wrench,
} from 'lucide-react';
import AppShell from '../components/AppShell';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import {
  fetchAdminStats,
  fetchAllReports,
  type Report,
  type ReportStats,
} from '../services/api';

export default function AdminDashboardPage() {
  const { token } = useAuth();
  const [stats, setStats] = useState<ReportStats | null>(null);
  const [recent, setRecent] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) return;
    let active = true;
    Promise.all([fetchAdminStats(token), fetchAllReports(token)])
      .then(([s, list]) => {
        if (active) {
          setStats(s);
          setRecent(list.slice(0, 6));
        }
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load admin dashboard');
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
      title="Admin Dashboard"
      subtitle="Monitor all citizen road damage submissions and complaint progress."
    >
      {error && (
        <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-16 text-slate-600">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-blue-600" />
          Loading admin dashboard...
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-600">Total Complaints</span>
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
                <span className="text-sm font-medium text-slate-600">In Progress</span>
                <Wrench className="h-5 w-5 text-sky-600" />
              </div>
              <p className="mt-2 text-3xl font-bold text-slate-900">{stats?.in_progress ?? 0}</p>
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
            <h2 className="text-lg font-bold text-slate-900">Recent Submissions</h2>
            <Link
              to="/admin/reports"
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-sky-600 to-blue-700 px-4 py-2 text-sm font-semibold text-white transition hover:from-sky-500 hover:to-blue-600"
            >
              <ClipboardList className="h-4 w-4" />
              Manage All Reports
            </Link>
          </div>

          <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            {recent.length === 0 ? (
              <p className="p-10 text-center text-sm text-slate-600">
                No citizen reports have been submitted yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-3">ID</th>
                      <th className="px-4 py-3">User ID</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3">Location</th>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {recent.map((report) => (
                      <tr key={report.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-mono text-xs text-slate-600">#{report.id}</td>
                        <td className="px-4 py-3 text-slate-600">{report.user_id}</td>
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
