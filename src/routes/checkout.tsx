import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useCart } from "@/lib/cart";
import { supabase } from "@/integrations/supabase/client";
import { useSettings } from "@/lib/queries";
import { useState, useRef } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { Banknote, Copy, MessageCircle, Upload, X, ShieldCheck } from "lucide-react";
import whishLogo from "@/assets/whish-logo.png";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout — Pipes by Fady" },
      { name: "description", content: "Secure checkout: pay cash on delivery or with Whish Money. Your order is confirmed instantly over WhatsApp." },
      { property: "og:title", content: "Checkout — Pipes by Fady" },
      { property: "og:description", content: "Pay cash on delivery or with Whish Money." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Checkout,
});

const schema = z.object({
  customer_name: z.string().trim().min(2, "Please enter your full name").max(120, "Name is too long"),
  phone: z.string().trim().min(5, "Please enter a valid phone number").max(40, "Phone number is too long"),
  email: z.string().trim().email("Please enter a valid email address").max(200).optional().or(z.literal("")),
  address: z.string().trim().min(4, "Please enter your delivery address").max(400, "Address is too long"),
  city: z.string().trim().min(2, "Please enter your city").max(120, "City name is too long"),
  notes: z.string().trim().max(800, "Notes are too long").optional().or(z.literal("")),
});

type Method = "cod" | "whish";
type FieldErrors = Partial<Record<keyof typeof schema.shape, string>>;

