import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { CartProvider } from "@/lib/cart";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { Toaster } from "sonner";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="font-display text-7xl text-gold">404</h1>
        <h2 className="mt-4 font-display text-xl">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">This piece doesn't exist in our collection.</p>
        <div className="mt-6">
          <Link to="/" className="inline-flex items-center justify-center border border-gold px-6 py-3 text-xs uppercase tracking-[0.3em] text-gold hover:bg-gold hover:text-background">
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: unknown; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => { reportLovableError(error, { boundary: "tanstack_root_error_component" }); }, [error]);
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="font-display text-2xl">Something interrupted us</h1>
        <p className="mt-2 text-sm text-muted-foreground">Please try again.</p>
        <div className="mt-6 flex justify-center gap-3">
          <button onClick={() => { router.invalidate(); reset(); }} className="border border-gold px-6 py-3 text-xs uppercase tracking-[0.3em] text-gold hover:bg-gold hover:text-background">Try again</button>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "theme-color", content: "#000000" },
      { name: "color-scheme", content: "dark" },
      { name: "robots", content: "index,follow,max-image-preview:large" },
      { name: "author", content: "Pipes by Fady · Pipeart.shop" },
      { name: "keywords", content: "pipe art Lebanon, pipeart, pipe art Beirut, industrial pipe lighting Lebanon, luxury lamps Lebanon, steel sculpture Lebanon, figurative pipe lamps, bar displays Beirut, bespoke lighting installation, handcrafted lighting Lebanon, Pipes by Fady, Pipeart shop" },
      { name: "geo.region", content: "LB" },
      { name: "geo.placename", content: "Beirut, Lebanon" },
      { name: "geo.position", content: "33.8938;35.5018" },
      { name: "ICBM", content: "33.8938, 35.5018" },
      { name: "format-detection", content: "telephone=yes" },
      { name: "application-name", content: "Pipeart.shop" },
      { name: "apple-mobile-web-app-title", content: "Pipeart" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" },
      { title: "Pipeart.shop — Sculpted Steel. Luxury Light." },
      { name: "description", content: "Handcrafted industrial pipe lighting, figurative lamps, bar displays, and bespoke installations. Black-and-gold luxury, made by hand." },
      { property: "og:site_name", content: "Pipeart.shop" },
      { property: "og:title", content: "Pipeart.shop — Sculpted Steel. Luxury Light." },
      { property: "og:description", content: "Handcrafted industrial pipe lighting and bespoke statement installations." },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "en_US" },
      { property: "og:url", content: "https://pipeart.shop/" },
      { property: "og:image", content: "https://pipeart.shop/og-image.jpg" },
      { property: "og:image:secure_url", content: "https://pipeart.shop/og-image.jpg" },
      { property: "og:image:type", content: "image/jpeg" },
      { property: "og:image:width", content: "1024" },
      { property: "og:image:height", content: "1024" },
      { property: "og:image:alt", content: "Pipeart.shop — Handcrafted luxury pipe lighting" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Pipeart.shop — Sculpted Steel. Luxury Light." },
      { name: "twitter:description", content: "Handcrafted industrial pipe lighting and bespoke statement installations." },
      { name: "twitter:image", content: "https://pipeart.shop/og-image.jpg" },
      { name: "twitter:image:alt", content: "Pipeart.shop — Handcrafted luxury pipe lighting" },
    ],
    links: [
      { rel: "preload", href: "/fonts/inter-latin-wght-normal.woff2", as: "font", type: "font/woff2", crossOrigin: "anonymous" },
      { rel: "preload", href: "/fonts/cormorant-garamond-latin-wght-normal.woff2", as: "font", type: "font/woff2", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: appCss },
      { rel: "icon", type: "image/jpeg", href: "/favicon.jpg" },
      { rel: "shortcut icon", type: "image/jpeg", href: "/favicon.jpg" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.jpg" },
      { rel: "manifest", href: "/site.webmanifest" },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "LocalBusiness",
              "@id": "/#business",
              name: "Pipeart.shop",
              alternateName: ["Pipes by Fady", "Pipe Art Lebanon"],
              url: "/",
              logo: "/brand/logo.jpg",
              image: "/og-image.jpg",
              description: "Handcrafted industrial pipe lighting, figurative steel lamps, and bespoke luxury installations in Lebanon.",
              address: { "@type": "PostalAddress", addressCountry: "LB", addressLocality: "Beirut" },
              areaServed: ["LB", "Lebanon", "Middle East", "Worldwide"],
              priceRange: "$$$",
              sameAs: [] as string[],
            },
            {
              "@type": "WebSite",
              name: "Pipeart.shop",
              url: "/",
              potentialAction: {
                "@type": "SearchAction",
                target: "/shop?q={search_term_string}",
                "query-input": "required name=search_term_string",
              },
            },
          ],
        }),
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head><HeadContent /></head>
      <body>{children}<Scripts /></body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <CartProvider>
        <div className="flex min-h-screen flex-col">
          <SiteHeader />
          <main className="flex-1"><Outlet /></main>
          <SiteFooter />
        </div>
        <WhatsAppFloat />
        <Toaster
          theme="dark"
          position="top-center"
          offset={{ top: "calc(var(--pa-header-bottom) + 14px)" }}
          mobileOffset={{ top: "calc(var(--pa-header-bottom) + 11px)" }}
          toastOptions={{
            style: {
              background: "rgb(12 12 12 / .88)",
              backdropFilter: "blur(20px)",
              border: "1px solid oklch(0.82 0.13 85 / .35)",
              borderRadius: "20px",
              color: "var(--foreground)",
            },
          }}
        />
      </CartProvider>
    </QueryClientProvider>
  );
}
