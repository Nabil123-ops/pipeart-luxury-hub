import { useCallback, useEffect, useRef, useState } from "react";
import { X, ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Share2 } from "lucide-react";
import { ProductImage } from "@/components/ProductImage";

type Props = {
  images: string[];
  index: number;
  onIndexChange: (i: number) => void;
  title?: string;
  onClose: () => void;
};

/**
 * Cinematic fullscreen product viewer:
 * - Pinch / double-tap / button zoom
 * - Pan when zoomed
 * - Swipe left/right to change photo (touch)
 * - Keyboard arrows + Escape
 * - Ken-Burns subtle drift on idle
 * - Thumbnail ribbon + share
 */
export function CinematicViewer({ images, index, onIndexChange, title, onClose }: Props) {
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [entered, setEntered] = useState(false);
  const [loaded, setLoaded] = useState<Record<string, boolean>>({});

  const total = images.length;
  const src = images[index];
  const isLoaded = !!loaded[src];

  // touch / drag state
  const pointerStart = useRef<{ x: number; y: number; oX: number; oY: number } | null>(null);
  const pinchStart = useRef<{ dist: number; zoom: number } | null>(null);
  const swipeStart = useRef<{ x: number; y: number; t: number } | null>(null);

  const resetZoom = useCallback(() => { setZoom(1); setOffset({ x: 0, y: 0 }); }, []);

  useEffect(() => { resetZoom(); }, [index, resetZoom]);
  useEffect(() => {
    const raf = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  const next = useCallback(() => onIndexChange((index + 1) % Math.max(total, 1)), [index, onIndexChange, total]);
  const prev = useCallback(() => onIndexChange((index - 1 + total) % Math.max(total, 1)), [index, onIndexChange, total]);

  // keyboard
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "+" || e.key === "=") setZoom((z) => Math.min(4, z + 0.5));
      if (e.key === "-") setZoom((z) => Math.max(1, z - 0.5));
      if (e.key === "0") resetZoom();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev, onClose, resetZoom]);

  // lock scroll while open
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prevOverflow; };
  }, []);

  const handleWheel = (e: React.WheelEvent) => {
    if (e.ctrlKey || e.metaKey) return;
    const delta = -Math.sign(e.deltaY) * 0.25;
    setZoom((z) => {
      const nz = Math.min(4, Math.max(1, z + delta));
      if (nz === 1) setOffset({ x: 0, y: 0 });
      return nz;
    });
  };

  const onDoubleClick = () => {
    if (zoom > 1) resetZoom();
    else setZoom(2.25);
  };

  // TOUCH
  const onTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchStart.current = { dist: Math.hypot(dx, dy), zoom };
      pointerStart.current = null;
      swipeStart.current = null;
    } else if (e.touches.length === 1) {
      const t = e.touches[0];
      if (zoom > 1) {
        pointerStart.current = { x: t.clientX, y: t.clientY, oX: offset.x, oY: offset.y };
      } else {
        swipeStart.current = { x: t.clientX, y: t.clientY, t: Date.now() };
      }
    }
  };
  const onTouchMove = (e: React.TouchEvent) => {
    if (pinchStart.current && e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      const nz = Math.min(4, Math.max(1, pinchStart.current.zoom * (dist / pinchStart.current.dist)));
      setZoom(nz);
      if (nz === 1) setOffset({ x: 0, y: 0 });
    } else if (pointerStart.current && e.touches.length === 1 && zoom > 1) {
      const t = e.touches[0];
      setOffset({
        x: pointerStart.current.oX + (t.clientX - pointerStart.current.x),
        y: pointerStart.current.oY + (t.clientY - pointerStart.current.y),
      });
    }
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (swipeStart.current && zoom === 1) {
      const t = e.changedTouches[0];
      const dx = t.clientX - swipeStart.current.x;
      const dy = t.clientY - swipeStart.current.y;
      const dt = Date.now() - swipeStart.current.t;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) && dt < 600) {
        if (dx < 0) next();
        else prev();
      } else if (dy > 100 && Math.abs(dy) > Math.abs(dx)) {
        onClose();
      }
    }
    pinchStart.current = null;
    pointerStart.current = null;
    swipeStart.current = null;
  };

  const share = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: title ?? "Pipeart", url: window.location.href });
      } else {
        await navigator.clipboard.writeText(window.location.href);
      }
    } catch { /* noop */ }
  };

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col bg-black/98 backdrop-blur-2xl transition-all duration-500 ${
        entered ? "opacity-100" : "opacity-0"
      }`}
      role="group"
      aria-label="Product image viewer"
    >
      {/* Ambient gold glow */}
      <div
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{ background: "radial-gradient(60% 40% at 50% 50%, oklch(0.82 0.13 85 / 0.08), transparent 70%)" }}
      />

      {/* Top bar */}
      <div className="relative z-10 flex items-center justify-between gap-2 px-3 sm:px-5 pt-[calc(env(safe-area-inset-top)+14px)] pb-4">
        <div className="min-w-0 flex-1">
          {title && (
            <p className="truncate font-display text-lg text-gold-grad">{title}</p>
          )}
          <p className="mt-0.5 text-[10px] uppercase tracking-[0.4em] text-muted-foreground">
            {index + 1} / {total}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setZoom((z) => Math.max(1, z - 0.5))}
            className="tap-scale flex h-10 w-10 items-center justify-center rounded-full border border-gold/30 text-gold hover:bg-gold/10"
            aria-label="Zoom out"
          >
            <ZoomOut size={16} />
          </button>
          <button
            onClick={() => setZoom((z) => Math.min(4, z + 0.5))}
            className="tap-scale flex h-10 w-10 items-center justify-center rounded-full border border-gold/30 text-gold hover:bg-gold/10"
            aria-label="Zoom in"
          >
            <ZoomIn size={16} />
          </button>
          <button
            onClick={share}
            className="tap-scale flex h-10 w-10 items-center justify-center rounded-full border border-gold/30 text-gold hover:bg-gold/10"
            aria-label="Share"
          >
            <Share2 size={16} />
          </button>
          <button
            onClick={onClose}
            className="tap-scale flex h-10 w-10 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-gold hover:bg-gold hover:text-background"
            aria-label="Close viewer"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      {/* Stage */}
      <div
        className="relative flex min-h-0 flex-1 touch-none items-center justify-center overflow-hidden"
        onWheel={handleWheel}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onDoubleClick={onDoubleClick}
      >
        {total > 1 && (
          <button
            onClick={prev}
            className="tap-scale absolute left-3 z-10 hidden h-12 w-12 items-center justify-center rounded-full border border-gold/30 bg-black/50 text-gold backdrop-blur hover:bg-gold hover:text-background sm:flex"
            aria-label="Previous image"
          >
            <ChevronLeft size={22} />
          </button>
        )}

        <div
          key={src}
          className="relative flex h-full w-full items-center justify-center px-4"
          style={{
            transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${zoom})`,
            transition: pointerStart.current || pinchStart.current ? "none" : "transform 0.5s cubic-bezier(0.22,1,0.36,1)",
            cursor: zoom > 1 ? "grab" : "zoom-in",
          }}
        >
          {!isLoaded && (
            <div
              className="skeleton-gold pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[min(75vh,90%)] -translate-x-1/2 -translate-y-1/2 rounded-lg border border-gold/20"
              aria-hidden="true"
            >
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="font-display text-3xl tracking-[0.4em] text-gold/40">PIPEART</span>
              </div>
            </div>
          )}
          <ProductImage
            src={src}
            alt={title ?? "Product image"}
            priority
            onLoad={() => setLoaded((m) => ({ ...m, [src]: true }))}
            className={`h-full max-h-[75vh] w-full select-none object-contain transition-opacity duration-500 ${
              isLoaded ? "opacity-100" : "opacity-0"
            } ${zoom === 1 && isLoaded ? "animate-cine-zoom" : ""}`}
          />
        </div>


        {total > 1 && (
          <button
            onClick={next}
            className="tap-scale absolute right-3 z-10 hidden h-12 w-12 items-center justify-center rounded-full border border-gold/30 bg-black/50 text-gold backdrop-blur hover:bg-gold hover:text-background sm:flex"
            aria-label="Next image"
          >
            <ChevronRight size={22} />
          </button>
        )}
      </div>

      {/* Thumbnail ribbon */}
      {total > 1 && (
        <div className="relative z-10 border-t border-gold/15 bg-black/60 px-4 py-3 pb-[calc(env(safe-area-inset-bottom)+12px)] backdrop-blur">
          <div className="flex gap-2 overflow-x-auto">
            {images.map((s, i) => {
              const thumbLoaded = !!loaded[s];
              return (
                <button
                  key={s + i}
                  onClick={() => onIndexChange(i)}
                  className={`tap-scale relative h-16 w-16 flex-none overflow-hidden rounded-md border transition ${
                    i === index
                      ? "border-gold shadow-[0_0_16px_-4px_oklch(0.82_0.13_85/0.7)]"
                      : "border-white/10 opacity-60 hover:opacity-100"
                  }`}
                  aria-label={`View image ${i + 1}`}
                >
                  {!thumbLoaded && <div className="skeleton-gold absolute inset-0" aria-hidden="true" />}
                  <ProductImage
                    src={s}
                    alt=""
                    onLoad={() => setLoaded((m) => ({ ...m, [s]: true }))}
                    className={`h-full w-full object-cover transition-opacity duration-500 ${
                      thumbLoaded ? "opacity-100" : "opacity-0"
                    }`}
                  />
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-center text-[9px] uppercase tracking-[0.4em] text-muted-foreground">
            <span className="sm:hidden">Pinch to zoom · Swipe to browse</span><span className="hidden sm:inline">Arrows to browse · Esc to close</span>
          </p>
        </div>
      )}

      <style>{`
        @keyframes cine-zoom {
          0% { transform: scale(1.06); filter: blur(6px); opacity: 0; }
          60% { filter: blur(0); opacity: 1; }
          100% { transform: scale(1); }
        }
        .animate-cine-zoom { animation: cine-zoom 0.9s cubic-bezier(0.22,1,0.36,1) both; }
      `}</style>
    </div>
  );
}
