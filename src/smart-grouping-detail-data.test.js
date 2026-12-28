import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeDetailSettlement,
  filterDetailEvidence,
  getDocumentTypeTabs,
  getSmartGroupingDetail,
  listAllDetailIds,
} from './smart-grouping-detail-data.js';

test('every 智能分组 completed patient has required grouping factors, steps, relation, and evidence', () => {
  const ids = listAllDetailIds();
  assert.ok(ids.length >= 6);

  for (const id of ids) {
    const detail = getSmartGroupingDetail(id);
    assert.ok(detail.name, `${id} has name`);
    assert.ok(detail.result.code && detail.result.name, `${id} has result code and name`);
    assert.ok(detail.factors.paymentMethod, `${id} has paymentMethod`);
    assert.ok(detail.factors.institutionLevel, `${id} has institutionLevel`);
    assert.ok(detail.factors.weight, `${id} has weight`);
    assert.ok(detail.factors.ageText, `${id} has ageText`);
    assert.ok(detail.factors.hospitalDaysText, `${id} has hospitalDaysText`);
    assert.ok(detail.factors.severeText, `${id} has severeText`);
    assert.ok(detail.diagnoses.length >= 2, `${id} has diagnoses`);
    assert.ok(detail.procedures.length >= 1, `${id} has procedures`);
    assert.ok(detail.relation && detail.relation.summary, `${id} has relation analysis`);
    assert.ok(detail.processSteps.length >= 3, `${id} has grouping process steps`);
    assert.ok(detail.medicalRecords.length >= 3, `${id} has medical evidence`);
    assert.ok(detail.knowledgeItems.length >= 1, `${id} has knowledge evidence`);
  }
});

test('computes settlement balance, state label, and cost ratio accurately', () => {
  const gu = getSmartGroupingDetail('SIM20260718');
  const guSettle = computeDetailSettlement(gu);
  assert.equal(guSettle.standardPay, 33920);
  assert.equal(guSettle.actualCost, 31130.5);
  assert.equal(guSettle.balance, 2789.5);
  assert.equal(guSettle.isGain, true);
  assert.equal(guSettle.balanceStateText, '结余');
  assert.equal(guSettle.ratio, 0.92);

  const xu = getSmartGroupingDetail('SIM1645499');
  const xuSettle = computeDetailSettlement(xu);
  assert.equal(xuSettle.isGain, false);
  assert.equal(xuSettle.balanceStateText, '超支');
  assert.equal(xuSettle.balance, -4874.02);
});

test('filters medical and knowledge evidence by diagnosis/procedure/relation focus and document type tab', () => {
  const gu = getSmartGroupingDetail('SIM20260718');

  const all = filterDetailEvidence(gu, { focusKey: 'all', docType: 'all' });
  assert.equal(all.medicalRecords.length, 6);
  assert.equal(all.knowledgeItems.length, 4);
  assert.equal(all.docTabs[0].key, 'all');
  assert.equal(all.docTabs[0].count, 6);

  const byDoc = filterDetailEvidence(gu, { focusKey: 'all', docType: '手术记录' });
  assert.equal(byDoc.medicalRecords.length, 2);
  assert.ok(byDoc.medicalRecords.every(r => r.docType === '手术记录'));

  const byHf = filterDetailEvidence(gu, { focusKey: 'dx:I50.900', docType: 'all' });
  assert.equal(byHf.focusLabel, 'I50.900 心力衰竭');
  assert.equal(byHf.medicalRecords.length, 2);
  assert.equal(byHf.knowledgeItems.length, 1);

  const byRel = filterDetailEvidence(gu, { focusKey: 'rel:main', docType: 'all' });
  assert.equal(byRel.focusLabel, '诊断与手术关联分析');
  assert.ok(byRel.medicalRecords.length >= 2);
  assert.ok(byRel.knowledgeItems.length >= 2);

  // When a previously selected docType doesn't exist in the new focus, resets cleanly to 'all'
  const fallbackDoc = filterDetailEvidence(gu, { focusKey: 'dx:I50.900', docType: '手术记录' });
  assert.equal(fallbackDoc.effectiveDocType, 'all');
  assert.equal(fallbackDoc.medicalRecords.length, 2);

  const tabs = getDocumentTypeTabs(gu.medicalRecords);
  assert.equal(tabs.find(t => t.key === '手术记录')?.count, 2);
});
