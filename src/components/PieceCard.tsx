import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowUpRight, ChevronLeft, ChevronRight, Eye, ShoppingBag, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { ProductImage } from "@/components/ProductImage";
import { useCart } from "@/lib/cart";
import type { Database } from "@/integrations/supabase/types";

type Piece = Database["public"]["Tables"]["products"]["Row"];

export function PieceCard({ piece }: { piece: Piece }) {
  const [preview, setPreview] = useState(false);
  return (
    <article className="pa-piece">
      <Link to="/product/$slug" params={{ slug: piece.slug }}>
        <div className="pa-picture">
          <ProductImage
            src={piece.image_url || piece.images?.[0]}
            alt=""
            className="h-full w-full object-cover"
          />
        </div>
        <div className="pa-caption">
          <h3>{piece.name}</h3>
          <p>
            ${Number(piece.price).toFixed(2)}
            {!piece.in_stock && <span> · Sold out</span>}
          </p>
        </div>
      </Link>
      <button
        className="pa-quick pa-glass"
        aria-label={`Quick view of ${piece.name}`}
        aria-haspopup="dialog"
        onClick={() => setPreview(true)}
      >
        <Eye size={18} />
        <span>Quick view</span>
      </button>
      {preview && <QuickView piece={piece} dismiss={() => setPreview(false)} />}
    </article>
  );
}

function QuickView({ piece, dismiss }: { piece: Piece; dismiss: () => void }) {
  const { add } = useCart();
  const navigate = useNavigate();
  const modal = useRef<HTMLDialogElement>(null);
  const photos = [
    ...new Set([piece.image_url, ...(piece.images ?? [])].filter((s): s is string => !!s)),
  ];
  const [current, setCurrent] = useState(0);
  const move = (step: number) => setCurrent((index) => (index + step + photos.length) % photos.length);
  useEffect(() => {
    const el = modal.current!;
    el.showModal();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      el.close();
      document.body.style.overflow = prev;
    };
  }, []);
  function buy() {
    if (!piece.in_stock) return;
    const { id, slug, name, price, image_url } = piece;
    add({ id, slug, name, price: Number(price), image_url }, 1);
    dismiss();
    toast.success(`Added ${name} to your bag`, {
      action: { label: "View bag", onClick: () => navigate({ to: "/cart" }) },
    });
  }
  return (
    <dialog
      className="pa-preview pa-glass"
      ref={modal}
      aria-label={piece.name}
      onCancel={dismiss}
      onClick={(e) => {
        if (e.target === e.currentTarget) dismiss();
      }}
      onKeyDown={(e) => {
        if (photos.length < 2) return;
        if (e.key === "ArrowLeft") move(-1);
        if (e.key === "ArrowRight") move(1);
      }}
    >
      <div className="pa-preview-inner">
        <button className="pa-close pa-glass" aria-label="Close preview" onClick={dismiss}>
          <X size={19} />
        </button>
        <div className="pa-stage">
          <ProductImage
            className="pa-cover"
            key={photos[current]}
            alt={piece.name}
            src={photos[current]}
            priority
            ambient
          />
          {photos.length > 1 && (
            <div className="pa-pager pa-glass">
              <button aria-label="Previous photo" onClick={() => move(-1)}>
                <ChevronLeft size={17} />
              </button>
              <span aria-live="polite">
                {current + 1} / {photos.length}
              </span>
              <button aria-label="Next photo" onClick={() => move(1)}>
                <ChevronRight size={17} />
              </button>
            </div>
          )}
        </div>
        <div className="pa-summary">
          <div className="pa-kicker">Made in Beirut</div>
          <h2>{piece.name}</h2>
          <div className="pa-price">
            <span>${Number(piece.price).toFixed(2)}</span>
            <small>{piece.in_stock ? "In stock" : "Sold out"}</small>
          </div>
          {piece.description && <div className="pa-notes line-clamp-3">{piece.description}</div>}
          {piece.in_stock && (
            <button className="pa-btn pa-gold" onClick={buy}>
              <ShoppingBag size={17} /> Add to bag
            </button>
          )}
          <Link
            className="pa-btn pa-glass"
            to="/product/$slug"
            params={{ slug: piece.slug }}
            onClick={dismiss}
          >
            View details <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>
    </dialog>
  );
}
