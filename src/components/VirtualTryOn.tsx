import { useCallback, useEffect, useRef, useState } from "react";
import { Camera, Download, Loader2, RefreshCcw, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Slider } from "@/components/ui/slider";
import type { TryOnRegion } from "@/lib/tryOnCategory";
import { TRY_ON_LABEL } from "@/lib/tryOnCategory";
import { getProductShadeColor, rgbToCss, type Rgb } from "@/lib/productShadeColor";
import {
  CHEEK_LEFT,
  CHEEK_RIGHT,
  EYEBROW_LEFT,
  EYEBROW_RIGHT,
  FACE_TEMPLE_LEFT,
  FACE_TEMPLE_RIGHT,
  LASH_LEFT_UPPER,
  LASH_RIGHT_UPPER,
  LIPS_INNER,
  LIPS_OUTER,
  type NormalizedLandmark,
} from "@/lib/faceLandmarkMap";

// ---------------------------------------------------------------------------
// SINGLETON FACE LANDMARKER
// The WASM runtime + model (~a few MB) is loaded once per browser tab and
// reused for every product/dialog open — this is what keeps re-opening the
// try-on instant instead of re-paying init cost each time. Everything here
// runs 100% client-side (WASM + WebGL), so there's no request quota, no API
// key, and no per-use cost — it works the same for the 1st and the 100,000th
// try-on.
// ---------------------------------------------------------------------------
import type { FaceLandmarker } from "@mediapipe/tasks-vision";

let landmarkerPromise: Promise<FaceLandmarker> | null = null;

const WASM_BASE =
  "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.0.1/wasm";
const MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";

async function getLandmarker(): Promise<FaceLandmarkerInstance> {
  if (!landmarkerPromise) {
    landmarkerPromise = (async () => {
      const vision = await import("@mediapipe/tasks-vision");
      const fileset = await vision.FilesetResolver.forVisionTasks(WASM_BASE);
      try {
        return await vision.FaceLandmarker.createFromOptions(fileset, {
          baseOptions: { modelAssetPath: MODEL_URL, delegate: "GPU" },
          runningMode: "VIDEO",
          numFaces: 1,
          minFaceDetectionConfidence: 0.5,
          minFacePresenceConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });
      } catch {
        // GPU delegate unsupported on this device — fall back to CPU rather
        // than failing the whole feature.
        return await vision.FaceLandmarker.createFromOptions(fileset, {
          baseOptions: { modelAssetPath: MODEL_URL, delegate: "CPU" },
          runningMode: "VIDEO",
          numFaces: 1,
        });
      }
    })().catch((err) => {
      landmarkerPromise = null; // allow retry on next open
      throw err;
    });
  }
  return landmarkerPromise;
}

