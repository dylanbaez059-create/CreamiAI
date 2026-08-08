import type { NutritionImport } from "@/domain/scanner";

export function buildNutritionWarnings(result: NutritionImport) {
  const warnings = [...result.warnings];

  if (result.confidence < 0.8) {
    warnings.push("Review the label before saving because confidence is below 80%.");
  }

  if (result.allergens.length > 0) {
    warnings.push(`Contains potential allergens: ${result.allergens.join(", ")}.`);
  }

  if (result.nutrition.sugar > 20) {
    warnings.push("Sugar is high for a macro-focused pint.");
  }

  return Array.from(new Set(warnings));
}

export function expirationLabel(expiresOn?: string) {
  if (!expiresOn) {
    return "No expiration date captured";
  }

  const days = Math.ceil((new Date(expiresOn).getTime() - Date.now()) / 86400000);
  if (days < 0) {
    return "Expired";
  }
  if (days <= 3) {
    return `Expires in ${days} days`;
  }
  return `Expires ${expiresOn}`;
}
