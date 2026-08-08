import type { RecipeSubmission, SubmissionValidation } from "@/domain/submission";

export function validateRecipeSubmission(submission: RecipeSubmission): SubmissionValidation {
  const issues: string[] = [];
  const warnings: string[] = [];

  if (submission.title.trim().length < 4) {
    issues.push("Add a clear recipe title.");
  }

  if (submission.creatorName.trim().length < 2) {
    issues.push("Add a creator name.");
  }

  const completeIngredients = submission.ingredients.filter((item) => item.name.trim() && item.amount.trim());
  const completeSteps = submission.steps.filter((step) => step.trim());

  if (completeIngredients.length < 3) {
    issues.push("Add at least three ingredients.");
  }

  if (completeSteps.length < 3) {
    issues.push("Add at least three preparation steps.");
  }

  if (submission.nutrition.calories <= 0 || submission.nutrition.protein < 0) {
    issues.push("Add a realistic nutrition estimate.");
  }

  if (!submission.sourceNote.trim()) {
    issues.push("Describe whether this recipe is original, adapted with permission, imported, or AI-assisted.");
  }

  if (submission.prepMinutes < 1 || submission.prepMinutes > 180 || submission.freezeHours < 1 || submission.freezeHours > 48) {
    issues.push("Use realistic preparation and freeze times.");
  }

  if (submission.spinCycle.trim().length < 4) {
    issues.push("Add the exact Ninja Creami program and re-spin guidance.");
  }

  if (!completeSteps.some((step) => step.toLowerCase().includes("freeze"))) {
    issues.push("Include a step with level freezing guidance.");
  }

  if (!completeSteps.some((step) => step.toLowerCase().includes("spin"))) {
    issues.push("Include a step with the spin program or re-spin guidance.");
  }

  if (!submission.warnings.some((warning) => /max|fill line/i.test(warning))) {
    issues.push("Add a max-fill-line safety warning.");
  }

  if (submission.creaminessScore < 0 || submission.creaminessScore > 100 || submission.sweetnessScore < 0 || submission.sweetnessScore > 100) {
    issues.push("Texture scores must be between 0 and 100.");
  }

  return {
    valid: issues.length === 0,
    issues,
    warnings
  };
}

export function createDraftSubmission(): RecipeSubmission {
  return {
    title: "",
    creatorName: "",
    prepMinutes: 10,
    freezeHours: 24,
    spinCycle: "",
    difficulty: "Easy",
    servingSize: "1 pint",
    ingredients: [
      { name: "", amount: "" },
      { name: "", amount: "" },
      { name: "", amount: "" }
    ],
    steps: ["", "", ""],
    tips: [],
    warnings: [""],
    alternatives: [],
    nutrition: {
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      sugar: 0,
      fiber: 0
    },
    tags: ["dessert"],
    creaminessScore: 50,
    sweetnessScore: 50,
    sourceNote: ""
  };
}
