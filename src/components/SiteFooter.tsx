import { Link } from "@tanstack/react-router";
import { useSettings } from "@/lib/queries";

export function SiteFooter() {
  const { data: s } = useSettings();
  return (
    <footer className="mt-32 border-t border-border bg-background">
      <div className="gold-line h-px" />
      <div className="mx-auto grid max-w-7xl gap-12 px-6 py-16 md:grid-cols-4">
        <div>
          <div className="font-display text-2xl tracking-[0.25em]">PIPEART</div>
          <p className="mt-4 text-sm text-muted-foreground">{s?.tagline ?? "Sculpted in steel. Lit for legends."}</p>
        </div>
        <div>
          <h4 className="mb-4 text-[11px] uppercase tracking-[0.3em] text-gold">Shop</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/shop" className="hover:text-foreground">All Pieces</Link></li>
            <li><Link to="/category/$slug" params={{ slug: "industrial-lighting-icons" }} className="hover:text-foreground">Industrial Icons</Link></li>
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
      <div className="border-t border-border py-6 text-center text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
        © {new Date().getFullYear()} Pipeart.shop · Handcrafted Luxury
      </div>
    </footer>
  );
}
