#!/bin/sh
# Builds the app with OpenNext and packages it in the layout Cloudflare Pages expects.
set -e
npx opennextjs-cloudflare build -c wrangler.worker.jsonc
npx wrangler deploy -c wrangler.worker.jsonc --dry-run --outdir .open-next/bundle

out=.open-next/assets/_worker.js
mkdir -p "$out"
cp -R .open-next/bundle/. "$out"/
rm -f "$out"/*.map "$out"/README.md
mv "$out/worker.js" "$out/app.js"
cat > "$out/index.js" <<'JS'
import app from "./app.js";

export default {
  async fetch(request, env, ctx) {
    // Never hand out the server code.
    if (new URL(request.url).pathname.startsWith("/_worker.js")) {
      return new Response("Not found", { status: 404 });
    }
    // Serve static files (CSS, JS, images) first; everything else goes to Next.js.
    if (request.method === "GET" || request.method === "HEAD") {
      const asset = await env.ASSETS.fetch(request.clone());
      if (asset.status !== 404) return asset;
    }
    return app.fetch(request, env, ctx);
  },
};
JS
