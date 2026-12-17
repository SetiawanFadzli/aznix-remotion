// Cloudflare Worker + KV (Gratis 100.000 request/hari, tanpa kartu kredit)
// Binding KV Namespace di Cloudflare Worker: DEVICE_LIMITS

const MAX_RENDERS = 2;
const EXPIRY_MS = new Date("2026-12-16T00:00:00+07:00").getTime();

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    if (request.method !== "POST") {
      return Response.json({ error: "Method not allowed" }, { status: 405, headers: CORS_HEADERS });
    }

    try {
      if (Date.now() >= EXPIRY_MS) {
        return Response.json(
          { allowed: false, expired: true, error: "Masa aktif render telah berakhir." },
          { status: 403, headers: CORS_HEADERS }
        );
      }

      const body = await request.json();
      const deviceId = String(body.deviceId || "").trim();
      const action = body.action === "consume" ? "consume" : "check";

      if (!deviceId || deviceId.length < 4) {
        return Response.json({ allowed: false, error: "Invalid deviceId" }, { status: 400, headers: CORS_HEADERS });
      }

      const key = `dev:${deviceId}`;
      const raw = await env.DEVICE_LIMITS.get(key);
      let count = raw ? parseInt(raw, 10) || 0 : 0;

      if (action === "check") {
        return Response.json(
          { allowed: count < MAX_RENDERS, count, remaining: Math.max(0, MAX_RENDERS - count) },
          { headers: CORS_HEADERS }
        );
      }

      if (count >= MAX_RENDERS) {
        return Response.json(
          { allowed: false, count, remaining: 0 },
          { status: 403, headers: CORS_HEADERS }
        );
      }

      count += 1;
      await env.DEVICE_LIMITS.put(key, String(count));

      return Response.json(
        { allowed: count < MAX_RENDERS, count, remaining: Math.max(0, MAX_RENDERS - count) },
        { headers: CORS_HEADERS }
      );
    } catch (err) {
      return Response.json({ error: err.message || "Bad request" }, { status: 400, headers: CORS_HEADERS });
    }
  },
};
