import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

type ScanMode = "ingredients" | "nutrition label" | "barcode" | "recipe link";
type ScanRequest = {
  mode: ScanMode;
  imageBase64?: string;
  imageMimeType?: "image/jpeg" | "image/png" | "image/webp";
  visibleText?: string;
  barcode?: string;
};

const maxVisibleTextLength = 4000;
const maxBarcodeLength = 80;
const maxImageBase64Length = 4_500_000;
const modes: ScanMode[] = ["ingredients", "nutrition label", "barcode", "recipe link"];

serve(async (request) => {
  const headers = responseHeaders(request);
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers });
  }

  if (request.method !== "POST") {
    return Response.json({ error: "Method not allowed" }, { status: 405, headers });
  }

  const authorization = request.headers.get("authorization");
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  if (!authorization?.startsWith("Bearer ")) return Response.json({ error: "Sign in is required" }, { status: 401, headers });
  if (!supabaseUrl || !anonKey) return Response.json({ error: "Scanner service is not configured" }, { status: 500, headers });
  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false }
  });
  const { data: userData, error: userError } = await userClient.auth.getUser();
  if (userError || !userData.user) return Response.json({ error: "Invalid or expired session" }, { status: 401, headers });
  const { data: profile, error: profileError } = await userClient.from("profiles").select("premium, premium_expires_at").eq("id", userData.user.id).maybeSingle();
  const premiumActive = Boolean(profile?.premium) && (!profile?.premium_expires_at || new Date(profile.premium_expires_at).getTime() > Date.now());
  if (profileError || !premiumActive) return Response.json({ error: "Premium is required", code: "premium_required" }, { status: 403, headers });

  const apiKey = Deno.env.get("OPENAI_API_KEY");

  const parsed = await parseJson<ScanRequest>(request);
  if (!parsed.ok) {
    return Response.json({ error: parsed.error }, { status: 400, headers });
  }

  const validation = validateScanRequest(parsed.value);
  if (!validation.valid) {
    return Response.json({ error: "Invalid scan request", issues: validation.issues }, { status: 400, headers });
  }

  const body = sanitizeScanRequest(parsed.value);
  if (body.mode === "barcode" && body.barcode) {
    const barcodeResult = await lookupBarcode(body.barcode);
    return barcodeResult
      ? Response.json(barcodeResult, { headers })
      : Response.json({ error: "Barcode was not found. Scan the nutrition label instead." }, { status: 404, headers });
  }
  if (!apiKey) return Response.json({ error: "Image scanner is not configured" }, { status: 500, headers });
  const prompt = buildPrompt(body);
  const input = body.imageBase64
    ? [
        { role: "user", content: [{ type: "input_text", text: prompt }, { type: "input_image", image_url: `data:${body.imageMimeType};base64,${body.imageBase64}` }] }
      ]
    : prompt;

  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "gpt-5-mini",
      input
    })
  });

  if (!response.ok) {
    console.error(`Scanner provider request failed with status ${response.status}`);
    return Response.json({ error: "Scanner analysis is temporarily unavailable" }, { status: 502, headers });
  }

  const payload = await response.json();
  const text = payload.output_text ?? payload.output?.flatMap((item: any) => item.content ?? []).map((part: any) => part.text).join("\n");

  try {
    const result = normalizeScannerResult(JSON.parse(text), body);
    return Response.json(result, { headers });
  } catch {
    return Response.json({ error: "Scanner result did not pass validation" }, { status: 502, headers });
  }
});

async function parseJson<T>(request: Request): Promise<{ ok: true; value: T } | { ok: false; error: string }> {
  if (Number(request.headers.get("content-length") ?? "0") > 5 * 1024 * 1024) return { ok: false, error: "Request body is too large" };
  try {
    return { ok: true, value: await request.json() as T };
  } catch {
    return { ok: false, error: "Request body must be valid JSON" };
  }
}

