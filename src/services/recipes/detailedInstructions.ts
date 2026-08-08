import type { Recipe } from "@/domain/recipe";

const mixInPattern = /brownie|cake piece|cereal|chip|cookie|cracker|granola|preserve|waffle|mix-in/i;

export function buildDetailedCreamiSteps(recipe: Recipe, formatAmount: (amount: string) => string = (amount) => amount): string[] {
  const ingredientNames = recipe.ingredients.map((ingredient) => `${formatAmount(ingredient.amount)} ${ingredient.name}`);
  const hasMixInStep = recipe.steps.some((step) => /mix-in|fold|swirl|top/i.test(step));
  const reservedIngredients = hasMixInStep
    ? recipe.ingredients.filter((ingredient) => mixInPattern.test(ingredient.name)).map((ingredient) => ingredient.name)
    : [];
  const baseIngredients = recipe.ingredients.filter((ingredient) => !reservedIngredients.includes(ingredient.name));
  const flavorInstruction = recipe.steps.find((step) => !/freeze|spin|mix-in|serve|top/i.test(step)) ?? recipe.steps[0] ?? "Combine the measured base ingredients.";
  const freezeInstruction = recipe.steps.find((step) => /freeze/i.test(step)) ?? `Freeze level for ${recipe.freezeHours} hours.`;
  const mixInInstruction = recipe.steps.find((step) => /mix-in|fold|swirl|top/i.test(step));
  const firstProgram = recipe.spinCycle.split(/,| then /i)[0].trim();
  const reSpinGuidance = recipe.spinCycle.match(/re-spin[^,.]*/i)?.[0] ?? "re-spin once without extra liquid";

  const steps = [
    `Set up safely. Wash your hands, confirm the pint, outer bowl, lid, and paddle are clean and completely dry, and check every ingredient for personal allergens. Use only a compatible Ninja Creami container.`,
    `Measure before blending. Weigh or measure ${ingredientNames.join(", ")}. ${reservedIngredients.length ? `Keep ${reservedIngredients.join(" and ")} out of the base for the Mix-In stage.` : "Keep every measured ingredient together for the base."}`,
    `Build the flavor base. ${flavorInstruction} Blend the ${baseIngredients.map((ingredient) => ingredient.name).join(", ")} for 30 to 45 seconds, stop, scrape the vessel, and blend again until no powder pockets or visible lumps remain.`,
    `Check the base before freezing. It should pour in one smooth stream and taste slightly sweeter and stronger than the intended frozen result. If it is foamy, let it rest for 2 minutes; do not add unmeasured liquid or thickener because that changes the texture and macro estimate.`,
    `Fill and freeze level. Pour the base into the pint without crossing the MAX FILL line, tap the pint gently to release large air pockets, wipe the rim clean, and smooth the surface. ${freezeInstruction} Keep the pint upright on a flat freezer shelf for the full ${recipe.freezeHours} hours.`,
    `Inspect the frozen pint. The surface must be level, solid, and free of a tall frozen hump. Do not process a tilted pint, loose block, or base frozen above the max line; correct it according to the machine manual before continuing.`,
    `Assemble the machine. Lock the Creamerizer paddle into the outer-bowl lid, place the pint in the outer bowl, secure the lid, and install the bowl until the machine confirms it is locked. Keep fingers and utensils away from the paddle area.`,
    `Run the first cycle. Select ${firstProgram} and allow the program to finish without stopping the machine or adding ingredients. Remove the bowl only after the paddle has stopped, then inspect the center and side wall.`,
    `Diagnose before re-spinning. If the base is smooth, stop. If it is dry or powdery, make a narrow well to the bottom and ${reSpinGuidance}; use only the measured amount named in the spin plan. If it is already soft or runny, do not add liquid or re-spin again; level it and refreeze for 20 to 30 minutes. Scrape any thin icy side wall with a silicone utensil before the final cycle.`,
    mixInInstruction
      ? `Add texture last. ${mixInInstruction} Keep pieces bite-sized, place them in a narrow center well, and run Mix-In only once so the base does not overheat.`
      : `Finish the texture. When the center is creamy and the side wall is incorporated, fold once with a spoon from bottom to top. Avoid unnecessary extra cycles, which can warm the pint into soft serve.`,
    `Serve and store. Let the finished pint stand for 1 to 2 minutes, portion it with a clean spoon, and note the result in Spin Log. Return leftovers to the freezer promptly; before serving again, level the surface and use Re-Spin only if the refrozen texture needs it.`
  ];

  return steps;
}
