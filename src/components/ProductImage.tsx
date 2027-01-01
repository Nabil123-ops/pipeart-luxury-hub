import { useEffect, useState } from "react";
import { resolveImage } from "@/lib/product-image";

type Props = {
  src: string | null | undefined;
  alt: string;
  className?: string;
  width?: number;
  height?: number;
  priority?: boolean;
  sizes?: string;
  ambient?: boolean;
  onLoad?: () => void;
};

export function ProductImage({
  src,
  alt,
  className,
  width = 1200,
  height = 1200,
  priority,
  sizes,
  ambient,
  onLoad,
}: Props) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    resolveImage(src)
      .then((u) => {
        if (active) setUrl(u);
      })
      .catch(() => {
        if (active) setUrl(null);
      });
    return () => {
      active = false;
    };
  }, [src]);

  if (!url) {
    return (
      <div
        className={`flex items-center justify-center bg-secondary text-muted-foreground ${className ?? ""}`}
        style={{ aspectRatio: `${width} / ${height}` }}
        aria-label={alt}
      >
        <span className="font-display text-2xl text-gold">PIPEART</span>
      </div>
    );
  }
  return (
    <>
      {ambient && <img src={url} alt="" aria-hidden className="pa-ambient" decoding="async" />}
      <img
        src={url}
        alt={alt}
        title={alt}
        className={className}
        width={width}
        height={height}
        sizes={sizes}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        onLoad={onLoad}
        onError={() => setUrl(null)}
        fetchPriority={priority ? "high" : "auto"}
      />
    </>
  );
}
