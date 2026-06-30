import { createFileRoute, Link } from "@tanstack/react-router";
import { useCart } from "@/lib/cart";
import { ProductImage } from "@/components/ProductImage";
import { Trash2 } from "lucide-react";

export const Route = createFileRoute("/cart")({
  head: () => ({ meta: [{ title: "Your Bag — Pipeart" }] }),
  component: Cart,
});

function Cart() {
  const { items, remove, setQty, subtotal } = useCart();

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-32 text-center">
        <h1 className="font-display text-4xl">Your bag is empty</h1>
        <p className="mt-4 text-sm text-muted-foreground">Discover sculpted lighting forged for spaces that matter.</p>
        <Link to="/shop" className="mt-8 inline-block border border-gold bg-gold px-8 py-4 text-[11px] uppercase tracking-[0.35em] text-background hover:bg-transparent hover:text-gold">Browse the collection</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-16">
      <h1 className="mb-12 font-display text-4xl">Your Bag</h1>
      <div className="space-y-6">
        {items.map((i) => (
          <div key={i.id} className="flex items-center gap-6 border-b border-border pb-6">
            <div className="h-24 w-24 flex-shrink-0 overflow-hidden bg-secondary">
              <ProductImage src={i.image_url} alt={i.name} className="h-full w-full object-cover" />
            </div>
            <div className="flex-1">
              <h3 className="font-display text-lg">{i.name}</h3>
              <p className="text-sm text-muted-foreground">${Number(i.price).toFixed(2)}</p>
            </div>
            <div className="flex items-center border border-border">
              <button onClick={() => setQty(i.id, i.quantity - 1)} className="px-3 py-2">−</button>
              <span className="w-8 text-center text-sm">{i.quantity}</span>
              <button onClick={() => setQty(i.id, i.quantity + 1)} className="px-3 py-2">+</button>
            </div>
            <div className="w-24 text-right font-display">${(Number(i.price) * i.quantity).toFixed(2)}</div>
            <button onClick={() => remove(i.id)} className="text-muted-foreground hover:text-destructive"><Trash2 size={16} /></button>
          </div>
        ))}
      </div>
      <div className="mt-12 flex flex-col items-end gap-4">
        <div className="text-sm text-muted-foreground">Subtotal</div>
        <div className="font-display text-4xl text-gold">${subtotal.toFixed(2)}</div>
        <p className="text-[11px] uppercase tracking-[0.3em] text-muted-foreground">Cash on delivery · Pay at your door</p>
        <Link to="/checkout" className="border border-gold bg-gold px-10 py-4 text-[11px] uppercase tracking-[0.35em] text-background hover:bg-transparent hover:text-gold">Checkout</Link>
      </div>
    </div>
  );
}
