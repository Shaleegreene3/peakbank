import { getStore } from "@netlify/blobs";

const store = getStore("applications");

export default async (req) => {
  const method = req.method;

  if (method === "GET") {
    const { blobs } = await store.list();
    const apps = [];
    for (const blob of blobs) {
      const data = await store.get(blob.key, { type: "json" });
      if (data) apps.push(data);
    }
    return Response.json({ applications: apps.sort((a, b) => b.id - a.id) });
  }

  if (method === "POST") {
    const body = await req.json();
    const id = Date.now();
    const app = {
      id,
      type: body.type,
      name: body.name,
      email: body.email,
      status: "pending",
      submitted: new Date().toISOString(),
    };
    await store.setJSON(String(id), app);
    return Response.json({ success: true, application: app });
  }

  if (method === "PATCH") {
    const body = await req.json();
    const existing = await store.get(String(body.id), { type: "json" });
    if (!existing) return Response.json({ error: "Not found" }, { status: 404 });

    const updated = { ...existing, status: body.status, accountNumber: body.accountNumber || null };
    await store.setJSON(String(body.id), updated);
    return Response.json({ success: true, application: updated });
  }

  return new Response("Method not allowed", { status: 405 });
};

export const config = {
  path: "/api/applications",
};
