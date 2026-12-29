import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DRG_SCHEMES,
  EMR_MENU_ITEMS,
  HOMEPAGE_DATA,
  computeEnrollmentSettlement,
  countGroupItems,
} from './drg-enrollment-data.js';

test('default scheme 1 matches exact KPI numbers from target screenshot', () => {
  const scheme1 = DRG_SCHEMES[0];
  assert.equal(scheme1.drgCode, 'GR13');
  assert.equal(scheme1.version, '云南省DRG 2.0');

  const result = computeEnrollmentSettlement(scheme1);
  assert.equal(result.standardPayText, '¥ 8312.34');
  assert.equal(result.actualCostText, '¥ 86420.50');
  assert.equal(result.balanceText, '- ¥ 78108.16');
  assert.equal(result.balanceTag, '亏损');
  assert.equal(result.isLoss, true);
  assert.equal(result.weightText, '1.0137');
  assert.equal(result.costRatioText, '10.3967');
  assert.equal(result.settlementType, '高倍率');
  assert.equal(result.ratioTone, 'high');
});

test('inline actual cost override dynamically updates balance, ratio, and settlement type', () => {
  const scheme1 = DRG_SCHEMES[0];

  const normal = computeEnrollmentSettlement(scheme1, 8000);
  assert.equal(normal.isLoss, false);
  assert.equal(normal.balanceTag, '结余');
  assert.equal(normal.balanceText, '¥ 312.34');
  assert.equal(normal.settlementType, '正常倍率');
  assert.equal(normal.ratioTone, 'normal');

  const low = computeEnrollmentSettlement(scheme1, 3000);
  assert.equal(low.settlementType, '低倍率');
  assert.equal(low.ratioTone, 'low');

  const high = computeEnrollmentSettlement(scheme1, 20000);
  assert.equal(high.settlementType, '高倍率');
  assert.equal(high.ratioTone, 'high');
});

test('scheme 2 switches to GD13 surgical DRG with normal ratio', () => {
  const scheme2 = DRG_SCHEMES[1];
  assert.equal(scheme2.drgCode, 'GD13');
  const result = computeEnrollmentSettlement(scheme2);
  assert.equal(result.settlementType, '正常倍率');
  assert.equal(result.ratioTone, 'normal');
  assert.equal(result.isLoss, true);
});

test('diagnosis and surgery item counts, process chain, and EMR menu entries are complete', () => {
  const scheme1 = DRG_SCHEMES[0];
  const scheme2 = DRG_SCHEMES[1];
  assert.equal(countGroupItems(scheme1.diagnosisGroups), 3);
  assert.equal(countGroupItems(scheme1.surgeryGroups), 1);
  assert.deepEqual(scheme1.processChain, ['MDCG', '内科操作组', 'GR1', '伴 CC', 'GR13']);
  assert.deepEqual(scheme2.processChain, ['MDCG', '外科手术组', 'GD1', '伴 CC', 'GD13']);
  assert.equal(EMR_MENU_ITEMS.length, 14);
  assert.equal(HOMEPAGE_DATA.diagnoses.length, 3);
  assert.equal(HOMEPAGE_DATA.surgeries.length, 1);
});
