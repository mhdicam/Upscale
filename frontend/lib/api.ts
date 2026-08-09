import axios from 'axios';

const API_BASE = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000';

interface UpscaleResponse {
  job_id: string;
  status: 'queued' | 'processing' | 'done' | 'failed';
}

interface JobStatusResponse {
  job_id: string;
  status: 'queued' | 'processing' | 'done' | 'failed';
  progress?: number;
  result_url?: string;
  error?: string;
}

export async function uploadImage(file: File, scale: 2 | 4): Promise<UpscaleResponse> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('scale', scale.toString());

  const { data } = await axios.post<UpscaleResponse>(`${API_BASE}/api/upscale`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function getJobStatus(jobId: string): Promise<JobStatusResponse> {
  const { data } = await axios.get<JobStatusResponse>(`${API_BASE}/api/status/${jobId}`);
  return data;
}

export function getResultUrl(jobId: string): string {
  return `${API_BASE}/api/result/${jobId}`;
}
