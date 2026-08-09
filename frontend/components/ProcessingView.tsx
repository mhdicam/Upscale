'use client';

import { Loader2, CheckCircle2, XCircle, Zap } from 'lucide-react';

type JobStatus = 'queued' | 'processing' | 'done' | 'failed';

interface ProcessingViewProps {
  status: JobStatus;
  progress?: number;
  error?: string;
}

export function ProcessingView({ status, progress, error }: ProcessingViewProps) {
  if (status === 'done') {
    return (
      <div className="flex items-center gap-3 p-4 rounded-2xl bg-green-500/10 border border-green-500/20">
        <div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center">
          <CheckCircle2 className="w-5 h-5 text-green-400" />
        </div>
        <div>
          <p className="text-green-400 font-medium">Complete!</p>
          <p className="text-zinc-500 text-sm">Your image is ready</p>
        </div>
      </div>
    );
  }

  if (status === 'failed') {
    return (
      <div className="flex items-center gap-3 p-4 rounded-2xl bg-red-500/10 border border-red-500/20">
        <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center">
          <XCircle className="w-5 h-5 text-red-400" />
        </div>
        <div>
          <p className="text-red-400 font-medium">Failed</p>
          <p className="text-zinc-500 text-sm">{error || 'Something went wrong'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center">
          {status === 'queued' ? (
            <Loader2 className="w-5 h-5 text-indigo-400 animate-spin" />
          ) : (
            <Zap className="w-5 h-5 text-indigo-400 animate-pulse" />
          )}
        </div>
        <div>
          <p className="text-white font-medium">
            {status === 'queued' ? 'Waiting in queue...' : 'Enhancing your image...'}
          </p>
          <p className="text-zinc-500 text-sm">
            {status === 'queued' ? 'Processing shortly' : 'This may take a moment'}
          </p>
        </div>
      </div>

      {progress !== undefined && (
        <div className="space-y-2">
          <div className="w-full bg-white/5 rounded-full h-2 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-500 ease-out progress-glow"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-zinc-500">
            <span>{status === 'processing' ? 'Processing' : 'Queued'}</span>
            <span>{progress}%</span>
          </div>
        </div>
      )}
    </div>
  );
}
