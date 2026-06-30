import { createFileRoute } from "@tanstack/react-router";
import { useSettings } from "@/lib/queries";
import { Mail, Phone, MapPin, Instagram } from "lucide-react";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — Pipe Art Lebanon Atelier | Pipeart.shop Beirut" },
      { name: "description", content: "Contact the Pipeart Lebanon atelier in Beirut for bespoke pipe-art commissions, luxury lighting installations and trade inquiries." },
      { property: "og:title", content: "Contact — Pipeart Lebanon Atelier" },
      { property: "og:description", content: "Reach the Pipeart atelier in Beirut, Lebanon." },
      { property: "og:url", content: "https://pipeart.shop/contact" },
    ],
    links: [{ rel: "canonical", href: "https://pipeart.shop/contact" }],
  }),
  component: Contact,
});

function Contact() {
  const { data: s } = useSettings();
  return (
    <div className="mx-auto max-w-4xl px-6 py-24">
      <div className="text-center">
        <span className="text-[11px] uppercase tracking-[0.4em] text-gold">Get in Touch</span>
        <h1 className="mt-3 font-display text-5xl md:text-6xl">The Atelier</h1>
        <p className="mx-auto mt-6 max-w-xl text-sm text-muted-foreground">Commissions, press, or simply to say hello. We respond personally.</p>
      </div>

      <div className="mt-16 grid gap-px bg-border sm:grid-cols-2">
        {s?.contact_email && (
          <a href={`mailto:${s.contact_email}`} className="group flex items-center gap-4 bg-background p-8 hover:bg-card">
            <Mail className="text-gold" />
            <div><div className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Email</div><div className="mt-1 group-hover:text-gold">{s.contact_email}</div></div>
          </a>
        )}
        {s?.contact_phone && (
          <a href={`tel:${s.contact_phone}`} className="group flex items-center gap-4 bg-background p-8 hover:bg-card">
            <Phone className="text-gold" />
            <div><div className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Phone</div><div className="mt-1 group-hover:text-gold">{s.contact_phone}</div></div>
          </a>
        )}
        {s?.contact_address && (
          <div className="flex items-center gap-4 bg-background p-8">
            <MapPin className="text-gold" />
            <div><div className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Studio</div><div className="mt-1">{s.contact_address}</div></div>
          </div>
        )}
        {s?.contact_instagram && (
          <a href={s.contact_instagram.startsWith("http") ? s.contact_instagram : `https://instagram.com/${s.contact_instagram.replace("@","")}`} target="_blank" rel="noreferrer" className="group flex items-center gap-4 bg-background p-8 hover:bg-card">
            <Instagram className="text-gold" />
            <div><div className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Instagram</div><div className="mt-1 group-hover:text-gold">{s.contact_instagram}</div></div>
          </a>
        )}
      </div>
    </div>
  );
}
