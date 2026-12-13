export default async (req) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  const clientId = Netlify.env.get("PLAID_CLIENT_ID");
  const secret = Netlify.env.get("PLAID_SECRET");

  if (!clientId || !secret) {
    return Response.json({
      error: "Plaid keys not configured",
      message: "Add PLAID_CLIENT_ID and PLAID_SECRET in Netlify environment variables (sandbox keys).",
      sandbox: true,
    }, { status: 400 });
  }

  try {
    const res = await fetch("https://sandbox.plaid.com/link/token/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        client_id: clientId,
        secret: secret,
        client_name: "Peak Bank",
        country_codes: ["US"],
        language: "en",
        user: { client_user_id: "demo-user-" + Date.now() },
        products: ["auth", "transactions"],
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      return Response.json({ error: data.error_message || "Plaid error" }, { status: 400 });
    }

    return Response.json({ link_token: data.link_token });
  } catch (err) {
    return Response.json({ error: "Failed to create link token" }, { status: 500 });
  }
};

export const config = {
  path: "/api/plaid/create-link-token",
};
