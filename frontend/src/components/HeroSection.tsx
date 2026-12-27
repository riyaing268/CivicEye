import { ArrowRight, Camera, MapPin, ShieldCheck, Layers } from 'lucide-react';

export default function HeroSection() {
  return (
    <section
      id="top"
      className="relative overflow-hidden bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950 px-4 py-16 sm:px-6 sm:py-24 lg:py-28"
    >
      {/* Subtle decorative glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-blue-600/15 blur-3xl"
      />

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-12">
        {/* Left Copy */}
        <div className="animate-fade-in-up lg:col-span-7">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-sky-500/30 bg-sky-500/10 px-4 py-1 text-xs font-semibold uppercase tracking-wider text-sky-300">
            Detect. Report. Track. Improve Roads.
          </p>
          <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
            AI-Powered Road Damage{' '}
            <span className="bg-gradient-to-r from-sky-400 to-blue-500 bg-clip-text text-transparent">
              Detection &amp; Reporting
            </span>
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            CivicEye helps citizens upload road photos, detect surface damage with a modular YOLO
            object detection pipeline, attach GPS coordinates, and track complaint status through a
            transparent monitoring dashboard.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#how-it-works"
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-sky-500 to-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-900/40 transition hover:from-sky-400 hover:to-blue-500"
            >
              See How It Works
              <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href="#damage-classes"
              className="rounded-lg border border-slate-700 bg-slate-900/70 px-6 py-3 text-sm font-semibold text-slate-200 transition hover:border-slate-500 hover:bg-slate-800/80"
            >
              View RDD2022 Classes
            </a>
          </div>

          <p className="mt-5 text-xs text-slate-400">
            Citizen reporting &amp; monitoring platform. Reports are not automatically submitted to
            government authorities unless an official integration is implemented.
          </p>
        </div>

        {/* Right Platform Pipeline Preview Card (No fake predictions or fake metrics) */}
        <div className="animate-fade-in-up lg:col-span-5">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-2xl shadow-blue-950/50 backdrop-blur">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h2 className="text-sm font-semibold text-white">Platform Pipeline</h2>
                <p className="text-xs text-slate-400">Modular architecture overview</p>
              </div>
              <span className="rounded-full bg-sky-500/15 px-2.5 py-1 text-[11px] font-medium text-sky-300">
                RDD2022 Ready
              </span>
            </div>

            <ul className="mt-5 space-y-4">
              <li className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-500/15 text-sky-400">
                  <Camera className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-medium text-white">Image Capture &amp; Validation</p>
                  <p className="text-xs text-slate-400">
                    Secure FastAPI upload handling with format and size checks.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-500/15 text-sky-400">
                  <Layers className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-medium text-white">YOLO Object Detection</p>
                  <p className="text-xs text-slate-400">
                    Detects D00, D10, D20, and D40 with bounding boxes &amp; confidence scores.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-500/15 text-sky-400">
                  <MapPin className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-medium text-white">GPS &amp; Leaflet Map View</p>
                  <p className="text-xs text-slate-400">
                    Captures coordinates with user consent and plots markers on OpenStreetMap.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-500/15 text-sky-400">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-medium text-white">Role-Based Status Tracking</p>
                  <p className="text-xs text-slate-400">
                    Separate Citizen and Admin workflows with full status history.
                  </p>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
