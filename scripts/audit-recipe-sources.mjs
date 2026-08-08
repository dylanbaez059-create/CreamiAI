import assert from "node:assert/strict";
import fs from "node:fs";

const registry = JSON.parse(fs.readFileSync("docs/recipe-source-registry.json", "utf8"));
const allowed = new Set(registry.policy.fullRecipeImportAllowedFor);
const sourceUi = fs.readFileSync("src/data/socialRecipeSources.ts", "utf8");
const sourceMigration = fs.readFileSync("supabase/migrations/202607190003_social_recipe_sources.sql", "utf8");

for (const source of registry.sources) {
  assert.ok(source.id && source.url && source.rightsStatus && source.reviewedAt, "Every recipe source needs provenance fields");
  if (!allowed.has(source.rightsStatus)) {
    assert.equal(source.activeForImport, false, `${source.id} must remain disabled until rights are approved`);
  }
}

for (const platform of ["TikTok", "Instagram", "YouTube", "Facebook", "X", "Reddit", "Pinterest"]) {
  assert.match(sourceUi, new RegExp(`platform: \\"${platform}\\"`), `${platform} should appear in the Sources tab`);
  assert.match(sourceMigration, new RegExp(`'${platform}'`), `${platform} should appear in the cloud source-lead migration`);
}
assert.match(sourceUi, /rightsStatus: "permission_required"/, "Creator recipe links should preserve permission status");
assert.doesNotMatch(sourceUi, /ingredients:|steps:|nutrition:/, "Link-only social source records must not copy recipe content");

console.log(`CreamiAI recipe source audit passed for ${registry.sources.length} registered source(s).`);
