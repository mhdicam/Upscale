# PRD: Upscale Image Tool

## Overview

Web-based AI image upscaling tool. User upload image → pilih scale factor → download hasil high-res. Target: MVP dalam 1-2 minggu.

## User Flow

1. **Upload** — Drag & drop atau klik upload. Accept: JPG, PNG, WebP. Max 10MB.
2. **Preview** — Tampilkan original + preview hasil upscale side-by-side. Zoom/slide comparison.
3. **Options** — Pilih scale factor (2x, 4x). Pilih output format (PNG, JPG, WebP).
4. **Process** — Loading indicator, progress bar.
5. **Download** — Tombol download hasil. Preview full-res sebelum download.

## Features (MVP)

| Feature | Priority | Notes |
|---------|----------|-------|
| Image upload (drag & drop) | P0 | JPG/PNG/WebP, max 10MB |
| Scale 2x/4x | P0 | Core functionality |
| Before/after comparison | P0 | Slider or side-by-side |
| Download result | P0 | Same format as input or selectable |
| Progress indicator | P0 | Show processing status |
| Mobile responsive | P1 | Works on phone |
| History (last 5) | P2 | Stored in localStorage |
| Batch upload | P2 | Multiple images at once |
| Custom model selection | P3 | Different quality/speed tradeoff |

## Non-Functional Requirements

- **Latency**: < 10s for 2x on 1MP image, < 30s for 4x
- **Max input**: 10MB / 4000px on longest side
- **Output**: Up to 16000px (4x of max input)
- **Browser**: Chrome, Firefox, Safari, Edge (latest 2 versions)
- **Mobile**: iOS Safari, Android Chrome

---

## Stack Recommendation

### Option A: Full-Stack Next.js + ONNX (Recommended for MVP)

**Why**: Single deployment, no CORS, fast to ship.

```
┌─────────────────────────────────────┐
│           Next.js (Vercel)          │
├─────────────────────────────────────┤
│  Frontend    │  API Routes          │
│  React       │  /api/upscale        │
│  Tailwind    │  Sharp (resize)      │
│  Shadcn/ui   │  ONNX Runtime        │
└─────────────────────────────────────┘
         ↓ (heavy processing)
┌─────────────────────────────────────┐
│       Vercel Serverless / Edge      │
│       ONNX Runtime Web (WASM)      │
└─────────────────────────────────────┘
```

**Stack:**
- **Framework**: Next.js 14+ (App Router)
- **Styling**: Tailwind CSS + shadcn/ui
- **Image Processing**: Sharp (server), Canvas API (client preview)
- **ML Model**: Real-ESRGAN via ONNX Runtime (WASM di browser atau serverless)
- **Storage**: Vercel Blob / Cloudflare R2 (temporary)
- **Deploy**: Vercel

**Pros:**
- Single codebase, zero CORS
- Free tier Vercel cukup untuk MVP
- ONNX Runtime bisa jalan di browser (client-side, zero server cost)

**Cons:**
- WASM upscale lambat di mobile (> 30s)
- Memory limit di serverless (512MB-1GB)

---

### Option B: Python Backend + React Frontend (Recommended for Scale)

**Why**: Lebih fleksibel untuk ML, lebih banyak model options, lebih mudah upgrade.

```
┌──────────────────┐     ┌──────────────────┐
│   Next.js        │     │   FastAPI         │
│   (Vercel)       │────▶│   (Railway)       │
│   React + Tailwind│    │                   │
└──────────────────┘     │  Real-ESRGAN      │
                         │  (PyTorch/CUDA)   │
                         │  Redis queue      │
                         └──────────────────┘
```

**Stack:**
- **Frontend**: Next.js 14+, Tailwind, shadcn/ui
- **Backend**: Python 3.11+, FastAPI
- **ML**: Real-ESRGAN (PyTorch) atau replicate API
- **Queue**: BullMQ / Redis (untuk async processing)
- **Storage**: Cloudflare R2
- **Deploy**: Vercel (FE) + Railway/Render (BE)

