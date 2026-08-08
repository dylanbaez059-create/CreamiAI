import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const manifestPath = path.join(root, "docs/qa-manifest.json");
const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
const failures = [];

if (manifest.product !== "CreamiAI") {
  failures.push("Manifest product must be CreamiAI");
}

if (!Array.isArray(manifest.verificationCommands) || manifest.verificationCommands.length < 4) {
  failures.push("Manifest must list verification commands");
}

for (const command of manifest.verificationCommands ?? []) {
  const script = command.replace(/^npm run /, "").replace(/^npm /, "");
  if (command === "npm test") {
    if (!pkg.scripts?.test) failures.push("package.json missing test script");
  } else if (!pkg.scripts?.[script]) {
    failures.push(`package.json missing script for manifest command: ${command}`);
  }
}

if (!Array.isArray(manifest.featureAreas) || manifest.featureAreas.length < 10) {
  failures.push("Manifest should cover at least 10 feature areas");
}

for (const area of manifest.featureAreas ?? []) {
  if (!area.area || !area.status || !Array.isArray(area.surfaces) || !Array.isArray(area.proof) || !Array.isArray(area.releaseBlockers)) {
    failures.push(`Feature area is missing required fields: ${area.area ?? "unknown"}`);
    continue;
  }

  for (const surface of area.surfaces) {
    if (!fs.existsSync(path.join(root, surface))) {
      failures.push(`Manifest references missing surface: ${surface}`);
    }
  }

  if (area.proof.length < 2) {
    failures.push(`Feature area needs stronger proof list: ${area.area}`);
  }

  if (area.releaseBlockers.length < 1) {
    failures.push(`Feature area must name remaining release blockers: ${area.area}`);
  }
}

if (failures.length) {
  console.error("CreamiAI QA manifest validation failed:");
  for (const failure of failures) {
    console.error(`- ${failure}`);
  }
  process.exit(1);
}

console.log("CreamiAI QA manifest validation passed.");
