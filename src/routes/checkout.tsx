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

const WHATSAPP_NUMBER = "96170907434"; // country code + number, no + or spaces

const schema = z.object({
  customer_name: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(5).max(40),
  email: z.string().trim().email().max(200).optional().or(z.literal("")),
  address: z.string().trim().min(4).max(400),
  city: z.string().trim().min(2).max(120),
  notes: z.string().trim().max(800).optional().or(z.literal("")),
});

type FormData = z.infer<typeof schema>;

function buildOrderNumber() {
  // Client-side, collision-safe-enough order number so we never have to
  // wait on a network round trip before opening WhatsApp.
  const ts = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 5).toUpperCase();
  return `PA-${ts}-${rand}`;
}

function buildInvoiceMessage(
  orderNumber: string,
  data: FormData,
  items: { id: string; name: string; price: number; quantity: number }[],
  subtotal: number
) {
  const lines: string[] = [];
  lines.push(`*PIPEART — NEW ORDER*`);
  lines.push(`Order #${orderNumber}`);
  lines.push("");
  lines.push(`*Customer*`);
  lines.push(`Name: ${data.customer_name}`);
  lines.push(`Phone: ${data.phone}`);
  if (data.email) lines.push(`Email: ${data.email}`);
  lines.push(`Address: ${data.address}`);
  lines.push(`City: ${data.city}`);
  lines.push("");
  lines.push(`*Order Items*`);
  items.forEach((i) => {
    lines.push(`• ${i.name}  ×${i.quantity}  —  $${(i.price * i.quantity).toFixed(2)}`);
  });
  lines.push("");
  lines.push(`Subtotal: $${subtotal.toFixed(2)}`);
  lines.push(`Shipping: Calculated on delivery`);
  lines.push(`*Total: $${subtotal.toFixed(2)}*`);
  lines.push(`Payment: Cash on delivery`);
  if (data.notes) {
    lines.push("");
    lines.push(`*Notes*`);
    lines.push(data.notes);
  }
  return lines.join("\n");
}

function Checkout() {
  const { items, subtotal, clear } = useCart();
  const nav = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ customer_name: "", phone: "", email: "", address: "", city: "", notes: "" });

  if (items.length === 0) {
    return <div className="mx-auto max-w-xl px-6 py-32 text-center"><p>Your bag is empty.</p></div>;
  }

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Please check the form");
      return;
    }

    setLoading(true);

    const orderNumber = buildOrderNumber();
    const message = buildInvoiceMessage(orderNumber, parsed.data, items, subtotal);
    const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

    // Open WhatsApp synchronously, in the same click event, so it never
    // gets blocked as a popup and never waits on the network.
    window.open(waUrl, "_blank", "noopener,noreferrer");

    // Persist the order in the background. If this fails, the customer's
    // WhatsApp message has already gone out, so the order isn't lost —
    // we just log it for now rather than blocking or erroring on them.
    void (async () => {
      try {
        const { data: order, error } = await supabase
          .from("orders")
          .insert({
            order_number: orderNumber,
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
          items.map((i) => ({
            order_id: order.id,
            product_id: i.id,
            product_name: i.name,
            price: i.price,
            quantity: i.quantity,
          }))
        );
        if (iErr) throw iErr;
      } catch (err) {
        console.error("Order record failed to save (WhatsApp message already sent):", err);
      }
    })();

    clear();
    nav({ to: "/order-success/$id", params: { id: orderNumber } });
  };

  const fld = (key: keyof typeof form, label: string, opts: { type?: string; ta?: boolean; req?: boolean } = {}) => (
    <label className="block">
      <span className="mb-2 block text-[11px] uppercase tracking-[0.3em] text-muted-foreground">{label}{opts.req && " *"}</span>
      {opts.ta ? (
        <textarea value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} rows={3} className="w-full border border-border bg-transparent px-4 py-3 text-sm outline-none transition-colors focus:border-gold" />
      ) : (
        <input type={opts.type ?? "text"} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className="w-full border border-border bg-transparent px-4 py-3 text-sm outline-none transition-colors focus:border-gold" />
      )}
    </label>
  );

  return (
    <div className="mx-auto grid max-w-6xl gap-16 px-6 py-16 lg:grid-cols-[1.4fr_1fr]">
      <form onSubmit={onSubmit} className="space-y-6">
        <h1 className="font-display text-4xl">Checkout</h1>
        <p className="text-sm text-muted-foreground">
          Cash on delivery — confirm your order on WhatsApp and pay when your piece arrives.
        </p>
        {fld("customer_name", "Full Name", { req: true })}
        <div className="grid gap-6 sm:grid-cols-2">
          {fld("phone", "Phone", { req: true })}
          {fld("email", "Email (optional)", { type: "email" })}
        </div>
        {fld("address", "Delivery Address", { req: true })}
        {fld("city", "City", { req: true })}
        {fld("notes", "Order Notes", { ta: true })}
        <button
          disabled={loading}
          className="flex w-full items-center justify-center gap-3 border border-gold bg-gold px-8 py-4 text-[11px] uppercase tracking-[0.35em] text-background transition-colors hover:bg-transparent hover:text-gold disabled:opacity-50"
        >
          {loading ? (
            "Opening WhatsApp..."
          ) : (
            <>
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.29-1.39a9.9 9.9 0 0 0 4.75 1.21h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm5.8 14.14c-.24.68-1.4 1.3-1.93 1.38-.5.08-1.12.11-1.81-.11a16.5 16.5 0 0 1-1.6-.59c-2.82-1.22-4.66-4.05-4.8-4.24-.14-.19-1.15-1.53-1.15-2.92 0-1.39.73-2.07 1-2.35.26-.28.57-.35.76-.35.19 0 .38 0 .55.01.18.01.41-.07.64.49.24.57.81 1.98.88 2.12.07.14.12.31.02.5-.1.19-.15.31-.29.48-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.29.75 1.24 1.62 2.01 1.11.99 2.05 1.3 2.34 1.44.29.14.46.12.63-.07.17-.19.72-.84.92-1.13.19-.29.38-.24.63-.14.26.1 1.65.78 1.93.92.29.14.48.21.55.33.07.12.07.68-.17 1.36Z"/>
              </svg>
              Confirm on WhatsApp · ${subtotal.toFixed(2)}
            </>
          )}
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
