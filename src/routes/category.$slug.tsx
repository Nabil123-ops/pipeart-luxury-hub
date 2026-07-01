import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useCategoryBySlug, useProducts, useSubcategories } from "@/lib/queries";
import { ProductImage } from "@/components/ProductImage";

export const Route = createFileRoute("/category/$slug")({
  head: ({ params }) => {
    const name = params.slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
    const url = `https://pipeart.shop/category/${params.slug}`;
    return {
      meta: [
        { title: `${name} — Pipe Art Lebanon Collection | Pipeart.shop` },
        { name: "description", content: `${name} — luxury handcrafted pipe art and steel lighting from the Pipeart atelier in Beirut, Lebanon.` },
        { property: "og:title", content: `${name} — Pipeart Lebanon` },
        { property: "og:description", content: `Explore the ${name} collection by Pipeart Lebanon.` },
        { property: "og:url", content: url },
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },
  component: CategoryPage,
});

function CategoryPage() {
  const { slug } = Route.useParams();
  const { data: cat } = useCategoryBySlug(slug);
  const { data: products } = useProducts({ categoryId: cat?.id });

  return (
    <div className="mx-auto max-w-7xl px-6 py-16">
      <Link to="/shop" className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground hover:text-gold">← All Collections</Link>
      <div className="mt-6 text-center">
        <span className="text-[11px] uppercase tracking-[0.4em] text-gold">Collection</span>
        <h1 className="mt-3 font-display text-5xl md:text-6xl">{cat?.name ?? slug}</h1>
        {cat?.description && <p className="mx-auto mt-4 max-w-xl text-sm text-muted-foreground">{cat.description}</p>}
      </div>
      <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {products?.map((p) => (
          <Link key={p.id} to="/product/$slug" params={{ slug: p.slug }} className="group">
            <div className="aspect-[3/4] overflow-hidden bg-secondary">
              <ProductImage src={p.image_url} alt={p.name} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
            </div>
            <h3 className="mt-4 font-display text-lg group-hover:text-gold">{p.name}</h3>
            <p className="mt-1 text-sm text-muted-foreground">${Number(p.price).toFixed(2)}</p>
          </Link>
        ))}
        {products && products.length === 0 && <p className="col-span-full text-center text-sm text-muted-foreground">No pieces in this collection yet.</p>}
      </div>
    </div>
  );
}
