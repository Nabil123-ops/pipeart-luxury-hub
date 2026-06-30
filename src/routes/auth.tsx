import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title: "Admin — Pipeart" }] }),
  component: AuthPage,
});

function AuthPage() {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { if (data.session) nav({ to: "/admin" }); });
  }, [nav]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Welcome back");
    nav({ to: "/admin" });
  };

  return (
    <div className="mx-auto max-w-md px-6 py-32">
      <div className="text-center">
        <span className="text-[11px] uppercase tracking-[0.4em] text-gold">Atelier</span>
        <h1 className="mt-3 font-display text-4xl">Admin Sign-in</h1>
      </div>
      <form onSubmit={onSubmit} className="mt-12 space-y-6">
        <label className="block">
          <span className="mb-2 block text-[11px] uppercase tracking-[0.3em] text-muted-foreground">Email</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full border border-border bg-transparent px-4 py-3 outline-none focus:border-gold" />
        </label>
        <label className="block">
          <span className="mb-2 block text-[11px] uppercase tracking-[0.3em] text-muted-foreground">Password</span>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full border border-border bg-transparent px-4 py-3 outline-none focus:border-gold" />
        </label>
        <button disabled={loading} className="w-full border border-gold bg-gold px-8 py-4 text-[11px] uppercase tracking-[0.35em] text-background hover:bg-transparent hover:text-gold disabled:opacity-50">
          {loading ? "Signing in..." : "Enter"}
        </button>
      </form>
    </div>
  );
}
