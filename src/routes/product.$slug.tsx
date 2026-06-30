import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useProduct } from "@/lib/queries";
import { ProductImage } from "@/components/ProductImage";
import { useCart } from "@/lib/cart";
import { toast } from "sonner";
import { useState } from "react";

export const Route = createFileRoute("/product/$slug")({
  head: ({ params }) => {
    const name = params.slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
    const url = `https://pipeart.shop/product/${params.slug}`;
    return {
      meta: [
        { title: `${name} — Handcrafted Pipe Art Lebanon | Pipeart.shop` },
        { name: "description", content: `${name} — luxury handcrafted pipe-art lighting from Pipeart Lebanon. Made in Beirut, shipped worldwide. Cash on delivery available.` },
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
  const { data: p, isLoading } = useProduct(slug);
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const nav = useNavigate();

  if (isLoading) return <div className="p-20 text-center text-muted-foreground">Loading...</div>;
  if (!p) return <div className="p-20 text-center">Not found. <Link to="/shop" className="text-gold">Back to shop</Link></div>;

  return (
    <div className="mx-auto grid max-w-7xl gap-16 px-6 py-16 lg:grid-cols-2">
      <div className="aspect-[3/4] overflow-hidden bg-secondary">
        <ProductImage src={p.image_url} alt={p.name} className="h-full w-full object-cover" />
      </div>
      <div className="flex flex-col justify-center">
        {p.categories && (
          <Link to="/category/$slug" params={{ slug: p.categories.slug }} className="text-[11px] uppercase tracking-[0.4em] text-gold">
            {p.categories.name}
          </Link>
        )}
        <h1 className="mt-4 font-display text-5xl">{p.name}</h1>
        <p className="mt-4 font-display text-3xl text-gold">${Number(p.price).toFixed(2)}</p>
        {p.description && <p className="mt-8 text-sm leading-relaxed text-muted-foreground">{p.description}</p>}

        <div className="mt-10 flex items-center gap-4">
          <div className="flex items-center border border-border">
            <button onClick={() => setQty(Math.max(1, qty - 1))} className="px-4 py-3 text-lg">−</button>
            <span className="w-10 text-center">{qty}</span>
            <button onClick={() => setQty(qty + 1)} className="px-4 py-3 text-lg">+</button>
          </div>
          <button
            onClick={() => {
              add({ id: p.id, slug: p.slug, name: p.name, price: Number(p.price), image_url: p.image_url }, qty);
              toast.success(`Added ${p.name} to your bag`);
            }}
            disabled={!p.in_stock}
            className="flex-1 border border-gold bg-gold px-8 py-4 text-[11px] uppercase tracking-[0.35em] text-background transition hover:bg-transparent hover:text-gold disabled:opacity-50"
          >
            {p.in_stock ? "Add to Bag" : "Sold Out"}
          </button>
        </div>
        <button onClick={() => { add({ id: p.id, slug: p.slug, name: p.name, price: Number(p.price), image_url: p.image_url }, qty); nav({ to: "/checkout" }); }}
          className="mt-3 border border-border px-8 py-4 text-[11px] uppercase tracking-[0.35em] hover:border-gold hover:text-gold">
          Buy Now — Cash on Delivery
        </button>
      </div>
    </div>
  );
}
