import { createFileRoute } from "@tanstack/react-router";

// Serves a catalog photo only while its model is marked available, checked on every request.
export const Route = createFileRoute("/api/public/catalog-image")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const path = new URL(request.url).searchParams.get("path") ?? "";
        if (!/^[\w-]+\.(jpe?g|png|webp)$/i.test(path)) return new Response("Not found", { status: 404 });
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data: model } = await supabaseAdmin
          .from("catalog_models").select("id").eq("available", true).contains("images", [path]).limit(1).maybeSingle();
        if (!model) return new Response("Not found", { status: 404 });
        const { data: file, error } = await supabaseAdmin.storage.from("catalog").download(path);
        if (error || !file) return new Response("Not found", { status: 404 });
        return new Response(file, {
          headers: { "content-type": file.type || "image/jpeg", "cache-control": "no-store" },
        });
      },
    },
  },
});
