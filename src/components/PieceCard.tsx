import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { ProductImage } from "@/components/ProductImage";
import type { Database } from "@/integrations/supabase/types";

type Piece = Pick<
  Database["public"]["Tables"]["products"]["Row"],
  "name" | "slug" | "price" | "image_url" | "in_stock" | "images"
>;

export function PieceCard({ piece }: { piece: Piece }) {
  return (
    <Link className="pa-piece" to="/product/$slug" params={{ slug: piece.slug }}>
      <div className="pa-picture">
        <ProductImage
          src={piece.image_url || piece.images?.[0]}
          alt=""
          className="h-full w-full object-cover"
        />
        <span className="pa-glass">
          <ArrowUpRight size={17} />
        </span>
      </div>
      <h3>{piece.name}</h3>
      <p>
        ${Number(piece.price).toFixed(2)}
        {!piece.in_stock && <span> · Sold out</span>}
      </p>
    </Link>
  );
}
