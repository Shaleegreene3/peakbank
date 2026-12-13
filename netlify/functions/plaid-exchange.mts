import { getStore } from "@netlify/blobs";

export default async (req) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  const clientId = Netlify.env.get("PLAID_CLIENT_ID");
  const secret = Netlify.env.get("PLAID_SECRET");

  if (!clientId || !secret) {
    return Response.json({ error: "Plaid keys not configured" }, { status: 400 });
  }

  const { public_token } = await req.json();
  if (!public_token) {
    return Response.json({ error: "public_token required" }, { status: 400 });
  }

  try {
    const exchangeRes = await fetch("https://sandbox.plaid.com/item/public_token/exchange", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        client_id: clientId,
        secret: secret,
        public_token,
      }),
    });

    const exchangeData = await exchangeRes.json();
    if (!exchangeRes.ok) {
      return Response.json({ error: exchangeData.error_message || "Exchange failed" }, { status: 400 });
    }

    const accessToken = exchangeData.access_token;

    // Store access token (demo only — in production use a secure DB)
    const store = getStore("plaid-tokens");
    await store.setJSON(exchangeData.item_id, { access_token: accessToken, created: Date.now() });

    // Fetch accounts
    const accountsRes = await fetch("https://sandbox.plaid.com/accounts/get", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        client_id: clientId,
        secret: secret,
        access_token: accessToken,
      }),
    });

    const accountsData = await accountsRes.json();

    return Response.json({
      success: true,
      item_id: exchangeData.item_id,
      accounts: accountsData.accounts || [],
    });
  } catch (err) {
    return Response.json({ error: "Exchange failed" }, { status: 500 });
  }
};

export const config = {
  path: "/api/plaid/exchange",
};
