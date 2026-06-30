import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/order-success/$id")({
  head: () => ({ meta: [{ title: "Order placed — Pipeart" }] }),
  component: () => {
    const { id } = Route.useParams();
    return (
      <div className="mx-auto max-w-xl px-6 py-32 text-center">
        <span className="text-[11px] uppercase tracking-[0.4em] text-gold">Order Received</span>
        <h1 className="mt-4 font-display text-5xl">Thank you.</h1>
        <p className="mt-6 text-sm text-muted-foreground">Your order <span className="text-gold">#{id}</span> has been placed. We'll reach out shortly to confirm delivery details.</p>
        <p className="mt-2 text-[11px] uppercase tracking-[0.3em] text-muted-foreground">Payment: Cash on Delivery</p>
        <Link to="/shop" className="mt-10 inline-block border border-gold bg-gold px-8 py-4 text-[11px] uppercase tracking-[0.35em] text-background hover:bg-transparent hover:text-gold">Continue shopping</Link>
      </div>
    );
  },
});
