import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useCart } from "@/lib/cart";
import { supabase } from "@/integrations/supabase/client";
import { useSettings } from "@/lib/queries";
import { useState, useRef, useCallback, useEffect } from "react";
import { toast } from "sonner";
import { z } from "zod";
import {
  Banknote,
  Copy,
  MessageCircle,
  Upload,
  X,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowRight,
  Lock,
} from "lucide-react";
import whishLogo from "@/assets/whish-logo.png";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout — Pipes by Fady" },
      {
        name: "description",
        content:
          "Secure checkout: pay cash on delivery or with Whish Money. Your order is confirmed instantly over WhatsApp.",
      },
      { property: "og:title", content: "Checkout — Pipes by Fady" },
      {
        property: "og:description",
        content: "Pay cash on delivery or with Whish Money.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Checkout,
});

// ─── Validation ──────────────────────────────────────────────────────────────

const schema = z.object({
  customer_name: z
    .string()
    .trim()
    .min(2, "Full name is required")
    .max(120, "Name is too long"),
  phone: z
    .string()
    .trim()
    .min(5, "Valid phone number is required")
    .max(40, "Phone number is too long"),
  email: z
    .string()
    .trim()
    .email("Enter a valid email address")
    .max(200)
    .optional()
    .or(z.literal("")),
  address: z
    .string()
    .trim()
    .min(4, "Delivery address is required")
    .max(400, "Address is too long"),
  city: z
    .string()
    .trim()
    .min(2, "City is required")
    .max(120, "City name is too long"),
  notes: z
    .string()
    .trim()
    .max(800, "Notes are too long")
    .optional()
    .or(z.literal("")),
});

type FormData = z.infer<typeof schema>;
type Method = "cod" | "whish";
type FieldErrors = Partial<Record<keyof FormData, string>>;

// ─── Helpers ─────────────────────────────────────────────────────────────────

function classifyError(err: unknown): string {
  const msg = (err as { message?: string } | null)?.message ?? "";
  if (/row.level security|permission denied|rls/i.test(msg))
    return "Order couldn't be saved right now — please message us on WhatsApp directly.";
  if (/bucket|storage|upload/i.test(msg))
    return "Screenshot upload failed. Place the order without it and send the photo on WhatsApp.";
  if (/unique|duplicate/i.test(msg))
    return "It looks like this order was already placed. Check your WhatsApp messages.";
  if (/network|fetch|connection/i.test(msg))
    return "Connection issue — check your internet and try again.";
  return msg || "Something went wrong. Please try again.";
}

