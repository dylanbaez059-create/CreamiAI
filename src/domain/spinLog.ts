export type SpinTexture = "powdery" | "icy" | "creamy" | "soft";

export type SpinLogEntry = {
  id: string;
  recipeId: string;
  recipeTitle: string;
  createdAt: string;
  texture: SpinTexture;
  rating: number;
  spinCount: number;
  note: string;
};
