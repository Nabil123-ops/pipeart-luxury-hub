import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Menu, Search, ShoppingBag, X } from "lucide-react";
import { useCart } from "@/lib/cart";
import { useSettings } from "@/lib/queries";

function Navigation() {
  return (
    <>
      <Link to="/" activeOptions={{ exact: true }}>
        Home
      </Link>
      <Link to="/shop">Shop</Link>
      <Link to="/category/$slug" params={{ slug: "custom-installation" }}>
        Custom work
      </Link>
      <Link to="/contact">Contact</Link>
    </>
  );
}

export function SiteHeader() {
  const { count } = useCart();
  const { data: settings } = useSettings();
  const phone = (settings?.contact_whatsapp || settings?.contact_phone)?.replace(/\D/g, "");
  const navigate = useNavigate();
  const location = useRouterState({ select: (state) => state.location.href });
  const home = useRouterState({ select: (state) => state.location.pathname === "/" });
  const [panel, setPanel] = useState<"menu" | "search" | null>(null);
  const header = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    setPanel(null);
  }, [location]);
  useEffect(() => {
    if (!panel) return;
    if (panel === "search") input.current?.focus();
    function dismiss(event: Event) {
      if (!header.current?.contains(event.target as Node)) setPanel(null);
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, [panel]);
  const toggle = (name: NonNullable<typeof panel>, button: HTMLButtonElement) => {
    trigger.current = button;
    setPanel(panel === name ? null : name);
  };

  return (
    <header
      className="pa-header"
      data-home={home}
      ref={header}
      onKeyDown={(event) => {
        if (event.key === "Escape" && panel) {
          setPanel(null);
          trigger.current?.focus();
        }
      }}
    >
      <div className="pa-offer">
        <p><strong>35%</strong> <span>DISCOUNT ON ALL</span></p>
      </div>
      <div className="pa-wrap pa-bar pa-glass">
        <Link to="/" className="pa-brand" onClick={() => setPanel(null)}>
          <span>
            <img src="/brand/lamp-mark.webp" alt="" width="168" height="194" />
          </span>
          Pipes by Fady
        </Link>
        <nav className="pa-links" aria-label="Main">
          <Navigation />
        </nav>
        <div className="pa-tools">
          <button
            className="pa-circle"
            aria-expanded={panel === "search"}
            aria-label="Search"
            onClick={(e) => toggle("search", e.currentTarget)}
          >
            {panel === "search" ? <X /> : <Search />}
          </button>
          <Link
            to="/cart"
            className="pa-circle pa-bag-link"
            aria-label={`Bag, ${count} items`}
            onClick={() => setPanel(null)}
          >
            <ShoppingBag />
            <b>Bag</b>
            {count > 0 && <span>{count}</span>}
          </Link>
          <button
            className="pa-circle pa-menu"
            aria-label="Menu"
            aria-expanded={panel === "menu"}
            onClick={(e) => toggle("menu", e.currentTarget)}
          >
            {panel === "menu" ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      {panel === "menu" && (
        <nav
          className="pa-pop pa-glass pa-mobile-links"
          aria-label="Main"
          onClick={() => setPanel(null)}
        >
          <Navigation />
          {phone && (
            <a href={`https://wa.me/${phone}`} target="_blank" rel="noreferrer">
              WhatsApp
            </a>
          )}
        </nav>
      )}
      {panel === "search" && (
        <form
          role="search"
          className="pa-pop pa-glass"
          onSubmit={(e) => {
            e.preventDefault();
            const q = input.current?.value.trim();
            if (q) {
              setPanel(null);
              navigate({ to: "/shop", search: { q } });
            }
          }}
        >
          <Search size={18} />
          <input
            type="search"
            aria-label="Search the collection"
            placeholder="Search the collection"
            ref={input}
            required
          />
          <button aria-label="Submit search" className="pa-circle">
            <ArrowRight />
          </button>
        </form>
      )}
    </header>
  );
}