function Checkout() {
  const { items, subtotal, clear } = useCart();
  const { data: settings } = useSettings();
  const nav = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(false);
  const [method, setMethod] = useState<Method>("cod");
  const [txn, setTxn] = useState("");
  const [proof, setProof] = useState<File | null>(null);
  const [proofPreview, setProofPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [form, setForm] = useState({ customer_name: "", phone: "", email: "", address: "", city: "", notes: "" });

  if (items.length === 0) {
    return <div className="mx-auto max-w-xl px-6 py-32 text-center"><p>Your bag is empty.</p></div>;
  }

  const waRaw = (settings as { contact_whatsapp?: string; contact_phone?: string } | undefined)?.contact_whatsapp
    || settings?.contact_phone || "";
  const waNumber = waRaw.replace(/[^\d]/g, "");
  const whishNumber = (settings as { whish_number?: string } | undefined)?.whish_number || waRaw;

  const onProofChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (proofPreview) URL.revokeObjectURL(proofPreview);
    setProof(file);
    setProofPreview(file ? URL.createObjectURL(file) : null);
  };

  const clearProof = () => {
    if (proofPreview) URL.revokeObjectURL(proofPreview);
    setProof(null);
    setProofPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const explainError = (err: unknown): string => {
    const anyErr = err as { message?: string } | null;
    const msg = anyErr?.message ?? "";
    if (/row-level security|permission denied/i.test(msg)) {
      return "Orders can't be saved right now. Please message us directly on WhatsApp instead.";
    }
    if (/bucket|storage/i.test(msg)) {
      return "The screenshot couldn't upload. You can place the order without it and send it on WhatsApp.";
    }
    return msg || "Failed to place order. Please try again.";
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      const errs: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof typeof schema.shape;
        if (!errs[key]) errs[key] = issue.message;
      }
      setFieldErrors(errs);
      toast.error(parsed.error.issues[0]?.message ?? "Please check the highlighted fields");
      return;
    }
    setFieldErrors({});
    if (method === "whish" && txn.trim().length < 3 && !proof) {
      toast.error("Enter your Whish transaction ID or upload the transfer screenshot");
      return;
    }

    setLoading(true);
    let proofUrl: string | null = null;

    try {
      if (method === "whish" && proof) {
        setUploading(true);
        const ext = proof.name.split(".").pop() || "jpg";
        const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from("payment-proofs")
          .upload(path, proof, { contentType: proof.type });
        if (upErr) throw upErr;
        const { data: signed, error: signErr } = await supabase.storage
          .from("payment-proofs")
          .createSignedUrl(path, 60 * 60 * 24 * 365);
        if (signErr) throw signErr;
        proofUrl = signed?.signedUrl ?? path;
        setUploading(false);
      }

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
          payment_method: method,
          transaction_id: method === "whish" ? (txn.trim() || null) : null,
          payment_proof_url: proofUrl,
        })
        .select()
        .single();
      if (error) throw error;

      const { error: iErr } = await supabase.from("order_items").insert(
        items.map((i) => ({ order_id: order.id, product_id: i.id, product_name: i.name, price: i.price, quantity: i.quantity }))
      );
      if (iErr) throw iErr;

      const displayNumber = (order as { order_number?: string | number }).order_number ?? order.id;

      const lines = [
        `*New Order #${displayNumber}*`,
        "",
        ...items.map((i) => `• ${i.name} × ${i.quantity} — $${(Number(i.price) * i.quantity).toFixed(2)}`),
        "",
        `Total: $${subtotal.toFixed(2)}`,
        `Payment: ${method === "whish" ? "Whish Money" : "Cash on Delivery"}`,
        ...(method === "whish" && txn.trim() ? [`Transaction ID: ${txn.trim()}`] : []),
        ...(method === "whish" && whishNumber ? [`Transferred to Whish: ${whishNumber}`] : []),
        ...(method === "whish" && proofUrl ? ["", `Transfer screenshot: ${proofUrl}`] : []),
        "",
        `Name: ${parsed.data.customer_name}`,
        `Phone: ${parsed.data.phone}`,
        ...(parsed.data.email ? [`Email: ${parsed.data.email}`] : []),
        `Address: ${parsed.data.address}, ${parsed.data.city}`,
        ...(parsed.data.notes ? [`Notes: ${parsed.data.notes}`] : []),
        ...(method === "whish" && !proofUrl ? ["", "I will attach the transaction screenshot here."] : []),
      ].join("\n");

      clear();

      if (waNumber) {
        const win = window.open(`https://wa.me/${waNumber}?text=${encodeURIComponent(lines)}`, "_blank", "noopener");
        if (!win) toast.message("Order placed — enable pop-ups to auto-open WhatsApp confirmation.");
      }

      nav({ to: "/order-success/$id", params: { id: String(displayNumber) } });
    } catch (err: unknown) {
      console.error("Checkout error:", err);
      toast.error(explainError(err));
    } finally {
      setUploading(false);
      setLoading(false);
    }
  };

  const fld = (
    key: keyof typeof form,
    label: string,
    opts: { type?: string; ta?: boolean; req?: boolean } = {}
  ) => {
    const err = fieldErrors[key as keyof typeof schema.shape];
    return (
      <label className="block">
        <span className="mb-2 block text-[11px] uppercase tracking-[0.3em] text-muted-foreground">
          {label}{opts.req && " *"}
        </span>
        {opts.ta ? (
          <textarea
            value={form[key]}
            onChange={(e) => setForm({ ...form, [key]: e.target.value })}
            rows={3}
            className={`w-full border bg-transparent px-4 py-3 text-sm outline-none transition focus:border-gold ${err ? "border-destructive" : "border-border"}`}
          />
        ) : (
          <input
            type={opts.type ?? "text"}
            value={form[key]}
            onChange={(e) => setForm({ ...form, [key]: e.target.value })}
            className={`w-full border bg-transparent px-4 py-3 text-sm outline-none transition focus:border-gold ${err ? "border-destructive" : "border-border"}`}
          />
        )}
        {err && <span className="mt-1.5 block text-[11px] text-destructive">{err}</span>}
      </label>
    );
  };

  return (
    <div className="mx-auto grid max-w-6xl gap-16 px-6 py-16 lg:grid-cols-[1.4fr_1fr]">
      <form onSubmit={onSubmit} className="space-y-6 animate-fade-up">
        <h1 className="font-display text-4xl">Checkout</h1>
        <p className="text-sm text-muted-foreground">Cash on delivery or Whish Money — confirmed instantly on WhatsApp.</p>

        {fld("customer_name", "Full Name", { req: true })}
        <div className="grid gap-6 sm:grid-cols-2">
          {fld("phone", "Phone", { req: true })}
          {fld("email", "Email (optional)", { type: "email" })}
        </div>
        {fld("address", "Delivery Address", { req: true })}
        {fld("city", "City", { req: true })}
        {fld("notes", "Order Notes", { ta: true })}

        <div>
          <span className="mb-3 block text-[11px] uppercase tracking-[0.3em] text-gold">Payment Method</span>
          <div className="grid gap-4 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setMethod("cod")}
              aria-pressed={method === "cod"}
              className={`luxe-card flex items-center gap-4 border p-5 text-left transition ${method === "cod" ? "border-gold shadow-gold-glow" : "border-border hover:border-gold/50"}`}
            >
              <Banknote className="text-gold" size={26} />
              <span>
                <span className="block text-sm">Cash on Delivery</span>
                <span className="block text-[11px] text-muted-foreground">Pay when your piece arrives</span>
              </span>
            </button>
            <button
              type="button"
              onClick={() => setMethod("whish")}
              aria-pressed={method === "whish"}
              className={`luxe-card flex items-center gap-4 border p-5 text-left transition ${method === "whish" ? "border-gold shadow-gold-glow" : "border-border hover:border-gold/50"}`}
            >
              <img src={whishLogo} alt="Whish Money" loading="eager" decoding="async" className="h-10 w-10 rounded-sm object-contain" />
              <span>
                <span className="block text-sm">Whish Money</span>
                <span className="block text-[11px] text-muted-foreground">Transfer & send transaction ID</span>
              </span>
            </button>
          </div>
        </div>

        {method === "whish" && (
          <div className="animate-fade-up space-y-4 border border-gold/40 bg-card/40 p-6">
            <div className="flex items-center gap-4">
              <img src={whishLogo} alt="Whish Money logo" loading="eager" decoding="async" className="h-12 w-12 rounded-sm object-contain" />
              <div>
                <p className="text-sm">Send the total to our Whish account</p>
                {whishNumber && (
                  <button
                    type="button"
                    onClick={() => { navigator.clipboard?.writeText(whishNumber); toast.success("Whish number copied"); }}
                    className="mt-1 inline-flex items-center gap-2 text-gold"
                  >
                    <span className="font-display text-xl">{whishNumber}</span>
                    <Copy size={14} />
                  </button>
                )}
              </div>
            </div>

            <label className="block">
              <span className="mb-2 block text-[11px] uppercase tracking-[0.3em] text-muted-foreground">Whish Transaction ID *</span>
              <input
                value={txn}
                onChange={(e) => setTxn(e.target.value)}
                placeholder="e.g. 8471234567"
                className="w-full border border-border bg-transparent px-4 py-3 text-sm outline-none transition focus:border-gold"
              />
            </label>

            <div>
              <span className="mb-2 block text-[11px] uppercase tracking-[0.3em] text-muted-foreground">Transfer Screenshot (optional)</span>
              {proofPreview ? (
                <div className="flex items-center gap-4 border border-border p-3">
                  <img src={proofPreview} alt="Payment proof preview" className="h-16 w-16 rounded-sm object-cover" />
                  <span className="flex-1 truncate text-xs text-muted-foreground">{proof?.name}</span>
                  <button type="button" onClick={clearProof} className="text-muted-foreground hover:text-destructive" aria-label="Remove screenshot">
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <label className="flex cursor-pointer items-center justify-center gap-2 border border-dashed border-border p-4 text-xs text-muted-foreground transition hover:border-gold/50">
                  <Upload size={14} />
                  Upload screenshot
                  <input ref={fileInputRef} type="file" accept="image/*" onChange={onProofChange} className="hidden" />
                </label>
              )}
            </div>

            <p className="flex items-start gap-2 text-[11px] leading-relaxed text-muted-foreground">
              <MessageCircle size={14} className="mt-0.5 text-gold" />
              After placing the order, WhatsApp opens with your full order and transaction ID.
            </p>
          </div>
        )}

        <button
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 border border-gold bg-gold px-8 py-4 text-[11px] uppercase tracking-[0.35em] text-black transition hover:bg-transparent hover:text-gold disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? (uploading ? "Uploading screenshot..." : "Placing order...") : `Place Order · $${subtotal.toFixed(2)}`}
        </button>

        <p className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
          <ShieldCheck size={13} className="text-gold" /> Your details are only used to fulfill this order.
        </p>
      </form>

      <aside className="h-fit border border-border p-8">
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
        <div className="mt-2 flex justify-between text-sm text-muted-foreground"><span>Payment</span><span>{method === "whish" ? "Whish Money" : "Cash on Delivery"}</span></div>
        <div className="mt-6 flex justify-between font-display text-2xl"><span>Total</span><span className="text-gold">${subtotal.toFixed(2)}</span></div>
      </aside>
    </div>
  );
}
