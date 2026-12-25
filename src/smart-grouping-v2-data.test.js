import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialPatients,
  computeSchemeSettlement,
  filterPatients,
  filterEvidence,
  createCustomScheme,
  formatMoney,
} from './smart-grouping-v2-data.js';

test('computes settlement figures matching screenshot FM15 case', () => {
  const s = computeSchemeSettlement(41280.5, 28288.0, 0.8);
  assert.equal(s.balance, -12992.5);
  assert.equal(s.isLoss, true);
  assert.equal(s.ratio, 1.46);
  assert.equal(s.ratioLabel, '正常倍率');
  assert.equal(s.diffPct, 45.9);
  assert.equal(s.fundPay, 33024.4);
  assert.equal(s.selfPay, 8256.1);
  assert.equal(s.reimbursementPct, 80);
});

test('filters 6 patients by mode, status, loss, and search keyword', () => {
  const patients = createInitialPatients();
  assert.equal(patients.length, 6);
  assert.equal(filterPatients(patients, '', 'DRG').length, 4);
  assert.equal(filterPatients(patients, '', 'DIP').length, 2);
  assert.equal(filterPatients(patients, '', '待审核').length, 2);
  assert.equal(filterPatients(patients, '', '有风险').length, 1);
  assert.equal(filterPatients(patients, '', 'loss').length, 4);
  assert.equal(filterPatients(patients, 'ZY20261205118', 'all')[0].name, '李秀兰');
  assert.equal(filterPatients(patients, '骨科', 'all')[0].name, '王磊');
});

test('filters evidence by code and tab cleanly', () => {
  const zjg = createInitialPatients()[0];
  assert.equal(filterEvidence(zjg, 'medical', 'I10').length, 1);
  assert.equal(filterEvidence(zjg, 'knowledge', 'I10').length, 0);
  assert.equal(filterEvidence(zjg, 'medical', '').length, 4);
  assert.equal(filterEvidence(zjg, 'knowledge', '').length, 2);
});

test('creates a custom scheme with calculated pay standard', () => {
  const zjg = createInitialPatients()[0];
  const created = createCustomScheme(zjg, {
    code: 'fm19',
    title: '自定义模拟入组方案',
    rw: 2.9,
    rate: 12800,
    ccLevel: 'MCC',
  });
  assert.equal(created.name, '方案四');
  assert.equal(created.code, 'FM19');
  assert.equal(created.payStandard, 37120);
  assert.equal(formatMoney(-12992.5), '-12,992.50');
  assert.equal(formatMoney(459.2, { signed: true }), '+459.20');
});
