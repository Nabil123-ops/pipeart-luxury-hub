import { Link } from "@tanstack/react-router";
import { useSettings } from "@/lib/queries";
import { Instagram, MessageCircle, Mail, Phone } from "lucide-react";

function igHref(h?: string | null) {
  if (!h) return null;
  return h.startsWith("http") ? h : `https://instagram.com/${h.replace("@", "")}`;
}
function waHref(n?: string | null) {
  if (!n) return null;
  return `https://wa.me/${n.replace(/[^\d]/g, "")}`;
}

export function SiteFooter() {
  const { data: s } = useSettings();
  const ig = igHref(s?.contact_instagram);
  const wa = waHref(s?.contact_whatsapp || s?.contact_phone);

  return (
    <footer className="pa-footer">
      <div className="pa-wrap pa-footer-frame">
        <div className="gold-line h-px" />
        <div className="pa-footer-main">
          <div>
            <div className="pa-signature">PIPEART</div>
            <p>{s?.tagline ?? "Sculpted in steel. Lit for legends."}</p>
            <div className="pa-socials">
              {ig && (
                <a href={ig} target="_blank" rel="noreferrer" aria-label="Instagram">
                  <Instagram size={14} />
                </a>
              )}
              {wa && (
                <a href={wa} target="_blank" rel="noreferrer" aria-label="WhatsApp">
                  <MessageCircle size={14} />
                </a>
              )}
              {s?.contact_email && (
                <a href={`mailto:${s.contact_email}`} aria-label="Email">
                  <Mail size={14} />
                </a>
              )}
              {s?.contact_phone && (
                <a href={`tel:${s.contact_phone}`} aria-label="Phone">
                  <Phone size={14} />
                </a>
              )}
            </div>
          </div>
          <div>
            <h4>Shop</h4>
            <ul>
              <li>
                <Link to="/shop" className="hover:text-foreground">
                  All Pieces
                </Link>
              </li>
              <li>
                <Link
                  to="/category/$slug"
                  params={{ slug: "industrial-lighting-icons" }}
                  className="hover:text-foreground"
                >
                  Industrial Icons
                </Link>
              </li>
              <li>
                <Link
                  to="/category/$slug"
                  params={{ slug: "figurative-pipe-lamps" }}
                  className="hover:text-foreground"
                >
                  Figurative Lamps
                </Link>
              </li>
              <li>
                <Link
                  to="/category/$slug"
                  params={{ slug: "custom-installation" }}
                  className="hover:text-foreground"
                >
                  Custom Work
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4>Contact</h4>
            <ul>
              {s?.contact_email && <li>{s.contact_email}</li>}
              {s?.contact_phone && <li>{s.contact_phone}</li>}
              {s?.contact_address && <li>{s.contact_address}</li>}
            </ul>
          </div>
          <div>
            <h4>Studio</h4>
            <ul>
              <li>
                <Link to="/contact" className="hover:text-foreground">
                  Get in touch
                </Link>
              </li>
              <li>
                <Link to="/auth" className="hover:text-foreground">
                  Admin
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="pa-footnote">
          <span>© {new Date().getFullYear()} Pipeart.shop · Handcrafted Luxury</span>
          <span className="text-center">
            Crafted with <span className="text-gold">♥</span> by{" "}
            <a
              href="https://wa.me/96176914627"
              target="_blank"
              rel="noreferrer"
              className="text-foreground hover:text-gold"
            >
              Nabil Dahdouh
            </a>
            {" · "}Mondo Technical{" · "}
            <a href="tel:+96176914627" className="hover:text-gold">
              +961 76 914 627
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
