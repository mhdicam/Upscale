'use client';

import { useState, useCallback, useRef } from 'react';
import { uploadImage, getJobStatus, getResultUrl } from './api';

type JobStatus = 'idle' | 'uploading' | 'queued' | 'processing' | 'done' | 'failed';

interface UpscaleState {
  status: JobStatus;
  progress: number;
  jobId: string | null;
  resultUrl: string | null;
  error: string | null;
  originalPreview: string | null;
}

export function useUpscale() {
  const [state, setState] = useState<UpscaleState>({
    status: 'idle',
    progress: 0,
    jobId: null,
    resultUrl: null,
    error: null,
    originalPreview: null,
  });

  const pollingRef = useRef<NodeJS.Timeout | null>(null);

  const reset = useCallback(() => {
    if (pollingRef.current) {
      clearInterval(pollingRef.current);
      pollingRef.current = null;
    }
    setState({
      status: 'idle',
      progress: 0,
      jobId: null,
      resultUrl: null,
      error: null,
      originalPreview: null,
    });
  }, []);

  const startUpscale = useCallback(async (file: File, scale: 2 | 4) => {
    // Set preview
    const preview = URL.createObjectURL(file);
    setState({
      status: 'uploading',
      progress: 0,
      jobId: null,
      resultUrl: null,
      error: null,
      originalPreview: preview,
    });

    try {
      // Upload
      const { job_id } = await uploadImage(file, scale);
      setState(prev => ({ ...prev, status: 'queued', jobId: job_id }));

      // Poll status
      pollingRef.current = setInterval(async () => {
        try {
          const status = await getJobStatus(job_id);

          if (status.status === 'done') {
            if (pollingRef.current) clearInterval(pollingRef.current);
            setState(prev => ({
              ...prev,
              status: 'done',
              progress: 100,
              resultUrl: status.result_url || getResultUrl(job_id),
            }));
          } else if (status.status === 'failed') {
            if (pollingRef.current) clearInterval(pollingRef.current);
            setState(prev => ({
              ...prev,
              status: 'failed',
              error: status.error || 'Processing failed',
            }));
          } else {
            setState(prev => ({
              ...prev,
              status: status.status,
              progress: status.progress || 0,
            }));
          }
        } catch (err) {
          console.error('Poll error:', err);
        }
      }, 1000);
    } catch (err: any) {
      setState(prev => ({
        ...prev,
        status: 'failed',
        error: err.message || 'Upload failed',
      }));
    }
  }, []);

  return { state, startUpscale, reset };
}
