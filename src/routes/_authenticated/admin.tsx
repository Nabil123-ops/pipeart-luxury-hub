import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";
import { useCategories, useProducts, useSettings, useSubcategories } from "@/lib/queries";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ProductImage } from "@/components/ProductImage";
import { LogOut, Plus, Trash2, Upload, Image as ImageIcon } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "Admin · Pipeart" }] }),
  component: AdminPage,
});

type Tab = "products" | "categories" | "subcategories" | "orders" | "settings";

function AdminPage() {
  const nav = useNavigate();
  const [tab, setTab] = useState<Tab>("products");
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) { nav({ to: "/auth" }); return; }
      const { data } = await supabase.from("user_roles").select("role").eq("user_id", u.user.id).eq("role", "admin").maybeSingle();
      setIsAdmin(!!data);
    })();
  }, [nav]);

  const signOut = async () => { await supabase.auth.signOut(); nav({ to: "/auth" }); };

  if (isAdmin === null) return <div className="p-20 text-center text-muted-foreground">Loading...</div>;
  if (!isAdmin) return (
    <div className="mx-auto max-w-md p-20 text-center">
      <p>This account is signed in but is not an admin.</p>
      <button onClick={signOut} className="mt-6 border border-border px-6 py-3 text-[11px] uppercase tracking-[0.3em]">Sign out</button>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <div className="mb-10 flex items-center justify-between">
        <div>
          <span className="text-[11px] uppercase tracking-[0.4em] text-gold">Atelier Control</span>
          <h1 className="mt-2 font-display text-4xl">Admin</h1>
        </div>
        <button onClick={signOut} className="flex items-center gap-2 border border-border px-4 py-2 text-[11px] uppercase tracking-[0.3em] hover:border-gold hover:text-gold">
          <LogOut size={14} /> Sign out
        </button>
      </div>

      <div className="mb-8 flex flex-wrap gap-2 border-b border-border">
        {(["products", "categories", "subcategories", "orders", "settings"] as Tab[]).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`-mb-px border-b-2 px-5 py-3 text-[11px] uppercase tracking-[0.3em] ${tab === t ? "border-gold text-gold" : "border-transparent text-muted-foreground hover:text-foreground"}`}>
            {t}
          </button>
        ))}
      </div>

      {tab === "products" && <ProductsAdmin />}
      {tab === "categories" && <CategoriesAdmin />}
      {tab === "subcategories" && <SubcategoriesAdmin />}
      {tab === "orders" && <OrdersAdmin />}
      {tab === "settings" && <SettingsAdmin />}
    </div>
  );
}

