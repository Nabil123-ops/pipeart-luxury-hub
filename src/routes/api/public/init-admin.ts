import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/init-admin")({
  server: {
    handlers: {
      POST: async () => {
        const email = process.env.ADMIN_INIT_EMAIL;
        const password = process.env.ADMIN_INIT_PASSWORD;
        if (!email || !password) {
          return new Response(JSON.stringify({ error: "missing env" }), { status: 400 });
        }
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

        // Try to find existing user
        const { data: list } = await supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 1000 });
        let user = list?.users?.find((u) => u.email?.toLowerCase() === email.toLowerCase());

        if (!user) {
          const { data, error } = await supabaseAdmin.auth.admin.createUser({
            email,
            password,
            email_confirm: true,
          });
          if (error) return new Response(JSON.stringify({ error: error.message }), { status: 500 });
          user = data.user!;
        }

        // Ensure admin role
        const { error: rErr } = await supabaseAdmin
          .from("user_roles")
          .upsert({ user_id: user.id, role: "admin" }, { onConflict: "user_id,role" });
        if (rErr) return new Response(JSON.stringify({ error: rErr.message }), { status: 500 });

        return Response.json({ ok: true, user_id: user.id });
      },
    },
  },
});