**Pros:**
- Full GPU support untuk processing cepat (< 5s)
- Banyak model ML tersedia (ESRGAN, SwinIR, etc)
- Scale lebih mudah

**Cons:**
- 2 deployment, CORS config
- Railway/Render butuh bayar ($5-20/mo minimum)

---

### Option C: Zero-Backend (Client-Side Only)

**Why**: Paling murah, fully private, zero server cost.

```
┌─────────────────────────────────────┐
│           Next.js (Vercel)          │
├─────────────────────────────────────┤
│  React + Tailwind                   │
│  ONNX Runtime Web (WASM)           │
│  Real-ESRGAN ONNX model            │
│  Canvas API untuk render            │
└─────────────────────────────────────┘
         ↓ (model download once)
┌─────────────────────────────────────┐
│     Browser (Client-Side)           │
│     Model cached di IndexedDB       │
└─────────────────────────────────────┘
```

**Stack:**
- **Framework**: Next.js 14+
- **Styling**: Tailwind + shadcn/ui
- **ML Runtime**: ONNX Runtime Web (WASM)
- **Model**: Real-ESRGAN ONNX (7-20MB download pertama kali)
- **Image**: Canvas API + OffscreenCanvas
- **Deploy**: Vercel (static export)

**Pros:**
- Zero server cost
- Private (image ga pernah leave browser)
- Offline capable setelah model download

**Cons:**
- Processing lambat di device lambat
- Mobile memory issue (model 20MB + image besar)
- Ga bisa pakai model besar (> 50MB)

---

## Recommended: Option B — Python Backend + React Frontend

**Why**: Full GPU support, scalable, production-ready.

---

## Technical Details (Option B)

### Architecture

```
┌──────────────────┐     ┌──────────────────┐
│   Next.js        │     │   FastAPI         │
│   (Vercel)       │────▶│   (Railway)       │
│   React + Tailwind│    │                   │
└──────────────────┘     │  Real-ESRGAN      │
                         │  (PyTorch)        │
                         │  Redis queue      │
                         └──────────────────┘
```

### Model Selection

**Real-ESRGAN x4plus (PyTorch)**
- Size: ~64MB (full model)
- Quality: Excellent (state-of-art)
- Speed: ~1-3s on GPU, ~5-10s on CPU
- Support: 2x dan 4x

### Core Algorithm

```
1. User uploads image via frontend
2. Frontend sends to FastAPI /api/upscale
3. Backend validates: format, size, dimensions
4. Job added to Redis queue
5. Worker processes: preprocess → Real-ESRGAN inference → postprocess
6. Result stored in Cloudflare R2
7. Frontend polls for status, shows progress
8. Download link provided when done
```

### Tiled Processing (Memory Optimization)

Untuk handle gambar besar tanpa OOM:
- Split input jadi tile 256x256 (overlap 16px untuk blending)
- Process setiap tile independently
- Blend tiles di output
- Peak memory: ~200MB (vs 2GB+ tanpa tiling)

### File Structure (Option B)

```
upscale/
├── frontend/                    # Next.js
│   ├── app/
│   │   ├── page.tsx             # Main UI
│   │   ├── layout.tsx           # Root layout
│   │   └── api/
│   │       └── proxy/route.ts   # Proxy to backend
│   ├── components/
│   │   ├── ImageUploader.tsx    # Drag & drop upload
│   │   ├── ComparisonSlider.tsx # Before/after comparison
│   │   ├── ScaleSelector.tsx    # 2x/4x picker
│   │   ├── ProcessingView.tsx   # Progress indicator
│   │   └── DownloadButton.tsx   # Download result
│   ├── lib/
│   │   ├── api.ts               # Backend API client
│   │   └── hooks.ts             # React hooks
│   ├── next.config.js
│   ├── tailwind.config.js
│   └── package.json
│
├── backend/                     # Python FastAPI
│   ├── app/
│   │   ├── main.py              # FastAPI app
│   │   ├── api/
│   │   │   ├── upscale.py       # /api/upscale endpoint
│   │   │   └── status.py        # /api/status/{job_id}
│   │   ├── core/
│   │   │   ├── config.py        # Settings & env vars
│   │   │   └── queue.py         # Redis queue setup
│   │   ├── models/
│   │   │   └── realesrgan.py    # Real-ESRGAN wrapper
│   │   ├── services/
│   │   │   ├── upscale.py       # Upscale logic
│   │   │   └── storage.py       # R2 storage
│   │   └── worker/
│   │       └── processor.py     # Background worker
│   ├── requirements.txt
│   └── Dockerfile
│
└── docker-compose.yml           # Local dev
```

