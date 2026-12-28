#!/usr/bin/env node
// Self-hosted Material Symbols Outlined subset for the demo-app and my-work apps.
//
// The apps load a static (opsz 24, wght 400, FILL 0, GRAD 0) woff2 that only contains
// the icons listed in scripts/material-symbols-icons.json, preloaded with font-display: block
// so ligature names (e.g. "chevron_right") never flash as text while the font loads.
//
// Usage:
//   node scripts/material-symbols-subset.mjs           Download the subset woff2 from Google Fonts
//                                                     into each app's assets/fonts directory.
//   node scripts/material-symbols-subset.mjs --check   Scan apps/ and libs/ for icon names; exit 1 if
//                                                     any used icon is missing from the allowlist
//                                                     (warns about unused allowlist entries).
//
// When adding an icon: add its name to material-symbols-icons.json, run without flags, and commit
// the regenerated font files.

import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ALLOWLIST_PATH = join(ROOT, 'scripts', 'material-symbols-icons.json');
const FONT_FILE_NAME = 'material-symbols-outlined.woff2';
const FONT_OUTPUT_DIRS = [
  'apps/demo-app/src/assets/fonts',
  'apps/my-work/src/assets/fonts',
];
const SCAN_DIRS = ['apps', 'libs'];
const SKIP_DIRS = new Set([
  'node_modules',
  'dist',
  '.angular',
  'coverage',
  '.nx',
]);
const SKIP_FILE = /\.(cy|spec)\.ts$/;
const SCAN_EXTENSIONS = /\.(html|ts|md)$/;
const CHROME_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const ICON_NAME = /^[a-z0-9_]+$/;
// Element with the icon class whose text content is the ligature name (or an interpolation).
const ICON_ELEMENT =
  /<[a-zA-Z][\w-]*\b[^>]*\bclass="[^"]*\bmaterial-symbols-outlined\b[^"]*"[^>]*>\s*([^<]*?)\s*</g;
// Icon names passed through inputs/properties, e.g. `sortIcon = 'arrow_upward'` or
// `[sortIcon]="'arrow_upward'"` / `sortIcon="arrow_upward"` in templates.
const ICON_PROPERTY_TS =
  /\b\w*[iI]con\w*\s*(?::[^=;\n]+)?=\s*['"`]([a-z0-9_]+)['"`]/g;
const ICON_BINDING_HTML =
  /(?:\[\w*[iI]con\w*\]="'([a-z0-9_]+)'"|\s\w*[iI]con\w*="([a-z0-9_]+)")/g;

function readAllowlist() {
  const icons = JSON.parse(readFileSync(ALLOWLIST_PATH, 'utf8'));
  const sorted = [...new Set(icons)].sort();
  if (JSON.stringify(sorted) !== JSON.stringify(icons)) {
    throw new Error(
      `${relative(ROOT, ALLOWLIST_PATH)} must be sorted and free of duplicates.`
    );
  }
  const invalid = icons.filter((icon) => !ICON_NAME.test(icon));
  if (invalid.length) {
    throw new Error(`Invalid icon names in allowlist: ${invalid.join(', ')}`);
  }
  return icons;
}

function* walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) yield* walk(join(dir, entry.name));
    } else if (
      SCAN_EXTENSIONS.test(entry.name) &&
      !SKIP_FILE.test(entry.name)
    ) {
      yield join(dir, entry.name);
    }
  }
}

function addUsage(used, icon, file) {
  if (!used.has(icon)) used.set(icon, new Set());
  used.get(icon).add(relative(ROOT, file).replaceAll('\\', '/'));
}

function scanSources() {
  const used = new Map();
  const dynamic = [];
  for (const scanDir of SCAN_DIRS) {
    const absDir = join(ROOT, scanDir);
    if (!existsSync(absDir)) continue;
    for (const file of walk(absDir)) {
      let source = readFileSync(file, 'utf8');
      // Fenced code blocks in markdown are rendered as code samples, not icons.
      if (file.endsWith('.md'))
        source = source.replace(/^```[\s\S]*?^```/gm, '');
      for (const [, content] of source.matchAll(ICON_ELEMENT)) {
        if (ICON_NAME.test(content)) addUsage(used, content, file);
        else if (content) dynamic.push(`${relative(ROOT, file)}: ${content}`);
      }
      const propertyPattern = file.endsWith('.ts')
        ? ICON_PROPERTY_TS
        : ICON_BINDING_HTML;
      for (const [, bound, literal] of source.matchAll(propertyPattern)) {
        addUsage(used, bound ?? literal, file);
      }
    }
  }
  return { used, dynamic };
}

function check() {
  const allowlist = readAllowlist();
  const { used, dynamic } = scanSources();
  const missing = [...used.keys()]
    .filter((icon) => !allowlist.includes(icon))
    .sort();
  const unused = allowlist.filter((icon) => !used.has(icon));

  console.log(
    `Material Symbols used (${used.size}): ${[...used.keys()].sort().join(', ')}`
  );
  if (dynamic.length) {
    console.log(
      'Dynamic icon bindings (resolved via *Icon property/input literals):\n  ' +
        dynamic.join('\n  ')
    );
  }
  if (unused.length) {
    console.warn(
      `Warning: allowlisted icons not found in sources: ${unused.join(', ')}`
    );
  }
  const missingFonts = FONT_OUTPUT_DIRS.map((dir) =>
    join(dir, FONT_FILE_NAME)
  ).filter((file) => !existsSync(join(ROOT, file)));
  if (missingFonts.length) {
    console.error(
      `Missing font files (run without --check): ${missingFonts.join(', ')}`
    );
  }
  if (missing.length) {
    console.error(
      `Icons used but missing from ${relative(ROOT, ALLOWLIST_PATH)}:\n` +
        missing
          .map((icon) => `  ${icon} (${[...used.get(icon)].join(', ')})`)
          .join('\n') +
        '\nAdd them to the allowlist and run `node scripts/material-symbols-subset.mjs`.'
    );
  }
  if (missing.length || missingFonts.length) process.exit(1);
  console.log('Material Symbols allowlist is up to date.');
}

async function download() {
  const icons = readAllowlist();
  const cssUrl =
    'https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0,0' +
    `&icon_names=${icons.join(',')}&display=block`;
  const headers = { 'User-Agent': CHROME_UA };
  const cssResponse = await fetch(cssUrl, { headers });
  if (!cssResponse.ok)
    throw new Error(`Failed to fetch ${cssUrl}: ${cssResponse.status}`);
  const css = await cssResponse.text();
  const fontUrl = css.match(
    /url\((https:[^)]+)\)\s*format\(['"]woff2['"]\)/
  )?.[1];
  if (!fontUrl)
    throw new Error(`No woff2 URL found in Google Fonts CSS:\n${css}`);

  const fontResponse = await fetch(fontUrl, { headers });
  if (!fontResponse.ok)
    throw new Error(`Failed to fetch ${fontUrl}: ${fontResponse.status}`);
  const font = Buffer.from(await fontResponse.arrayBuffer());

  for (const dir of FONT_OUTPUT_DIRS) {
    mkdirSync(join(ROOT, dir), { recursive: true });
    writeFileSync(join(ROOT, dir, FONT_FILE_NAME), font);
    console.log(
      `Wrote ${dir}/${FONT_FILE_NAME} (${font.length} bytes, ${icons.length} icons)`
    );
  }
}

if (process.argv.includes('--check')) {
  check();
} else {
  download().catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
