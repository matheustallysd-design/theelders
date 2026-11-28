import { createFileRoute } from "@tanstack/react-router";
import { safeMediaName } from "@/lib/mediaUrl";

export const Route = createFileRoute("/api/public/media/$")({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        const name = safeMediaName(params._splat ?? "");
        if (!name) return new Response("Not found", { status: 404 });
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data, error } = await supabaseAdmin.storage.from("media").createSignedUrl(name, 60);
        if (error || !data?.signedUrl) return new Response("Not found", { status: 404 });
        const headers: Record<string, string> = {};
        const range = request.headers.get("range");
        if (range) headers["range"] = range;
        const up = await fetch(data.signedUrl, { headers });
        if (!up.ok && up.status !== 206) return new Response("Not found", { status: 404 });
        const out = new Headers();
        for (const h of ["content-type", "content-length", "content-range", "accept-ranges", "etag", "last-modified"]) {
          const v = up.headers.get(h); if (v) out.set(h, v);
        }
        out.set("accept-ranges", "bytes");
        out.set("cache-control", "public, max-age=86400");
        return new Response(up.body, { status: up.status, headers: out });
      },
    },
  },
});
