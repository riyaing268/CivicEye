import { AlertTriangle } from 'lucide-react';
import { DAMAGE_CLASSES } from '../data/landingContent';

export default function DamageClassesSection() {
  return (
    <section
      id="damage-classes"
      className="bg-slate-950 px-4 py-16 text-slate-100 sm:px-6"
    >
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-400">
              RDD2022 Target Classes
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-white">
              Initial road damage categories
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              The upcoming YOLO model (Phases 5–7) will be trained to detect these four standard
              RDD2022 pavement damage classes.
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-xs text-slate-300">
            <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />
            Model integration scheduled for Phase 7
          </span>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {DAMAGE_CLASSES.map((cls) => (
            <div
              key={cls.code}
              className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 transition hover:border-sky-500/50"
            >
              <span className="inline-block rounded-md bg-sky-500/15 px-2.5 py-1 font-mono text-xs font-bold text-sky-300">
                {cls.code}
              </span>
              <h3 className="mt-3 text-base font-semibold text-white">{cls.name}</h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">{cls.description}</p>
              <p className="mt-4 border-t border-slate-800 pt-3 text-[11px] font-medium text-sky-300/90">
                {cls.severityHint}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
