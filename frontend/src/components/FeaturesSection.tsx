import { CheckCircle2, Shield, Smartphone, ScanSearch } from 'lucide-react';

const MODULE_GROUPS = [
  {
    icon: Smartphone,
    title: 'Citizen Module',
    subtitle: 'Report & track local road issues',
    items: [
      'Secure registration and login',
      'Upload or capture road damage photos',
      'Permission-based GPS coordinate capture',
      'Personal report history & status tracking',
    ],
  },
  {
    icon: ScanSearch,
    title: 'AI Detection Module',
    subtitle: 'Modular YOLO + RDD2022 pipeline',
    items: [
      'Bounding box visualization on uploaded images',
      'Multi-detection support per road report',
      'Damage category & confidence score display',
      'No fake predictions — clear demo label if untrained',
    ],
  },
  {
    icon: Shield,
    title: 'Admin Module',
    subtitle: 'Monitor, filter & manage submissions',
    items: [
      'Role-protected administrator dashboard',
      'Filter by damage type, location, and status',
      'Update complaint status with audit history',
      'Interactive map view of reported locations',
    ],
  },
];

export default function FeaturesSection() {
  return (
    <section id="features" className="bg-white px-4 py-16 text-slate-900 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">
            Key Features
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            Built around three core modules
          </h2>
          <p className="mt-3 text-sm text-slate-600 sm:text-base">
            Clean separation between user workflows, administrator controls, and computer vision
            inference.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {MODULE_GROUPS.map(({ icon: Icon, title, subtitle, items }) => (
            <div
              key={title}
              className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-blue-200 hover:shadow-md"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-slate-900 to-blue-900 text-sky-300">
                <Icon className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">{title}</h3>
              <p className="mt-1 text-xs font-medium text-blue-700">{subtitle}</p>
              <ul className="mt-5 space-y-2.5 text-sm text-slate-600">
                {items.map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
