import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const failures = [];
const sourceFiles = listFiles(path.join(root, "src")).filter((file) => file.endsWith(".tsx"));
const previewPath = path.join(root, "docs/ui-preview.html");

for (const file of sourceFiles) {
  const text = fs.readFileSync(file, "utf8");
  const relative = path.relative(root, file);

  if (text.includes("onPress={() => undefined}") || text.includes("onAction={() => undefined}")) {
    failures.push(`${relative}: contains a visible action wired to undefined`);
  }

  for (const match of text.matchAll(/<Pressable\b[\s\S]*?>/g)) {
    const tag = match[0];
    if (!tag.includes("onPress=")) {
      failures.push(`${relative}: Pressable is missing onPress near "${tag.slice(0, 90).replace(/\s+/g, " ")}"`);
    }
  }
}

if (fs.existsSync(previewPath)) {
  const preview = fs.readFileSync(previewPath, "utf8");
  assert(preview.includes("wireScreenActions"), "UI preview must wire visible action controls after every render");
  assert(preview.includes("activateControl"), "UI preview must route visible action controls to a handler");
  assert(preview.includes("aria-live=\"polite\""), "UI preview must show accessible action feedback");
  assert(preview.includes(".primary-btn, .action-pill, .action-icon, .tab, .mode"), "UI preview must use an explicit action selector");
  assert(!/<div class="primary-btn">/.test(preview) || preview.includes("phone.addEventListener(\"click\""), "Preview primary buttons must have delegated click handling");
} else {
  failures.push("docs/ui-preview.html is missing");
}

if (failures.length) {
  console.error("CreamiAI interaction audit failed:");
  for (const failure of failures) {
    console.error(`- ${failure}`);
  }
  process.exit(1);
}

console.log("CreamiAI interaction audit passed.");

function assert(condition, message) {
  if (!condition) {
    failures.push(message);
  }
}

function listFiles(dir) {
  if (!fs.existsSync(dir)) {
    return [];
  }

  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(dir, entry.name);
    return entry.isDirectory() ? listFiles(fullPath) : [fullPath];
  });
}
