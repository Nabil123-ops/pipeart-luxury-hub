import { useEffect, useState } from "react";
import { resolveImage } from "@/lib/product-image";

export function ProductImage({ src, alt, className }: { src: string | null | undefined; alt: string; className?: string }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    resolveImage(src).then((u) => { if (active) setUrl(u); });
    return () => { active = false; };
  }, [src]);

  if (!url) {
    return (
      <div className={`flex items-center justify-center bg-secondary text-muted-foreground ${className ?? ""}`}>
        <span className="font-display text-2xl text-gold">PIPEART</span>
      </div>
    );
  }
  return <img src={url} alt={alt} className={className} loading="lazy" />;
}
