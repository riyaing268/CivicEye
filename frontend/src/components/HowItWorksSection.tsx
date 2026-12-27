import { Camera, Cpu, MapPin, ClipboardCheck } from 'lucide-react';
import { WORKFLOW_STEPS } from '../data/landingContent';

const STEP_ICONS = [Camera, Cpu, MapPin, ClipboardCheck];

export default function HowItWorksSection() {
  return (
    <section id="how-it-works" className="border-y border-slate-200 bg-slate-50 px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">
            How It Works
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            Four steps from photo to tracked report
          </h2>
          <p className="mt-3 text-sm text-slate-600 sm:text-base">
            A simple, guided workflow designed for both citizens reporting issues and administrators
            reviewing submissions.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {WORKFLOW_STEPS.map((item, idx) => {
            const Icon = STEP_ICONS[idx];
            return (
              <div
                key={item.step}
                className="group relative rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"
              >
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-50 text-blue-700 transition group-hover:bg-blue-600 group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="text-xs font-bold tracking-widest text-slate-300">
                    {item.step}
                  </span>
                </div>
                <h3 className="text-base font-semibold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
