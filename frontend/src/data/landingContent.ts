export interface WorkflowStep {
  step: string;
  title: string;
  description: string;
}

export interface FeatureItem {
  title: string;
  description: string;
  category: 'Citizen' | 'AI Module' | 'Admin';
}

export interface DamageClass {
  code: string;
  name: string;
  description: string;
  severityHint: string;
}

export const NAV_LINKS = [
  { label: 'About', href: '#about' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Features', href: '#features' },
  { label: 'Damage Classes', href: '#damage-classes' },
] as const;

export const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    step: '01',
    title: 'Upload Road Image',
    description:
      'Capture or upload a clear photo of road surface damage from your phone, laptop, or desktop.',
  },
  {
    step: '02',
    title: 'Detect Damage (YOLO)',
    description:
      'Our modular object detection pipeline identifies damage categories and draws bounding boxes with confidence scores.',
  },
  {
    step: '03',
    title: 'Attach GPS Location',
    description:
      'Grant location permission to record coordinates and preview the exact road spot on an interactive OpenStreetMap view.',
  },
  {
    step: '04',
    title: 'Track Report Status',
    description:
      'Submit the report to your dashboard and monitor status updates as administrators review and manage complaints.',
  },
];

export const DAMAGE_CLASSES: DamageClass[] = [
  {
    code: 'D00',
    name: 'Longitudinal Crack',
    description:
      'Cracks running roughly parallel to the direction of traffic along the road surface.',
    severityHint: 'Surface wear & water intrusion risk',
  },
  {
    code: 'D10',
    name: 'Transverse Crack',
    description:
      'Cracks running perpendicular across the pavement, often caused by temperature shifts.',
    severityHint: 'Thermal & structural fatigue indicator',
  },
  {
    code: 'D20',
    name: 'Alligator Crack',
    description:
      'Interconnected network of cracks resembling alligator skin from repeated load stress.',
    severityHint: 'Progressive base layer deterioration',
  },
  {
    code: 'D40',
    name: 'Pothole',
    description:
      'Bowl-shaped depression in the pavement surface caused by moisture and traffic wear.',
    severityHint: 'High safety & vehicle damage risk',
  },
];
