#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const WARN_LINES = 280;
export const MAX_LINES = 350;

const LAYER_RANKS = {
  shared: 0,
  data: 1,
  features: 2,
  app: 3,
};

export function countLines(text) {
  if (!text) return 0;
  return text.split('\n').length - Number(text.endsWith('\n'));
}

function getAllFiles(dir, extensions = ['.ts', '.js', '.css']) {
  let results = [];
  if (!fs.existsSync(dir)) return results;
  for (const file of fs.readdirSync(dir)) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      results = results.concat(getAllFiles(fullPath, extensions));
    } else if (extensions.some((ext) => file.endsWith(ext))) {
      results.push(fullPath);
    }
  }
  return results;
}

function getLayer(srcDir, filePath) {
  const rel = path.relative(srcDir, filePath);
  return rel.split(path.sep)[0];
}

function getFeature(srcDir, filePath) {
  const rel = path.relative(srcDir, filePath);
  const parts = rel.split(path.sep);
  return parts[0] === 'features' && parts.length >= 2 ? parts[1] : null;
}

/**
 * Strips JS/TS line and block comments while preserving string/template literals.
 * Also returns extracted string/template literal contents for HTML inspection.
 */
function scanJsCode(source) {
  let codeWithoutComments = '';
  const literals = [];
  let i = 0;
  const len = source.length;

  while (i < len) {
    const ch = source[i];
    const next = source[i + 1];

    if (ch === '/' && next === '/') {
      i += 2;
      while (i < len && source[i] !== '\n') i++;
      continue;
    }

    if (ch === '/' && next === '*') {
      i += 2;
      while (i < len && !(source[i] === '*' && source[i + 1] === '/')) i++;
      i += 2;
      codeWithoutComments += ' ';
      continue;
    }

    if (ch === "'" || ch === '"' || ch === '`') {
      const quote = ch;
      let lit = '';
      codeWithoutComments += ch;
      i++;
      while (i < len) {
        const c = source[i];
        if (c === '\\' && i + 1 < len) {
          lit += c + source[i + 1];
          codeWithoutComments += c + source[i + 1];
          i += 2;
          continue;
        }
        if (c === quote) {
          codeWithoutComments += c;
          i++;
          break;
        }
        lit += c;
        codeWithoutComments += c;
        i++;
      }
      literals.push(lit);
      continue;
    }

    codeWithoutComments += ch;
    i++;
  }

  return { codeWithoutComments, literals };
}

function findInlineHandlersInHtml(html) {
  const cleanHtml = html.replace(/<!--[\s\S]*?-->/g, '');
  const found = [];
  const tagRegex = /<[a-zA-Z][a-zA-Z0-9-]*\b[^>]*>/g;
  const attrRegex = /\s(on[a-zA-Z]+)\s*=/g;
  let tagMatch;
  while ((tagMatch = tagRegex.exec(cleanHtml)) !== null) {
    const tag = tagMatch[0];
    let attrMatch;
    while ((attrMatch = attrRegex.exec(tag)) !== null) {
      found.push(attrMatch[1]);
    }
  }
  return found;
}

