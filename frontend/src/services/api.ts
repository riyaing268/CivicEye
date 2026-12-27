export interface ComponentStatus {
  database_connected: boolean;
  upload_dir_exists: boolean;
  ai_model_loaded: boolean;
  ai_demo_mode: boolean;
}

export interface HealthResponse {
  status: 'ok' | 'degraded';
  service: string;
  version: string;
  environment: string;
  timestamp: string;
  components: ComponentStatus;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'citizen' | 'admin' | string;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface BoundingBox {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface DetectionItem {
  class_name: string;
  label: string;
  confidence: number;
  bounding_box: BoundingBox;
}

export interface DetectionResponse {
  image_url: string;
  image_filename: string;
  image_width: number;
  image_height: number;
  model_loaded: boolean;
  demo_mode: boolean;
  confidence_threshold: number;
  detections: DetectionItem[];
  message: string;
}

export interface ReportDetection {
  id: number;
  class_name: string;
  confidence: number;
  bounding_box: BoundingBox;
}

export interface StatusHistoryItem {
  id: number;
  old_status: string;
  new_status: string;
  updated_at: string;
}

export interface Report {
  id: number;
  user_id: number;
  image_url: string;
  latitude: number | null;
  longitude: number | null;
  damage_type: string;
  confidence: number | null;
  status: 'pending' | 'in_progress' | 'resolved' | 'rejected' | string;
  created_at: string;
  detections: ReportDetection[];
  status_history: StatusHistoryItem[];
}

export interface ReportStats {
  total: number;
  pending: number;
  in_progress: number;
  resolved: number;
  rejected: number;
}

export interface CreateReportPayload {
  image_url: string;
  latitude: number | null;
  longitude: number | null;
  damage_type: string;
  confidence: number | null;
  detections: Array<{
    class_name: string;
    confidence: number;
    bounding_box: BoundingBox;
  }>;
}

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, '') || 'http://127.0.0.1:8000';

export function resolveImageUrl(path: string): string {
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  return `${API_BASE_URL}${path.startsWith('/') ? '' : '/'}${path}`;
}

async function parseError(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as { detail?: string };
    if (typeof data.detail === 'string') return data.detail;
  } catch {
    // ignore JSON parse failure
  }
  return `Request failed with status ${response.status}`;
}

export async function fetchHealth(): Promise<HealthResponse> {
  const response = await fetch(`${API_BASE_URL}/api/v1/health`);
  if (!response.ok) throw new Error(await parseError(response));
  return response.json() as Promise<HealthResponse>;
}

export async function registerUser(
  name: string,
  email: string,
  password: string
): Promise<User> {
  const response = await fetch(`${API_BASE_URL}/api/v1/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password }),
  });
  if (!response.ok) throw new Error(await parseError(response));
  return response.json() as Promise<User>;
}

export async function loginUser(email: string, password: string): Promise<AuthResponse> {
  const response = await fetch(`${API_BASE_URL}/api/v1/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!response.ok) throw new Error(await parseError(response));
  return response.json() as Promise<AuthResponse>;
}

export async function fetchCurrentUser(token: string): Promise<User> {
  const response = await fetch(`${API_BASE_URL}/api/v1/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error(await parseError(response));
  return response.json() as Promise<User>;
}

export async function detectDamageImage(file: File, conf = 0.25): Promise<DetectionResponse> {
  const formData = new FormData();
  formData.append('file', file);
  const response = await fetch(`${API_BASE_URL}/api/v1/detection/predict?conf=${conf}`, {
    method: 'POST',
    body: formData,
  });
  if (!response.ok) throw new Error(await parseError(response));
  return response.json() as Promise<DetectionResponse>;
}

export async function createReport(token: string, payload: CreateReportPayload): Promise<Report> {
  const response = await fetch(`${API_BASE_URL}/api/v1/reports`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  if (!response.ok) throw new Error(await parseError(response));
  return response.json() as Promise<Report>;
}

export async function fetchMyReports(token: string): Promise<Report[]> {
  const response = await fetch(`${API_BASE_URL}/api/v1/reports/my`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error(await parseError(response));
  return response.json() as Promise<Report[]>;
}

export async function fetchMyStats(token: string): Promise<ReportStats> {
  const response = await fetch(`${API_BASE_URL}/api/v1/reports/my/stats`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error(await parseError(response));
  return response.json() as Promise<ReportStats>;
}

export async function fetchAllReports(
  token: string,
  filters?: { status?: string; damage_type?: string }
): Promise<Report[]> {
  const params = new URLSearchParams();
  if (filters?.status) params.set('status', filters.status);
  if (filters?.damage_type) params.set('damage_type', filters.damage_type);
  const query = params.toString() ? `?${params.toString()}` : '';
  const response = await fetch(`${API_BASE_URL}/api/v1/reports${query}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error(await parseError(response));
  return response.json() as Promise<Report[]>;
}

export async function fetchAdminStats(token: string): Promise<ReportStats> {
  const response = await fetch(`${API_BASE_URL}/api/v1/reports/stats/admin`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error(await parseError(response));
  return response.json() as Promise<ReportStats>;
}

export async function updateReportStatus(
  token: string,
  reportId: number,
  status: string
): Promise<Report> {
  const response = await fetch(`${API_BASE_URL}/api/v1/reports/${reportId}/status`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status }),
  });
  if (!response.ok) throw new Error(await parseError(response));
  return response.json() as Promise<Report>;
}
