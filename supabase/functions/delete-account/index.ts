import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "X-Content-Type-Options": "nosniff"
};

serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (request.method !== "POST") {
    return Response.json({ error: "Method not allowed" }, { status: 405, headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  if (!supabaseUrl || !serviceRoleKey || !anonKey) {
    return Response.json({ error: "Supabase deletion service is not configured" }, { status: 500, headers: corsHeaders });
  }

  const authorization = request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) {
    return Response.json({ error: "Authorization bearer token is required" }, { status: 401, headers: corsHeaders });
  }

  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false }
  });
  const { data: userData, error: userError } = await userClient.auth.getUser();
  if (userError || !userData.user) {
    return Response.json({ error: "Invalid or expired session" }, { status: 401, headers: corsHeaders });
  }

  const userId = userData.user.id;
  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false }
  });

  let deletedTables: string[];
  let anonymized: string[];
  try {
    anonymized = await anonymizeUserContent(adminClient, userId);
    deletedTables = await deleteUserRows(adminClient, userId);
  } catch {
    return Response.json({ error: "Could not delete account data" }, { status: 500, headers: corsHeaders });
  }
  const { error: authDeleteError } = await adminClient.auth.admin.deleteUser(userId);
  if (authDeleteError) {
    return Response.json({ error: "Could not delete auth user" }, { status: 500, headers: corsHeaders });
  }

  return Response.json({
    deleted: true,
    userId,
    deletedTables,
    anonymized
  }, { headers: corsHeaders });
});

async function deleteUserRows(adminClient: ReturnType<typeof createClient>, userId: string) {
  const tables = [
    ["subscription_events", "profile_id"],
    ["ai_generations", "user_id"],
    ["grocery_items", "user_id"],
    ["fridge_items", "user_id"],
    ["follows", "follower_id"],
    ["saved_recipes", "user_id"],
    ["content_reports", "reporter_id"],
    ["recipe_ratings", "user_id"],
    ["recipe_comments", "user_id"],
    ["profiles", "id"]
  ] as const;
  const deleted: string[] = [];

  for (const [table, column] of tables) {
    const { error } = await adminClient.from(table).delete().eq(column, userId);
    if (error) {
      throw new Error(`Could not delete ${table}`);
    }
    deleted.push(table);
  }

  return deleted;
}

async function anonymizeUserContent(adminClient: ReturnType<typeof createClient>, userId: string) {
  const { error } = await adminClient
    .from("recipes")
    .update({
      creator_id: null,
      creator_name: "Deleted CreamiAI user",
      moderation_status: "pending_review",
      updated_at: new Date().toISOString()
    })
    .eq("creator_id", userId);

  if (error) {
    throw new Error("Could not anonymize user recipes");
  }

  return ["recipes"];
}
