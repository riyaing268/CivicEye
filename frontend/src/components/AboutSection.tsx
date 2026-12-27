import { Info } from 'lucide-react';

export default function AboutSection() {
  return (
    <section id="about" className="bg-white px-4 py-16 text-slate-900 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="grid items-start gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">
              About CivicEye
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              Turning road photos into structured, trackable reports
            </h2>
          </div>

          <div className="space-y-4 text-sm leading-relaxed text-slate-600 sm:text-base lg:col-span-7">
            <p>
              Damaged roads cause safety hazards, vehicle wear, and traffic disruption. CivicEye
              combines computer vision with citizen reporting so road issues can be documented
              consistently with images, detected damage categories, and geographical coordinates.
            </p>
            <p>
              Built with a modular stack—<strong>React + TypeScript</strong> on the frontend,{' '}
              <strong>FastAPI</strong> on the backend, <strong>YOLO + OpenCV</strong> for AI
              detection, <strong>PostgreSQL</strong> for persistence, and{' '}
              <strong>Leaflet + OpenStreetMap</strong> for mapping—each layer is cleanly separated
              for real-world maintainability.
            </p>

            <div className="mt-4 flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-4 text-xs text-slate-700 sm:text-sm">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" />
              <p>
                <strong>Transparency Note:</strong> CivicEye is a citizen reporting and monitoring
                platform. It does not claim to automatically submit complaints to government
                authorities unless an official integration is implemented.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
