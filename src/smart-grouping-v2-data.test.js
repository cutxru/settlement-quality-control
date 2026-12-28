import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialPatients,
  computeSchemeSettlement,
  filterPatients,
  getGroupingStatusCounts,
  filterEvidence,
  getEvidenceCategory,
  getEvidenceSubTitle,
  groupEvidenceByCategory,
  getEvidenceSummary,
  getGroupingAnalysisSteps,
  getClinicalItemSupport,
  getRelationAnalysis,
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

test('filters 6 patients by grouping status, counts, and search keyword', () => {
  const patients = createInitialPatients();
  assert.equal(patients.length, 6);
  assert.deepEqual(getGroupingStatusCounts(patients), { 已完成: 4, 进行中: 1, 分组失败: 1 });
  assert.equal(filterPatients(patients, '', '已完成').length, 4);
  assert.equal(filterPatients(patients, '', '进行中').length, 1);
  assert.equal(filterPatients(patients, '', '分组失败').length, 1);
  assert.equal(filterPatients(patients, 'ZY20261205118', '已完成')[0].name, '李秀兰');
  assert.equal(filterPatients(patients, '骨科', '分组失败')[0].name, '王磊');
  assert.deepEqual(getGroupingStatusCounts(patients, '肿瘤'), { 已完成: 0, 进行中: 1, 分组失败: 0 });
});

test('filters evidence by code and tab cleanly', () => {
  const zjg = createInitialPatients()[0];
  assert.equal(filterEvidence(zjg, 'medical', 'I10').length, 1);
  assert.equal(filterEvidence(zjg, 'knowledge', 'I10').length, 0);
  assert.equal(filterEvidence(zjg, 'medical', '').length, 4);
  assert.equal(filterEvidence(zjg, 'knowledge', '').length, 2);
});

test('groups medical evidence by document category and builds summary', () => {
  const zjg = createInitialPatients()[0];
  assert.equal(getEvidenceCategory(zjg.medicalEvidence[0]), '入院记录');
  assert.equal(getEvidenceSubTitle(zjg.medicalEvidence[0]), '既往史');
  assert.equal(getEvidenceCategory(zjg.medicalEvidence[3]), '手术记录');
  assert.equal(getEvidenceSubTitle(zjg.medicalEvidence[3]), '介入记录');

  const allGroups = groupEvidenceByCategory(zjg.medicalEvidence, 'all');
  assert.deepEqual(allGroups.map(g => [g.type, g.items.length]), [
    ['入院记录', 2],
    ['病程记录', 1],
    ['手术记录', 1],
  ]);

  const filtered = groupEvidenceByCategory(zjg.medicalEvidence, '手术记录');
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].items.length, 1);

  const scheme3 = zjg.schemes.find(s => s.id === 'zjg-3');
  const i10Ev = filterEvidence(zjg, 'medical', 'I10');
  const summary = getEvidenceSummary(zjg, scheme3, i10Ev, 'I10');
  assert.match(summary, /高血压病/);
  assert.match(summary, /186\/104mmHg/);
});

test('builds grouping steps, support badges, and relation analysis cleanly', () => {
  const zjg = createInitialPatients()[0];
  const scheme1 = zjg.schemes[0];
  const scheme3 = zjg.schemes[2];

  const steps1 = getGroupingAnalysisSteps(zjg, scheme1);
  assert.equal(steps1.length, 3);
  assert.equal(steps1[2].status, 'pass');

  const steps3 = getGroupingAnalysisSteps(zjg, scheme3);
  assert.equal(steps3[2].status, 'error');

  assert.equal(getClinicalItemSupport(zjg, scheme1.diagnoses[0]).label, '强支持');
  assert.equal(getClinicalItemSupport(zjg, scheme3.diagnoses[0]).label, '编码偏差');
  assert.equal(getClinicalItemSupport(zjg, scheme1.diagnoses[2]).label, '支持');

  const rel = getRelationAnalysis(zjg, scheme1);
  assert.equal(rel.hasPair, true);
  assert.equal(rel.levelLabel, '高度一致');
  assert.equal(rel.dimensions.length, 3);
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
