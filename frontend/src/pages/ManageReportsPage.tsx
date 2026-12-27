import { useEffect, useMemo, useState } from 'react';
import { Loader2, Search } from 'lucide-react';
import AppShell from '../components/AppShell';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import {
  fetchAllReports,
  resolveImageUrl,
  updateReportStatus,
  type Report,
} from '../services/api';

const STATUS_OPTIONS = ['pending', 'in_progress', 'resolved', 'rejected'] as const;
const DAMAGE_OPTIONS = ['D00', 'D10', 'D20', 'D40', 'pending_detection'] as const;

export default function ManageReportsPage() {
  const { token } = useAuth();
  const [reports, setReports] = useState<Report[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [damageFilter, setDamageFilter] = useState('');
  const [locationQuery, setLocationQuery] = useState('');
  const [newStatus, setNewStatus] = useState<string>('pending');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) return;
    let active = true;
    setLoading(true);
    fetchAllReports(token, {
      status: statusFilter || undefined,
      damage_type: damageFilter || undefined,
    })
      .then((list) => {
        if (active) {
          setReports(list);
          if (list.length > 0 && !list.some((r) => r.id === selectedId)) {
            setSelectedId(list[0].id);
            setNewStatus(list[0].status);
          } else if (list.length === 0) {
            setSelectedId(null);
          }
        }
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
  }, [token, statusFilter, damageFilter]);

  const filteredReports = useMemo(() => {
    const q = locationQuery.trim().toLowerCase();
    if (!q) return reports;
    return reports.filter((r) => {
      const coords =
        r.latitude != null && r.longitude != null
          ? `${r.latitude.toFixed(5)}, ${r.longitude.toFixed(5)}`
          : 'not provided';
      return coords.toLowerCase().includes(q) || String(r.id).includes(q);
    });
  }, [reports, locationQuery]);

  const selected = filteredReports.find((r) => r.id === selectedId) ?? filteredReports[0] ?? null;

  useEffect(() => {
    if (selected) {
      setNewStatus(selected.status);
    }
  }, [selected?.id, selected?.status]);

  async function handleStatusSave() {
    if (!token || !selected) return;
    setSaving(true);
    setError('');
    try {
      const updated = await updateReportStatus(token, selected.id, newStatus);
      setReports((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status');
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell
      title="Manage Reports"
      subtitle="Filter submitted reports, inspect images and detections, and update statuses."
    >
      {error && (
        <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="mb-6 grid gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-3">
        <div>
          <label className="block text-xs font-medium text-slate-600">Status</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
          >
            <option value="">All statuses</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s.replace('_', ' ')}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600">Damage Category</label>
          <select
            value={damageFilter}
            onChange={(e) => setDamageFilter(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
          >
            <option value="">All categories</option>
            {DAMAGE_OPTIONS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600">Location / ID Filter</label>
          <div className="relative mt-1">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={locationQuery}
              onChange={(e) => setLocationQuery(e.target.value)}
              placeholder="e.g. 19.07 or report ID"
              className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm text-slate-900"
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16 text-slate-600">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-blue-600" />
          Loading reports...
        </div>
      ) : filteredReports.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-600">
          No reports match your current filters.
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* List */}
          <div className="space-y-2 lg:col-span-5">
            {filteredReports.map((report) => {
              const isActive = selected?.id === report.id;
              return (
                <button
                  key={report.id}
                  type="button"
                  onClick={() => setSelectedId(report.id)}
                  className={`w-full rounded-xl border p-4 text-left transition ${
                    isActive
                      ? 'border-blue-500 bg-blue-50/70 shadow-sm'
                      : 'border-slate-200 bg-white hover:border-blue-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-slate-500">#{report.id}</span>
                    <StatusBadge status={report.status} />
                  </div>
                  <p className="mt-1 text-sm font-semibold text-slate-900">{report.damage_type}</p>
                  <p className="mt-1 text-xs text-slate-600">
                    {report.latitude != null && report.longitude != null
                      ? `${report.latitude.toFixed(4)}, ${report.longitude.toFixed(4)}`
                      : 'Location not provided'}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Detail panel */}
          {selected && (
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Report #{selected.id}</h2>
                  <p className="text-xs text-slate-500">
                    Submitted {new Date(selected.created_at).toLocaleString()} by User #{selected.user_id}
                  </p>
                </div>
                <StatusBadge status={selected.status} />
              </div>

              <img
                src={resolveImageUrl(selected.image_url)}
                alt={`Report ${selected.id}`}
                className="mt-4 max-h-72 w-full rounded-lg bg-slate-900 object-contain"
              />

              <div className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
                <div>
                  <p className="text-xs font-medium text-slate-500">Damage Category</p>
                  <p className="font-semibold text-slate-900">{selected.damage_type}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500">Coordinates</p>
                  <p className="font-mono text-xs text-slate-800">
                    {selected.latitude != null && selected.longitude != null
                      ? `${selected.latitude.toFixed(6)}, ${selected.longitude.toFixed(6)}`
                      : 'Not provided'}
                  </p>
                </div>
              </div>

              {/* Status Update Controls */}
              <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-4">
                <label className="block text-xs font-semibold uppercase text-slate-600">
                  Update Complaint Status
                </label>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>
                        {s.replace('_', ' ')}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleStatusSave}
                    disabled={saving || newStatus === selected.status}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-600 disabled:opacity-50"
                  >
                    {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                    Save Status
                  </button>
                </div>
              </div>

              {/* Detections */}
              <div className="mt-5">
                <h3 className="text-xs font-semibold uppercase text-slate-600">Detections</h3>
                {selected.detections.length === 0 ? (
                  <p className="mt-1 text-xs text-slate-500">
                    No AI detections stored for this report.
                  </p>
                ) : (
                  <ul className="mt-2 space-y-1.5 text-xs">
                    {selected.detections.map((d) => (
                      <li
                        key={d.id}
                        className="flex items-center justify-between rounded-md border border-slate-200 px-3 py-1.5"
                      >
                        <span className="font-medium text-slate-900">{d.class_name}</span>
                        <span className="font-mono text-blue-700">
                          {(d.confidence * 100).toFixed(1)}%
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Status History */}
              <div className="mt-5">
                <h3 className="text-xs font-semibold uppercase text-slate-600">Status History</h3>
                <ul className="mt-2 space-y-1.5 text-xs text-slate-600">
                  {selected.status_history.map((h) => (
                    <li key={h.id} className="flex items-center justify-between">
                      <span>
                        <span className="font-medium">{h.old_status}</span> &rarr;{' '}
                        <span className="font-semibold text-slate-900">{h.new_status}</span>
                      </span>
                      <span>{new Date(h.updated_at).toLocaleString()}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      )}
    </AppShell>
  );
}
