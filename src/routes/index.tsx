import { createFileRoute, Link } from "@tanstack/react-router";
import { useCategories, useProducts, useSettings } from "@/lib/queries";
import { ProductImage } from "@/components/ProductImage";
import { SpinningLogo } from "@/components/SpinningLogo";
import * as Icons from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Pipe Art Lebanon — Pipeart.shop · Luxury Handcrafted Pipe Lighting in Beirut" },
      { name: "description", content: "Pipe Art Lebanon — Pipeart.shop crafts luxury industrial pipe lighting, figurative steel lamps, bar displays, and bespoke installations in Beirut. #1 pipe art atelier in Lebanon." },
      { property: "og:title", content: "Pipe Art Lebanon — Pipeart.shop · Luxury Pipe Lighting in Beirut" },
      { property: "og:description", content: "Lebanon's premier atelier for handcrafted pipe art, luxury industrial lighting and bespoke steel installations. Based in Beirut, shipping worldwide." },
      { property: "og:url", content: "https://pipeart.shop/" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "https://pipeart.shop/" }],
  }),
  component: Home,
});

function Home() {
  const { data: cats } = useCategories();
  const { data: allProducts } = useProducts();
  const { data: featured } = useProducts({ featured: true });
  const { data: s } = useSettings();
  const previewFor = (cid: string) => allProducts?.find((p) => p.category_id === cid)?.image_url ?? null;

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0 animate-aurora opacity-90" />
        <div className="absolute inset-0 opacity-40 [background-image:radial-gradient(circle_at_30%_20%,oklch(0.82_0.13_85/0.22),transparent_60%),radial-gradient(circle_at_80%_80%,oklch(0.82_0.13_85/0.12),transparent_55%)]" />
        <div className="absolute inset-0 opacity-[0.04] [background-image:linear-gradient(oklch(0.82_0.13_85)_1px,transparent_1px),linear-gradient(90deg,oklch(0.82_0.13_85)_1px,transparent_1px)] [background-size:80px_80px]" />
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[120vh] w-[120vh] -translate-x-1/2 -translate-y-1/2 animate-orbit opacity-30 [background:conic-gradient(from_0deg,transparent_0deg,oklch(0.82_0.13_85/0.18)_60deg,transparent_120deg,transparent_360deg)] rounded-full" />
        <div className="relative mx-auto flex min-h-[90vh] max-w-7xl flex-col items-center justify-center px-6 py-32 text-center">
          <div className="mb-10 animate-float animate-breathe">
            <SpinningLogo size={170} />
          </div>
          <span className="mb-6 animate-letter-in text-[11px] uppercase tracking-[0.5em] text-gold">{s?.brand_name ?? "Pipes by Fady"} · Atelier</span>
          <h1 className="animate-fade-up font-display text-6xl leading-[1.02] sm:text-7xl md:text-8xl">
            <span className="italic text-gold-foil drop-shadow-[0_8px_30px_rgba(212,175,55,0.45)]">Luxury Light.</span>
          </h1>
          <div className="gold-rule mx-auto mt-8 w-40 animate-fade-up" style={{ animationDelay: "0.1s" }} />
          <p className="mt-6 max-w-xl animate-fade-up text-base text-muted-foreground" style={{ animationDelay: "0.2s" }}>
            {s?.hero_subtitle ?? "Handcrafted pipe lighting and statement installations, forged for spaces that demand presence."}
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4 animate-fade-up" style={{ animationDelay: "0.35s" }}>
            <Link
              to="/shop"
              className="btn-luxe inline-block px-8 py-4 text-[11px] font-semibold uppercase tracking-[0.35em] transition"
              style={{
                backgroundColor: "#D4AF37",
                color: "#0a0a0a",
                border: "1px solid #D4AF37",
                boxShadow: "0 0 30px rgba(212,175,55,0.35)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "#0a0a0a";
                e.currentTarget.style.color = "#D4AF37";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "#D4AF37";
                e.currentTarget.style.color = "#0a0a0a";
              }}
            >
              Explore the Collection
            </Link>
            <Link
              to="/category/$slug"
              params={{ slug: "custom-installation" }}
              className="btn-luxe inline-block px-8 py-4 text-[11px] font-semibold uppercase tracking-[0.35em] transition"
              style={{
                backgroundColor: "transparent",
                color: "#D4AF37",
                border: "1px solid rgba(212,175,55,0.5)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "#D4AF37";
                e.currentTarget.style.color = "#0a0a0a";
                e.currentTarget.style.borderColor = "#D4AF37";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "transparent";
                e.currentTarget.style.color = "#D4AF37";
                e.currentTarget.style.borderColor = "rgba(212,175,55,0.5)";
              }}
            >
              Create Custom Piece
            </Link>
          </div>
        </div>
        <div className="gold-line h-px" />
      </section>

      {/* CATEGORIES */}
      <section className="mx-auto max-w-7xl px-6 py-24">
        <div className="mb-12 flex items-end justify-between">
          <div>
            <span className="text-[11px] uppercase tracking-[0.4em] text-gold">Collections</span>
            <h2 className="mt-3 font-display text-4xl md:text-5xl">Five Disciplines, One Atelier</h2>
          </div>
          <Link to="/shop" className="hidden text-[11px] uppercase tracking-[0.3em] text-muted-foreground hover:text-gold md:inline">View all →</Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {cats?.map((c, i) => {
            const Icon = (Icons as never as Record<string, React.ComponentType<{ size?: number }>>)[c.icon ?? "Sparkles"] ?? Icons.Sparkles;
            const preview = previewFor(c.id);
            return (
              <Link
                key={c.id}
                to="/category/$slug"
                params={{ slug: c.slug }}
                className="luxe-card group relative block aspect-[4/5] overflow-hidden border border-border bg-card animate-fade-up"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                {preview ? (
                  <ProductImage src={preview} alt={c.name} className="absolute inset-0 h-full w-full object-cover opacity-60 transition duration-[1200ms] group-hover:scale-110 group-hover:opacity-80" />
                ) : (
                  <div className="absolute inset-0 [background:radial-gradient(circle_at_30%_20%,oklch(0.82_0.13_85/0.18),transparent_60%),linear-gradient(135deg,#0a0a0a,#1a1a1a)]" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-background/10" />
                <div className="pointer-events-none absolute inset-0 opacity-0 transition duration-700 group-hover:opacity-100 [background:conic-gradient(from_0deg,transparent,oklch(0.82_0.13_85/0.25),transparent_50%)]" />
                <div className="relative flex h-full flex-col justify-end p-8">
                  <div className="mb-4 inline-flex h-12 w-12 items-center justify-center border border-gold/40 text-gold transition duration-500 group-hover:rotate-[360deg] group-hover:border-gold group-hover:shadow-gold-glow">
                    <Icon size={22} />
                  </div>
                  <h3 className="font-display text-2xl transition group-hover:text-gold">{c.name}</h3>
                  {c.description && <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{c.description}</p>}
                  <div className="mt-5 flex items-center gap-2 text-[11px] uppercase tracking-[0.3em] text-gold opacity-80 transition group-hover:gap-4 group-hover:opacity-100">
                    Discover <span>→</span>
                  </div>
                </div>
                <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent opacity-0 transition duration-700 group-hover:opacity-100" />
              </Link>
            );
          })}
        </div>
      </section>

      {/* FEATURED */}
      {featured && featured.length > 0 && (
        <section className="border-t border-border bg-card">
          <div className="mx-auto max-w-7xl px-6 py-24">
            <span className="text-[11px] uppercase tracking-[0.4em] text-gold">Curator's Selection</span>
            <h2 className="mt-3 font-display text-4xl md:text-5xl">Featured Works</h2>
            <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {featured.slice(0, 8).map((p) => (
                <Link key={p.id} to="/product/$slug" params={{ slug: p.slug }} className="group">
                  <div className="aspect-[3/4] overflow-hidden bg-secondary">
                    <ProductImage src={p.image_url} alt={p.name} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                  </div>
                  <h3 className="mt-4 font-display text-lg group-hover:text-gold">{p.name}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">${Number(p.price).toFixed(2)}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="border-t border-border">
        <div className="mx-auto max-w-4xl px-6 py-24 text-center">
          <h2 className="font-display text-4xl italic text-gold">"Light is the first sculpture."</h2>
          <p className="mt-6 text-sm uppercase tracking-[0.3em] text-muted-foreground">Bespoke commissions · Worldwide shipping · Cash on delivery</p>
        </div>
      </section>
    </div>
  );
}
