import { Eye } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-slate-950 px-4 py-8 text-slate-400 sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
        <div className="flex items-center gap-2">
          <Eye className="h-4 w-4 text-sky-400" />
          <span className="text-sm font-semibold text-white">CivicEye</span>
          <span className="text-xs text-slate-500">
            &mdash; Detect. Report. Track. Improve Roads.
          </span>
        </div>
        <p className="text-xs text-slate-500">
          Citizen reporting &amp; monitoring platform. Built with React, TypeScript, Tailwind CSS &amp; FastAPI.
        </p>
      </div>
    </footer>
  );
}
