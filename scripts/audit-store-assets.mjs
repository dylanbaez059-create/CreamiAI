import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const failures = [];
const screenshotPlanPath = path.join(root, "store/screenshot-plan.md");
const metadataFiles = [
  "store/app-store-metadata.md",
  "store/google-play-metadata.md",
  "store/google-play-data-safety.md",
  "store/reviewer-test-plan.md",
  "store/subscription-products.md",
  "store/screenshot-plan.md"
];
const legalFiles = ["docs/privacy-policy-draft.md", "docs/terms-of-service-draft.md", "docs/support.md"];

for (const file of metadataFiles) {
  if (!fs.existsSync(path.join(root, file))) {
    failures.push(`Missing store launch artifact: ${file}`);
  }
}
for (const file of legalFiles) {
  if (!fs.existsSync(path.join(root, file))) {
    failures.push(`Missing legal launch artifact: ${file}`);
  }
}

if (fs.existsSync(screenshotPlanPath)) {
  const plan = fs.readFileSync(screenshotPlanPath, "utf8");
  const requiredScreens = ["Home", "Discover", "Recipe Detail", "AI Create", "Smart Fridge Premium", "Grocery", "Profile", "Settings and Privacy"];
  for (const screen of requiredScreens) {
    if (!plan.includes(`| ${screen} |`)) {
      failures.push(`Screenshot plan is missing required slot: ${screen}`);
    }
  }

  const requiredClaims = [
    "$8/month",
    "Ninja Creami freeze/spin/re-spin",
    "Payment handled by Apple/Google",
    "no card collection",
    "Use the real app",
  "No raw payment card details",
  "No private user data, secrets, or internal endpoints"
  ];
  for (const claim of requiredClaims) {
    if (!plan.includes(claim)) {
      failures.push(`Screenshot plan must include: ${claim}`);
    }
  }
}

const storeText = metadataFiles
  .filter((file) => fs.existsSync(path.join(root, file)))
  .map((file) => fs.readFileSync(path.join(root, file), "utf8"))
  .join("\n");
const legalText = legalFiles
  .filter((file) => fs.existsSync(path.join(root, file)))
  .map((file) => fs.readFileSync(path.join(root, file), "utf8"))
  .join("\n");

if (!storeText.includes("CreamiAI")) {
  failures.push("Store artifacts must consistently name CreamiAI");
}
if (!storeText.includes("$8/month")) {
  failures.push("Store artifacts must disclose Premium at $8/month");
}
if (!storeText.includes("Ninja Creami")) {
  failures.push("Store artifacts must position recipes as Ninja Creami-compatible");
}
if (!storeText.includes("does not collect") || !storeText.includes("payment")) {
  failures.push("Store artifacts must disclose the payment-card boundary");
}
const supportText = fs.readFileSync(path.join(root, "docs/support.md"), "utf8");
for (const url of [
  "https://creamiai-preview.vercel.app/docs/support.html",
  "https://creamiai-preview.vercel.app/docs/privacy.html",
  "https://creamiai-preview.vercel.app/docs/terms.html"
]) {
  if (!supportText.includes(url)) {
    failures.push(`Support/legal docs must include the public URL: ${url}`);
  }
}
if (!legalText.includes("$8/month") || !legalText.includes("payment card numbers")) {
  failures.push("Legal docs must cover Premium pricing and payment-card boundaries");
}

if (failures.length) {
  console.error("CreamiAI store asset audit failed:");
  for (const failure of failures) {
    console.error(`- ${failure}`);
  }
  process.exit(1);
}

console.log("CreamiAI store asset audit passed.");
