import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const { data, error } = await supabase.from("categories").select("*").order("sort_order");
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useProducts(opts?: { categoryId?: string; subcategoryId?: string; search?: string; featured?: boolean }) {
  return useQuery({
    queryKey: ["products", opts],
    queryFn: async () => {
      let q = supabase.from("products").select("*, categories(slug, name), subcategories(slug, name)").order("created_at", { ascending: false });
      if (opts?.categoryId) q = q.eq("category_id", opts.categoryId);
      if (opts?.subcategoryId) q = q.eq("subcategory_id", opts.subcategoryId);
      if (opts?.featured) q = q.eq("featured", true);
      if (opts?.search) q = q.ilike("name", `%${opts.search}%`);
      const { data, error } = await q;
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useSubcategories(categoryId?: string) {
  return useQuery({
    queryKey: ["subcategories", categoryId ?? "all"],
    queryFn: async () => {
      let q = supabase.from("subcategories").select("*, categories(slug, name)").order("sort_order");
      if (categoryId) q = q.eq("category_id", categoryId);
      const { data, error } = await q;
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useProduct(slug: string) {
  return useQuery({
    queryKey: ["product", slug],
    queryFn: async () => {
      const { data, error } = await supabase.from("products").select("*, categories(slug, name)").eq("slug", slug).maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}

export function useCategoryBySlug(slug: string) {
  return useQuery({
    queryKey: ["category", slug],
    queryFn: async () => {
      const { data, error } = await supabase.from("categories").select("*").eq("slug", slug).maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}

export function useSettings() {
  return useQuery({
    queryKey: ["site_settings"],
    queryFn: async () => {
      const { data, error } = await supabase.from("site_settings").select("*").eq("id", 1).maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}