function polygonPath(
  ctx: CanvasRenderingContext2D,
  landmarks: NormalizedLandmark[],
  ids: number[],
  w: number,
  h: number,
) {
  ids.forEach((id, i) => {
    const p = landmarks[id];
    if (!p) return;
    const x = p.x * w;
    const y = p.y * h;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
}

function strokePath(
  ctx: CanvasRenderingContext2D,
  landmarks: NormalizedLandmark[],
  ids: number[],
  w: number,
  h: number,
) {
  ids.forEach((id, i) => {
    const p = landmarks[id];
    if (!p) return;
    const x = p.x * w;
    const y = p.y * h;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
}

function dist(a: NormalizedLandmark, b: NormalizedLandmark, w: number, h: number) {
  const dx = (a.x - b.x) * w;
  const dy = (a.y - b.y) * h;
  return Math.sqrt(dx * dx + dy * dy);
}

function paintRegion(
  ctx: CanvasRenderingContext2D,
  region: TryOnRegion,
  landmarks: NormalizedLandmark[],
  w: number,
  h: number,
  color: Rgb,
  intensity: number,
) {
  ctx.save();
  ctx.globalCompositeOperation = "multiply";

  if (region === "lips") {
    ctx.globalAlpha = intensity;
    ctx.fillStyle = rgbToCss(color, 1);
    ctx.beginPath();
    polygonPath(ctx, landmarks, LIPS_OUTER, w, h);
    polygonPath(ctx, landmarks, LIPS_INNER, w, h);
    ctx.fill("evenodd");

    // soft highlight pass on top for a glossy look
    ctx.globalCompositeOperation = "screen";
    ctx.globalAlpha = intensity * 0.15;
    ctx.fillStyle = "rgba(255,255,255,1)";
    ctx.beginPath();
    polygonPath(ctx, landmarks, LIPS_OUTER, w, h);
    polygonPath(ctx, landmarks, LIPS_INNER, w, h);
    ctx.fill("evenodd");
  }

  if (region === "eyebrows") {
    ctx.globalAlpha = intensity * 0.85;
    ctx.fillStyle = rgbToCss(color, 1);
    ctx.beginPath();
    polygonPath(ctx, landmarks, EYEBROW_LEFT, w, h);
    ctx.fill();
    ctx.beginPath();
    polygonPath(ctx, landmarks, EYEBROW_RIGHT, w, h);
    ctx.fill();
  }

  if (region === "lashes") {
    const faceWidth = dist(landmarks[FACE_TEMPLE_LEFT], landmarks[FACE_TEMPLE_RIGHT], w, h);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = Math.min(1, intensity * 1.1);
    ctx.strokeStyle = rgbToCss(color, 1);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = Math.max(1.5, faceWidth * 0.02);
    ctx.beginPath();
    strokePath(ctx, landmarks, LASH_LEFT_UPPER, w, h);
    ctx.stroke();
    ctx.beginPath();
    strokePath(ctx, landmarks, LASH_RIGHT_UPPER, w, h);
    ctx.stroke();
  }

  if (region === "blush") {
    const faceWidth = dist(landmarks[FACE_TEMPLE_LEFT], landmarks[FACE_TEMPLE_RIGHT], w, h);
    const radius = faceWidth * 0.22;
    for (const idx of [CHEEK_LEFT, CHEEK_RIGHT]) {
      const p = landmarks[idx];
      if (!p) continue;
      const cx = p.x * w;
      const cy = p.y * h;
      const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
      gradient.addColorStop(0, rgbToCss(color, intensity * 0.55));
      gradient.addColorStop(1, rgbToCss(color, 0));
      ctx.globalCompositeOperation = "multiply";
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

type Status = "idle" | "loading-model" | "requesting-camera" | "running" | "error";

interface VirtualTryOnProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  region: TryOnRegion;
  imageUrl: string | null | undefined;
  productName: string;
}

export default function VirtualTryOn({
  open,
  onOpenChange,
  region,
  imageUrl,
  productName,
}: VirtualTryOnProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const colorRef = useRef<Rgb>({ r: 200, g: 64, b: 98 });
  const intensityRef = useRef(0.75);
  const noFaceFramesRef = useRef(0);

  const [status, setStatus] = useState<Status>("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [intensity, setIntensity] = useState(75);
  const [faceDetected, setFaceDetected] = useState(false);

  useEffect(() => {
    intensityRef.current = intensity / 100;
  }, [intensity]);

  // Resolve the product's shade color from its own photo.
  useEffect(() => {
    let cancelled = false;
    getProductShadeColor(imageUrl).then((c) => {
      if (!cancelled) colorRef.current = c;
    });
    return () => {
      cancelled = true;
    };
  }, [imageUrl]);

  const stop = useCallback(() => {
    if (rafRef.current != null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
  }, []);

  const start = useCallback(async () => {
    setErrorMsg("");
    setFaceDetected(false);
    noFaceFramesRef.current = 0;
    try {
      setStatus("loading-model");
      const landmarker = await getLandmarker();

      setStatus("requesting-camera");
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 960 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;

      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (!video || !canvas) return;

      video.srcObject = stream;
      await video.play();
      setStatus("running");

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const loop = () => {
        if (!videoRef.current || !canvasRef.current) return;
        const v = videoRef.current;
        if (v.readyState >= 2 && v.videoWidth > 0) {
          const w = v.videoWidth;
          const h = v.videoHeight;
          if (canvas.width !== w || canvas.height !== h) {
            canvas.width = w;
            canvas.height = h;
          }

          const result = landmarker.detectForVideo(v, performance.now());

          ctx.save();
          ctx.clearRect(0, 0, w, h);
          // Mirror for a natural selfie feel.
          ctx.translate(w, 0);
          ctx.scale(-1, 1);
          ctx.drawImage(v, 0, 0, w, h);

          const face = result.faceLandmarks?.[0];
          if (face) {
            noFaceFramesRef.current = 0;
            paintRegion(ctx, region, face, w, h, colorRef.current, intensityRef.current);
          } else {
            noFaceFramesRef.current += 1;
          }
          ctx.restore();

          setFaceDetected((prev) => {
            const detected = !!face;
            return prev === detected ? prev : detected;
          });
        }
        rafRef.current = requestAnimationFrame(loop);
      };
      rafRef.current = requestAnimationFrame(loop);
    } catch (err: any) {
      setStatus("error");
      if (err?.name === "NotAllowedError" || err?.name === "PermissionDeniedError") {
        setErrorMsg("Camera access was denied. Allow camera access to try this on.");
      } else if (err?.name === "NotFoundError") {
        setErrorMsg("No camera was found on this device.");
      } else {
        setErrorMsg("Couldn't start the camera. Please try again.");
      }
      stop();
    }
  }, [region, stop]);

  useEffect(() => {
    if (open) {
      start();
    } else {
      stop();
      setStatus("idle");
    }
    return () => stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, region]);

  const handleCapture = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `${productName.replace(/\s+/g, "-").toLowerCase()}-try-on.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  }, [productName]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl p-0 overflow-hidden bg-black border-[#2a1c22]">
        <DialogHeader className="px-5 pt-5 pb-2">
          <DialogTitle className="text-white flex items-center gap-2">
            <Camera className="w-4 h-4 text-[#ff1f7a]" />
            Try on {TRY_ON_LABEL[region]} · {productName}
          </DialogTitle>
        </DialogHeader>

        <div className="relative w-full aspect-[4/3] bg-[#0c0709] flex items-center justify-center">
          <video ref={videoRef} playsInline muted className="hidden" />
          <canvas ref={canvasRef} className="w-full h-full object-cover" />

          {(status === "loading-model" || status === "requesting-camera") && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/70 text-white">
              <Loader2 className="w-7 h-7 animate-spin text-[#ff1f7a]" />
              <p className="text-sm font-medium">
                {status === "loading-model" ? "Loading try-on engine…" : "Starting camera…"}
              </p>
            </div>
          )}

          {status === "error" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/85 text-white px-6 text-center">
              <p className="text-sm">{errorMsg}</p>
              <button
                onClick={start}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#ff1f7a] px-4 py-2 text-xs font-bold"
              >
                <RefreshCcw className="w-3.5 h-3.5" /> Try again
              </button>
            </div>
          )}

          {status === "running" && !faceDetected && (
            <div className="absolute top-3 left-1/2 -translate-x-1/2 rounded-full bg-black/60 px-3 py-1.5 text-xs font-medium text-white/90">
              Center your face in frame
            </div>
          )}
        </div>

        <div className="px-5 py-4 flex flex-col gap-4 bg-[#120a0e]">
          <div className="flex items-center gap-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-white/50 shrink-0">
              Intensity
            </span>
            <Slider
              value={[intensity]}
              onValueChange={(v) => setIntensity(v[0])}
              min={20}
              max={100}
              step={1}
              className="flex-1"
            />
          </div>

          <div className="flex items-center justify-between gap-3">
            <button
              onClick={() => onOpenChange(false)}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-2.5 text-xs font-bold text-white/80"
            >
              <X className="w-3.5 h-3.5" /> Close
            </button>
            <button
              onClick={handleCapture}
              disabled={status !== "running"}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#ff1f7a] px-5 py-2.5 text-xs font-bold text-white disabled:opacity-40"
            >
              <Download className="w-3.5 h-3.5" /> Save photo
            </button>
          </div>

          <p className="text-[10px] leading-relaxed text-white/35">
            Runs fully on your device — nothing is uploaded. Color is auto-matched
            from this product's photo.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
