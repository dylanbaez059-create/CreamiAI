import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const previewPath = path.join(root, "docs/ui-preview.html");
const failures = [];

if (!fs.existsSync(previewPath)) {
  failures.push("docs/ui-preview.html is missing");
} else {
  const preview = fs.readFileSync(previewPath, "utf8");
  const actionSelector = ".primary-btn, .action-pill, .action-icon, .tab, .mode";
  const requiredSnippets = [
    ["action selector", actionSelector],
    ["delegated click handling", 'phone.addEventListener("click"'],
    ["keyboard handling", 'phone.addEventListener("keydown"'],
    ["role assignment", 'setAttribute("role", "button")'],
    ["tabindex assignment", 'setAttribute("tabindex", "0")'],
    ["accessible status", 'aria-live="polite"']
  ];

  for (const [label, snippet] of requiredSnippets) {
    if (!preview.includes(snippet)) {
      failures.push(`Preview is missing ${label}: ${snippet}`);
    }
  }

  const controls = collectActionControls(preview);
  if (controls.length < 20) {
    failures.push(`Expected at least 20 visible preview actions, found ${controls.length}`);
  }

  const handledLabels = new Set([
    "!",
    "home",
    "search",
    "create",
    "fridge",
    "list",
    "profile",
    "open recipe",
    "back",
    "fav",
    "save",
    "s",
    "ingredients",
    "nutrition",
    "barcode",
    "recipe link",
    "import link",
    "generate recipe",
    "scan ingredients",
    "start free trial"
  ]);

  for (const control of controls) {
    if (!control.label) {
      failures.push(`Action control has no readable label: ${control.raw.slice(0, 120)}`);
      continue;
    }
    if (!handledLabels.has(control.label.toLowerCase())) {
      failures.push(`Action control "${control.label}" is not covered by activateControl`);
    }
  }

  const expectedLabels = ["Import link", "Generate recipe", "Scan ingredients", "Start free trial", "Back", "Fav", "Save"];
  for (const label of expectedLabels) {
    if (!controls.some((control) => control.label === label)) {
      failures.push(`Expected preview action is missing: ${label}`);
    }
  }
}

if (failures.length) {
  console.error("CreamiAI preview action audit failed:");
  for (const failure of failures) {
    console.error(`- ${failure}`);
  }
  process.exit(1);
}

console.log("CreamiAI preview action audit passed.");

function collectActionControls(html) {
  const controls = [];
  const actionClassPattern = /<(div|span)[^>]*class="[^"]*(?:primary-btn|action-pill|action-icon|tab|mode)[^"]*"[^>]*>[\s\S]*?<\/\1>/g;
  for (const match of html.matchAll(actionClassPattern)) {
    const raw = match[0];
    const label = raw
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    controls.push({ raw, label });
  }
  return controls;
}
