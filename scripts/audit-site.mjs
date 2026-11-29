import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

const root = process.cwd();
const ignored = new Set([".git", "node_modules", "dist"]);
const files = [];

function walk(directory) {
  for (const entry of readdirSync(directory)) {
    if (ignored.has(entry)) continue;
    const absolute = path.join(directory, entry);
    const relative = path.relative(root, absolute).split(path.sep).join("/");
    if (statSync(absolute).isDirectory()) walk(absolute);
    else files.push(relative);
  }
}

function normalizeTarget(sourceFile, rawReference) {
  let reference = rawReference.trim().replace(/&amp;/g, "&");
  if (!reference || /^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(reference)) return null;
  reference = reference.split(/[?#]/, 1)[0];
  if (!reference) return null;
  try { reference = decodeURIComponent(reference); } catch { /* Keep the original path. */ }
  const joined = reference.startsWith("/")
    ? reference.slice(1)
    : path.posix.join(path.posix.dirname(sourceFile), reference);
  return path.posix.normalize(joined).replace(/^(\.\.\/)+/, "");
}

walk(root);
const knownFiles = new Set(files);
const failures = [];
let referencesChecked = 0;

for (const file of files) {
  if (!/\.(?:html|css)$/i.test(file)) continue;
  const source = readFileSync(path.join(root, file), "utf8");
  const references = [];
  if (/\.html$/i.test(file)) {
    for (const match of source.matchAll(/\b(?:src|href)=["']([^"']+)["']/gi)) references.push(match[1]);
  } else {
    for (const match of source.matchAll(/url\(\s*(?:(["'])(.*?)\1|([^)]*?))\s*\)/gi)) {
      references.push(match[2] ?? match[3] ?? "");
    }
  }

  for (const reference of references) {
    const target = normalizeTarget(file, reference);
    if (target === null) continue;
    referencesChecked++;
    if (!knownFiles.has(target) && !knownFiles.has(path.posix.join(target, "index.html"))) {
      failures.push({ source: file, reference, target });
    }
  }
}

console.log("Site audit: " + files.length + " files scanned");
console.log("HTML: " + files.filter(file => /\.html$/i.test(file)).length
  + " | CSS: " + files.filter(file => /\.css$/i.test(file)).length
  + " | JavaScript: " + files.filter(file => /\.m?js$/i.test(file)).length);
console.log("Local HTML/CSS references checked: " + referencesChecked);

if (failures.length) {
  console.error("Broken local references:");
  for (const failure of failures) {
    console.error("- " + failure.source + " -> " + failure.reference + " (resolved: " + failure.target + ")");
  }
  process.exitCode = 1;
} else {
  console.log("All local HTML/CSS references resolve.");
}
