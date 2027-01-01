import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useProduct, useSettings, useProducts } from "@/lib/queries";
import { PieceCard } from "@/components/PieceCard";
import { ProductImage } from "@/components/ProductImage";
import { CinematicViewer } from "@/components/CinematicViewer";
import { useCart } from "@/lib/cart";
import { toast } from "sonner";
import { useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Maximize2,
  Share2,
  Banknote,
  Globe2,
  MessageCircle,
  ShoppingBag,
  Minus,
  Plus,
} from "lucide-react";

export const Route = createFileRoute("/product/$slug")({
  head: ({ params }) => {
    const name = params.slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
    const url = `https://pipeart.shop/product/${params.slug}`;
    return {
      meta: [
        { title: `${name} — Handcrafted Pipe Art Lebanon | Pipeart.shop` },
        {
          name: "description",
          content: `${name} — luxury handcrafted pipe-art lighting from Pipeart Lebanon. Made in Beirut, shipped worldwide. Cash on delivery available.`,
        },
        { property: "og:title", content: `${name} — Pipeart Lebanon` },
        { property: "og:description", content: `${name} — handcrafted in Lebanon by Pipeart.` },
        { property: "og:url", content: url },
        { property: "og:type", content: "product" },
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },
  component: ProductPage,
});

function ProductPage() {
  const { slug } = Route.useParams();
  return <Piece key={slug} slug={slug} />;
}

function Piece({ slug }: { slug: string }) {
  const { data: p, isLoading, isError, refetch } = useProduct(slug);
  const { data: settings } = useSettings();
  const { add } = useCart();
  const navigate = useNavigate();
  const [qty, setQty] = useState(1);
  const [active, setActive] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const viewer = dialog.current;
    if (lightbox && viewer) {
      viewer.showModal();
      return () => viewer.close();
    }
  }, [lightbox]);

  if (isLoading)
    return (
      <div className="pa-wrap pa-state" role="status">
        Loading piece…
      </div>
    );
  if (!p)
    return (
      <div className="pa-wrap pa-state">
        <h1>{isError ? "Couldn’t load this piece" : "Piece not found"}</h1>
        {isError && (
          <button className="pa-btn pa-glass" onClick={() => refetch()}>
            Try again
          </button>
        )}
        <Link className="pa-btn pa-gold" to="/shop">
          Back to shop
        </Link>
      </div>
    );

  const gallery = [...new Set([p.image_url, ...(p.images ?? [])].filter((s): s is string => !!s))];
  const index = active < gallery.length ? active : 0;
  const move = (step: number) => setActive((index + step + gallery.length) % gallery.length);
  const raw = settings?.contact_whatsapp || settings?.contact_phone;
  const message = encodeURIComponent(
    `Hello, I’d like to ask about ${p.name} at https://pipeart.shop/product/${p.slug}`,
  );
  async function sharePiece() {
    try {
      if (navigator.share) await navigator.share({ title: p?.name, url: window.location.href });
      else {
        await navigator.clipboard.writeText(window.location.href);
        toast.success("Link copied");
      }
    } catch (error) {
      if (!(error instanceof Error && error.name === "AbortError"))
        toast.error("Couldn’t share. Copy the link from the address bar.");
    }
  }
  const addPiece = (checkout: boolean) => {
    if (!p.in_stock) return;
    add({ id: p.id, slug: p.slug, name: p.name, price: Number(p.price), image_url: p.image_url }, qty);
    if (checkout) navigate({ to: "/checkout" });
    else
      toast.success(`Added ${p.name} to your bag`, {
        action: { label: "View bag", onClick: () => navigate({ to: "/cart" }) },
      });
  };

  return (
    <div className="pa-detail">
      <div className="pa-wrap">
        <nav aria-label="Breadcrumb" className="pa-trail">
          <Link to="/shop">
            <ArrowLeft size={16} /> All pieces
          </Link>
          {p.categories && (
            <>
              <ChevronRight size={13} />
              <Link to="/category/$slug" params={{ slug: p.categories.slug }}>
                {p.categories.name}
              </Link>
            </>
          )}
          <button className="pa-share pa-glass" aria-label="Share piece" onClick={sharePiece}>
            <Share2 size={16} />
            <span>Share</span>
          </button>
        </nav>
        <div className="pa-layout">
          <section className="pa-gallery" aria-label="Product photos">
            <div className="pa-stage">
              <button
                className="pa-expand"
                aria-label="Open full-size image"
                disabled={!gallery.length}
                onClick={() => setLightbox(true)}
                onTouchStart={(e) => {
                  const t = e.touches[0];
                  touch.current = e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null;
                }}
                onTouchCancel={() => {
                  touch.current = null;
                }}
                onTouchEnd={(e) => {
                  if (!touch.current || gallery.length < 2) return;
                  const dx = e.changedTouches[0].clientX - touch.current.x;
                  const dy = e.changedTouches[0].clientY - touch.current.y;
                  touch.current = null;
                  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) move(dx < 0 ? 1 : -1);
                }}
              >
                <ProductImage
                  key={gallery[index]}
                  src={gallery[index]}
                  alt={p.name}
                  priority
                  ambient
                  className="pa-cover"
                />
                {!!gallery.length && (
                  <span className="pa-glass pa-zoom">
                    <Maximize2 size={18} />
                  </span>
                )}
              </button>
              {gallery.length > 1 && (
                <div className="pa-pager pa-glass">
                  <button aria-label="Previous photo" onClick={() => move(-1)}>
                    <ChevronLeft size={17} />
                  </button>
                  <span aria-live="polite">
                    {index + 1} / {gallery.length}
                  </span>
                  <button aria-label="Next photo" onClick={() => move(1)}>
                    <ChevronRight size={17} />
                  </button>
                </div>
              )}
            </div>
            {gallery.length > 1 && (
              <div className="pa-thumbs">
                {gallery.map((src, i) => (
                  <button
                    key={src}
                    aria-label={`View photo ${i + 1}`}
                    aria-pressed={index === i}
                    onClick={() => setActive(i)}
                  >
                    <ProductImage src={src} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </section>

          <section className="pa-glass pa-order">
            <p className="pa-kicker">Made in Beirut</p>
            <h1>{p.name}</h1>
            <div className="pa-price">
              <span>${Number(p.price).toFixed(2)}</span>
              <small data-in-stock={p.in_stock}>{p.in_stock ? "In stock" : "Sold out"}</small>
            </div>
            {p.description && <p className="pa-notes">{p.description}</p>}
            {p.in_stock ? (
              <>
                <div className="pa-quantity">
                  <span>Quantity</span>
                  <div role="group" aria-label="Quantity">
                    <button
                      aria-label="Decrease quantity"
                      disabled={qty === 1}
                      onClick={() => setQty(qty - 1)}
                    >
                      <Minus size={15} />
                    </button>
                    <output>{qty}</output>
                    <button aria-label="Increase quantity" onClick={() => setQty(qty + 1)}>
                      <Plus size={15} />
                    </button>
                  </div>
                </div>
                <button className="pa-btn pa-gold" onClick={() => addPiece(false)}>
                  <ShoppingBag size={17} /> Add to bag
                  {qty > 1 && ` · $${(Number(p.price) * qty).toFixed(2)}`}
                </button>
                <button className="pa-btn pa-glass" onClick={() => addPiece(true)}>
                  Buy now <ArrowRight size={16} />
                </button>
              </>
            ) : (
              <Link className="pa-btn pa-gold" to="/shop">
                Explore other pieces <ArrowRight size={16} />
              </Link>
            )}
            <div className="pa-service">
              <span>
                <Banknote /> Cash on delivery available
              </span>
              <span>
                <Globe2 /> Worldwide shipping on request
              </span>
              {raw ? (
                <a
                  href={`https://wa.me/${raw.replace(/\D/g, "")}?text=${message}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <MessageCircle /> Ask about this piece <ArrowUpRight />
                </a>
              ) : (
                <Link to="/contact">
                  <MessageCircle /> Ask about this piece <ArrowUpRight />
                </Link>
              )}
            </div>
          </section>
        </div>
        {p.category_id && <MorePieces categoryId={p.category_id} slug={p.slug} />}
      </div>
      {lightbox && gallery.length > 0 && (
        <dialog
          ref={dialog}
          aria-label="Product gallery"
          className="pa-dialog"
          onCancel={() => setLightbox(false)}
        >
          <CinematicViewer
            images={gallery}
            index={index}
            onIndexChange={setActive}
            title={p.name}
            onClose={() => setLightbox(false)}
          />
        </dialog>
      )}
    </div>
  );
}

function MorePieces({ categoryId, slug }: { categoryId: string; slug: string }) {
  const { data } = useProducts({ categoryId });
  const pieces = data?.filter((piece) => piece.slug !== slug).slice(0, 4);
  if (!pieces?.length) return null;
  return (
    <section className="pa-block pa-related">
      <div className="pa-heading">
        <h2>From the same collection</h2>
        <Link to="/shop">
          Shop all <ArrowUpRight size={16} />
        </Link>
      </div>
      <div className="pa-grid">
        {pieces.map((piece) => (
          <PieceCard key={piece.id} piece={piece} />
        ))}
      </div>
    </section>
  );
}
