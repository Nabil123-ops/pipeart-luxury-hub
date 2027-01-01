import { createFileRoute, Link } from "@tanstack/react-router";
import { useCategories, useProducts, useSettings } from "@/lib/queries";
import { ProductImage } from "@/components/ProductImage";
import { PieceCard } from "@/components/PieceCard";
import { useState } from "react";
import { ArrowRight, ArrowUpRight, Lightbulb } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Pipe Art Lebanon — Pipeart.shop · Luxury Handcrafted Pipe Lighting in Beirut" },
      {
        name: "description",
        content:
          "Pipe Art Lebanon — Pipeart.shop crafts luxury industrial pipe lighting, figurative steel lamps, bar displays, and bespoke installations in Beirut. #1 pipe art atelier in Lebanon.",
      },
      {
        property: "og:title",
        content: "Pipe Art Lebanon — Pipeart.shop · Luxury Pipe Lighting in Beirut",
      },
      {
        property: "og:description",
        content:
          "Lebanon's premier atelier for handcrafted pipe art, luxury industrial lighting and bespoke steel installations. Based in Beirut, shipping worldwide.",
      },
      { property: "og:url", content: "https://pipeart.shop/" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "https://pipeart.shop/" }],
  }),
  component: Home,
});

function Home() {
  const { data: cats } = useCategories();
  const { data: products, isLoading, isError, refetch } = useProducts();
  const { data: settings } = useSettings();
  const [lit, setLit] = useState(true);
  const featured = products?.filter((piece) => piece.featured);
  const selection = (featured?.length ? featured : products)?.slice(0, 8);

  return (
    <div className="pa-home">
      <section className="pa-hero" data-lit={lit}>
        <div className="pa-art">
          <img
            src="/brand/atelier.webp"
            width="1536"
            height="1024"
            alt="A seated figure sculpted from iron pipes with a glowing filament bulb for a head"
            fetchPriority="high"
          />
        </div>
        <div className="pa-wrap pa-intro">
          <div className="pa-copy">
            <p className="pa-kicker">Handcrafted in Beirut</p>
            <h1>
              Sculpted Steel.
              <br /> <em>Living Light.</em>
            </h1>
            <p className="pa-description">
              {settings?.hero_subtitle ||
                "Industrial pipe lamps and bespoke steel installations, crafted by hand in Lebanon."}
            </p>
            <div className="pa-ctas">
              <Link className="pa-btn pa-gold" to="/shop">
                Shop collection <ArrowRight size={17} />
              </Link>
              <Link
                className="pa-btn pa-glass"
                to="/category/$slug"
                params={{ slug: "custom-installation" }}
              >
                Custom work <ArrowUpRight size={16} />
              </Link>
            </div>
          </div>
          <button
            role="switch"
            aria-label="Lamp light"
            aria-checked={lit}
            className="pa-glass pa-light"
            onClick={() => setLit(!lit)}
          >
            <Lightbulb size={17} /> <span>Light {lit ? "on" : "off"}</span>
            <i />
          </button>
        </div>
      </section>

      <div className="pa-wrap">
        {(isLoading || isError || !!selection?.length) && (
          <section className="pa-block">
            <div className="pa-heading">
              <h2>{featured?.length ? "Featured pieces" : "Latest pieces"}</h2>
              <Link to="/shop">
                Shop all <ArrowUpRight size={16} />
              </Link>
            </div>
            {isError ? (
              <button className="pa-btn pa-glass" onClick={() => refetch()}>
                Retry loading pieces
              </button>
            ) : (
              <div className="pa-grid" aria-busy={isLoading}>
                {isLoading
                  ? Array.from({ length: 4 }, (_, i) => <div key={i} className="pa-picture" />)
                  : selection?.map((piece) => <PieceCard key={piece.id} piece={piece} />)}
              </div>
            )}
          </section>
        )}

        {!!cats?.length && (
          <section className="pa-block">
            <div className="pa-heading">
              <h2>Collections</h2>
            </div>
            <div className="pa-collections">
              {cats.map((c, i) => {
                const preview = products?.find((p) => p.category_id === c.id && p.image_url)?.image_url;
                return (
                  <Link key={c.id} to="/category/$slug" params={{ slug: c.slug }}>
                    {preview && (
                      <ProductImage
                        alt=""
                        src={preview}
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                    )}
                    <span className="pa-number">{String(i + 1).padStart(2, "0")}</span>
                    <div className="pa-glass">
                      <div>
                        <h3>{c.name}</h3>
                        {c.description && <p className="line-clamp-2">{c.description}</p>}
                      </div>
                      <ArrowUpRight size={22} />
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
        <section className="pa-commission">
          <p className="pa-kicker">Bespoke commissions</p>
          <h2>Made for your space.</h2>
          <Link className="pa-btn pa-glass" to="/contact">
            Talk to the atelier <ArrowUpRight size={17} />
          </Link>
        </section>
      </div>
    </div>
  );
}
