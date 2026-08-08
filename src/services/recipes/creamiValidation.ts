import type { GeneratedCreamiRecipe } from "@/domain/ai";
import type { Recipe } from "@/domain/recipe";

export type CreamiInstructionCheck = {
  valid: boolean;
  issues: string[];
};

const freezePattern = /\bfreeze|frozen\b/i;
const spinPattern = /\bspin|lite ice cream|sorbet|ice cream\b/i;
const respinOrMixinPattern = /\bre-?spin|mix-?in|scrape\b/i;

export function validateCreamiRecipe(recipe: Recipe): CreamiInstructionCheck {
  const text = [
    recipe.spinCycle,
    ...recipe.steps,
    ...recipe.tips,
    ...recipe.warnings
  ].join(" ");

  return buildCheck(recipe.title, text, recipe.steps.length);
}

export function validateGeneratedCreamiRecipe(recipe: GeneratedCreamiRecipe): CreamiInstructionCheck {
  const text = [
    recipe.freezeInstructions,
    recipe.spinInstructions,
    recipe.respinRecommendation,
    ...recipe.steps
  ].join(" ");

  return buildCheck(recipe.title, text, recipe.steps.length);
}

function buildCheck(title: string, text: string, stepCount: number): CreamiInstructionCheck {
  const issues: string[] = [];

  if (stepCount < 3) {
    issues.push(`${title} needs at least 3 step-by-step instructions.`);
  }
  if (!freezePattern.test(text)) {
    issues.push(`${title} is missing a freeze instruction.`);
  }
  if (!spinPattern.test(text)) {
    issues.push(`${title} is missing a Ninja Creami spin instruction.`);
  }
  if (!respinOrMixinPattern.test(text)) {
    issues.push(`${title} is missing re-spin, scrape, or Mix-In guidance.`);
  }

  return { valid: issues.length === 0, issues };
}
