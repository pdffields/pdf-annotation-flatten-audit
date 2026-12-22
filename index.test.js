const test = require('node:test');
const assert = require('node:assert/strict');
const { auditPdfForFlattening } = require('./index.js');

test('detects unflattened widgets, sticky notes, stamps, JavaScript, and incremental revisions', () => {
  const draft = Buffer.from(
    '%PDF-1.7\n1 0 obj<</AcroForm 2 0 R/OCProperties 3 0 R>>endobj\n' +
    '4 0 obj<</Subtype/Widget>>endobj\n5 0 obj<</Subtype/Text>>endobj\n6 0 obj<</Subtype/Stamp>>endobj\n' +
    '7 0 obj<</S/JavaScript>>endobj\n%%EOF\n%%EOF'
  );
  const r = auditPdfForFlattening(draft, 'contract-draft.pdf');
  assert.equal(r.needsFlattening, true);
  assert.equal(r.totalInteractiveItems, 3);
  assert.equal(r.counts.widgets, 1);
  assert.equal(r.counts.stickyNotes, 1);
  assert.equal(r.counts.stamps, 1);
  assert.equal(r.hasJavaScript, true);
  assert.equal(r.hasOptionalLayers, true);
  assert.equal(r.eofRevisions, 2);
});

test('passes already-flattened single-revision static PDFs', () => {
  const flat = Buffer.from('%PDF-1.7\n1 0 obj<</Type/Page>>endobj\n%%EOF');
  const r = auditPdfForFlattening(flat, 'final-flattened.pdf');
  assert.equal(r.needsFlattening, false);
  assert.equal(r.totalInteractiveItems, 0);
});
