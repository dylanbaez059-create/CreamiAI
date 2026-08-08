import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const reportStatuses = ["open", "reviewing", "resolved", "dismissed"] as const;
const recipeModerationStatuses = ["pending_review", "approved", "rejected"] as const;

type ReportStatus = typeof reportStatuses[number];
type RecipeModerationStatus = typeof recipeModerationStatuses[number];
type ReviewRequest = {
  reportId?: string;
  status?: ReportStatus;
  reviewerNote?: string;
  recipeId?: string;
  recipeModerationStatus?: RecipeModerationStatus;
};

serve(async (request) => {
  const headers = responseHeaders(request);
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers });
  }

  if (request.method !== "GET" && request.method !== "POST") {
    return Response.json({ error: "Method not allowed" }, { status: 405, headers });
  }

  if (!verifyModerationRequest(request)) {
    return Response.json({ error: "Invalid moderation authorization" }, { status: 401, headers });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceRoleKey) {
    return Response.json({ error: "Moderation service is not configured" }, { status: 500, headers });
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false }
  });

  if (request.method === "GET") {
    return listReports(request, adminClient, headers);
  }

  return reviewReport(request, adminClient, headers);
});

async function listReports(
  request: Request,
  adminClient: ReturnType<typeof createClient>,
  headers: Record<string, string>
) {
  const url = new URL(request.url);
  const requestedStatus = url.searchParams.get("status") ?? "open";
  if (requestedStatus !== "all" && !isReportStatus(requestedStatus)) {
    return Response.json({ error: "Invalid report status" }, { status: 400, headers });
  }

  const rawLimit = Number(url.searchParams.get("limit") ?? "50");
  const limit = Number.isInteger(rawLimit) ? Math.min(Math.max(rawLimit, 1), 100) : 50;
  let query = adminClient
    .from("content_reports")
    .select("id, content_type, content_id, recipe_id, reason, note, status, reviewer_note, created_at, reviewed_at")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (requestedStatus !== "all") {
    query = query.eq("status", requestedStatus);
  }

  const { data, error } = await query;
  if (error) {
    return Response.json({ error: "Could not load content reports" }, { status: 500, headers });
  }

  return Response.json({ reports: data ?? [], count: data?.length ?? 0 }, { headers });
}

async function reviewReport(
  request: Request,
  adminClient: ReturnType<typeof createClient>,
  headers: Record<string, string>
) {
  const parsed = await parseJson(request);
  if (!parsed.ok) {
    return Response.json({ error: parsed.error }, { status: 400, headers });
  }

  const input = parsed.value;
  if (!input.reportId || !isUuid(input.reportId) || !input.status || !isReportStatus(input.status)) {
    return Response.json({ error: "A valid reportId and status are required" }, { status: 400, headers });
  }
  if (input.reviewerNote !== undefined && (typeof input.reviewerNote !== "string" || input.reviewerNote.length > 1000)) {
    return Response.json({ error: "reviewerNote must be at most 1000 characters" }, { status: 400, headers });
  }
  if (input.recipeModerationStatus && !isRecipeModerationStatus(input.recipeModerationStatus)) {
    return Response.json({ error: "Invalid recipe moderation status" }, { status: 400, headers });
  }
  if (input.recipeModerationStatus && (!input.recipeId || !isUuid(input.recipeId))) {
    return Response.json({ error: "A valid recipeId is required when moderating a recipe" }, { status: 400, headers });
  }

  if (input.recipeModerationStatus && input.recipeId) {
    const { error: recipeError } = await adminClient
      .from("recipes")
      .update({ moderation_status: input.recipeModerationStatus, updated_at: new Date().toISOString() })
      .eq("id", input.recipeId);
    if (recipeError) {
      return Response.json({ error: "Could not update recipe moderation status" }, { status: 500, headers });
    }
  }

  const reviewedAt = input.status === "open" ? null : new Date().toISOString();
  const { data, error } = await adminClient
    .from("content_reports")
    .update({
      status: input.status,
      reviewer_note: input.reviewerNote?.trim() || null,
      reviewed_at: reviewedAt
    })
    .eq("id", input.reportId)
    .select("id, content_type, content_id, recipe_id, reason, status, reviewer_note, created_at, reviewed_at")
    .maybeSingle();

  if (error) {
    return Response.json({ error: "Could not update content report" }, { status: 500, headers });
  }
  if (!data) {
    return Response.json({ error: "Content report not found" }, { status: 404, headers });
  }

  return Response.json({ report: data }, { headers });
}

async function parseJson(request: Request): Promise<{ ok: true; value: ReviewRequest } | { ok: false; error: string }> {
  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (contentLength > 4096) {
    return { ok: false, error: "Request body is too large" };
  }

  try {
    const value = await request.json();
    if (!value || typeof value !== "object" || Array.isArray(value)) {
      return { ok: false, error: "Request body must be a JSON object" };
    }
    return { ok: true, value: value as ReviewRequest };
  } catch {
    return { ok: false, error: "Request body must be valid JSON" };
  }
}

function verifyModerationRequest(request: Request) {
  const expectedToken = Deno.env.get("MODERATION_ADMIN_TOKEN")?.trim();
  const authorization = request.headers.get("authorization")?.trim();
  if (!expectedToken || !authorization?.startsWith("Bearer ")) {
    return false;
  }
  return timingSafeEqual(authorization.slice("Bearer ".length), expectedToken);
}

function responseHeaders(request: Request) {
  const allowedOrigin = Deno.env.get("MODERATION_ADMIN_ORIGIN")?.trim();
  const requestOrigin = request.headers.get("origin");
  return {
    ...(allowedOrigin && requestOrigin === allowedOrigin ? { "Access-Control-Allow-Origin": allowedOrigin } : {}),
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff"
  };
}

function isReportStatus(value: string): value is ReportStatus {
  return reportStatuses.includes(value as ReportStatus);
}

function isRecipeModerationStatus(value: string): value is RecipeModerationStatus {
  return recipeModerationStatuses.includes(value as RecipeModerationStatus);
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

  for (let index = 0; index < maxLength; index += 1) {
    difference |= (leftBytes[index] ?? 0) ^ (rightBytes[index] ?? 0);
  }
  return difference === 0;
}
