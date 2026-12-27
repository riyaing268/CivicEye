import { useEffect, useMemo, useState } from 'react';
import { Loader2 } from 'lucide-react';
import AppShell from '../components/AppShell';
import LocationMap, { type MapMarkerItem } from '../components/LocationMap';
import { useAuth } from '../context/AuthContext';
import { fetchAllReports, fetchMyReports, type Report } from '../services/api';

export default function MapViewPage() {
  const { token, user } = useAuth();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token || !user) return;
    let active = true;
    const loader = user.role === 'admin' ? fetchAllReports(token) : fetchMyReports(token);
    loader
      .then((data) => {
        if (active) setReports(data);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load map reports');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token, user]);

  const markers = useMemo<MapMarkerItem[]>(() => {
    return reports
      .filter(
        (r): r is Report & { latitude: number; longitude: number } =>
          r.latitude != null && r.longitude != null
      )
      .map((r) => ({
        id: r.id,
        latitude: r.latitude,
        longitude: r.longitude,
        title: `Report #${r.id}`,
        status: r.status,
        damageType: r.damage_type,
        imageUrl: r.image_url,
      }));
  }, [reports]);

  return (
    <AppShell
      title="Road Damage Map View"
      subtitle={
        user?.role === 'admin'
          ? 'Interactive OpenStreetMap view of all submitted citizen reports with GPS coordinates.'
          : 'Interactive OpenStreetMap view of your submitted reports with GPS coordinates.'
      }
    >
      {error && (
        <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-16 text-slate-600">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-blue-600" />
          Loading map markers...
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs shadow-sm">
            <span className="font-medium text-slate-700">
              Showing <strong>{markers.length}</strong> mapped report(s) out of{' '}
              <strong>{reports.length}</strong> total.
            </span>
            <div className="flex flex-wrap items-center gap-3 text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-600" /> Pending
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-sky-600" /> In Progress
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" /> Resolved
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-600" /> Rejected
              </span>
            </div>
          </div>

          <LocationMap markers={markers} heightClass="h-[520px]" />
        </div>
      )}
    </AppShell>
  );
}
