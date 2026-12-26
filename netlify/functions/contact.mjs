import { getStore } from "@netlify/blobs";

export const config = {
  path: "/api/contact",
  rateLimit: { windowSize: 60, windowLimit: 5, aggregateBy: ["ip"] },
};
export default async function contact(req) {
  const error = (status) => Response.json({ saved: false }, { status });
  if (req.method !== "POST") return error(405);
  if (!req.headers.get("content-type")?.startsWith("application/json"))
    return error(415);
  if (Number(req.headers.get("content-length")) > 24000) return error(413);
  const body = await req.json().catch(() => null);
  if (
    !body ||
    body.website ||
    !["Internship", "Freelance project"].includes(body.type)
  )
    return error(400);
  const record = { createdAt: new Date().toISOString(), type: body.type };
  for (const [key, min, max] of [
    ["name", 2, 90],
    ["email", 5, 254],
    ["message", 15, 3000],
    ["service", 0, 90],
    ["budget", 0, 60],
  ]) {
    const value = body[key] ?? "";
    if (
      typeof value !== "string" ||
      value.trim().length < min ||
      value.length > max
    )
      return error(400);
    record[key] = value.trim();
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(record.email)) return error(400);
  try {
    const store = getStore({
      name: "portfolio-inquiries",
      consistency: "strong",
    });
    const key = record.createdAt.slice(0, 10) + "/" + crypto.randomUUID();
    await store.setJSON(key, record);
    const saved = await store.get(key, { type: "json" });
    if (saved?.message !== record.message || saved.email !== record.email)
      return error(503);
    return Response.json({ saved: true }, { status: 201 });
  } catch {
    return error(503);
  }
}
