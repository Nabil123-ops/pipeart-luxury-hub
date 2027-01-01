import { createFileRoute, Link } from "@tanstack/react-router";
import { useCategories, useProducts } from "@/lib/queries";
import { PieceCard } from "@/components/PieceCard";
import { z } from "zod";
import { X, Search, ArrowUpDown, ChevronDown } from "lucide-react";

const search = z.object({
  q: z.string().optional(),
  cat: z.string().optional(),
  sort: z.string().optional(),
});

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
  const { q, cat, sort } = Route.useSearch();
  const { data: cats } = useCategories();
  const category = cats?.find((c) => c.slug === cat);
  const { data, isLoading, isError, refetch } = useProducts({ categoryId: category?.id, search: q });
  const nav = Route.useNavigate();
  const pieces = [...(data ?? [])];
  if (sort === "low") pieces.sort((a, b) => Number(a.price) - Number(b.price));
  if (sort === "high") pieces.sort((a, b) => Number(b.price) - Number(a.price));
  if (sort === "stock") pieces.sort((a, b) => Number(b.in_stock) - Number(a.in_stock));
  return (
    <div className="pa-wrap pa-catalog">
      <div className="pa-shop-top">
        <div>
          <p className="pa-kicker">The collection</p>
          <h1>{category?.name || "Shop All"}</h1>
        </div>
        <form
          key={q}
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            const query = String(new FormData(e.currentTarget).get("q") ?? "").trim();
            nav({ search: { q: query || undefined, cat, sort } });
          }}
        >
          <input
            defaultValue={q ?? ""}
            name="q"
            type="search"
            placeholder="Search pieces..."
            aria-label="Search pieces"
          />
          <button aria-label="Find pieces">
            <Search size={18} />
          </button>
        </form>
      </div>
      <nav className="pa-filters" aria-label="Categories">
        <Link to="/shop" search={{ q, sort }} data-selected={!cat}>
          All
        </Link>
        {cats?.map((c) => (
          <Link key={c.id} to="/shop" search={{ q, sort, cat: c.slug }} data-selected={cat === c.slug}>
            {c.name}
          </Link>
        ))}
      </nav>
      <div className="pa-results">
        <div role="status">
          {isLoading
            ? "Loading…"
            : isError
              ? "Unavailable"
              : pieces.length + " " + (pieces.length === 1 ? "piece" : "pieces")}
          {q && (
            <Link to="/shop" search={{ cat, sort }} aria-label="Clear search">
              <span>{q}</span>
              <X size={14} />
            </Link>
          )}
        </div>
        <label>
          <ArrowUpDown size={15} />
          <select
            aria-label="Sort by"
            value={sort ?? ""}
            onChange={(e) => nav({ search: { cat, q, sort: e.target.value || undefined } })}
          >
            <option value="">Newest first</option>
            <option value="stock">In stock first</option>
            <option value="low">Price, low first</option>
            <option value="high">Price, high first</option>
          </select>
          <ChevronDown size={15} />
        </label>
      </div>
      {isError ? (
        <div className="pa-state">
          <p>We couldn’t load these pieces.</p>
          <button className="pa-btn pa-glass" onClick={() => refetch()}>
            Try again
          </button>
        </div>
      ) : !isLoading && !pieces.length ? (
        <div className="pa-state">
          <p>No pieces match. The atelier is preparing something new.</p>
          <Link className="pa-btn pa-glass" to="/shop" search={{}}>
            View all pieces
          </Link>
        </div>
      ) : (
        <div className="pa-grid" aria-busy={isLoading}>
          {isLoading
            ? Array.from({ length: 4 }, (_, i) => <div key={i} className="pa-picture" />)
            : pieces.map((piece) => <PieceCard key={piece.id} piece={piece} />)}
        </div>
      )}
    </div>
  );
}
