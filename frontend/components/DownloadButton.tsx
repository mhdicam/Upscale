'use client';

import { Download, ExternalLink } from 'lucide-react';

interface DownloadButtonProps {
  url: string;
  fileName?: string;
}

export function DownloadButton({ url, fileName = 'upscaled-image.png' }: DownloadButtonProps) {
  const handleDownload = async () => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(blobUrl);
    } catch {
      window.open(url, '_blank');
    }
  };

  return (
    <div className="flex gap-2">
      <button
        onClick={handleDownload}
        className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white font-semibold py-3.5 px-4 rounded-xl transition-all duration-300 shadow-lg shadow-green-500/20 hover:shadow-green-500/30 hover:scale-[1.02] active:scale-[0.98]"
      >
        <Download className="w-5 h-5" />
        Download Result
      </button>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center w-12 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-colors"
      >
        <ExternalLink className="w-5 h-5 text-zinc-400" />
      </a>
    </div>
  );
}
