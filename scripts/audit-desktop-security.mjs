import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const main = await readFile(path.join(root, "desktop/app/main.cjs"), "utf8");
const pkg = JSON.parse(await readFile(path.join(root, "package.json"), "utf8"));
const runtimePkg = JSON.parse(await readFile(path.join(root, "desktop/app/package.json"), "utf8"));
const exporter = await readFile(path.join(root, "scripts/export-release-web.mjs"), "utf8");

assert.match(main, /nodeIntegration:\s*false/);
assert.match(main, /contextIsolation:\s*true/);
assert.match(main, /sandbox:\s*true/);
assert.match(main, /webSecurity:\s*true/);
assert.match(main, /startsWith\(`\$\{WEB_ROOT\}\$\{path\.sep\}`\)/);
assert.match(main, /setPermissionRequestHandler/);
assert.match(main, /details\.mediaTypes\.includes\("video"\)/);
assert.match(main, /Content-Security-Policy/);
assert.doesNotMatch(main, /shell\.openExternal\(value\)/);
assert.equal(pkg.build.asar, true);
assert.equal(pkg.build.directories.app, "desktop/app");
assert.equal(pkg.build.beforeBuild, "scripts/electron-before-build.cjs");
assert.equal(runtimePkg.main, "main.cjs");
assert.equal(Object.hasOwn(runtimePkg, "dependencies"), false);
assert.equal(pkg.build.win.target[0].target, "nsis");
assert.match(exporter, /EXPO_PUBLIC_OWNER_PREVIEW:\s*"false"/);
assert.match(exporter, /delete env\[key\]/);

console.log("Desktop security audit passed: isolated renderer, constrained navigation, local serving, release env sanitization, and NSIS packaging are configured.");
