import type { CreamiMachineModel } from "@/domain/settings";
import type { SpinTexture } from "@/domain/spinLog";

export type TextureRescuePlan = {
  title: string;
  steps: string[];
  caution: string;
};

export function getTextureRescuePlan(texture: SpinTexture, machine: CreamiMachineModel): TextureRescuePlan {
  const liquid = machine === "deluxe" ? "1 1/2 tablespoons" : "1 tablespoon";

  if (texture === "powdery") {
    return {
      title: "Add a measured splash",
      steps: [`Make a small well and add ${liquid} of the recipe's base liquid.`, "Scrape loose powder from the wall, then run Re-Spin once."],
      caution: "Do not keep adding liquid between repeated spins; the pint can turn slushy quickly."
    };
  }

  if (texture === "icy") {
    return {
      title: "Warm slightly before adding liquid",
      steps: ["Let the tub rest on the counter for 8 to 10 minutes.", "Run Re-Spin once. Add a measured splash only if ice crystals remain."],
      caution: "Never microwave the Creami tub or process a base that is frozen at an angle."
    };
  }

  if (texture === "soft") {
    return {
      title: "Firm it before another cycle",
      steps: ["Smooth the top and return the tub to the freezer for 30 to 60 minutes.", "Serve when firm or use Mix-In briefly after chilling."],
      caution: "Another full spin while soft usually adds heat and makes the texture looser."
    };
  }

  return {
    title: "Texture is ready",
    steps: ["Serve now, or make a centered well and add mix-ins.", "Use the Mix-In program once and avoid over-processing."],
    caution: "Keep hard mix-ins smaller than a bite and follow your machine manual."
  };
}
