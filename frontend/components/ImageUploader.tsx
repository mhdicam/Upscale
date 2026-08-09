'use client';

import { useCallback, useState, useRef } from 'react';
import { Upload, X, Image, FileCheck } from 'lucide-react';

interface ImageUploaderProps {
  onImageSelect: (file: File) => void;
  disabled?: boolean;
}

export function ImageUploader({ onImageSelect, disabled }: ImageUploaderProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [fileSize, setFileSize] = useState<string>('');
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const acceptedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  const maxSize = 10 * 1024 * 1024;

  const handleFile = useCallback((file: File) => {
    if (!acceptedTypes.includes(file.type)) {
      alert('Only JPG, PNG, WebP supported');
      return;
    }
    if (file.size > maxSize) {
      alert('Max file size is 10MB');
      return;
    }
    setFileName(file.name);
    setFileSize((file.size / 1024 / 1024).toFixed(2) + ' MB');
    const url = URL.createObjectURL(file);
    setPreview(url);
    onImageSelect(file);
  }, [onImageSelect]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => setIsDragging(false), []);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const handleClear = useCallback(() => {
    setPreview(null);
    setFileName('');
    setFileSize('');
    if (inputRef.current) inputRef.current.value = '';
  }, []);

  // Preview state
  if (preview) {
    return (
      <div className="relative group">
        <div className="relative overflow-hidden rounded-2xl border border-white/10">
          <img
            src={preview}
            alt="Preview"
            className="w-full max-h-80 object-contain bg-black/30"
          />
          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        </div>
        <div className="absolute bottom-0 left-0 right-0 p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur flex items-center justify-center">
              <FileCheck className="w-5 h-5 text-green-400" />
            </div>
            <div>
              <p className="text-white font-medium text-sm truncate max-w-[200px]">{fileName}</p>
              <p className="text-zinc-400 text-xs">{fileSize}</p>
            </div>
          </div>
          {!disabled && (
            <button
              onClick={handleClear}
              className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur flex items-center justify-center hover:bg-white/20 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    );
  }

  // Upload state
  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onClick={() => !disabled && inputRef.current?.click()}
      className={`
        relative overflow-hidden rounded-2xl border-2 border-dashed p-10 text-center cursor-pointer
        transition-all duration-300
        ${isDragging
          ? 'border-indigo-500 bg-indigo-500/10 scale-[1.02]'
          : 'border-white/10 hover:border-white/20 hover:bg-white/[0.02]'
        }
        ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
      `}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp"
        onChange={handleInputChange}
        disabled={disabled}
        className="hidden"
      />

      <div className="flex flex-col items-center">
        <div className={`
          w-16 h-16 rounded-2xl flex items-center justify-center mb-4 transition-all duration-300
          ${isDragging ? 'bg-indigo-500/20 rotate-12' : 'bg-white/5'}
        `}>
          <Upload className={`w-7 h-7 transition-colors ${isDragging ? 'text-indigo-400' : 'text-zinc-400'}`} />
        </div>
        <p className="text-white font-medium mb-1">
          {isDragging ? 'Drop to upload' : 'Drop image here or click to browse'}
        </p>
        <p className="text-zinc-500 text-sm">
          JPG, PNG, WebP — up to 10MB
        </p>
      </div>

      {/* Animated border effect on drag */}
      {isDragging && (
        <div className="absolute inset-0 rounded-2xl border-2 border-indigo-500 animate-pulse-ring pointer-events-none" />
      )}
    </div>
  );
}
