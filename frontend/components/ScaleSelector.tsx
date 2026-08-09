'use client';

interface ScaleSelectorProps {
  value: 2 | 4;
  onChange: (value: 2 | 4) => void;
  disabled?: boolean;
}

export function ScaleSelector({ value, onChange, disabled }: ScaleSelectorProps) {
  return (
    <div className="flex gap-3">
      {[2, 4].map((scale) => (
        <button
          key={scale}
          onClick={() => onChange(scale as 2 | 4)}
          disabled={disabled}
          className={`
            flex-1 py-3 px-4 rounded-lg font-medium transition-all border-2
            ${value === scale
              ? 'bg-blue-600 text-white border-blue-400 ring-2 ring-blue-400/50'
              : 'bg-zinc-700 text-zinc-300 hover:bg-zinc-600 border-transparent'
            }
            ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
          `}
        >
          {scale}x
        </button>
      ))}
    </div>
  );
}
