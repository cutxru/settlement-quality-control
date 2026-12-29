import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDetailHash,
  buildDetailHref,
  isStandaloneDetailHash,
  parseHashRoute,
} from './detail-tab-nav.js';

test('buildDetailHash and buildDetailHref construct clean deep-link URLs for all detail pages', () => {
  assert.equal(buildDetailHash('smartGrouping', 'SIM20260718'), '#smartGrouping?detail=SIM20260718');
  assert.equal(
    buildDetailHash('patients', 'ZY202610201', { focus: 'issues' }),
    '#patients?detail=ZY202610201&focus=issues',
  );
  assert.equal(buildDetailHash('smartGrouping', ''), '#smartGrouping');

  const fullHref = buildDetailHref(
    'smartGrouping',
    'SIM4978068',
    {},
    'http://localhost:3000/#smartGrouping',
  );
  assert.equal(fullHref, 'http://localhost:3000/#smartGrouping?detail=SIM4978068');
});

test('parseHashRoute decodes detail IDs, query params, and detects standalone detail mode', () => {
  const gu = parseHashRoute('#smartGrouping?detail=SIM20260718');
  assert.equal(gu.page, 'smartGrouping');
  assert.equal(gu.detailId, 'SIM20260718');
  assert.equal(isStandaloneDetailHash('#smartGrouping?detail=SIM20260718'), true);

  const patientWithFocus = parseHashRoute('#patients?detail=ZY202610201&focus=issues');
  assert.equal(patientWithFocus.page, 'patients');
  assert.equal(patientWithFocus.detailId, 'ZY202610201');
  assert.equal(patientWithFocus.params.focus, 'issues');

  const encoded = parseHashRoute('#auditPatientResults?detail=ENC%2F2026-01');
  assert.equal(encoded.detailId, 'ENC/2026-01');

  const list = parseHashRoute('#smartGrouping');
  assert.equal(list.page, 'smartGrouping');
  assert.equal(list.detailId, '');
  assert.equal(isStandaloneDetailHash('#smartGrouping'), false);
});
