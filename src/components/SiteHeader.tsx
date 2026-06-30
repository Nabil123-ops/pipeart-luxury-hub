import { Link, useNavigate } from "@tanstack/react-router";
import { useCart } from "@/lib/cart";
import { useSettings } from "@/lib/queries";
import { ShoppingBag, Search, Menu, X, Instagram, MessageCircle } from "lucide-react";
import { useState } from "react";
import { SpinningLogo } from "@/components/SpinningLogo";

function instagramHref(handle?: string | null) {
  if (!handle) return null;
  if (handle.startsWith("http")) return handle;
  return `https://instagram.com/${handle.replace("@", "")}`;
}

function whatsappHref(num?: string | null) {
  if (!num) return null;
  const digits = num.replace(/[^\d]/g, "");
  return `https://wa.me/${digits}`;
}

export function SiteHeader() {
  const { count } = useCart();
  const { data: s } = useSettings();
  const nav = useNavigate();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);

  const ig = instagramHref(s?.contact_instagram);
  const wa = whatsappHref(s?.contact_whatsapp || s?.contact_phone);

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (q.trim()) nav({ to: "/shop", search: { q: q.trim() } as never });
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-xl">
      {/* Top utility bar */}
      <div className="border-b border-border/60 bg-black/60">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-2 text-[10px] uppercase tracking-[0.35em] text-muted-foreground">
          <span className="hidden sm:inline">Handcrafted in steel · Worldwide shipping</span>
          <div className="flex items-center gap-2">
            {ig && (
              <a href={ig} target="_blank" rel="noreferrer" aria-label="Instagram" className="group flex items-center gap-1.5 border border-border/70 px-2.5 py-1 transition hover:border-gold hover:text-gold">
                <Instagram size={12} />
                <span className="hidden sm:inline">Instagram</span>
              </a>
            )}
            {wa && (
              <a href={wa} target="_blank" rel="noreferrer" aria-label="WhatsApp" className="group flex items-center gap-1.5 border border-border/70 px-2.5 py-1 transition hover:border-gold hover:text-gold">
                <MessageCircle size={12} />
                <span className="hidden sm:inline">WhatsApp</span>
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 py-5">
        <Link to="/" className="flex items-center gap-3">
          <SpinningLogo size={44} />
          <span className="flex flex-col leading-none">
            <span className="font-display text-xl tracking-[0.28em] text-gold-grad">PIPES BY FADY</span>
            <span className="mt-1 text-[9px] uppercase tracking-[0.5em] text-muted-foreground">Industrial Atelier</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-8 text-xs uppercase tracking-[0.25em] text-muted-foreground md:flex">
          <Link to="/" className="hover:text-foreground">Home</Link>
          <Link to="/shop" className="hover:text-foreground">Shop</Link>
          <Link to="/contact" className="hover:text-foreground">Contact</Link>
        </nav>

        <div className="flex items-center gap-3">
          <form onSubmit={onSearch} className="hidden items-center gap-2 border border-border px-3 py-2 lg:flex">
            <Search size={14} className="text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search the collection"
              className="w-56 bg-transparent text-xs tracking-wide outline-none placeholder:text-muted-foreground"
            />
          </form>
          <Link to="/cart" className="relative flex items-center gap-2 border border-border px-3 py-2 text-xs uppercase tracking-[0.25em] hover:border-gold hover:text-gold">
            <ShoppingBag size={14} />
            <span className="hidden sm:inline">Bag</span>
            {count > 0 && (
              <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center bg-gold px-1 text-[10px] font-semibold text-background">{count}</span>
            )}
          </Link>
          <button onClick={() => setOpen(!open)} className="md:hidden border border-border p-2" aria-label="Menu">
            {open ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </div>
      {open && (
        <div className="border-t border-border bg-background md:hidden">
          <nav className="flex flex-col px-6 py-4 text-xs uppercase tracking-[0.3em]">
            <Link to="/" onClick={() => setOpen(false)} className="py-3">Home</Link>
            <Link to="/shop" onClick={() => setOpen(false)} className="py-3">Shop</Link>
            <Link to="/contact" onClick={() => setOpen(false)} className="py-3">Contact</Link>
            <form onSubmit={(e) => { onSearch(e); setOpen(false); }} className="mt-2 flex items-center gap-2 border border-border px-3 py-2">
              <Search size={14} className="text-muted-foreground" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" className="flex-1 bg-transparent text-xs outline-none" />
            </form>
          </nav>
        </div>
      )}
      <div className="gold-line h-px" />
    </header>
  );
}
