import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  MAX_LINES,
  WARN_LINES,
  countLines,
  runArchitectureCheck,
} from '../../scripts/check-architecture.mjs';

const tempDirs: string[] = [];

function makeTempProject(files: Record<string, string>): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'eyoklama-arch-'));
  tempDirs.push(dir);
  for (const [relPath, content] of Object.entries(files)) {
    const full = path.join(dir, relPath);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content, 'utf8');
  }
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir && fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe('check-architecture countLines', () => {
  it('handles empty, LF, and CRLF line endings accurately', () => {
    expect(countLines('')).toBe(0);
    expect(countLines('single line')).toBe(1);
    expect(countLines('single line\n')).toBe(1);
    expect(countLines('a\nb\n')).toBe(2);
    expect(countLines('a\r\nb\r\n')).toBe(2);
    expect(countLines(`${'x\n'.repeat(350)}`)).toBe(350);
    expect(countLines(`${'x\r\n'.repeat(350)}`)).toBe(350);
    expect(countLines(`${'x\n'.repeat(351)}`)).toBe(351);
    expect(countLines(`${'x\r\n'.repeat(351)}`)).toBe(351);
  });
});

describe('check-architecture line limits', () => {
  it('separates 280-line pre-check warning from 350-line hard limit', () => {
    const okDir = makeTempProject({
      'index.html': '<button data-action="ok">OK</button>\n',
      'src/shared/small.ts': `${'const a = 1;\n'.repeat(WARN_LINES - 1)}`,
      'src/shared/warn.ts': `${'const b = 1;\n'.repeat(WARN_LINES)}`,
      'src/shared/exact.ts': `${'const c = 1;\n'.repeat(MAX_LINES)}`,
    });
    const okResult = runArchitectureCheck(okDir, { quiet: true });
    expect(okResult.ok).toBe(true);
    expect(okResult.errors).toHaveLength(0);
    expect(okResult.warnings).toHaveLength(2);

    const failDir = makeTempProject({
      'index.html': '<button data-action="ok">OK</button>\n',
      'src/shared/too-long.ts': `${'const d = 1;\n'.repeat(MAX_LINES + 1)}`,
    });
    const failResult = runArchitectureCheck(failDir, { quiet: true });
    expect(failResult.ok).toBe(false);
    expect(failResult.errors.some((e: string) => e.includes('too-long.ts'))).toBe(true);
  });
});

describe('check-architecture layer and feature boundaries', () => {
  it('allows same-feature imports and rejects cross-feature imports', () => {
    const validDir = makeTempProject({
      'index.html': '<div></div>',
      'src/features/classes/a.ts': "import { helper } from './b';\nexport const x = helper;\n",
      'src/features/classes/b.ts': 'export const helper = 1;\n',
    });
    expect(runArchitectureCheck(validDir, { quiet: true }).ok).toBe(true);

    const invalidRelativeDir = makeTempProject({
      'index.html': '<div></div>',
      'src/features/classes/a.ts': "import { report } from '../history/report';\nexport const x = report;\n",
      'src/features/history/report.ts': 'export const report = 1;\n',
    });
    const relRes = runArchitectureCheck(invalidRelativeDir, { quiet: true });
    expect(relRes.ok).toBe(false);
    expect(relRes.errors.some((e: string) => e.includes("'classes' -> 'history'"))).toBe(true);

    const invalidAliasDir = makeTempProject({
      'index.html': '<div></div>',
      'src/features/classes/a.ts': "import { report } from '@features/history/report';\nexport const x = report;\n",
      'src/features/history/report.ts': 'export const report = 1;\n',
    });
    const aliasRes = runArchitectureCheck(invalidAliasDir, { quiet: true });
    expect(aliasRes.ok).toBe(false);
    expect(aliasRes.errors.some((e: string) => e.includes("'classes' -> 'history'"))).toBe(true);
  });

  it('ignores commented-out imports', () => {
    const dir = makeTempProject({
      'index.html': '<div></div>',
      'src/features/classes/a.ts': "// import { report } from '../history/report';\n/* import '@app/shell'; */\nexport const ok = true;\n",
    });
    expect(runArchitectureCheck(dir, { quiet: true }).ok).toBe(true);
  });
});

describe('check-architecture inline event handlers', () => {
  it('rejects inline handlers in index.html and TS templates, allows data-action and comments', () => {
    const validDir = makeTempProject({
      'index.html': '<!-- <button onclick="bad()"> -->\n<button data-action="save">Kaydet</button>\n',
      'src/features/classes/view.ts': [
        '// <button onclick="commented()">',
        '/* <img onerror="commented()"> */',
        'export const html = `<!-- <div onload="x()"> --> <button data-action="save">Kaydet</button>`;',
        'export const online = true;',
      ].join('\n'),
    });
    expect(runArchitectureCheck(validDir, { quiet: true }).ok).toBe(true);

    const badHtmlDir = makeTempProject({
      'index.html': '<button onclick="save()">Kaydet</button>\n',
    });
    const badHtmlRes = runArchitectureCheck(badHtmlDir, { quiet: true });
    expect(badHtmlRes.ok).toBe(false);
    expect(badHtmlRes.errors.some((e: string) => e.includes('index.html'))).toBe(true);

    const badTsDir = makeTempProject({
      'index.html': '<div></div>',
      'src/features/classes/view.ts': 'export const html = `<button onclick="save()">Kaydet</button>`;\n',
    });
    const badTsRes = runArchitectureCheck(badTsDir, { quiet: true });
    expect(badTsRes.ok).toBe(false);
    expect(badTsRes.errors.some((e: string) => e.includes('view.ts'))).toBe(true);
  });
});
