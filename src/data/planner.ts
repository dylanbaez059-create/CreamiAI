import type { CoachInsight, PlannerDay } from "@/domain/planner";
import { recipes } from "@/data/recipes";

export const plannerWeek: PlannerDay[] = [
  {
    id: "monday",
    day: "Mon",
    mealSlot: "Snack",
    recipe: recipes[0],
    coachNote: "Keeps dessert cravings high-protein without pushing calories over target."
  },
  {
    id: "tuesday",
    day: "Tue",
    mealSlot: "Breakfast",
    recipe: recipes[2],
    coachNote: "Higher carbs support leg day and evening recovery."
  },
  {
    id: "wednesday",
    day: "Wed",
    mealSlot: "Snack",
    recipe: recipes[1],
    coachNote: "Lower-calorie pint gives more room for dinner fats."
  },
  {
    id: "thursday",
    day: "Thu",
    mealSlot: "Snack",
    recipe: recipes[3],
    coachNote: "Plant-based variety keeps the week interesting while adding fruit and fiber."
  },
  {
    id: "friday",
    day: "Fri",
    mealSlot: "Snack",
    recipe: recipes[0],
    coachNote: "A high-protein option can help close the week without a large calorie swing."
  },
  {
    id: "saturday",
    day: "Sat",
    mealSlot: "Breakfast",
    recipe: recipes[2],
    coachNote: "The higher-energy pint fits a more active weekend morning."
  },
  {
    id: "sunday",
    day: "Sun",
    mealSlot: "Snack",
    recipe: recipes[1],
    coachNote: "A lighter prep helps reset the plan before Monday."
  }
];

export const coachInsights: CoachInsight[] = [
  {
    id: "protein-gap",
    title: "Protein gap closes by 8 PM",
    body: "A 50g protein pint after dinner gets you within 6g of today's target.",
    priority: "high"
  },
  {
    id: "fiber",
    title: "Add fiber twice this week",
    body: "Berries or oat fiber will improve texture and help your macro plan feel less snacky.",
    priority: "medium"
  }
];