async function lookupBarcode(barcode: string) {
  try {
    const response = await fetch(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(barcode)}?fields=product_name,serving_size,nutriments,ingredients_text,allergens_tags`, {
      headers: { "User-Agent": "CreamiAI/1.0 (mobile recipe scanner)" }
    });
    if (!response.ok) return null;
    const payload = await response.json();
    if (payload.status !== 1 || !payload.product) return null;
    const product = payload.product;
    const nutrients = product.nutriments ?? {};
    const nutrient = (name: string) => numberOrZero(nutrients[`${name}_serving`] ?? nutrients[`${name}_100g`]);
    const ingredientNames = String(product.ingredients_text ?? "").split(/[,;]/).map((name) => name.trim()).filter(Boolean).slice(0, 20);
    return {
      productName: stringOrFallback(product.product_name, "Scanned barcode item"),
      servingSize: stringOrFallback(product.serving_size, "100 g"),
      nutrition: {
        calories: nutrient("energy-kcal"), protein: nutrient("proteins"), carbs: nutrient("carbohydrates"),
        fat: nutrient("fat"), sugar: nutrient("sugars"), fiber: nutrient("fiber")
      },
      ingredients: ingredientNames.map((name) => ({ name: name.slice(0, 120), amount: "label amount", owned: true })),
      confidence: product.product_name ? 0.92 : 0.72,
      source: "barcode",
      barcode,
      allergens: Array.isArray(product.allergens_tags) ? product.allergens_tags.slice(0, 12).map((item: string) => item.replace(/^[a-z]{2}:/, "")) : [],
      warnings: ["Nutrition comes from the Open Food Facts community database. Verify it against the package label."],
      expiresOn: undefined
    };
  } catch {
    return null;
  }
}

function validateScanRequest(request: ScanRequest) {
  const issues: string[] = [];

  if (!modes.includes(request.mode)) {
    issues.push("mode is required");
  }
  if (!request.imageBase64 && !request.visibleText && !request.barcode) {
    issues.push("imageBase64, visibleText, or barcode is required");
  }
  if (request.visibleText && request.visibleText.length > maxVisibleTextLength) {
    issues.push(`visibleText must be ${maxVisibleTextLength} characters or fewer`);
  }
  if (request.barcode && !/^[A-Za-z0-9-]{3,80}$/.test(request.barcode)) {
    issues.push(`barcode must be ${maxBarcodeLength} safe characters or fewer`);
  }
  if (request.imageBase64 && request.imageBase64.length > maxImageBase64Length) {
    issues.push("imageBase64 is too large");
  }
  if (request.imageBase64 && !request.imageMimeType) {
    issues.push("imageMimeType is required when imageBase64 is provided");
  }
  if (request.imageMimeType && !["image/jpeg", "image/png", "image/webp"].includes(request.imageMimeType)) {
    issues.push("imageMimeType must be image/jpeg, image/png, or image/webp");
  }

  return { valid: issues.length === 0, issues };
}

function sanitizeScanRequest(request: ScanRequest): ScanRequest {
  return {
    mode: request.mode,
    imageBase64: request.imageBase64?.replace(/\s/g, "").slice(0, maxImageBase64Length),
    imageMimeType: request.imageMimeType,
    visibleText: request.visibleText?.trim().slice(0, maxVisibleTextLength),
    barcode: request.barcode?.trim().slice(0, maxBarcodeLength)
  };
}

function buildPrompt(request: ScanRequest) {
  return [
    "You are CreamiAI's Smart Scanner service for a premium Ninja Creami app.",
    "Return strict JSON only with productName, servingSize, nutrition, ingredients, confidence, source, barcode, allergens, warnings, and expiresOn.",
    "nutrition must include calories, protein, carbs, fat, sugar, and fiber as numbers.",
    "ingredients must be an array of { name, amount, owned } and should focus on usable Ninja Creami ingredients.",
    "Set source to camera for image or visible text scans, barcode for barcode scans, or manual only when the user entered text without an image.",
    "Use warnings for nutrition estimates, allergens, low confidence, unreadable labels, or food-safety uncertainty.",
    "Do not invent exact nutrition facts when the label is unclear. Use cautious estimates and lower confidence.",
    `Scan mode: ${request.mode}.`,
    request.barcode ? `Barcode: ${request.barcode}.` : "",
    request.visibleText ? `Visible label text: ${request.visibleText}` : "",
    request.imageBase64 ? "An image is attached. Read visible package, ingredient, nutrition, and barcode details from it." : ""
  ]
    .filter(Boolean)
    .join("\n");
}

function normalizeScannerResult(value: any, request: ScanRequest) {
  const nutrition = value.nutrition ?? {};
  return {
    productName: stringOrFallback(value.productName, request.mode === "barcode" ? "Scanned barcode item" : "Scanned ingredient"),
    servingSize: stringOrFallback(value.servingSize, "estimated serving"),
    nutrition: {
      calories: numberOrZero(nutrition.calories),
      protein: numberOrZero(nutrition.protein),
      carbs: numberOrZero(nutrition.carbs),
      fat: numberOrZero(nutrition.fat),
      sugar: numberOrZero(nutrition.sugar),
      fiber: numberOrZero(nutrition.fiber)
    },
    ingredients: Array.isArray(value.ingredients)
      ? value.ingredients.slice(0, 20).map((ingredient: any) => ({
          name: stringOrFallback(ingredient.name, "Ingredient"),
          amount: stringOrFallback(ingredient.amount, "estimated"),
          owned: ingredient.owned !== false
        }))
      : [],
    confidence: clamp(Number(value.confidence ?? 0.5), 0, 1),
    source: request.barcode ? "barcode" : request.imageBase64 ? "camera" : "manual",
    barcode: request.barcode,
    allergens: Array.isArray(value.allergens) ? value.allergens.slice(0, 12).map((item: any) => String(item).slice(0, 60)) : [],
    warnings: Array.isArray(value.warnings) ? value.warnings.slice(0, 12).map((item: any) => String(item).slice(0, 160)) : ["Review scanner result before saving."],
    expiresOn: typeof value.expiresOn === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value.expiresOn) ? value.expiresOn : undefined
  };
}

function stringOrFallback(value: unknown, fallback: string) {
  return typeof value === "string" && value.trim() ? value.trim().slice(0, 120) : fallback;
}

function numberOrZero(value: unknown) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function responseHeaders(request: Request) {
  const allowedOrigin = Deno.env.get("APP_ALLOWED_ORIGIN")?.trim();
  const origin = request.headers.get("origin");
  return {
    ...(allowedOrigin && origin === allowedOrigin ? { "Access-Control-Allow-Origin": allowedOrigin, "Vary": "Origin" } : {}),
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff"
  };
}