function extractImports(codeWithoutComments) {
  const imports = [];
  const importRegex = /(?:(?:import|export)\s+(?:[\s\S]*?\s+from\s+)?|import\s*\(\s*)['"](.*?)['"]/g;
  let match;
  while ((match = importRegex.exec(codeWithoutComments)) !== null) {
    imports.push(match[1]);
  }
  return imports;
}

function resolveImportTarget(srcDir, fromFile, importPath) {
  if (importPath.startsWith('@')) {
    const sub = importPath.slice(1);
    const parts = sub.split('/');
    const toLayer = parts[0];
    const toFeature = toLayer === 'features' && parts.length >= 2 ? parts[1] : null;
    return {
      toLayer,
      toFeature,
      resolvedPath: path.resolve(srcDir, sub),
    };
  }

  if (importPath.startsWith('.')) {
    const resolved = path.resolve(path.dirname(fromFile), importPath);
    if (resolved.startsWith(srcDir + path.sep) || resolved === srcDir) {
      return {
        toLayer: getLayer(srcDir, resolved),
        toFeature: getFeature(srcDir, resolved),
        resolvedPath: resolved,
      };
    }
  }

  return { toLayer: null, toFeature: null, resolvedPath: null };
}

export function runArchitectureCheck(rootDir = process.cwd(), options = {}) {
  const quiet = Boolean(options.quiet);
  const srcDir = path.resolve(rootDir, 'src');
  const htmlFile = path.resolve(rootDir, 'index.html');

  const errors = [];
  const warnings = [];
  const logs = [];

  const log = (msg) => {
    logs.push(msg);
    if (!quiet) console.log(msg);
  };
  const warn = (msg) => {
    warnings.push(msg);
    if (!quiet) console.warn(`⚠️  Architecture Pre-Check: ${msg}`);
  };
  const error = (msg) => {
    errors.push(msg);
    if (!quiet) console.error(`❌ Architecture Violation: ${msg}`);
  };

  // 1. Line Count Check (<= 350 hard limit, >= 280 pre-check warning)
  log(`🔍 Checking line count limits (warn >= ${WARN_LINES}, max ${MAX_LINES} lines)...`);
  if (fs.existsSync(srcDir)) {
    const srcFiles = getAllFiles(srcDir);
    let checkedCount = 0;
    let lineViolations = 0;
    for (const file of srcFiles) {
      const lines = countLines(fs.readFileSync(file, 'utf8'));
      const rel = path.relative(rootDir, file);
      if (lines > MAX_LINES) {
        error(`File ${rel} exceeds ${MAX_LINES} lines (actual: ${lines})`);
        lineViolations++;
      } else {
        if (lines >= WARN_LINES) {
          warn(`File ${rel} reached pre-check threshold (${lines}/${MAX_LINES} lines)`);
        }
        checkedCount++;
      }
    }
    if (lineViolations === 0) {
      log(`✅ Checked ${checkedCount} file(s) for line count constraints (all <= ${MAX_LINES} lines)`);
    }
  }

  // 2. Inline Event Handlers Check in index.html & TS-generated HTML
  log('🔍 Checking index.html and TS templates for inline event handlers...');
  let inlineViolations = 0;
  if (fs.existsSync(htmlFile)) {
    const matches = findInlineHandlersInHtml(fs.readFileSync(htmlFile, 'utf8'));
    if (matches.length > 0) {
      error(`index.html contains ${matches.length} inline event handler(s): ${matches.join(', ')}`);
      inlineViolations++;
    }
  }

  const tsFiles = fs.existsSync(srcDir) ? getAllFiles(srcDir, ['.ts']) : [];
  const scannedTs = new Map();
  for (const file of tsFiles) {
    const scanned = scanJsCode(fs.readFileSync(file, 'utf8'));
    scannedTs.set(file, scanned);
    const tsInlineMatches = scanned.literals.flatMap((lit) => findInlineHandlersInHtml(lit));
    if (tsInlineMatches.length > 0) {
      const rel = path.relative(rootDir, file);
      error(`${rel} contains ${tsInlineMatches.length} inline event handler(s) in HTML template: ${tsInlineMatches.join(', ')}`);
      inlineViolations++;
    }
  }
  if (inlineViolations === 0) {
    log('✅ index.html and TS templates contain 0 inline event handlers');
  }

  // 3. Layer Isolation Rules & Cross-Feature Import Restrictions
  log('🔍 Checking 4-tier layer isolation & feature boundary rules...');
  let layerViolations = 0;
  for (const file of tsFiles) {
    const fromLayer = getLayer(srcDir, file);
    if (!Object.prototype.hasOwnProperty.call(LAYER_RANKS, fromLayer)) continue;
    const fromFeature = getFeature(srcDir, file);
    const { codeWithoutComments } = scannedTs.get(file);

    for (const importPath of extractImports(codeWithoutComments)) {
      const { toLayer, toFeature } = resolveImportTarget(srcDir, file, importPath);
      if (!toLayer || !Object.prototype.hasOwnProperty.call(LAYER_RANKS, toLayer)) continue;

      const rel = path.relative(rootDir, file);
      if (LAYER_RANKS[toLayer] > LAYER_RANKS[fromLayer]) {
        error(`Illegal upward import in ${rel} (layer '${fromLayer}') importing from '${toLayer}': ${importPath}`);
        layerViolations++;
      } else if (
        fromLayer === 'features' &&
        toLayer === 'features' &&
        fromFeature &&
        toFeature &&
        fromFeature !== toFeature
      ) {
        error(`Illegal cross-feature import in ${rel} ('${fromFeature}' -> '${toFeature}'): ${importPath}`);
        layerViolations++;
      }
    }
  }
  if (layerViolations === 0) {
    log('✅ 4-tier layer isolation & feature boundary rules verified');
  }

  // 4. Circular Dependency Detection
  log('🔍 Checking for circular dependencies...');
  const adj = new Map();
  for (const f of tsFiles) adj.set(f, []);

  for (const file of tsFiles) {
    const { codeWithoutComments } = scannedTs.get(file);
    for (const importPath of extractImports(codeWithoutComments)) {
      const { resolvedPath } = resolveImportTarget(srcDir, file, importPath);
      if (!resolvedPath) continue;
      for (const ext of ['', '.ts', '/index.ts']) {
        const cand = resolvedPath + ext;
        if (fs.existsSync(cand) && !fs.statSync(cand).isDirectory()) {
          adj.get(file)?.push(cand);
          break;
        }
      }
    }
  }

  const visited = new Set();
  const recStack = new Set();
  let cycleViolations = 0;

  function detectCycle(node, pathStack = []) {
    visited.add(node);
    recStack.add(node);
    pathStack.push(node);

    for (const neighbor of adj.get(node) || []) {
      if (!visited.has(neighbor)) {
        if (detectCycle(neighbor, pathStack)) return true;
      } else if (recStack.has(neighbor)) {
        const cycle = pathStack
          .slice(pathStack.indexOf(neighbor))
          .concat(neighbor)
          .map((p) => path.relative(rootDir, p))
          .join(' -> ');
        error(`Circular dependency detected: ${cycle}`);
        cycleViolations++;
        return true;
      }
    }

    recStack.delete(node);
    pathStack.pop();
    return false;
  }

  for (const node of tsFiles) {
    if (!visited.has(node)) detectCycle(node);
  }
  if (cycleViolations === 0) {
    log('✅ Circular dependency check passed (0 cycles detected)');
  }

  if (errors.length > 0) {
    if (!quiet) console.error('\n❌ Architecture check failed.');
  } else {
    log('✅ All architecture rules satisfied.');
  }

  return { ok: errors.length === 0, errors, warnings, logs };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const result = runArchitectureCheck(process.cwd());
  process.exit(result.ok ? 0 : 1);
}
