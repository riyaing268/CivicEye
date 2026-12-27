import { useState, type ChangeEvent, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Camera, Loader2, MapPin, Send } from 'lucide-react';
import AppShell from '../components/AppShell';
import BoundingBoxPreview from '../components/BoundingBoxPreview';
import LocationMap from '../components/LocationMap';
import { useAuth } from '../context/AuthContext';
import {
  createReport,
  detectDamageImage,
  type DetectionResponse,
} from '../services/api';

export default function ReportDamagePage() {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [file, setFile] = useState<File | null>(null);
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [detection, setDetection] = useState<DetectionResponse | null>(null);
  const [detecting, setDetecting] = useState(false);

  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [gpsStatus, setGpsStatus] = useState<string>('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0] ?? null;
    setFile(selected);
    setDetection(null);
    setError('');
    if (localPreview) URL.revokeObjectURL(localPreview);
    setLocalPreview(selected ? URL.createObjectURL(selected) : null);
  }

  async function handleDetect() {
    if (!file) return;
    setDetecting(true);
    setError('');
    try {
      const result = await detectDamageImage(file, 0.25);
      setDetection(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Detection request failed');
    } finally {
      setDetecting(false);
    }
  }

  function handleCaptureGps() {
    if (!navigator.geolocation) {
      setGpsStatus('Geolocation is not supported by your browser.');
      return;
    }
    setGpsStatus('Requesting location permission...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitude(pos.coords.latitude);
        setLongitude(pos.coords.longitude);
        setGpsStatus('Location captured.');
      },
      (err) => {
        setGpsStatus(`Could not capture location: ${err.message}`);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!token || !detection) return;
    setSubmitting(true);
    setError('');
    try {
      const top =
        detection.detections.length > 0
          ? detection.detections.reduce((a, b) => (a.confidence >= b.confidence ? a : b))
          : null;

      await createReport(token, {
        image_url: detection.image_url,
        latitude,
        longitude,
        damage_type: top ? top.class_name : 'pending_detection',
        confidence: top ? top.confidence : null,
        detections: detection.detections.map((d) => ({
          class_name: d.class_name,
          confidence: d.confidence,
          bounding_box: d.bounding_box,
        })),
      });
      navigate('/my-reports');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit report');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AppShell
      title="Report Road Damage"
      subtitle="Upload a road image, run AI detection, attach your GPS location, and submit."
    >
      {error && (
        <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-12">
        {/* Left: Upload & Preview */}
        <div className="space-y-4 lg:col-span-7">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900">1. Upload Road Image</h2>
            <p className="mt-1 text-xs text-slate-500">Supported formats: JPG, JPEG, PNG, WEBP.</p>

            <label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center transition hover:border-blue-400 hover:bg-blue-50/40">
              <Camera className="h-8 w-8 text-blue-700" />
              <span className="mt-2 text-sm font-medium text-slate-700">
                {file ? file.name : 'Click to select or capture a road photo'}
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                capture="environment"
                className="hidden"
                onChange={handleFileChange}
              />
            </label>

            {file && (
              <button
                type="button"
                onClick={handleDetect}
                disabled={detecting}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
              >
                {detecting && <Loader2 className="h-4 w-4 animate-spin" />}
                Upload &amp; Run AI Detection
              </button>
            )}
          </div>

          {detection ? (
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-3 text-base font-semibold text-slate-900">Detection Preview</h2>
              <BoundingBoxPreview
                imageUrl={detection.image_url}
                imageWidth={detection.image_width}
                imageHeight={detection.image_height}
                detections={detection.detections}
              />
            </div>
          ) : (
            localPreview && (
              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="mb-3 text-base font-semibold text-slate-900">Image Preview</h2>
                <img
                  src={localPreview}
                  alt="Selected road preview"
                  className="max-h-96 w-full rounded-lg object-contain bg-slate-900"
                />
              </div>
            )
          )}
        </div>

        {/* Right: Results, GPS, Submit */}
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900">2. AI Detection Results</h2>
            {!detection ? (
              <p className="mt-2 text-sm text-slate-500">
                Upload an image and click &ldquo;Upload &amp; Run AI Detection&rdquo; first.
              </p>
            ) : (
              <div className="mt-3 space-y-3">
                {detection.demo_mode && (
                  <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                    <p>{detection.message}</p>
                  </div>
                )}

                {detection.detections.length > 0 ? (
                  <ul className="space-y-2">
                    {detection.detections.map((d, i) => (
                      <li
                        key={`${d.class_name}-${i}`}
                        className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm"
                      >
                        <span className="font-medium text-slate-900">
                          {d.class_name} &mdash; {d.label}
                        </span>
                        <span className="font-mono text-xs text-blue-700">
                          {(d.confidence * 100).toFixed(1)}%
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  !detection.demo_mode && (
                    <p className="text-sm text-slate-600">{detection.message}</p>
                  )
                )}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900">3. Location (GPS)</h2>
            <p className="mt-1 text-xs text-slate-500">
              Your coordinates are only captured with your browser permission.
            </p>
            <button
              type="button"
              onClick={handleCaptureGps}
              className="mt-3 inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-800 hover:bg-blue-100"
            >
              <MapPin className="h-4 w-4" />
              Use My Current Location
            </button>

            {gpsStatus && <p className="mt-2 text-xs text-slate-600">{gpsStatus}</p>}
            {latitude != null && longitude != null && (
              <div className="mt-3 space-y-2">
                <p className="rounded-lg bg-slate-50 px-3 py-2 font-mono text-xs text-slate-700">
                  Lat: {latitude.toFixed(6)}, Lng: {longitude.toFixed(6)}
                </p>
                <LocationMap
                  heightClass="h-48"
                  markers={[
                    {
                      id: 0,
                      latitude,
                      longitude,
                      title: 'Report Location',
                      status: 'pending',
                    },
                  ]}
                />
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={!detection || submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-600 to-blue-700 px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:from-sky-500 hover:to-blue-600 disabled:opacity-50"
          >
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            Submit Road Damage Report
          </button>
          <p className="text-center text-[11px] text-slate-500">
            Reports are stored in CivicEye for monitoring and are not automatically sent to
            government authorities.
          </p>
        </div>
      </form>
    </AppShell>
  );
}
