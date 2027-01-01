import { createFileRoute, Link } from "@tanstack/react-router";
import { useCart } from "@/lib/cart";
import { ProductImage } from "@/components/ProductImage";
import { ArrowLeft, ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";

export const Route = createFileRoute("/cart")({
  head: () => ({ meta: [{ title: "Your Bag — Pipeart" }] }),
  component: Cart,
});

function Cart() {
  const { items, remove, setQty, subtotal, count } = useCart();
  return (
    <div className="pa-detail">
      <div className="pa-wrap pa-bag">
        <nav className="pa-trail">
          <Link to="/shop">
            <ArrowLeft size={16} /> Continue shopping
          </Link>
        </nav>
        {!items.length ? (
          <section className="pa-state">
            <ShoppingBag size={38} strokeWidth={1.2} className="text-gold" />
            <h1>Your bag is empty</h1>
            <p>Discover sculpted lighting forged for spaces that matter.</p>
            <Link className="pa-btn pa-gold" to="/shop">
              Browse the collection <ArrowRight size={16} />
            </Link>
          </section>
        ) : (
          <>
            <div className="pa-heading">
              <h1>Your Bag</h1>
              <span>
                {count} {count === 1 ? "piece" : "pieces"}
              </span>
            </div>
            <div className="pa-bag-layout">
              <div>
                {items.map((item) => (
                  <article key={item.id} className="pa-line">
                    <Link className="pa-line-photo" to="/product/$slug" params={{ slug: item.slug }}>
                      <ProductImage
                        src={item.image_url}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    </Link>
                    <div className="pa-line-info">
                      <h2>
                        <Link to="/product/$slug" params={{ slug: item.slug }}>
                          {item.name}
                        </Link>
                      </h2>
                      <span>${Number(item.price).toFixed(2)} each</span>
                      <div className="pa-quantity">
                        <div role="group" aria-label={`Quantity of ${item.name}`}>
                          <button
                            aria-label="Decrease quantity"
                            disabled={item.quantity === 1}
                            onClick={() => setQty(item.id, item.quantity - 1)}
                          >
                            <Minus size={15} />
                          </button>
                          <output>{item.quantity}</output>
                          <button
                            aria-label="Increase quantity"
                            onClick={() => setQty(item.id, item.quantity + 1)}
                          >
                            <Plus size={15} />
                          </button>
                        </div>
                      </div>
                    </div>
                    <div className="pa-line-end">
                      <span>${(Number(item.price) * item.quantity).toFixed(2)}</span>
                      <button aria-label={`Remove ${item.name}`} onClick={() => remove(item.id)}>
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
              <aside className="pa-glass pa-totals">
                <h2>Order summary</h2>
                <div>
                  <span>Subtotal</span>
                  <strong>${subtotal.toFixed(2)}</strong>
                </div>
                <p>Cash on delivery · Pay at your door</p>
                <Link className="pa-btn pa-gold" to="/checkout">
                  Checkout <ArrowRight size={17} />
                </Link>
              </aside>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
