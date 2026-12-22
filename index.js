#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');

function auditPdfForFlattening(buf, fileName) {
  const text = buf.toString('latin1');
  if (!text.startsWith('%PDF-')) {
    throw new Error(`Not a valid PDF file: ${fileName}`);
  }
  const counts = {
    widgets: (text.match(/\/Subtype\s*\/Widget\b/g) || []).length,
    stickyNotes: (text.match(/\/Subtype\s*\/Text\b/g) || []).length,
    popups: (text.match(/\/Subtype\s*\/Popup\b/g) || []).length,
    freeText: (text.match(/\/Subtype\s*\/FreeText\b/g) || []).length,
    highlights: (text.match(/\/Subtype\s*\/Highlight\b/g) || []).length,
    stamps: (text.match(/\/Subtype\s*\/Stamp\b/g) || []).length,
    inkDrawings: (text.match(/\/Subtype\s*\/Ink\b/g) || []).length,
    signatures: (text.match(/\/FT\s*\/Sig\b/g) || []).length
  };
  const hasAcroForm = /\/AcroForm\b/.test(text);
  const hasJavaScript = /\/JavaScript\b|\/JS\b/.test(text);
  const hasOptionalLayers = /\/OCProperties\b/.test(text);
  const eofRevisions = (text.match(/%%EOF/g) || []).length;
  const totalInteractiveItems = Object.values(counts).reduce((a, b) => a + b, 0);

  return {
    file: path.basename(fileName),
    bytes: buf.byteLength,
    needsFlattening: totalInteractiveItems > 0 || hasAcroForm || hasJavaScript || eofRevisions > 1,
    totalInteractiveItems,
    counts,
    hasAcroForm,
    hasJavaScript,
    hasOptionalLayers,
    eofRevisions,
    webTool: 'https://www.pdffields.com/flatten-pdf'
  };
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const asJson = args.includes('--json');
  const target = args.find((a) => !a.startsWith('--'));
  if (!target) {
    console.error('Usage: pdf-annotation-flatten-audit <file.pdf> [--json]');
    process.exit(1);
  }
  const r = auditPdfForFlattening(fs.readFileSync(target), target);
  if (asJson) console.log(JSON.stringify(r, null, 2));
  else {
    console.log(`${r.file} | Needs Flattening: ${r.needsFlattening} | Interactive Items: ${r.totalInteractiveItems} | Revisions: ${r.eofRevisions} | JS: ${r.hasJavaScript}`);
    console.log(`Flatten locally in browser: ${r.webTool}`);
  }
  if (r.needsFlattening) process.exit(2);
}

module.exports = { auditPdfForFlattening };