### Backend Dependencies (requirements.txt)

```
fastapi==0.109.0
uvicorn==0.27.0
redis==5.0.0
celery==5.3.0
torch==2.1.0
torchvision==0.16.0
basicsr==1.4.2
realesrgan==0.3.0
pillow==10.2.0
boto3==1.34.0
python-multipart==0.0.6
```

### Frontend Dependencies (package.json)

```json
{
  "dependencies": {
    "next": "^14.0.0",
    "react": "^18.0.0",
    "lucide-react": "^0.400.0",
    "axios": "^1.6.0"
  },
  "devDependencies": {
    "@types/react": "^18.0.0",
    "autoprefixer": "^10.0.0",
    "postcss": "^8.0.0",
    "tailwindcss": "^3.4.0",
    "typescript": "^5.0.0"
  }
}
```

### Key Implementation Notes

1. **Backend (FastAPI)**
   - Async endpoints with background tasks
   - Redis queue for job processing
   - Real-ESRGAN loaded once, cached in memory
   - CORS configured for frontend domain

2. **Worker (Celery/Redis)**
   - Process jobs in background
   - Report progress via Redis pub/sub
   - Retry on failure with exponential backoff

3. **Storage (Cloudflare R2)**
   - S3-compatible API
   - Store uploaded images temporarily (24h TTL)
   - Store results for download (7d TTL)

4. **Error Handling**
   - Job timeout: 60s max per image
   - Failed jobs: Retry 3x, then mark as failed
   - OOM: Fallback to CPU with smaller tiles

---

## Success Metrics

| Metric | Target |
|--------|--------|
| Time to first upscale | < 30s (including model download) |
| Processing time (2x, 1MP) | < 5s desktop, < 15s mobile |
| Processing time (4x, 1MP) | < 15s desktop, < 30s mobile |
| Max input size | 10MB / 4000px |
| Uptime | 99.9% |
| User satisfaction | > 80% positive feedback |

---

## Milestones

| Week | Deliverable |
|------|-------------|
| Day 1-2 | Project setup, ONNX integration, basic upscale |
| Day 3-4 | UI: upload, preview, comparison slider |
| Day 5 | Polish: error handling, loading states, mobile |
| Day 6-7 | Testing, optimization, deploy to Vercel |
| Day 8+ | Iterate based on feedback |

---

## Future Considerations

- **Video upscale** — FFmpeg + frame-by-frame processing
- **Face enhancement** — GFPGAN untuk restore wajah
- **Denoising** — Upscale + denoise pipeline
- **API endpoint** — Expose as API untuk integrasi lain
- **Pro tier** — GPU processing untuk 8x upscale

---

## Appendix

### Real-ESRGAN Model Sources
- GitHub: https://github.com/xinntao/Real-ESRGAN
- ONNX models: https://github.com/nicholasgasior/real-esrgan-onnx
- npm: https://github.com/nicholasgasior/real-esrgan-npm

### ONNX Runtime Web Docs
- https://onnxruntime.ai/docs/tutorials/web/

### Sharp (Server-Side Image Processing)
- https://sharp.pixelplumbing.com/
