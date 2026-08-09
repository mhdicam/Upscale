'use client';

import { useRef, useState, useCallback } from 'react';

interface ComparisonSliderProps {
  originalUrl: string;
  upscaledUrl: string;
}

export function ComparisonSlider({ originalUrl, upscaledUrl }: ComparisonSliderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [sliderPos, setSliderPos] = useState(50);
  const [isDragging, setIsDragging] = useState(false);

  const handleMove = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percent = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPos(percent);
  }, []);

  const handleMouseDown = useCallback(() => setIsDragging(true), []);
  const handleMouseUp = useCallback(() => setIsDragging(false), []);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (isDragging) handleMove(e.clientX);
  }, [isDragging, handleMove]);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    handleMove(e.touches[0].clientX);
  }, [handleMove]);

  return (
    <div className="space-y-2">
      <div
        ref={containerRef}
        className="relative w-full aspect-video rounded-2xl overflow-hidden cursor-ew-resize select-none border border-white/10"
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleMouseUp}
      >
        {/* Upscaled (full background) */}
        <img
          src={upscaledUrl}
          alt="Upscaled"
          className="absolute inset-0 w-full h-full object-contain bg-black/30"
          draggable={false}
        />

        {/* Original (clipped) */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ width: `${sliderPos}%` }}
        >
          <img
            src={originalUrl}
            alt="Original"
            className="h-full object-contain bg-black/30"
            style={{ width: containerRef.current?.offsetWidth || '100%' }}
            draggable={false}
          />
        </div>

        {/* Slider line */}
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-white/80"
          style={{ left: `${sliderPos}%` }}
          onMouseDown={handleMouseDown}
          onTouchStart={handleMouseDown}
        >
          {/* Handle */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white shadow-lg flex items-center justify-center cursor-ew-resize hover:scale-110 transition-transform">
            <div className="flex gap-0.5">
              <div className="w-0.5 h-4 bg-zinc-400 rounded-full" />
              <div className="w-0.5 h-4 bg-zinc-400 rounded-full" />
            </div>
          </div>
        </div>

        {/* Labels */}
        <div className="absolute top-3 left-3 px-3 py-1.5 bg-black/50 backdrop-blur-sm rounded-lg text-xs font-medium text-white border border-white/10">
          Original
        </div>
        <div className="absolute top-3 right-3 px-3 py-1.5 bg-indigo-500/80 backdrop-blur-sm rounded-lg text-xs font-medium text-white border border-indigo-400/30">
          Upscaled
        </div>
      </div>

      <p className="text-center text-zinc-500 text-xs">Drag slider to compare</p>
    </div>
  );
}
