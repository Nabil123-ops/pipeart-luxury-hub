import { Link } from "@tanstack/react-router";
import { useSettings } from "@/lib/queries";
import { Instagram, MessageCircle, Mail, Phone } from "lucide-react";

function igHref(h?: string | null) { if (!h) return null; return h.startsWith("http") ? h : `https://instagram.com/${h.replace("@","")}`; }
function waHref(n?: string | null) { if (!n) return null; return `https://wa.me/${n.replace(/[^\d]/g, "")}`; }

export function SiteFooter() {
  const { data: s } = useSettings();
  const ig = igHref(s?.contact_instagram);
  const wa = waHref(s?.contact_whatsapp || s?.contact_phone);

  return (
    <footer className="mt-32 border-t border-border bg-background">
      <div className="gold-line h-px" />
      <div className="mx-auto grid max-w-7xl gap-12 px-6 py-16 md:grid-cols-4">
        <div>
          <div className="font-display text-2xl tracking-[0.25em] text-gold-grad">PIPEART</div>
          <p className="mt-4 text-sm text-muted-foreground">{s?.tagline ?? "Sculpted in steel. Lit for legends."}</p>
          <div className="mt-6 flex items-center gap-2">
            {ig && <a href={ig} target="_blank" rel="noreferrer" aria-label="Instagram" className="flex h-9 w-9 items-center justify-center border border-border transition hover:border-gold hover:text-gold"><Instagram size={14} /></a>}
            {wa && <a href={wa} target="_blank" rel="noreferrer" aria-label="WhatsApp" className="flex h-9 w-9 items-center justify-center border border-border transition hover:border-gold hover:text-gold"><MessageCircle size={14} /></a>}
            {s?.contact_email && <a href={`mailto:${s.contact_email}`} aria-label="Email" className="flex h-9 w-9 items-center justify-center border border-border transition hover:border-gold hover:text-gold"><Mail size={14} /></a>}
            {s?.contact_phone && <a href={`tel:${s.contact_phone}`} aria-label="Phone" className="flex h-9 w-9 items-center justify-center border border-border transition hover:border-gold hover:text-gold"><Phone size={14} /></a>}
          </div>
        </div>
        <div>
          <h4 className="mb-4 text-[11px] uppercase tracking-[0.3em] text-gold">Shop</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/shop" className="hover:text-foreground">All Pieces</Link></li>
            <li><Link to="/category/$slug" params={{ slug: "industrial-lighting-icons" }} className="hover:text-foreground">Industrial Icons</Link></li>
            <li><Link to="/category/$slug" params={{ slug: "figurative-pipe-lamps" }} className="hover:text-foreground">Figurative Lamps</Link></li>
            <li><Link to="/category/$slug" params={{ slug: "custom-installation" }} className="hover:text-foreground">Custom Work</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-4 text-[11px] uppercase tracking-[0.3em] text-gold">Contact</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {s?.contact_email && <li>{s.contact_email}</li>}
            {s?.contact_phone && <li>{s.contact_phone}</li>}
            {s?.contact_address && <li>{s.contact_address}</li>}
          </ul>
        </div>
        <div>
          <h4 className="mb-4 text-[11px] uppercase tracking-[0.3em] text-gold">Studio</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/contact" className="hover:text-foreground">Get in touch</Link></li>
            <li><Link to="/auth" className="hover:text-foreground">Admin</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-6 py-6 text-[10px] uppercase tracking-[0.3em] text-muted-foreground md:flex-row">
          <span>© {new Date().getFullYear()} Pipeart.shop · Handcrafted Luxury</span>
          <span className="text-center">
            Crafted with <span className="text-gold">♥</span> by{" "}
            <a href="https://wa.me/96176914627" target="_blank" rel="noreferrer" className="text-foreground hover:text-gold">Nabil Dahdouh</a>
            {" · "}Mondo Technical{" · "}
            <a href="tel:+96176914627" className="hover:text-gold">+961 76 914 627</a>
          </span>
        </div>
      </div>
    </footer>
  );
}
