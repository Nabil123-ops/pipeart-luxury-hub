import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";

const BASE_URL = "https://pipeart.shop";

interface Entry {
  path: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: string;
  lastmod?: string;
  images?: { loc: string; title?: string; caption?: string }[];
}

function xmlEscape(s: string) {
  return s.replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" }[c]!));
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const url = process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL;
        const key = process.env.SUPABASE_PUBLISHABLE_KEY ?? process.env.VITE_SUPABASE_PUBLISHABLE_KEY;

        const entries: Entry[] = [
          { path: "/", changefreq: "weekly", priority: "1.0" },
          { path: "/shop", changefreq: "daily", priority: "0.9" },
          { path: "/contact", changefreq: "monthly", priority: "0.7" },
        ];

        try {
          if (url && key) {
            const sb = createClient(url, key, { auth: { persistSession: false } });
            const [{ data: cats }, { data: prods }] = await Promise.all([
              sb.from("categories").select("slug, name, updated_at, image_url"),
              sb.from("products").select("slug, name, description, updated_at, image_url"),
            ]);
            for (const c of cats ?? []) {
              const img = (c as { image_url?: string }).image_url;
              entries.push({
                path: `/category/${c.slug}`,
                changefreq: "weekly",
                priority: "0.8",
                lastmod: (c as { updated_at?: string }).updated_at,
                images: img && img.startsWith("/") ? [{ loc: `${BASE_URL}${img}`, title: (c as { name?: string }).name }] : undefined,
              });
            }
            for (const p of prods ?? []) {
              const img = (p as { image_url?: string }).image_url;
              entries.push({
                path: `/product/${p.slug}`,
                changefreq: "weekly",
                priority: "0.7",
                lastmod: (p as { updated_at?: string }).updated_at,
                images: img && img.startsWith("/")
                  ? [{ loc: `${BASE_URL}${img}`, title: (p as { name?: string }).name, caption: (p as { description?: string }).description }]
                  : undefined,
              });
            }
          }
        } catch {
          // fall through with static entries
        }

        const urls = entries.map((e) =>
          [
            `  <url>`,
            `    <loc>${BASE_URL}${e.path}</loc>`,
            e.lastmod ? `    <lastmod>${new Date(e.lastmod).toISOString()}</lastmod>` : null,
            e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
            e.priority ? `    <priority>${e.priority}</priority>` : null,
            ...(e.images ?? []).map((img) =>
              [
                `    <image:image>`,
                `      <image:loc>${xmlEscape(img.loc)}</image:loc>`,
                img.title ? `      <image:title>${xmlEscape(img.title)}</image:title>` : null,
                img.caption ? `      <image:caption>${xmlEscape(img.caption)}</image:caption>` : null,
                `    </image:image>`,
              ].filter(Boolean).join("\n"),
            ),
            `  </url>`,
          ].filter(Boolean).join("\n"),
        );

        const xml = [
          `<?xml version="1.0" encoding="UTF-8"?>`,
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">`,
          ...urls,
          `</urlset>`,
        ].join("\n");

        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=3600, s-maxage=3600",
          },
        });
      },
    },
  },
});

