// Polar calls this when someone has paid (order.paid) or got their money back (order.refunded).
// It keeps the orders table in supabase/setup.sql, which is what unlocks the older puzzles.
// Polar isn't signed in, so this function needs "Verify JWT" off. The signature below is what proves it's Polar.
// Secrets, set in Supabase's dashboard and never in this repo:
//   POLAR_WEBHOOK_SECRET  from the webhook's page in Polar, starts with whsec_
//   POLAR_PRODUCT         the product's id

const MAX_AGE = 5 * 60;   // seconds. Older calls are refused, so a copied one can't be sent again
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

// Standard Webhooks: HMAC-SHA256 over "id.time.body". The header can hold several signatures, one good one is enough
async function isFromPolar(headers, body) {
  const id = headers.get("webhook-id");
  const time = headers.get("webhook-timestamp");
  if (!id || !time || !(Math.abs(Date.now() / 1000 - Number(time)) < MAX_AGE)) return false;
  const secret = Deno.env.get("POLAR_WEBHOOK_SECRET").replace(/^whsec_/, "");
  const bytes = (text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey("raw", bytes(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
  const signed = new TextEncoder().encode(`${id}.${time}.${body}`);
  for (const part of (headers.get("webhook-signature") ?? "").split(" ")) {
    const [version, signature] = part.split(",");
    if (version !== "v1" || !signature) continue;
    try {
      if (await crypto.subtle.verify("HMAC", key, bytes(signature), signed)) return true;
    } catch {}   // not base64: not Polar
  }
  return false;
}

function database(path, options) {
  return fetch(Deno.env.get("SUPABASE_URL") + "/rest/v1/" + path, {
    ...options,
    headers: {
      apikey: JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS"))["default"],
      "Content-Type": "application/json",
      ...options.headers,
    },
  });
}

Deno.serve(async (request) => {
  const body = await request.text();
  if (!(await isFromPolar(request.headers, body))) return new Response("Wrong signature", { status: 403 });
  const { type, data } = JSON.parse(body);
  const done = new Response("ok", { status: 202 });
  if (data?.product_id !== Deno.env.get("POLAR_PRODUCT")) return done;

  let response;
  if (type === "order.paid") {
    if (!UUID.test(data.metadata?.user_id ?? "")) {
      console.error("Paid, but by whom? Order", data.id);
      return done;
    }
    // Polar may tell us twice: the second time changes nothing
    response = await database("orders?on_conflict=order_id", {
      method: "POST",
      headers: { Prefer: "resolution=ignore-duplicates" },
      body: JSON.stringify({ order_id: data.id, user_id: data.metadata.user_id }),
    });
  } else if (type === "order.refunded" && data.status === "refunded") {   // not for a part of the money
    response = await database("orders?order_id=eq." + encodeURIComponent(data.id), { method: "DELETE" });
  } else return done;

  if (response.ok) return done;
  const error = await response.text();
  console.error("Couldn't save order", data.id, response.status, error);
  if (error.includes("23503")) return done;   // the account was deleted meanwhile: trying again won't help
  return new Response("Try again", { status: 500 });
});
