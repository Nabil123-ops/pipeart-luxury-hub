import { createFileRoute, Link } from "@tanstack/react-router";
import { useCategories, useProducts } from "@/lib/queries";
import { ProductImage } from "@/components/ProductImage";
import { z } from "zod";
import { useState } from "react";

const search = z.object({ q: z.string().optional(), cat: z.string().optional() });

export const Route = createFileRoute("/shop")({
  validateSearch: (s) => search.parse(s),
  head: () => ({
    meta: [
      { title: "Shop Pipe Art Lebanon — Luxury Lighting & Steel Sculpture | Pipeart.shop" },
      { name: "description", content: "Shop the full Pipeart Lebanon collection: industrial pipe lamps, figurative sculptures, bar displays, statement pieces and wall-mounted lighting. Handcrafted in Beirut." },
      { property: "og:title", content: "Shop — Pipe Art Lebanon | Pipeart.shop" },
      { property: "og:description", content: "Luxury handcrafted pipe lighting and steel sculpture, made in Lebanon." },
      { property: "og:url", content: "https://pipeart.shop/shop" },
    ],
    links: [{ rel: "canonical", href: "https://pipeart.shop/shop" }],
  }),
  component: Shop,
});

function Shop() {
  const { q, cat } = Route.useSearch();
  const { data: cats } = useCategories();
  const catObj = cats?.find((c) => c.slug === cat);
  const { data: products, isLoading } = useProducts({ categoryId: catObj?.id, search: q });
  const [localQ, setLocalQ] = useState(q ?? "");
  const nav = Route.useNavigate();

  return (
    <div className="mx-auto max-w-7xl px-6 py-16">
      <div className="mb-12 text-center">
        <span className="text-[11px] uppercase tracking-[0.4em] text-gold">The Collection</span>
        <h1 className="mt-3 font-display text-5xl md:text-6xl">Shop All</h1>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); nav({ search: { q: localQ || undefined, cat } }); }}
        className="mx-auto mb-10 flex max-w-xl items-center gap-2 border border-border px-4 py-3">
        <input value={localQ} onChange={(e) => setLocalQ(e.target.value)} placeholder="Search pieces..." className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
        <button className="text-[11px] uppercase tracking-[0.3em] text-gold">Search</button>
      </form>

      <div className="mb-10 flex flex-wrap justify-center gap-2">
        <Link to="/shop" search={{ q }} className={`border px-4 py-2 text-[10px] uppercase tracking-[0.3em] ${!cat ? "border-gold text-gold" : "border-border text-muted-foreground hover:text-foreground"}`}>All</Link>
        {cats?.map((c) => (
          <Link key={c.id} to="/shop" search={{ q, cat: c.slug }} className={`border px-4 py-2 text-[10px] uppercase tracking-[0.3em] ${cat === c.slug ? "border-gold text-gold" : "border-border text-muted-foreground hover:text-foreground"}`}>
            {c.name}
          </Link>
        ))}
      </div>

      {isLoading ? (
        <p className="text-center text-sm text-muted-foreground">Loading...</p>
      ) : !products || products.length === 0 ? (
        <p className="text-center text-sm text-muted-foreground">No pieces match. The atelier is preparing something new.</p>
      ) : (
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((p) => (
            <Link key={p.id} to="/product/$slug" params={{ slug: p.slug }} className="group">
              <div className="aspect-[3/4] overflow-hidden bg-secondary">
                <ProductImage src={p.image_url} alt={p.name} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
              </div>
              <h3 className="mt-4 font-display text-lg group-hover:text-gold">{p.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">${Number(p.price).toFixed(2)}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
