import { ArrowRight, Code2 } from 'lucide-react';

export default function CtaSection() {
  return (
    <section
      id="get-started"
      className="bg-gradient-to-br from-slate-900 via-blue-950 to-slate-950 px-4 py-16 text-center text-white sm:px-6"
    >
      <div className="mx-auto max-w-3xl">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-sky-500/15 text-sky-300">
          <Code2 className="h-6 w-6" />
        </div>
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Ready to explore CivicEye as it grows?
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
          Phase 2 delivers the responsive landing UI. Authentication, image upload, AI detection,
          database storage, and interactive maps will connect directly to the FastAPI backend in
          upcoming phases.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a
            href="#top"
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-sky-500 to-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-900/40 transition hover:from-sky-400 hover:to-blue-500"
          >
            Back to Top
            <ArrowRight className="h-4 w-4" />
          </a>
          <a
            href="http://127.0.0.1:8000/docs"
            target="_blank"
            rel="noreferrer"
            className="rounded-lg border border-slate-600 bg-slate-900/70 px-6 py-3 text-sm font-semibold text-slate-200 transition hover:border-sky-400 hover:text-white"
          >
            Open FastAPI Docs
          </a>
        </div>
      </div>
    </section>
  );
}
