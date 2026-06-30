import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useCart } from "@/lib/cart";
import { supabase } from "@/integrations/supabase/client";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";

export const Route = createFileRoute("/checkout")({
  head: () => ({ meta: [{ title: "Checkout — Pipeart" }] }),
  component: Checkout,
});

const schema = z.object({
  customer_name: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(5).max(40),
  email: z.string().trim().email().max(200).optional().or(z.literal("")),
  address: z.string().trim().min(4).max(400),
  city: z.string().trim().min(2).max(120),
  notes: z.string().trim().max(800).optional().or(z.literal("")),
});

function Checkout() {
  const { items, subtotal, clear } = useCart();
  const nav = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ customer_name: "", phone: "", email: "", address: "", city: "", notes: "" });

  if (items.length === 0) {
    return <div className="mx-auto max-w-xl px-6 py-32 text-center"><p>Your bag is empty.</p></div>;
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) { toast.error(parsed.error.issues[0]?.message ?? "Invalid"); return; }
    setLoading(true);
    try {
      const { data: order, error } = await supabase
        .from("orders")
        .insert({
          customer_name: parsed.data.customer_name,
          phone: parsed.data.phone,
          email: parsed.data.email || null,
          address: parsed.data.address,
          city: parsed.data.city,
          notes: parsed.data.notes || null,
          subtotal,
          status: "pending",
          payment_method: "cod",
        })
        .select()
        .single();
      if (error) throw error;
      const { error: iErr } = await supabase.from("order_items").insert(
        items.map((i) => ({ order_id: order.id, product_id: i.id, product_name: i.name, price: i.price, quantity: i.quantity }))
      );
      if (iErr) throw iErr;
      clear();
      nav({ to: "/order-success/$id", params: { id: String(order.order_number) } });
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Failed to place order");
    } finally {
      setLoading(false);
    }
  };

  const fld = (key: keyof typeof form, label: string, opts: { type?: string; ta?: boolean; req?: boolean } = {}) => (
    <label className="block">
      <span className="mb-2 block text-[11px] uppercase tracking-[0.3em] text-muted-foreground">{label}{opts.req && " *"}</span>
      {opts.ta ? (
        <textarea value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} rows={3} className="w-full border border-border bg-transparent px-4 py-3 text-sm outline-none focus:border-gold" />
      ) : (
        <input type={opts.type ?? "text"} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className="w-full border border-border bg-transparent px-4 py-3 text-sm outline-none focus:border-gold" />
      )}
    </label>
  );

  return (
    <div className="mx-auto grid max-w-6xl gap-16 px-6 py-16 lg:grid-cols-[1.4fr_1fr]">
      <form onSubmit={onSubmit} className="space-y-6">
        <h1 className="font-display text-4xl">Checkout</h1>
        <p className="text-sm text-muted-foreground">Cash on delivery — pay when your piece arrives.</p>
        {fld("customer_name", "Full Name", { req: true })}
        <div className="grid gap-6 sm:grid-cols-2">
          {fld("phone", "Phone", { req: true })}
          {fld("email", "Email (optional)", { type: "email" })}
        </div>
        {fld("address", "Delivery Address", { req: true })}
        {fld("city", "City", { req: true })}
        {fld("notes", "Order Notes", { ta: true })}
        <button disabled={loading} className="w-full border border-gold bg-gold px-8 py-4 text-[11px] uppercase tracking-[0.35em] text-background hover:bg-transparent hover:text-gold disabled:opacity-50">
          {loading ? "Placing order..." : `Place Order · $${subtotal.toFixed(2)}`}
        </button>
      </form>

      <aside className="border border-border p-8">
        <h2 className="mb-6 text-[11px] uppercase tracking-[0.3em] text-gold">Order Summary</h2>
        <ul className="space-y-3 text-sm">
          {items.map((i) => (
            <li key={i.id} className="flex justify-between gap-4">
              <span className="text-muted-foreground">{i.name} × {i.quantity}</span>
              <span>${(i.price * i.quantity).toFixed(2)}</span>
            </li>
          ))}
        </ul>
        <div className="my-6 h-px bg-border" />
        <div className="flex justify-between text-sm text-muted-foreground"><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
        <div className="flex justify-between text-sm text-muted-foreground"><span>Shipping</span><span>Calculated on delivery</span></div>
        <div className="mt-6 flex justify-between font-display text-2xl"><span>Total</span><span className="text-gold">${subtotal.toFixed(2)}</span></div>
      </aside>
    </div>
  );
}
