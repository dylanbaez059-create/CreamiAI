export type AIProvider = "openai" | "nvidia";

type StructuredRequest = {
  prompt: string;
  schema: Record<string, unknown>;
  schemaName: string;
  maxTokens?: number;
};

export function hasConfiguredAIProvider() {
  return Boolean(Deno.env.get("OPENAI_API_KEY") || Deno.env.get("NVIDIA_API_KEY"));
}

export async function generateStructuredJson<T>({ prompt, schema, schemaName, maxTokens = 2500 }: StructuredRequest) {
  const failures: string[] = [];
  for (const provider of configuredProviders()) {
    try {
      const data = provider === "nvidia"
        ? await generateWithNvidia<T>(prompt, schema, maxTokens)
        : await generateWithOpenAI<T>(prompt, schema, schemaName, maxTokens);
      return { data, provider };
    } catch (error) {
      const message = error instanceof Error ? error.message : "unknown error";
      console.error(`${provider} generation failed: ${message}`);
      failures.push(provider);
    }
  }
  throw new Error(`No configured AI provider completed the request (${failures.join(", ") || "none configured"})`);
}

function configuredProviders(): AIProvider[] {
  const preference = (Deno.env.get("AI_PROVIDER") ?? "auto").toLowerCase();
  const available = {
    nvidia: Boolean(Deno.env.get("NVIDIA_API_KEY")),
    openai: Boolean(Deno.env.get("OPENAI_API_KEY"))
  };
  if (preference === "nvidia") return available.nvidia ? ["nvidia"] : [];
  if (preference === "openai") return available.openai ? ["openai"] : [];
  return (["nvidia", "openai"] as AIProvider[]).filter((provider) => available[provider]);
}

async function generateWithOpenAI<T>(prompt: string, schema: Record<string, unknown>, schemaName: string, maxTokens: number) {
  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: { Authorization: `Bearer ${Deno.env.get("OPENAI_API_KEY")}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: Deno.env.get("OPENAI_MODEL") ?? "gpt-5-mini",
      store: false,
      max_output_tokens: maxTokens,
      input: prompt,
      text: { format: { type: "json_schema", name: schemaName, strict: true, schema } }
    })
  });
  if (!response.ok) throw new Error(`upstream status ${response.status}`);
  const payload = await response.json();
  const text = payload.output_text ?? payload.output?.flatMap((item: { content?: Array<{ text?: string }> }) => item.content ?? []).map((part: { text?: string }) => part.text).filter(Boolean).join("\n");
  return parseJson<T>(text);
}

async function generateWithNvidia<T>(prompt: string, schema: Record<string, unknown>, maxTokens: number) {
  const response = await fetch("https://integrate.api.nvidia.com/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${Deno.env.get("NVIDIA_API_KEY")}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: Deno.env.get("NVIDIA_MODEL") ?? "meta/llama-3.3-70b-instruct",
      messages: [
        { role: "system", content: `Return only one JSON object matching this JSON Schema. No markdown or commentary.\n${JSON.stringify(schema)}` },
        { role: "user", content: prompt }
      ],
      temperature: 0.15,
      top_p: 0.7,
      max_tokens: maxTokens,
      stream: false
    })
  });
  if (!response.ok) throw new Error(`upstream status ${response.status}`);
  const payload = await response.json();
  return parseJson<T>(payload.choices?.[0]?.message?.content);
}

function parseJson<T>(value: unknown): T {
  if (typeof value !== "string" || !value.trim()) throw new Error("provider returned no text");
  const trimmed = value.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("provider did not return a JSON object");
  return JSON.parse(trimmed.slice(start, end + 1)) as T;
}
