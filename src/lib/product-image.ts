import { supabase } from "@/integrations/supabase/client";

// Resolves a stored image_url to a displayable URL.
// If it's a full http(s) URL, return as is.
// If it's a storage path (bucket key), generate a long-lived signed URL.
const cache = new Map<string, string>();

export async function resolveImage(image_url: string | null | undefined): Promise<string | null> {
  if (!image_url) return null;
  if (image_url.startsWith("http://") || image_url.startsWith("https://") || image_url.startsWith("/")) return image_url;
  if (cache.has(image_url)) return cache.get(image_url)!;
  const { data } = await supabase.storage.from("product-photos").createSignedUrl(image_url, 60 * 60 * 24 * 365);
  if (data?.signedUrl) {
    cache.set(image_url, data.signedUrl);
    return data.signedUrl;
  }
  return null;
}
