// Netlify Edge Function (Deno runtime)
const UPSTREAM_BASE = "https://nurfellabeauty.yezza.store";

export default async (request) => {
  const url = new URL(request.url);
  const upstream = new URL(url.pathname + url.search, UPSTREAM_BASE);

  // spoof header supaya Yezza treat macam datang direct
  const headers = new Headers(request.headers);
  headers.set("host", new URL(UPSTREAM_BASE).host);
  headers.set("origin", UPSTREAM_BASE);
  headers.set("referer", UPSTREAM_BASE + "/");

  const resp = await fetch(upstream, {
    method: request.method,
    headers,
    body: (request.method === "GET" || request.method === "HEAD")
      ? undefined
      : await request.arrayBuffer(),
    redirect: "manual"
  });

  // kekalkan domain kau bila ada redirect
  const out = new Headers(resp.headers);
  const loc = out.get("location");
  if (loc) {
    const fixed = new URL(loc, UPSTREAM_BASE);
    fixed.protocol = url.protocol;
    fixed.host = url.host;
    out.set("location", fixed.toString());
  }

  // longgarkan sekatan biasa
  out.delete("content-security-policy");
  out.delete("x-frame-options");

  return new Response(resp.body, { status: resp.status, headers: out });
};