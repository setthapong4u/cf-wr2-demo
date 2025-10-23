export default {
  async fetch(request, env) {
    try {
      const url = new URL(request.url);

     
      if (url.pathname === "/" || url.pathname === "") {
        return new Response(" ", {
          headers: { "content-type": "text/html; charset=utf-8" },
        });
      }

   
      if (url.pathname.startsWith("/secure")) {
        const email = request.headers.get("Cf-Access-Authenticated-User-Email");
        if (!email) return new Response("Unauthorized", { status: 401 });
      }

    
      if (url.pathname === "/secure" || url.pathname === "/secure/") {
        return secureHome(request);
      }

     
      if (url.pathname === "/secure/US") return serveFlag("US", env);
      if (url.pathname === "/secure/TH") return serveFlag("TH", env);

      return new Response("Not found", { status: 404 });
    } catch (err) {
      console.error("Worker error:", err);
      return new Response("Internal error", { status: 500 });
    }
  },
};

function html(content) {
  return new Response(
    `<!doctype html><meta charset="utf-8">
     <body style="font-family:system-ui;margin:2rem">${content}</body>`,
    { headers: { "content-type": "text/html; charset=utf-8" } }
  );
}

async function secureHome(request) {
  const email =
    request.headers.get("Cf-Access-Authenticated-User-Email") ||
    "unknown@example.com";
  const country = (request.cf?.country || "ZZ").toUpperCase();
  const ts = new Date().toISOString();

  return html(`
    <h1>Private Area</h1>
    <p>${email} authenticated at ${ts} from ${country}</p>
    <p><a href="/secure/US"> US</a> | <a href="/secure/TH"> TH</a></p>
  `);
}

async function serveFlag(code, env) {
  if (!env?.FLAGS)
    return new Response("Storage not available", { status: 500 });

  const key = `${code}.svg`;
  const obj = await env.FLAGS.get(key);
  if (!obj) return new Response(`Flag not found: ${key}`, { status: 404 });

  return new Response(obj.body, {
    headers: {
      "content-type": "image/svg+xml",
      "cache-control": "public, max-age=3600",
    },
  });
}
