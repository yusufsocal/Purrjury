// "Unlock" on the site calls this. It asks Polar for a payment page for the signed-in player and answers with its address.
// Runs on Supabase. Its secrets are set in Supabase's dashboard and must never be in this repo:
//   POLAR_TOKEN    Polar's access token (only needs checkouts:write)
//   POLAR_PRODUCT  the product's id
//   POLAR_API      https://sandbox-api.polar.sh while testing, https://api.polar.sh for real money

const SITES = ["https://purrjury.com", "http://localhost:8123"];   // the pages that may call this
const MIN_CENTS = 200;
const MAX_CENTS = 50000;

Deno.serve(async (request) => {
  const origin = request.headers.get("origin") ?? "";
  const site = SITES.includes(origin) ? origin : SITES[0];
  const headers = {
    "Access-Control-Allow-Origin": site,
    "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
    "Vary": "Origin",
  };
  const answer = (body, status = 200) => Response.json(body, { status, headers });
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (request.method !== "POST") return answer({ error: "POST only" }, 405);

  // who is asking? Supabase checks the sign-in, so nobody can pay in someone else's name
  const who = await fetch(Deno.env.get("SUPABASE_URL") + "/auth/v1/user", {
    headers: {
      apikey: JSON.parse(Deno.env.get("SUPABASE_PUBLISHABLE_KEYS"))["default"],
      Authorization: request.headers.get("authorization") ?? "",
    },
  });
  if (!who.ok) return answer({ error: "Sign in first" }, 401);
  const user = await who.json();

  const { amount } = (await request.json().catch(() => null)) ?? {};
  if (!Number.isInteger(amount) || amount < MIN_CENTS || amount > MAX_CENTS) return answer({ error: "Bad amount" }, 400);

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim();
  const response = await fetch(Deno.env.get("POLAR_API") + "/v1/checkouts/", {
    method: "POST",
    headers: {
      "Authorization": "Bearer " + Deno.env.get("POLAR_TOKEN"),
      "Polar-Version": "2026-10",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      products: [Deno.env.get("POLAR_PRODUCT")],
      amount,   // cents, already filled in on Polar's page
      currency: "usd",   // the popup is in dollars. The product has a euro price too, only because Polar wants one
      // Copied onto the order, and how polar-webhook knows who paid. (Not external_customer_id:
      // Polar ignores that one when the buyer's email already belongs to another customer.)
      metadata: { user_id: user.id },
      ...(ip ? { customer_ip_address: ip } : {}),   // for the right tax and country
      success_url: site + "/?paid",
      return_url: site + "/",
    }),
  });
  if (!response.ok) {
    console.error("Polar said no:", response.status, await response.text());
    return answer({ error: "Couldn't open the payment page" }, 502);
  }
  return answer({ url: (await response.json()).url });
});
