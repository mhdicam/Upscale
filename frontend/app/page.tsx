'use client';

import { useState } from 'react';
import { Sparkles, ArrowRight, RotateCcw, ChevronDown } from 'lucide-react';
import { ImageUploader } from '@/components/ImageUploader';
import { ScaleSelector } from '@/components/ScaleSelector';
import { ComparisonSlider } from '@/components/ComparisonSlider';
import { ProcessingView } from '@/components/ProcessingView';
import { DownloadButton } from '@/components/DownloadButton';
import { useUpscale } from '@/lib/hooks';

export default function Home() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [scale, setScale] = useState<2 | 4>(4);
  const { state, startUpscale, reset } = useUpscale();

  const handleImageSelect = (file: File) => {
    setSelectedFile(file);
    reset();
  };

  const handleUpscale = async () => {
    if (!selectedFile) return;
    await startUpscale(selectedFile, scale);
  };

  return (
    <main className="min-h-screen bg-mesh text-white overflow-hidden">
      {/* Decorative elements */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500/5 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-3xl mx-auto px-4 py-12 md:py-20">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm text-zinc-400 mb-6">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            Powered by AI
          </div>
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-4">
            <span className="bg-gradient-to-r from-white via-zinc-200 to-zinc-500 bg-clip-text text-transparent">
              Upscale
            </span>
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              {' '}your images
            </span>
          </h1>
          <p className="text-zinc-400 text-lg max-w-md mx-auto">
            Transform low-resolution images into crisp, high-quality masterpieces with AI.
          </p>
        </div>

        {/* Main Card */}
        <div className="glass rounded-3xl p-6 md:p-8 shadow-2xl shadow-black/20">
          {/* Upload */}
          <ImageUploader
            onImageSelect={handleImageSelect}
            disabled={state.status !== 'idle'}
          />

          {/* Scale Selector */}
          {selectedFile && state.status === 'idle' && (
            <div className="mt-6">
              <label className="block text-sm font-medium text-zinc-400 mb-3">
                Scale Factor
              </label>
              <ScaleSelector value={scale} onChange={setScale} />
            </div>
          )}

          {/* Upscale Button */}
          {selectedFile && state.status === 'idle' && (
            <button
              onClick={handleUpscale}
              className="mt-6 w-full group relative flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold py-4 px-6 rounded-xl transition-all duration-300 text-lg shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:scale-[1.02] active:scale-[0.98]"
            >
              <Sparkles className="w-5 h-5" />
              Upscale Image
              <ArrowRight className="w-5 h-5 opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300" />
            </button>
          )}

          {/* Processing */}
          {(state.status === 'uploading' || state.status === 'queued' || state.status === 'processing') && (
            <div className="mt-6">
              <ProcessingView
                status={state.status === 'uploading' ? 'queued' : state.status}
                progress={state.progress}
              />
            </div>
          )}

          {/* Error */}
          {state.status === 'failed' && (
            <div className="mt-6">
              <ProcessingView status="failed" error={state.error || undefined} />
              <button
                onClick={reset}
                className="mt-4 w-full flex items-center justify-center gap-2 bg-zinc-800 hover:bg-zinc-700 text-white font-medium py-3 px-4 rounded-xl transition-colors border border-zinc-700"
              >
                <RotateCcw className="w-4 h-4" />
                Try Again
              </button>
            </div>
          )}

          {/* Result */}
          {state.status === 'done' && state.resultUrl && state.originalPreview && (
            <div className="mt-6 space-y-4">
              <ComparisonSlider
                originalUrl={state.originalPreview}
                upscaledUrl={state.resultUrl}
              />
              <DownloadButton url={state.resultUrl} />
              <button
                onClick={reset}
                className="w-full flex items-center justify-center gap-2 bg-zinc-800 hover:bg-zinc-700 text-white font-medium py-3 px-4 rounded-xl transition-colors border border-zinc-700"
              >
                <RotateCcw className="w-4 h-4" />
                Upscale Another
              </button>
            </div>
          )}
        </div>

        {/* Features */}
        <div className="mt-16 grid grid-cols-3 gap-4 text-center">
          {[
            { label: 'Fast', desc: 'Seconds, not minutes' },
            { label: 'Private', desc: 'Images stay secure' },
            { label: 'Free', desc: 'No signup needed' },
          ].map((f) => (
            <div key={f.label} className="glass rounded-2xl p-4">
              <div className="text-white font-semibold">{f.label}</div>
              <div className="text-zinc-500 text-sm mt-1">{f.desc}</div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <footer className="mt-12 text-center text-zinc-600 text-sm">
          <p>Real-ESRGAN • Server-side processing</p>
        </footer>
      </div>
    </main>
  );
}
