import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

type RevenueCatPayload = {
  api_version?: string;
  event?: RevenueCatEvent;
};

type RevenueCatEvent = {
  id?: string;
  type?: string;
  app_user_id?: string;
  aliases?: string[];
  entitlement_id?: string | null;
  entitlement_ids?: string[] | null;
  product_id?: string | null;
  store?: string | null;
  environment?: string | null;
  transaction_id?: string | null;
  original_transaction_id?: string | null;
  event_timestamp_ms?: number | null;
  expiration_at_ms?: number | null;
  cancellation_reason?: string | null;
};

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-revenuecat-webhook-signature",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "X-Content-Type-Options": "nosniff"
};
const premiumEntitlementId = "premium";
const signatureToleranceSeconds = 300;

serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (request.method !== "POST") {
    return Response.json({ error: "Method not allowed" }, { status: 405, headers: corsHeaders });
  }

  const body = await request.text();
  const verified = await verifyRevenueCatRequest(request, body);
  if (!verified.ok) {
    return Response.json({ error: verified.error }, { status: verified.status, headers: corsHeaders });
  }

  const parsed = parseWebhookPayload(body);
  if (!parsed.ok) {
    return Response.json({ error: parsed.error }, { status: 400, headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceRoleKey) {
    return Response.json({ error: "Supabase service credentials are not configured" }, { status: 500, headers: corsHeaders });
  }

  const event = parsed.value.event;
  const appUserId = event.app_user_id?.trim();
  if (!appUserId) {
    return Response.json({ error: "RevenueCat app_user_id is required" }, { status: 400, headers: corsHeaders });
  }

  const premiumActive = isPremiumActive(event);
  const expirationAt = dateFromMs(event.expiration_at_ms);
  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
  const profileId = await findProfileId(supabase, appUserId);

  const { error: eventError } = await supabase.from("subscription_events").upsert({
    id: event.id ?? `${appUserId}-${event.type ?? "event"}-${event.event_timestamp_ms ?? Date.now()}`,
    profile_id: profileId,
    app_user_id: appUserId,
    event_type: String(event.type ?? "UNKNOWN").slice(0, 80),
    entitlement_ids: getEntitlementIds(event),
    product_id: event.product_id,
    store: event.store,
    environment: event.environment,
    transaction_id: event.transaction_id,
    original_transaction_id: event.original_transaction_id,
    event_timestamp: dateFromMs(event.event_timestamp_ms),
    expiration_at: expirationAt,
    premium_active: premiumActive,
    raw_event: parsed.value
  });

  if (eventError) {
    return Response.json({ error: "Could not store subscription event" }, { status: 500, headers: corsHeaders });
  }

  if (profileId) {
    const { error: profileError } = await supabase
      .from("profiles")
      .update({
        premium: premiumActive,
        premium_expires_at: expirationAt,
        premium_source: "revenuecat",
        updated_at: new Date().toISOString()
      })
      .eq("id", profileId);

    if (profileError) {
      return Response.json({ error: "Could not update Premium profile state" }, { status: 500, headers: corsHeaders });
    }
  }

  return Response.json({ received: true, premiumActive, profileLinked: Boolean(profileId) }, { headers: corsHeaders });
});

async function verifyRevenueCatRequest(request: Request, rawBody: string): Promise<{ ok: true } | { ok: false; status: number; error: string }> {
  const expectedAuthorization = Deno.env.get("REVENUECAT_WEBHOOK_AUTHORIZATION");
  const signingSecret = Deno.env.get("REVENUECAT_WEBHOOK_SIGNING_SECRET");

  if (!expectedAuthorization && !signingSecret) {
    return { ok: false, status: 500, error: "RevenueCat webhook verification is not configured" };
  }

  if (expectedAuthorization && request.headers.get("authorization") !== expectedAuthorization) {
    return { ok: false, status: 401, error: "Invalid RevenueCat authorization header" };
  }

  if (signingSecret) {
    const signature = request.headers.get("x-revenuecat-webhook-signature");
    if (!signature || !(await verifyHmacSignature(rawBody, signature, signingSecret))) {
      return { ok: false, status: 401, error: "Invalid RevenueCat webhook signature" };
    }
  }

  return { ok: true };
}

function parseWebhookPayload(rawBody: string): { ok: true; value: RevenueCatPayload & { event: RevenueCatEvent } } | { ok: false; error: string } {
  try {
    const value = JSON.parse(rawBody) as RevenueCatPayload;
    if (!value.event || typeof value.event !== "object") {
      return { ok: false, error: "RevenueCat event is required" };
    }
    return { ok: true, value: value as RevenueCatPayload & { event: RevenueCatEvent } };
  } catch {
    return { ok: false, error: "Request body must be valid RevenueCat JSON" };
  }
}

function isPremiumActive(event: RevenueCatEvent) {
  const entitlementIds = getEntitlementIds(event);
  if (!entitlementIds.includes(premiumEntitlementId)) {
    return false;
  }

  const type = String(event.type ?? "").toUpperCase();
  if (type === "EXPIRATION" || type === "TRANSFER") {
    return false;
  }
  if (type === "CANCELLATION" && event.cancellation_reason === "CUSTOMER_SUPPORT") {
    return false;
  }

  const expirationAt = event.expiration_at_ms ? new Date(event.expiration_at_ms).getTime() : undefined;
  if (expirationAt && expirationAt < Date.now()) {
    return false;
  }

  return true;
}

function getEntitlementIds(event: RevenueCatEvent) {
  const ids = Array.isArray(event.entitlement_ids) ? event.entitlement_ids : [];
  if (event.entitlement_id) {
    ids.push(event.entitlement_id);
  }
  return Array.from(new Set(ids.map((id) => String(id).trim()).filter(Boolean))).slice(0, 20);
}

function dateFromMs(value?: number | null) {
  return Number.isFinite(value) && value ? new Date(value).toISOString() : null;
}

function isUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

async function findProfileId(supabase: ReturnType<typeof createClient>, appUserId: string) {
  if (!isUuid(appUserId)) {
    return null;
  }

  const { data, error } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", appUserId)
    .maybeSingle();

  if (error) {
    throw new Error("Could not resolve RevenueCat profile");
  }

  return data?.id ?? null;
}

async function verifyHmacSignature(rawBody: string, signatureHeader: string, secret: string) {
  const parts = Object.fromEntries(signatureHeader.split(",").map((part) => {
    const [key, value] = part.split("=", 2);
    return [key?.trim(), value?.trim()];
  }));
  const timestamp = parts.t;
  const expected = parts.v1;
  if (!timestamp || !expected || !/^\d+$/.test(timestamp)) {
    return false;
  }

  const age = Math.abs(Date.now() / 1000 - Number(timestamp));
  if (age > signatureToleranceSeconds) {
    return false;
  }

  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const payload = `${timestamp}.${rawBody}`;
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload));
  return timingSafeEqual(hex(signature), expected);
}

function hex(buffer: ArrayBuffer) {
  return Array.from(new Uint8Array(buffer)).map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

function timingSafeEqual(left: string, right: string) {
  if (left.length !== right.length) {
    return false;
  }

  let diff = 0;
  for (let index = 0; index < left.length; index += 1) {
    diff |= left.charCodeAt(index) ^ right.charCodeAt(index);
  }
  return diff === 0;
}
