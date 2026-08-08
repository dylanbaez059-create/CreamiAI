import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

type PremiumAdminRequest = {
  userId?: string;
  action?: "grant" | "revoke";
  expiresAt?: string | null;
};

serve(async (request) => {
  const headers = responseHeaders(request);
  if (request.method === "OPTIONS") return new Response("ok", { headers });
  if (request.method !== "POST") return Response.json({ error: "Method not allowed" }, { status: 405, headers });
  if (!verifyAdminRequest(request)) return Response.json({ error: "Invalid admin authorization" }, { status: 401, headers });

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceRoleKey) return Response.json({ error: "Premium administration is not configured" }, { status: 500, headers });

  const parsed = await parseJson(request);
  if (!parsed.ok) return Response.json({ error: parsed.error }, { status: 400, headers });
  const { userId, action, expiresAt } = parsed.value;
  if (!userId || !isUuid(userId) || (action !== "grant" && action !== "revoke")) {
    return Response.json({ error: "A valid userId and action are required" }, { status: 400, headers });
  }
  if (expiresAt !== undefined && expiresAt !== null && !Number.isFinite(Date.parse(expiresAt))) {
    return Response.json({ error: "expiresAt must be an ISO date or null" }, { status: 400, headers });
  }

  const client = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const granted = action === "grant";
  const { data, error } = await client.from("profiles").update({
    premium: granted,
    premium_source: granted ? "complimentary" : "revoked",
    premium_expires_at: granted ? expiresAt ?? null : null,
    updated_at: new Date().toISOString()
  }).eq("id", userId).select("id, premium, premium_source, premium_expires_at").maybeSingle();

  if (error) return Response.json({ error: "Could not update Premium entitlement" }, { status: 500, headers });
  if (!data) return Response.json({ error: "User profile not found" }, { status: 404, headers });
  return Response.json({ profile: data }, { headers });
});

async function parseJson(request: Request): Promise<{ ok: true; value: PremiumAdminRequest } | { ok: false; error: string }> {
  if (Number(request.headers.get("content-length") ?? "0") > 4096) return { ok: false, error: "Request body is too large" };
  try {
    const value = await request.json();
    if (!value || typeof value !== "object" || Array.isArray(value)) return { ok: false, error: "Request body must be a JSON object" };
    return { ok: true, value: value as PremiumAdminRequest };
  } catch {
    return { ok: false, error: "Request body must be valid JSON" };
  }
}

function verifyAdminRequest(request: Request) {
  const expected = Deno.env.get("PREMIUM_ADMIN_TOKEN")?.trim();
  const authorization = request.headers.get("authorization")?.trim();
  return Boolean(expected && authorization?.startsWith("Bearer ") && timingSafeEqual(authorization.slice(7), expected));
}

function responseHeaders(request: Request) {
  const allowedOrigin = Deno.env.get("PREMIUM_ADMIN_ORIGIN")?.trim();
  const origin = request.headers.get("origin");
  return {
    ...(allowedOrigin && origin === allowedOrigin ? { "Access-Control-Allow-Origin": allowedOrigin } : {}),
    "Access-Control-Allow-Headers": "authorization, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff"
  };
}

function isUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

function timingSafeEqual(left: string, right: string) {
  const encoder = new TextEncoder();
  const leftBytes = encoder.encode(left);
  const rightBytes = encoder.encode(right);
  const maxLength = Math.max(leftBytes.length, rightBytes.length);
  let difference = leftBytes.length ^ rightBytes.length;
  for (let index = 0; index < maxLength; index += 1) difference |= (leftBytes[index] ?? 0) ^ (rightBytes[index] ?? 0);
  return difference === 0;
}