async function uploadProof(file: File): Promise<string> {
  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const path = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}.${ext}`;

  const { error: upErr } = await supabase.storage
    .from("payment-proofs")
    .upload(path, file, {
      contentType: file.type,
      cacheControl: "3600",
      upsert: false,
    });

  if (upErr) throw upErr;

  // Try a 1-year signed URL first; fall back to public URL
  const { data: signed } = await supabase.storage
    .from("payment-proofs")
    .createSignedUrl(path, 60 * 60 * 24 * 365);

  if (signed?.signedUrl) return signed.signedUrl;

  const { data: pub } = supabase.storage
    .from("payment-proofs")
    .getPublicUrl(path);

  return pub.publicUrl ?? path;
}

// ─── Sub-components ──────────────────────────────────────────────────────────

interface FieldProps {
  id: string;
  label: string;
  error?: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
}

function Field({ id, label, error, required, hint, children }: FieldProps) {
  return (
    <div className="group/field space-y-1.5">
      <label
        htmlFor={id}
        className="flex items-center gap-1.5 text-xs font-medium tracking-wide text-foreground/70"
      >
        {label}
        {required && (
          <span className="text-gold" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {hint && !error && (
        <p className="text-[11px] text-muted-foreground">{hint}</p>
      )}
      {error && (
        <p
          role="alert"
          className="flex items-center gap-1 text-[11px] text-destructive"
        >
          <AlertCircle size={10} aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
}

const inputBase =
  "w-full border bg-transparent px-4 py-3 text-sm outline-none transition-all duration-200 " +
  "focus:border-gold focus:ring-1 focus:ring-gold/20 placeholder:text-muted-foreground/40 " +
  "disabled:opacity-50 disabled:cursor-not-allowed";

function Input({
  id,
  error,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { id: string; error?: string }) {
  return (
    <input
      id={id}
      aria-invalid={!!error}
      aria-describedby={error ? `${id}-error` : undefined}
      className={`${inputBase} ${error ? "border-destructive ring-1 ring-destructive/20" : "border-border"}`}
      {...props}
    />
  );
}

function Textarea({
  id,
  error,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  id: string;
  error?: string;
}) {
  return (
    <textarea
      id={id}
      aria-invalid={!!error}
      className={`${inputBase} resize-none ${error ? "border-destructive ring-1 ring-destructive/20" : "border-border"}`}
      {...props}
    />
  );
}

// ─── Step indicator ──────────────────────────────────────────────────────────

function Steps({ current }: { current: 1 | 2 }) {
  return (
    <div className="mb-8 flex items-center gap-3 text-xs text-muted-foreground">
      <span
        className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] ${current >= 1 ? "bg-gold text-black" : "border border-border"}`}
      >
        {current > 1 ? <CheckCircle2 size={10} /> : "1"}
      </span>
      <span className={current >= 1 ? "text-foreground" : ""}>
        Contact & delivery
      </span>
      <div className="h-px w-6 bg-border" />
      <span
        className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] ${current >= 2 ? "bg-gold text-black" : "border border-border"}`}
      >
        2
      </span>
      <span className={current >= 2 ? "text-foreground" : ""}>Payment</span>
    </div>
  );
}

// ─── Payment method card ─────────────────────────────────────────────────────

interface PaymentCardProps {
  selected: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  disabled?: boolean;
}

function PaymentCard({
  selected,
  onClick,
  icon,
  title,
  subtitle,
  disabled,
}: PaymentCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={selected}
      className={[
        "relative flex w-full items-center gap-4 border p-5 text-left transition-all duration-200",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/50",
        selected
          ? "border-gold bg-gold/5 shadow-[0_0_0_1px_theme(colors.gold)]"
          : "border-border hover:border-gold/40 hover:bg-card/50",
        disabled ? "cursor-not-allowed opacity-40" : "cursor-pointer",
      ].join(" ")}
    >
      {selected && (
        <span className="absolute right-3 top-3">
          <CheckCircle2 size={14} className="text-gold" />
        </span>
      )}
      {icon}
      <span>
        <span className="block text-sm font-medium">{title}</span>
        <span className="block text-[11px] text-muted-foreground">
          {subtitle}
        </span>
      </span>
    </button>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

function Checkout() {
  const { items, subtotal, clear } = useCart();
  const { data: settings } = useSettings();
  const nav = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form state
  const [form, setForm] = useState<FormData>({
    customer_name: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    notes: "",
  });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof FormData, boolean>>>({});

  // Payment state
  const [method, setMethod] = useState<Method>("cod");
  const [txn, setTxn] = useState("");
  const [proof, setProof] = useState<File | null>(null);
  const [proofPreview, setProofPreview] = useState<string | null>(null);

  // UI state
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Cleanup object URLs on unmount
  useEffect(() => {
    return () => {
      if (proofPreview) URL.revokeObjectURL(proofPreview);
    };
  }, [proofPreview]);

  // Derived contact values
  const waRaw =
    (settings as { contact_whatsapp?: string; contact_phone?: string } | undefined)
      ?.contact_whatsapp ||
    (settings as { contact_phone?: string } | undefined)?.contact_phone ||
    "";
  const waNumber = waRaw.replace(/[^\d]/g, "");
  const whishNumber =
    (settings as { whish_number?: string } | undefined)?.whish_number || waRaw;

  // ── Handlers ────────────────────────────────────────────────────────────────

  const setField = useCallback(
    <K extends keyof FormData>(key: K, value: string) => {
      setForm((f) => ({ ...f, [key]: value }));
      // Clear error on change if field was touched
      if (touched[key]) {
        const result = schema.shape[key].safeParse(value);
        setFieldErrors((e) => ({
          ...e,
          [key]: result.success ? undefined : result.error.issues[0]?.message,
        }));
      }
    },
    [touched]
  );

  const blurField = useCallback(
    <K extends keyof FormData>(key: K) => {
      setTouched((t) => ({ ...t, [key]: true }));
      const result = schema.shape[key].safeParse(form[key]);
      if (!result.success) {
        setFieldErrors((e) => ({
          ...e,
          [key]: result.error.issues[0]?.message,
        }));
      }
    },
    [form]
  );

  const handleProofChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0] ?? null;
      if (!file) return;

      // Validate file type & size (5 MB max)
      if (!file.type.startsWith("image/")) {
        toast.error("Only image files are accepted for the screenshot");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Screenshot must be under 5 MB");
        return;
      }

      if (proofPreview) URL.revokeObjectURL(proofPreview);
      setProof(file);
      setProofPreview(URL.createObjectURL(file));
    },
    [proofPreview]
  );

  const clearProof = useCallback(() => {
    if (proofPreview) URL.revokeObjectURL(proofPreview);
    setProof(null);
    setProofPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }, [proofPreview]);

  const copyWhish = useCallback(() => {
    navigator.clipboard
      ?.writeText(whishNumber)
      .then(() => toast.success("Whish number copied"))
      .catch(() => toast.error("Couldn't copy — please copy it manually"));
  }, [whishNumber]);

  // ── Submit ───────────────────────────────────────────────────────────────────

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate all fields
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      const errs: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof FormData;
        if (!errs[key]) errs[key] = issue.message;
      }
      setFieldErrors(errs);
      // Mark all fields as touched so errors show
      setTouched(
        Object.fromEntries(Object.keys(form).map((k) => [k, true]))
      );
      toast.error(parsed.error.issues[0]?.message ?? "Please check the highlighted fields", {
        description: "Fix the errors above before placing your order.",
      });
      return;
    }

    setFieldErrors({});

    if (method === "whish" && txn.trim().length < 3 && !proof) {
      toast.error("Add your Whish transaction ID or upload the transfer screenshot", {
        description: "We need this to confirm your payment.",
      });
      return;
    }

    setLoading(true);
    let proofUrl: string | null = null;

    try {
      // ── 1. Upload proof if provided ──────────────────────────────────────
      if (method === "whish" && proof) {
        setUploading(true);
        try {
          proofUrl = await uploadProof(proof);
        } catch (uploadErr) {
          // Non-fatal: let the order go through; user can send proof on WA
          console.warn("Proof upload failed, continuing without it:", uploadErr);
          toast.warning("Screenshot couldn't upload — you can send it on WhatsApp after ordering.");
          proofUrl = null;
        } finally {
          setUploading(false);
        }
      }

      // ── 2. Insert order ──────────────────────────────────────────────────
      const insertPayload = {
        customer_name: parsed.data.customer_name,
        phone: parsed.data.phone,
        email: parsed.data.email || null,
        address: parsed.data.address,
        city: parsed.data.city,
        notes: parsed.data.notes || null,
        subtotal,
        status: "pending" as const,
        payment_method: method,
        transaction_id:
          method === "whish" ? txn.trim() || null : null,
        payment_proof_url: proofUrl,
      };

      const { data: orderRows, error: orderErr } = await supabase
        .from("orders")
        .insert(insertPayload)
        .select("id, order_number")
        // Don't use .single() — it throws if RLS blocks the select-back
        .limit(1);

      if (orderErr) throw orderErr;

      // orderRows may be empty if RLS blocks SELECT after INSERT — that's fine,
      // the row was still written. Generate a fallback display number.
      const order = orderRows?.[0];
      const orderId = order?.id ?? crypto.randomUUID();
      const displayNumber =
        order?.order_number ?? order?.id ?? `ORD-${Date.now()}`;

      // ── 3. Insert order items ────────────────────────────────────────────
      if (order?.id) {
        const { error: itemsErr } = await supabase.from("order_items").insert(
          items.map((i) => ({
            order_id: order.id,
            product_id: i.id,
            product_name: i.name,
            price: i.price,
            quantity: i.quantity,
          }))
        );
        // Log but don't throw — order is already saved, items can be recovered from WA message
        if (itemsErr) {
          console.error("order_items insert failed:", itemsErr);
          toast.warning("Order placed — items detail will be in your WhatsApp message.");
        }
      }

      // ── 4. Build WhatsApp message ────────────────────────────────────────
      const waLines = [
        `*New Order #${displayNumber}*`,
        "",
        ...items.map(
          (i) =>
            `• ${i.name} × ${i.quantity} — $${(Number(i.price) * i.quantity).toFixed(2)}`
        ),
        "",
        `*Total: $${subtotal.toFixed(2)}*`,
        `Payment: ${method === "whish" ? "Whish Money" : "Cash on Delivery"}`,
        ...(method === "whish" && txn.trim()
          ? [`Transaction ID: ${txn.trim()}`]
          : []),
        ...(method === "whish" && whishNumber
          ? [`Whish account used: ${whishNumber}`]
          : []),
        ...(proofUrl ? [`\nScreenshot: ${proofUrl}`] : []),
        "",
        `Name: ${parsed.data.customer_name}`,
        `Phone: ${parsed.data.phone}`,
        ...(parsed.data.email ? [`Email: ${parsed.data.email}`] : []),
        `Address: ${parsed.data.address}, ${parsed.data.city}`,
        ...(parsed.data.notes ? [`Notes: ${parsed.data.notes}`] : []),
        ...(method === "whish" && !proofUrl
          ? ["", "_(Screenshot to follow in this chat)_"]
          : []),
      ].join("\n");

      // ── 5. Clear cart & navigate ─────────────────────────────────────────
      clear();
      setSuccess(true);

      // Open WhatsApp (best-effort — pop-up blockers may prevent this)
      if (waNumber) {
        try {
          const win = window.open(
            `https://wa.me/${waNumber}?text=${encodeURIComponent(waLines)}`,
            "_blank",
            "noopener,noreferrer"
          );
          if (!win) {
            toast.info("Order placed! Enable pop-ups to auto-open WhatsApp.", {
              action: {
                label: "Open WhatsApp",
                onClick: () =>
                  window.open(
                    `https://wa.me/${waNumber}?text=${encodeURIComponent(waLines)}`,
                    "_blank",
                    "noopener,noreferrer"
                  ),
              },
              duration: 8000,
            });
          }
        } catch {
          // Silently fail — navigation below still happens
        }
      }

      nav({
        to: "/order-success/$id",
        params: { id: String(displayNumber) },
      });
    } catch (err: unknown) {
      console.error("Checkout error:", err);
      toast.error(classifyError(err), { duration: 6000 });
    } finally {
      setUploading(false);
      setLoading(false);
    }
  };

  // ── Early exits ──────────────────────────────────────────────────────────────

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-6 px-6 py-32 text-center">
        <div className="flex h-16 w-16 items-center justify-center border border-border text-muted-foreground">
          <Banknote size={24} strokeWidth={1} />
        </div>
        <div>
          <h1 className="font-display text-2xl">Your bag is empty</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Add some pieces before heading to checkout.
          </p>
        </div>
        <a
          href="/shop"
          className="inline-flex items-center gap-2 border border-gold px-6 py-3 text-xs tracking-widest text-gold transition hover:bg-gold hover:text-black"
        >
          Continue shopping <ArrowRight size={13} />
        </a>
      </div>
    );
  }

  // ── Render ───────────────────────────────────────────────────────────────────

  const isSubmitting = loading || success;

  return (
    <div className="mx-auto grid max-w-6xl gap-12 px-6 py-16 lg:grid-cols-[1.4fr_1fr] lg:gap-20">
      {/* ── Form column ── */}
      <form
        onSubmit={onSubmit}
        noValidate
        aria-label="Checkout form"
        className="space-y-8"
      >
        <div>
          <h1 className="font-display text-4xl">Checkout</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Cash on delivery or Whish Money — confirmed on WhatsApp.
          </p>
        </div>

        <Steps current={1} />

        {/* Contact */}
        <section aria-labelledby="contact-heading" className="space-y-5">
          <h2
            id="contact-heading"
            className="text-xs font-medium tracking-widest text-gold"
          >
            Contact
          </h2>

          <Field
            id="customer_name"
            label="Full name"
            error={fieldErrors.customer_name}
            required
          >
            <Input
              id="customer_name"
              autoComplete="name"
              placeholder="Joseph Sader"
              value={form.customer_name}
              error={fieldErrors.customer_name}
              onChange={(e) => setField("customer_name", e.target.value)}
              onBlur={() => blurField("customer_name")}
              disabled={isSubmitting}
            />
          </Field>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              id="phone"
              label="Phone"
              error={fieldErrors.phone}
              required
              hint="WhatsApp number preferred"
            >
              <Input
                id="phone"
                type="tel"
                autoComplete="tel"
                placeholder="+961 70 000 000"
                value={form.phone}
                error={fieldErrors.phone}
                onChange={(e) => setField("phone", e.target.value)}
                onBlur={() => blurField("phone")}
                disabled={isSubmitting}
              />
            </Field>

            <Field
              id="email"
              label="Email"
              error={fieldErrors.email}
              hint="Optional — for order updates"
            >
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={form.email}
                error={fieldErrors.email}
                onChange={(e) => setField("email", e.target.value)}
                onBlur={() => blurField("email")}
                disabled={isSubmitting}
              />
            </Field>
          </div>
        </section>

        {/* Delivery */}
        <section aria-labelledby="delivery-heading" className="space-y-5">
          <h2
            id="delivery-heading"
            className="text-xs font-medium tracking-widest text-gold"
          >
            Delivery
          </h2>

          <Field
            id="address"
            label="Street address"
            error={fieldErrors.address}
            required
          >
            <Input
              id="address"
              autoComplete="street-address"
              placeholder="Building, floor, street, area"
              value={form.address}
              error={fieldErrors.address}
              onChange={(e) => setField("address", e.target.value)}
              onBlur={() => blurField("address")}
              disabled={isSubmitting}
            />
          </Field>

          <Field id="city" label="City" error={fieldErrors.city} required>
            <Input
              id="city"
              autoComplete="address-level2"
              placeholder="Beirut"
              value={form.city}
              error={fieldErrors.city}
              onChange={(e) => setField("city", e.target.value)}
              onBlur={() => blurField("city")}
              disabled={isSubmitting}
            />
          </Field>

          <Field id="notes" label="Order notes" error={fieldErrors.notes}>
            <Textarea
              id="notes"
              rows={3}
              placeholder="Any special instructions, gate codes, preferred delivery time…"
              value={form.notes}
              error={fieldErrors.notes}
              onChange={(e) => setField("notes", e.target.value)}
              onBlur={() => blurField("notes")}
              disabled={isSubmitting}
            />
          </Field>
        </section>

        {/* Payment method */}
        <section aria-labelledby="payment-heading" className="space-y-4">
          <h2
            id="payment-heading"
            className="text-xs font-medium tracking-widest text-gold"
          >
            Payment method
          </h2>

          <div
            className="grid gap-3 sm:grid-cols-2"
            role="group"
            aria-label="Choose payment method"
          >
            <PaymentCard
              selected={method === "cod"}
              onClick={() => setMethod("cod")}
              disabled={isSubmitting}
              icon={<Banknote className="shrink-0 text-gold" size={26} strokeWidth={1.5} />}
              title="Cash on delivery"
              subtitle="Pay when your piece arrives"
            />
            <PaymentCard
              selected={method === "whish"}
              onClick={() => setMethod("whish")}
              disabled={isSubmitting}
              icon={
                <img
                  src={whishLogo}
                  alt="Whish Money"
                  loading="eager"
                  decoding="async"
                  className="h-10 w-10 shrink-0 rounded-sm object-contain"
                />
              }
              title="Whish Money"
              subtitle="Transfer & send transaction ID"
            />
          </div>

          {/* Whish details panel */}
          {method === "whish" && (
            <div
              className="mt-2 space-y-5 border border-gold/30 bg-gold/[0.03] p-6"
              role="region"
              aria-label="Whish payment details"
            >
              {/* Account number */}
              <div className="flex items-center gap-4">
                <img
                  src={whishLogo}
                  alt="Whish Money"
                  className="h-11 w-11 shrink-0 rounded-sm object-contain"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-muted-foreground">
                    Transfer the total to this Whish account
                  </p>
                  {whishNumber && (
                    <button
                      type="button"
                      onClick={copyWhish}
                      disabled={isSubmitting}
                      aria-label={`Copy Whish number ${whishNumber}`}
                      className="group mt-1 inline-flex items-center gap-2 text-gold transition-opacity hover:opacity-70"
                    >
                      <span className="font-display text-2xl">{whishNumber}</span>
                      <Copy
                        size={13}
                        className="opacity-60 transition group-hover:opacity-100"
                        aria-hidden="true"
                      />
                    </button>
                  )}
                </div>
              </div>

              {/* Transaction ID */}
              <Field
                id="txn"
                label="Transaction ID"
                required
                hint="Found in your Whish app after the transfer"
              >
                <Input
                  id="txn"
                  value={txn}
                  onChange={(e) => setTxn(e.target.value)}
                  placeholder="e.g. 8471234567"
                  disabled={isSubmitting}
                  autoComplete="off"
                />
              </Field>

              {/* Screenshot upload */}
              <div className="space-y-2">
                <p className="text-xs font-medium tracking-wide text-foreground/70">
                  Transfer screenshot{" "}
                  <span className="font-normal text-muted-foreground">
                    (optional but recommended)
                  </span>
                </p>

                {proofPreview ? (
                  <div className="flex items-center gap-4 border border-border bg-card/40 p-3">
                    <img
                      src={proofPreview}
                      alt="Payment screenshot preview"
                      className="h-16 w-16 rounded-sm object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs">{proof?.name}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {proof ? `${(proof.size / 1024).toFixed(0)} KB` : ""}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={clearProof}
                      disabled={isSubmitting}
                      aria-label="Remove screenshot"
                      className="rounded-sm p-1 text-muted-foreground transition hover:text-destructive focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gold"
                    >
                      <X size={15} aria-hidden="true" />
                    </button>
                  </div>
                ) : (
                  <label
                    htmlFor="proof-upload"
                    className={[
                      "flex cursor-pointer flex-col items-center justify-center gap-2 border border-dashed p-6 text-center text-xs text-muted-foreground",
                      "transition-colors hover:border-gold/40 hover:bg-gold/5",
                      isSubmitting ? "pointer-events-none opacity-40" : "",
                    ].join(" ")}
                  >
                    <Upload size={18} strokeWidth={1.5} aria-hidden="true" />
                    <span>
                      Click to upload screenshot
                      <br />
                      <span className="text-[10px] opacity-60">
                        JPG, PNG, WEBP · max 5 MB
                      </span>
                    </span>
                    <input
                      id="proof-upload"
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      onChange={handleProofChange}
                      className="hidden"
                      disabled={isSubmitting}
                    />
                  </label>
                )}
              </div>

              <p className="flex items-start gap-2 text-[11px] leading-relaxed text-muted-foreground">
                <MessageCircle
                  size={13}
                  className="mt-0.5 shrink-0 text-gold"
                  aria-hidden="true"
                />
                After placing the order, WhatsApp opens with your full order
                details and transaction ID pre-filled.
              </p>
            </div>
          )}
        </section>

        {/* Submit */}
        <div className="space-y-3 pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className={[
              "relative flex w-full items-center justify-center gap-2.5",
              "border border-gold bg-gold px-8 py-4",
              "text-xs font-medium tracking-widest text-black",
              "transition-all duration-200",
              "hover:bg-transparent hover:text-gold",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-offset-2",
              "disabled:cursor-not-allowed disabled:opacity-50",
            ].join(" ")}
          >
            {isSubmitting ? (
              <>
                <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                {uploading ? "Uploading screenshot…" : "Placing order…"}
              </>
            ) : (
              <>
                <Lock size={13} aria-hidden="true" />
                Place order · ${subtotal.toFixed(2)}
              </>
            )}
          </button>

          <p className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
            <ShieldCheck size={12} className="text-gold" aria-hidden="true" />
            Your details are only used to fulfill this order
          </p>
        </div>
      </form>

      {/* ── Summary column ── */}
      <aside
        aria-label="Order summary"
        className="h-fit border border-border p-8 lg:sticky lg:top-8"
      >
        <h2 className="mb-6 text-xs font-medium tracking-widest text-gold">
          Order summary
        </h2>

        <ul className="space-y-4" role="list">
          {items.map((i) => (
            <li key={i.id} className="flex items-start justify-between gap-4">
              <span className="text-sm text-muted-foreground">
                {i.name}
                {i.quantity > 1 && (
                  <span className="ml-1 text-[11px] text-muted-foreground/60">
                    × {i.quantity}
                  </span>
                )}
              </span>
              <span className="shrink-0 text-sm tabular-nums">
                ${(Number(i.price) * i.quantity).toFixed(2)}
              </span>
            </li>
          ))}
        </ul>

        <div className="my-6 h-px bg-border" />

        <div className="space-y-2 text-sm text-muted-foreground">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span className="tabular-nums">${subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span>Shipping</span>
            <span>Calculated on delivery</span>
          </div>
          <div className="flex justify-between">
            <span>Payment</span>
            <span>{method === "whish" ? "Whish Money" : "Cash on delivery"}</span>
          </div>
        </div>

        <div className="mt-6 flex items-baseline justify-between">
          <span className="font-display text-lg">Total</span>
          <span className="font-display text-3xl text-gold">
            ${subtotal.toFixed(2)}
          </span>
        </div>

        {method === "whish" && (
          <p className="mt-4 text-[11px] leading-relaxed text-muted-foreground">
            Transfer exactly{" "}
            <strong className="text-foreground">${subtotal.toFixed(2)}</strong>{" "}
            to the Whish number above before placing your order.
          </p>
        )}
      </aside>
    </div>
  );
}