function slugify(s: string) {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

/* PRODUCTS */
function ProductsAdmin() {
  const qc = useQueryClient();
  const { data: products } = useProducts();
  const { data: cats } = useCategories();
  const empty = { name: "", description: "", price: "0", category_id: "", subcategory_id: "", image_url: "", images: [] as string[], featured: false, in_stock: true };
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const reset = () => { setForm(empty); setEditing(null); };

  const uploadOne = async (file: File): Promise<string> => {
    const path = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${file.name.replace(/[^a-zA-Z0-9.-]/g, "_")}`;
    const { error } = await supabase.storage.from("product-photos").upload(path, file, { upsert: false });
    if (error) throw error;
    return path;
  };

  const onUpload = async (files: FileList) => {
    setUploading(true);
    try {
      const uploaded: string[] = [];
      for (const f of Array.from(files)) uploaded.push(await uploadOne(f));
      setForm((prev) => ({
        ...prev,
        image_url: prev.image_url || uploaded[0],
        images: [...(prev.images ?? []), ...uploaded],
      }));
      toast.success(`${uploaded.length} photo${uploaded.length > 1 ? "s" : ""} uploaded`);
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally { setUploading(false); }
  };

  const removeImage = async (src: string, opts: { deleteFromStorage?: boolean } = {}) => {
    setForm((prev) => {
      const images = (prev.images ?? []).filter((i) => i !== src);
      return { ...prev, images, image_url: prev.image_url === src ? (images[0] ?? "") : prev.image_url };
    });
    // Only try storage delete for bucket paths (not full URLs or /public assets)
    if (opts.deleteFromStorage && src && !src.startsWith("http") && !src.startsWith("/")) {
      const { error } = await supabase.storage.from("product-photos").remove([src]);
      if (error) toast.error(`Storage: ${error.message}`);
      else toast.success("Photo deleted");
    }
  };
  const makeCover = (src: string) => setForm((prev) => ({ ...prev, image_url: src }));

  const save = async () => {
    if (!form.name.trim()) return toast.error("Name required");
    const gallery = form.images ?? [];
    const cover = form.image_url || gallery[0] || null;
    const payload = {
      name: form.name.trim(),
      slug: slugify(form.name),
      description: form.description || null,
      price: Number(form.price) || 0,
      category_id: form.category_id || null,
      image_url: cover,
      images: gallery,
      featured: form.featured,
      subcategory_id: form.subcategory_id || null,
      in_stock: form.in_stock,
    };
    const res = editing
      ? await supabase.from("products").update(payload).eq("id", editing)
      : await supabase.from("products").insert(payload);
    if (res.error) return toast.error(res.error.message);
    toast.success(editing ? "Updated" : "Created");
    reset();
    qc.invalidateQueries({ queryKey: ["products"] });
  };

  const del = async (id: string) => {
    if (!confirm("Delete this product?")) return;
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Deleted");
    qc.invalidateQueries({ queryKey: ["products"] });
  };

  return (
    <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
      <div className="border border-border p-6">
        <h2 className="mb-6 text-[11px] uppercase tracking-[0.3em] text-gold">{editing ? "Edit Product" : "New Product"}</h2>
        <div className="space-y-4">
          <Input label="Name" v={form.name} on={(v) => setForm({ ...form, name: v })} />
          <Input label="Description" v={form.description} on={(v) => setForm({ ...form, description: v })} ta />
          <Input label="Price (USD)" v={form.price} on={(v) => setForm({ ...form, price: v })} type="number" />
          <label className="block">
            <span className="mb-2 block text-[11px] uppercase tracking-[0.3em] text-muted-foreground">Category</span>
            <select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })} className="w-full border border-border bg-background px-4 py-3 text-sm outline-none">
              <option value="">— none —</option>
              {cats?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <SubcategorySelect categoryId={form.category_id} value={form.subcategory_id} onChange={(v) => setForm({ ...form, subcategory_id: v })} />
          <div>
            <span className="mb-2 block text-[11px] uppercase tracking-[0.3em] text-muted-foreground">Gallery ({form.images?.length ?? 0})</span>
            <div className="flex items-center gap-3">
              <label className="flex cursor-pointer items-center gap-2 border border-border px-4 py-3 text-xs hover:border-gold">
                <Upload size={14} /> {uploading ? "Uploading..." : "Upload photos"}
                <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => e.target.files && e.target.files.length > 0 && onUpload(e.target.files)} />
              </label>
              <input value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} placeholder="Cover URL / path" className="flex-1 border border-border bg-transparent px-3 py-3 text-xs outline-none" />
            </div>
            {(form.images?.length ?? 0) > 0 && (
              <div className="mt-3 grid grid-cols-4 gap-2">
                {form.images.map((src) => (
                  <div key={src} className={`group relative aspect-square overflow-hidden bg-secondary ${form.image_url === src ? "ring-2 ring-gold" : ""}`}>
                    <ProductImage src={src} alt="" className="h-full w-full object-cover" />
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-black/70 opacity-0 transition group-hover:opacity-100">
                      <button type="button" onClick={() => makeCover(src)} className="text-[9px] uppercase tracking-[0.2em] text-gold hover:scale-110 transition">Set Cover</button>
                      <button type="button" onClick={() => removeImage(src)} className="text-[9px] uppercase tracking-[0.2em] text-foreground/70 hover:text-foreground">Remove</button>
                      <button type="button" onClick={() => { if (confirm("Delete this photo permanently from storage?")) removeImage(src, { deleteFromStorage: true }); }} className="text-[9px] uppercase tracking-[0.2em] text-destructive hover:scale-110 transition">Delete file</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="flex gap-6">
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} /> Featured</label>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.in_stock} onChange={(e) => setForm({ ...form, in_stock: e.target.checked })} /> In stock</label>
          </div>
          <div className="flex gap-3">
            <button onClick={save} className="flex-1 border border-gold bg-gold px-6 py-3 text-[11px] uppercase tracking-[0.3em] text-background hover:bg-transparent hover:text-gold">
              {editing ? "Save changes" : "Create product"}
            </button>
            {editing && <button onClick={reset} className="border border-border px-4 py-3 text-[11px] uppercase tracking-[0.3em]">Cancel</button>}
          </div>
        </div>
      </div>

      <div>
        <h2 className="mb-6 text-[11px] uppercase tracking-[0.3em] text-gold">All Products ({products?.length ?? 0})</h2>
        <div className="space-y-3">
          {products?.map((p) => (
            <div key={p.id} className="flex items-center gap-4 border border-border p-3">
              <div className="h-16 w-16 flex-shrink-0 overflow-hidden bg-secondary">
                {p.image_url ? <ProductImage src={p.image_url} alt={p.name} className="h-full w-full object-cover" /> : <ImageIcon className="m-auto text-muted-foreground" />}
              </div>
              <div className="flex-1">
                <div className="font-display">{p.name}</div>
                <div className="text-xs text-muted-foreground">${Number(p.price).toFixed(2)} · {p.featured && "Featured · "}{p.in_stock ? "In stock" : "Sold out"}</div>
              </div>
              <button onClick={() => { setEditing(p.id); setForm({ name: p.name, description: p.description ?? "", price: String(p.price), category_id: p.category_id ?? "", subcategory_id: p.subcategory_id ?? "", image_url: p.image_url ?? "", images: (p as { images?: string[] }).images ?? [], featured: p.featured, in_stock: p.in_stock }); }} className="text-[11px] uppercase tracking-[0.3em] text-muted-foreground hover:text-gold">Edit</button>
              <button onClick={() => del(p.id)} className="text-muted-foreground hover:text-destructive"><Trash2 size={16} /></button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* CATEGORIES */
function CategoriesAdmin() {
  const qc = useQueryClient();
  const { data: cats } = useCategories();
  const [form, setForm] = useState({ name: "", description: "", icon: "Sparkles", sort_order: "0" });

  const add = async () => {
    if (!form.name.trim()) return;
    const { error } = await supabase.from("categories").insert({
      name: form.name.trim(),
      slug: slugify(form.name),
      description: form.description || null,
      icon: form.icon || null,
      sort_order: Number(form.sort_order) || 0,
    });
    if (error) return toast.error(error.message);
    toast.success("Category added");
    setForm({ name: "", description: "", icon: "Sparkles", sort_order: "0" });
    qc.invalidateQueries({ queryKey: ["categories"] });
  };

  const update = async (id: string, patch: { name?: string; slug?: string; description?: string | null; icon?: string | null; sort_order?: number }) => {
    const { error } = await supabase.from("categories").update(patch).eq("id", id);
    if (error) toast.error(error.message); else qc.invalidateQueries({ queryKey: ["categories"] });
  };
  const del = async (id: string) => {
    if (!confirm("Delete category?")) return;
    const { error } = await supabase.from("categories").delete().eq("id", id);
    if (error) toast.error(error.message); else { toast.success("Deleted"); qc.invalidateQueries({ queryKey: ["categories"] }); }
  };

  return (
    <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
      <div className="border border-border p-6">
        <h2 className="mb-6 text-[11px] uppercase tracking-[0.3em] text-gold">New Category</h2>
        <div className="space-y-4">
          <Input label="Name" v={form.name} on={(v) => setForm({ ...form, name: v })} />
          <Input label="Description" v={form.description} on={(v) => setForm({ ...form, description: v })} ta />
          <Input label="Icon (lucide name)" v={form.icon} on={(v) => setForm({ ...form, icon: v })} />
          <Input label="Sort order" v={form.sort_order} on={(v) => setForm({ ...form, sort_order: v })} type="number" />
          <button onClick={add} className="flex w-full items-center justify-center gap-2 border border-gold bg-gold px-6 py-3 text-[11px] uppercase tracking-[0.3em] text-background hover:bg-transparent hover:text-gold">
            <Plus size={14} /> Add Category
          </button>
        </div>
      </div>
      <div>
        <h2 className="mb-6 text-[11px] uppercase tracking-[0.3em] text-gold">All Categories</h2>
        <div className="space-y-3">
          {cats?.map((c) => (
            <div key={c.id} className="border border-border p-4">
              <div className="flex items-center gap-4">
                <input defaultValue={c.name} onBlur={(e) => e.target.value !== c.name && update(c.id, { name: e.target.value, slug: slugify(e.target.value) })} className="flex-1 border-0 bg-transparent font-display text-lg outline-none" />
                <button onClick={() => del(c.id)} className="text-muted-foreground hover:text-destructive"><Trash2 size={16} /></button>
              </div>
              <textarea defaultValue={c.description ?? ""} onBlur={(e) => e.target.value !== (c.description ?? "") && update(c.id, { description: e.target.value })} placeholder="Description" rows={2} className="mt-2 w-full border-0 bg-transparent text-xs text-muted-foreground outline-none" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ORDERS */
function OrdersAdmin() {
  const qc = useQueryClient();
  const { data: orders } = useQuery({
    queryKey: ["admin_orders"],
    queryFn: async () => {
      const { data, error } = await supabase.from("orders").select("*, order_items(*)").order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const setStatus = async (id: string, status: string) => {
    const { error } = await supabase.from("orders").update({ status }).eq("id", id);
    if (error) toast.error(error.message); else { toast.success(`Marked ${status}`); qc.invalidateQueries({ queryKey: ["admin_orders"] }); }
  };
  const del = async (id: string) => {
    if (!confirm("Delete this order?")) return;
    const { error } = await supabase.from("orders").delete().eq("id", id);
    if (error) toast.error(error.message); else qc.invalidateQueries({ queryKey: ["admin_orders"] });
  };

  return (
    <div>
      <h2 className="mb-6 text-[11px] uppercase tracking-[0.3em] text-gold">Orders ({orders?.length ?? 0})</h2>
      <div className="space-y-4">
        {orders?.length === 0 && <p className="text-sm text-muted-foreground">No orders yet.</p>}
        {orders?.map((o) => (
          <div key={o.id} className="border border-border p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="text-[11px] uppercase tracking-[0.3em] text-gold">Order #{o.order_number}</div>
                <div className="mt-1 font-display text-xl">{o.customer_name}</div>
                <div className="text-xs text-muted-foreground">{new Date(o.created_at).toLocaleString()}</div>
              </div>
              <div className="text-right">
                <div className="font-display text-2xl">${Number(o.subtotal).toFixed(2)}</div>
                <div className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">{o.payment_method.toUpperCase()} · {o.status}</div>
              </div>
            </div>
            <div className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
              <div><span className="text-muted-foreground">Phone: </span>{o.phone}</div>
              {o.email && <div><span className="text-muted-foreground">Email: </span>{o.email}</div>}
              <div className="sm:col-span-2"><span className="text-muted-foreground">Address: </span>{o.address}, {o.city}</div>
              {o.notes && <div className="sm:col-span-2"><span className="text-muted-foreground">Notes: </span>{o.notes}</div>}
            </div>
            <div className="mt-4 border-t border-border pt-4">
              <ul className="space-y-1 text-sm">
                {o.order_items?.map((it: { id: string; product_name: string; quantity: number; price: number }) => (
                  <li key={it.id} className="flex justify-between">
                    <span>{it.product_name} × {it.quantity}</span>
                    <span>${(it.price * it.quantity).toFixed(2)}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {["pending", "confirmed", "shipped", "delivered", "cancelled"].map((s) => (
                <button key={s} onClick={() => setStatus(o.id, s)} className={`border px-3 py-1 text-[10px] uppercase tracking-[0.3em] ${o.status === s ? "border-gold text-gold" : "border-border text-muted-foreground hover:text-foreground"}`}>{s}</button>
              ))}
              <button onClick={() => del(o.id)} className="ml-auto text-muted-foreground hover:text-destructive"><Trash2 size={14} /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* SETTINGS */
type SettingsForm = {
  brand_name: string; tagline: string; hero_title: string; hero_subtitle: string;
  contact_email: string; contact_phone: string; contact_address: string;
  contact_instagram: string; contact_whatsapp: string;
};
function SettingsAdmin() {
  const qc = useQueryClient();
  const { data: s } = useSettings();
  const [form, setForm] = useState<SettingsForm>({
    brand_name: "", tagline: "", hero_title: "", hero_subtitle: "",
    contact_email: "", contact_phone: "", contact_address: "", contact_instagram: "", contact_whatsapp: "",
  });
  useEffect(() => {
    if (s) setForm({
      brand_name: s.brand_name, tagline: s.tagline, hero_title: s.hero_title, hero_subtitle: s.hero_subtitle,
      contact_email: s.contact_email, contact_phone: s.contact_phone, contact_address: s.contact_address,
      contact_instagram: s.contact_instagram, contact_whatsapp: s.contact_whatsapp,
    });
  }, [s]);

  const save = async () => {
    const { error } = await supabase.from("site_settings").update(form).eq("id", 1);
    if (error) return toast.error(error.message);
    toast.success("Settings saved");
    qc.invalidateQueries({ queryKey: ["site_settings"] });
  };

  if (!s) return <p className="text-sm text-muted-foreground">Loading...</p>;

  return (
    <div className="max-w-2xl space-y-4 border border-border p-8">
      <h2 className="mb-2 text-[11px] uppercase tracking-[0.3em] text-gold">Brand & Hero</h2>
      <Input label="Brand name" v={form.brand_name ?? ""} on={(v) => setForm({ ...form, brand_name: v })} />
      <Input label="Tagline" v={form.tagline ?? ""} on={(v) => setForm({ ...form, tagline: v })} />
      <Input label="Hero title" v={form.hero_title ?? ""} on={(v) => setForm({ ...form, hero_title: v })} />
      <Input label="Hero subtitle" v={form.hero_subtitle ?? ""} on={(v) => setForm({ ...form, hero_subtitle: v })} ta />
      <h2 className="mb-2 mt-6 text-[11px] uppercase tracking-[0.3em] text-gold">Contact</h2>
      <Input label="Email" v={form.contact_email ?? ""} on={(v) => setForm({ ...form, contact_email: v })} />
      <Input label="Phone" v={form.contact_phone ?? ""} on={(v) => setForm({ ...form, contact_phone: v })} />
      <Input label="Address" v={form.contact_address ?? ""} on={(v) => setForm({ ...form, contact_address: v })} />
      <Input label="Instagram (@handle or URL)" v={form.contact_instagram ?? ""} on={(v) => setForm({ ...form, contact_instagram: v })} />
      <Input label="WhatsApp" v={form.contact_whatsapp ?? ""} on={(v) => setForm({ ...form, contact_whatsapp: v })} />
      <button onClick={save} className="w-full border border-gold bg-gold px-6 py-3 text-[11px] uppercase tracking-[0.3em] text-background hover:bg-transparent hover:text-gold">Save Settings</button>
    </div>
  );
}

function Input({ label, v, on, type = "text", ta = false }: { label: string; v: string; on: (v: string) => void; type?: string; ta?: boolean }) {
  return (
    <label className="block">
      <span className="mb-2 block text-[11px] uppercase tracking-[0.3em] text-muted-foreground">{label}</span>
      {ta ? (
        <textarea value={v} onChange={(e) => on(e.target.value)} rows={3} className="w-full border border-border bg-transparent px-4 py-3 text-sm outline-none focus:border-gold" />
      ) : (
        <input type={type} value={v} onChange={(e) => on(e.target.value)} className="w-full border border-border bg-transparent px-4 py-3 text-sm outline-none focus:border-gold" />
      )}
    </label>
  );
}

function SubcategorySelect({ categoryId, value, onChange }: { categoryId: string; value: string; onChange: (v: string) => void }) {
  const { data: subs } = useSubcategories(categoryId || undefined);
  if (!categoryId) return null;
  return (
    <label className="block">
      <span className="mb-2 block text-[11px] uppercase tracking-[0.3em] text-muted-foreground">Subcategory</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="w-full border border-border bg-background px-4 py-3 text-sm outline-none">
        <option value="">— none —</option>
        {subs?.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
      </select>
    </label>
  );
}

function SubcategoriesAdmin() {
  const qc = useQueryClient();
  const { data: cats } = useCategories();
  const { data: subs } = useSubcategories();
  const [form, setForm] = useState({ name: "", description: "", category_id: "", sort_order: "0" });

  const add = async () => {
    if (!form.name.trim() || !form.category_id) return toast.error("Name & parent category required");
    const { error } = await supabase.from("subcategories").insert({
      name: form.name.trim(),
      slug: slugify(form.name),
      description: form.description || null,
      category_id: form.category_id,
      sort_order: Number(form.sort_order) || 0,
    });
    if (error) return toast.error(error.message);
    toast.success("Subcategory added");
    setForm({ name: "", description: "", category_id: "", sort_order: "0" });
    qc.invalidateQueries({ queryKey: ["subcategories"] });
  };

  const del = async (id: string) => {
    if (!confirm("Delete this subcategory?")) return;
    const { error } = await supabase.from("subcategories").delete().eq("id", id);
    if (error) return toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["subcategories"] });
  };

  return (
    <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
      <div className="border border-border p-6">
        <h2 className="mb-6 text-[11px] uppercase tracking-[0.3em] text-gold">New Subcategory</h2>
        <div className="space-y-4">
          <label className="block">
            <span className="mb-2 block text-[11px] uppercase tracking-[0.3em] text-muted-foreground">Parent Category</span>
            <select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })} className="w-full border border-border bg-background px-4 py-3 text-sm outline-none">
              <option value="">— select —</option>
              {cats?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <Input label="Name" v={form.name} on={(v) => setForm({ ...form, name: v })} />
          <Input label="Description" v={form.description} on={(v) => setForm({ ...form, description: v })} ta />
          <Input label="Sort order" v={form.sort_order} on={(v) => setForm({ ...form, sort_order: v })} type="number" />
          <button onClick={add} className="w-full border border-gold bg-gold px-6 py-3 text-[11px] uppercase tracking-[0.3em] text-background hover:bg-transparent hover:text-gold"><Plus size={14} className="mr-2 inline" /> Add Subcategory</button>
        </div>
      </div>
      <div>
        <h2 className="mb-6 text-[11px] uppercase tracking-[0.3em] text-gold">All Subcategories ({subs?.length ?? 0})</h2>
        <div className="space-y-3">
          {subs?.map((s) => (
            <div key={s.id} className="flex items-center gap-4 border border-border p-4">
              <div className="flex-1">
                <div className="font-display">{s.name}</div>
                <div className="text-xs text-muted-foreground">{s.categories?.name ?? "—"} · /{s.slug}</div>
              </div>
              <button onClick={() => del(s.id)} className="text-muted-foreground hover:text-destructive"><Trash2 size={16} /></button>
            </div>
          ))}
          {subs && subs.length === 0 && <p className="text-sm text-muted-foreground">No subcategories yet.</p>}
        </div>
      </div>
    </div>
  );
}
