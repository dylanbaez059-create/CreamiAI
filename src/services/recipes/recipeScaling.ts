import type { CreamiMachineModel, MeasurementSystem } from "@/domain/settings";

const DELUXE_SCALE = 1.5;

const fractions: Record<string, number> = {
  "1/4": 0.25,
  "1/3": 1 / 3,
  "1/2": 0.5,
  "2/3": 2 / 3,
  "3/4": 0.75
};

export function formatIngredientAmount(amount: string, machine: CreamiMachineModel, system: MeasurementSystem) {
  const parsed = amount.trim().match(/^(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?)\s*(fl oz|g|kg|ml|l|oz)\b(.*)$/i);
  if (!parsed) {
    return machine === "deluxe" ? scaleCountAmount(amount, DELUXE_SCALE) : amount;
  }

  const value = parseNumber(parsed[1]) * (machine === "deluxe" ? DELUXE_SCALE : 1);
  const unit = parsed[2].toLowerCase();
  const suffix = parsed[3];
  const converted = convert(value, unit, system);
  return `${formatNumber(converted.value)} ${converted.unit}${suffix}`;
}

export function machineCapacityLabel(machine: CreamiMachineModel) {
  return machine === "deluxe" ? "24 oz Deluxe tub" : "16 oz Standard pint";
}

function scaleCountAmount(amount: string, scale: number) {
  const parsed = amount.trim().match(/^(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?)\s+(.+)$/);
  if (!parsed) {
    return amount;
  }
  const value = parseNumber(parsed[1]) * scale;
  return `${formatCountNumber(value)} ${pluralizeCountUnit(parsed[2], value)}`;
}

function parseNumber(value: string): number {
  const mixed = value.match(/^(\d+)\s+(\d+\/\d+)$/);
  if (mixed) {
    return Number(mixed[1]) + parseNumber(mixed[2]);
  }
  if (fractions[value] !== undefined) {
    return fractions[value];
  }
  const fraction = value.match(/^(\d+)\/(\d+)$/);
  return fraction ? Number(fraction[1]) / Number(fraction[2]) : Number(value);
}

function formatCountNumber(value: number) {
  const eighths = Math.round(value * 8);
  if (Math.abs(value - eighths / 8) > 0.01) {
    return String(Number(value.toFixed(2)));
  }
  const whole = Math.floor(eighths / 8);
  const remainder = eighths % 8;
  if (remainder === 0) return String(whole);
  const reduced: Record<number, string> = { 1: "1/8", 2: "1/4", 3: "3/8", 4: "1/2", 5: "5/8", 6: "3/4", 7: "7/8" };
  return whole ? `${whole} ${reduced[remainder]}` : reduced[remainder];
}

function pluralizeCountUnit(unit: string, value: number) {
  if (value <= 1 || unit.endsWith("s")) return unit;
  const plurals: Record<string, string> = {
    scoop: "scoops",
    cookie: "cookies",
    pinch: "pinches",
    sheet: "sheets"
  };
  return plurals[unit] ?? unit;
}

function formatNumber(value: number) {
  if (Math.abs(value - Math.round(value)) < 0.01) {
    return String(Math.round(value));
  }
  return value < 10 ? value.toFixed(1).replace(/\.0$/, "") : value.toFixed(0);
}

function convert(value: number, unit: string, system: MeasurementSystem) {
  if (system === "imperial") {
    if (unit === "g") return { value: value / 28.3495, unit: "oz" };
    if (unit === "kg") return { value: (value * 1000) / 28.3495, unit: "oz" };
    if (unit === "ml") return { value: value / 29.5735, unit: "fl oz" };
    if (unit === "l") return { value: (value * 1000) / 29.5735, unit: "fl oz" };
  }

  if (system === "metric") {
    if (unit === "oz") return { value: value * 28.3495, unit: "g" };
    if (unit === "fl oz") return { value: value * 29.5735, unit: "ml" };
  }

  return { value, unit };
}
