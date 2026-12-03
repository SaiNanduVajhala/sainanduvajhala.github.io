import { existsSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const PY_RENDER = [
  'import sys',
  'import pypdfium2 as pdfium',
  'pdf = pdfium.PdfDocument(sys.argv[1])',
  'img = pdf[0].render(scale=3.0).to_pil()',
  'img.save(sys.argv[2], "WEBP", lossless=True, quality=100)'
].join('; ');

function runPythonRender(pdfPath, outPath) {
  for (const bin of ['python', 'python3']) {
    try {
      execFileSync(bin, ['-c', PY_RENDER, pdfPath, outPath], { stdio: 'inherit' });
      return true;
    } catch {
      // Try next python executable
    }
  }
  return false;
}

export function syncResumeTexture({ force = false } = {}) {
  const pdfPath = resolve('public/Vajhala_Sai_Nandu_AI_ML_Engineer_Resume.pdf');
  const outPath = resolve('public/resume-sheet.webp');

  if (!existsSync(pdfPath)) return false;

  const needsRender =
    force ||
    !existsSync(outPath) ||
    statSync(pdfPath).mtimeMs > statSync(outPath).mtimeMs;

  if (!needsRender) return false;

  if (runPythonRender(pdfPath, outPath)) {
    console.log('Synced public/resume-sheet.webp from PDF.');
    return true;
  }

  if (existsSync(outPath)) {
    console.warn('Skipping resume texture sync (Python/pypdfium2 unavailable); using existing resume-sheet.webp.');
  } else {
    console.warn('Could not generate public/resume-sheet.webp: install Python + pypdfium2.');
  }
  return false;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  syncResumeTexture({ force: process.argv.includes('--force') });
}
