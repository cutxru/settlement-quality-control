import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDiagnosisGroups,
  buildFactorDocGroups,
  buildFactorItems,
  buildProcedureGroups,
  buildSchemeComparisonModel,
  computeDetailSettlement,
  filterDetailEvidence,
  getDetailLayoutVariant,
  getDocumentTypeTabs,
  getEvidenceForClinicalItem,
  getSmartGroupingDetail,
  getSmartGroupingDetailSchemes,
  listAllDetailIds,
  validateFeeEdit,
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
  assert.equal(all.medicalRecords.length, 8);
  assert.equal(all.knowledgeItems.length, 4);
  assert.equal(all.docTabs[0].key, 'all');
  assert.equal(all.docTabs[0].count, 8);

  const byDoc = filterDetailEvidence(gu, { focusKey: 'all', docType: '手术记录' });
  assert.equal(byDoc.medicalRecords.length, 2);
  assert.ok(byDoc.medicalRecords.every(r => r.docType === '手术记录'));

  const byHf = filterDetailEvidence(gu, { focusKey: 'dx:I50.900', docType: 'all' });
  assert.equal(byHf.focusLabel, 'I50.900 心力衰竭');
  assert.equal(byHf.medicalRecords.length, 2);
  assert.equal(byHf.knowledgeItems.length, 1);

  const byRel = filterDetailEvidence(gu, { focusKey: 'rel:main', docType: 'all' });
  assert.equal(byRel.focusLabel, '主诊与主手术关联分析');
  assert.ok(byRel.medicalRecords.length >= 2);
  assert.ok(byRel.knowledgeItems.length >= 2);

  // When a previously selected docType doesn't exist in the new focus, resets cleanly to 'all'
  const fallbackDoc = filterDetailEvidence(gu, { focusKey: 'dx:I50.900', docType: '手术记录' });
  assert.equal(fallbackDoc.effectiveDocType, 'all');
  assert.equal(fallbackDoc.medicalRecords.length, 2);

  const tabs = getDocumentTypeTabs(gu.medicalRecords);
  assert.equal(tabs.find(t => t.key === '手术记录')?.count, 2);
});

test('buildDiagnosisGroups and buildProcedureGroups match reference case categories and every Gu item links to evidence', () => {
  const gu = getSmartGroupingDetail('SIM20260718');
  const dxGroups = buildDiagnosisGroups(gu.diagnoses);
  const procGroups = buildProcedureGroups(gu.procedures);

  assert.deepEqual(
    dxGroups.map(g => g.label),
    ['主诊', '伴随诊断', '并发症与不良事件', '待确认或鉴别诊断', '其他诊断'],
  );
  assert.equal(gu.diagnoses.length, 12);
  assert.deepEqual(
    procGroups.map(g => g.label),
    ['主手术', '其他手术'],
  );
  assert.equal(gu.procedures.length, 6);

  for (const item of [...gu.diagnoses, ...gu.procedures]) {
    const ev = filterDetailEvidence(gu, { focusKey: item.key, docType: 'all' });
    assert.ok(ev.medicalRecords.length >= 1, `${item.key} links to at least one medical record`);
    assert.ok(ev.knowledgeItems.length >= 1, `${item.key} links to at least one knowledge item`);
  }

  for (const id of listAllDetailIds()) {
    const detail = getSmartGroupingDetail(id);
    assert.ok(detail.diagnoses.length >= 7, `${id} has rich diagnoses list`);
    assert.ok(detail.procedures.length >= 5, `${id} has rich procedures list`);
    for (const rec of detail.medicalRecords) {
      assert.ok(rec.docType && rec.sectionTitle, `${id}/${rec.id} has docType and field name`);
    }
    for (const item of [...detail.diagnoses, ...detail.procedures]) {
      const ev = filterDetailEvidence(detail, { focusKey: item.key, docType: 'all' });
      assert.ok(ev.medicalRecords.length >= 1, `${id}/${item.key} links to medical evidence`);
      assert.ok(ev.knowledgeItems.length >= 1, `${id}/${item.key} links to knowledge evidence`);
    }
  }

  const lin = getSmartGroupingDetail('SIM1325468');
  assert.deepEqual(
    buildDiagnosisGroups(lin.diagnoses).map(g => g.label),
    ['主诊', '伴随诊断', '并发症与不良事件', '待确认或鉴别诊断', '其他诊断'],
  );
  assert.deepEqual(
    buildProcedureGroups(lin.procedures).map(g => g.label),
    ['主手术', '其他手术'],
  );
});

test('buildFactorItems handles both default factors and arbitrary dynamic fields including empty values', () => {
  const gu = getSmartGroupingDetail('SIM20260718');
  const items = buildFactorItems(gu);
  assert.equal(items.length, 9);
  assert.equal(items[0].label, '医疗付费方式');
  assert.equal(items[0].value, '城镇职工基本医疗保险');
  assert.equal(items[0].docType, '医保结算清单');
  assert.equal(items[0].isEmpty, false);
  const emrItems = buildFactorItems(gu, { sourceType: 'emr' });
  assert.equal(emrItems[0].docType, '病案首页');
  assert.equal(emrItems.find(i => i.key === 'weight')?.docType, '入院记录');
  assert.equal(emrItems.find(i => i.key === 'hospitalDaysText')?.docType, '出院记录');
  const emptyItems = items.filter(i => i.isEmpty);
  assert.equal(emptyItems.length, 3);
  assert.equal(emptyItems[0].displayValue, '—');

  const custom = buildFactorItems({
    factorItems: [
      { key: 'pay', label: '付费方式', value: '城镇职工' },
      { key: 'vent', label: '呼吸机时长', value: '96 小时', mono: true },
      { key: 'empty', label: '新生儿体重', value: '' },
      { key: 'icu', label: 'ICU 天数', value: '7 天', mono: true, tone: 'severe' },
    ],
  });
  assert.equal(custom.length, 4);
  assert.deepEqual(
    custom.map(i => i.label),
    ['付费方式', '呼吸机时长', '新生儿体重', 'ICU 天数'],
  );
  assert.equal(custom[1].docType, '重症监护记录');
  assert.equal(custom[2].isEmpty, true);
  assert.equal(custom[2].displayValue, '—');
  assert.equal(custom[3].tone, 'severe');

  const settlementGroups = buildFactorDocGroups(items.filter(i => !i.isEmpty));
  assert.equal(settlementGroups[0].docType, '医保结算清单');
  assert.equal(settlementGroups[0].isSettlement, true);
  assert.equal(settlementGroups[0].items.length, 4);
  const emrGroups = buildFactorDocGroups(emrItems.filter(i => !i.isEmpty));
  assert.equal(emrGroups.some(g => g.docType === '医保结算清单'), false);
  assert.equal(emrGroups[0].docType, '病案首页');
});

test('computeDetailSettlement supports fee overrides, recalculates balance/ratio, and resets cleanly', () => {
  const gu = getSmartGroupingDetail('SIM20260718');

  const base = computeDetailSettlement(gu);
  assert.equal(base.isModified, false);
  assert.equal(base.isGain, true);
  assert.equal(base.ratioLabel, '正常倍率');
  assert.equal(base.ratioTone, 'normal');

  // Raising actualCost above standardPay flips balance to loss
  const loss = computeDetailSettlement(gu, { actualCost: 36500, standardPay: 33920 });
  assert.equal(loss.isModified, true);
  assert.equal(loss.isGain, false);
  assert.equal(loss.balanceStateText, '超支');
  assert.equal(loss.balanceSign, '-');
  assert.equal(loss.balance, -2580);
  assert.equal(loss.formattedAbsBalance, '2,580.00');
  assert.equal(loss.ratio, 1.08);
  assert.equal(loss.ratioTone, 'normal');

  // High ratio (>= 2) and low ratio (<= 0.4)
  const high = computeDetailSettlement(gu, { actualCost: 70000, standardPay: 33920 });
  assert.equal(high.ratioLabel, '高倍率');
  assert.equal(high.ratioTone, 'high');
  const low = computeDetailSettlement(gu, { actualCost: 12000, standardPay: 33920 });
  assert.equal(low.ratioLabel, '低倍率');
  assert.equal(low.ratioTone, 'low');

  // Resetting overrides restores exact base state
  const reset = computeDetailSettlement(gu, null);
  assert.equal(reset.isModified, false);
  assert.equal(reset.balance, 2789.5);
});

test('validateFeeEdit validates numeric ranges and rejects invalid fee input', () => {
  assert.equal(validateFeeEdit({ actualCost: '', standardPay: '33920' }).valid, false);
  assert.equal(validateFeeEdit({ actualCost: '-10', standardPay: '33920' }).valid, false);
  assert.equal(validateFeeEdit({ actualCost: 'abc', standardPay: '33920' }).valid, false);
  assert.equal(validateFeeEdit({ actualCost: '31000', standardPay: '0' }).valid, false);

  const ok = validateFeeEdit({ actualCost: '35,120.556', standardPay: '33,920' });
  assert.equal(ok.valid, true);
  assert.equal(ok.actualCost, 35120.56);
  assert.equal(ok.standardPay, 33920);
});

test('getDetailLayoutVariant assigns each patient starting from 沈明辉 to its designated layout style while keeping 顾明远 unchanged', () => {
  assert.equal(getDetailLayoutVariant('SIM20260718'), 'split');
  assert.equal(getDetailLayoutVariant('SIM4978068'), 'layout-a');
  assert.equal(getDetailLayoutVariant('SIM9969980'), 'layout-b');
  assert.equal(getDetailLayoutVariant('SIM1325468'), 'layout-c');
  assert.equal(getDetailLayoutVariant('SIM20260801'), 'layout-d');
  assert.equal(getDetailLayoutVariant('SIM20260802'), 'layout-e');
  assert.equal(getDetailLayoutVariant('SIM20260803'), 'layout-f');
  assert.equal(getDetailLayoutVariant('SIM1645499'), 'classic');
  assert.equal(getDetailLayoutVariant('DRG001'), 'classic');
});

test('linked-evidence alias patients resolve full 3-scheme data and per-item evidence lookup', () => {
  for (const [id, expectedName] of [
    ['SIM20260801', '周明哲'],
    ['SIM20260802', '孙雅琴'],
    ['SIM20260803', '吴国强'],
  ]) {
    const schemes = getSmartGroupingDetailSchemes(id);
    assert.equal(schemes.length, 3, `${id} has 3 schemes`);
    assert.equal(schemes[0].detail.name, expectedName);
    assert.equal(schemes[0].detail.admission, id);
    const firstDx = schemes[0].detail.diagnoses[0];
    const matched = getEvidenceForClinicalItem(schemes[0].detail, firstDx.key);
    assert.ok(matched.medical.length >= 1, `${id} primary diagnosis matches medical evidence`);
    assert.equal(matched.total, matched.medical.length + matched.knowledge.length);
  }
});

test('computeDetailSettlement accurately distinguishes 结余, 超支, and 持平 states', () => {
  const gu = getSmartGroupingDetail('SIM20260718');
  const even = computeDetailSettlement(gu, { actualCost: 33920, standardPay: 33920 });
  assert.equal(even.balance, 0);
  assert.equal(even.isEven, true);
  assert.equal(even.isGain, false);
  assert.equal(even.balanceState, 'even');
  assert.equal(even.balanceStateText, '持平');
  assert.equal(even.balanceSign, '');
  assert.equal(even.formattedAbsBalance, '0.00');
});

test('getSmartGroupingDetailSchemes provides 方案 1/2/3 covering 结余, 超支, and 持平 for every patient', () => {
  for (const id of listAllDetailIds()) {
    const schemes = getSmartGroupingDetailSchemes(id);
    assert.equal(schemes.length, 3, `${id} has 3 schemes`);
    assert.deepEqual(
      schemes.map(s => s.tabName),
      ['方案 1', '方案 2', '方案 3'],
    );
    const states = new Set(schemes.map(s => computeDetailSettlement(s.detail).balanceState));
    assert.deepEqual(
      [...states].sort(),
      ['even', 'gain', 'loss'],
      `${id} schemes cover gain (结余), loss (超支), and even (持平)`,
    );
    for (const scheme of schemes) {
      assert.ok(scheme.detail.result.code && scheme.detail.result.name, `${id}/${scheme.id} has code & name`);
      assert.ok(scheme.detail.processSteps.length >= 3, `${id}/${scheme.id} has processSteps`);
      assert.ok(scheme.detail.relation.summary, `${id}/${scheme.id} has relation summary`);
      assert.ok(scheme.sourceType === 'emr' || scheme.sourceType === 'settlement', `${id}/${scheme.id} has sourceType`);
      assert.ok(scheme.sourceLabel && scheme.sourceFullLabel, `${id}/${scheme.id} has source labels`);
    }
    const sources = new Set(schemes.map(s => s.sourceType));
    assert.deepEqual([...sources].sort(), ['emr', 'settlement'], `${id} includes both 仅病历推理 and 结合清单推理 schemes`);
    assert.equal(schemes[0].sourceType, 'settlement', `${id} first tab is 结合清单推理`);
    assert.equal(
      schemes.filter(s => s.sourceType === 'settlement').length,
      1,
      `${id} has exactly one 结合清单推理 scheme`,
    );
    assert.ok(
      schemes.slice(1).every(s => s.sourceType === 'emr'),
      `${id} remaining schemes are 仅病历推理`,
    );
  }

  const zhengSchemes = getSmartGroupingDetailSchemes('SIM9969980');
  assert.equal(zhengSchemes[1].detail.processSteps.length, 3);
  assert.equal(zhengSchemes[1].detail.processSteps[2].value, 'ER11-S');
  assert.equal(zhengSchemes[1].detail.processSteps[2].title, '最终入组结果');
});

test('buildSchemeComparisonModel produces comparison columns, diff flags, deltas, confidence row, and respects live fee overrides', () => {
  const raw = getSmartGroupingDetailSchemes('SIM1325468');
  const tabs = raw.map(item => ({
    ...item,
    settlement: computeDetailSettlement(item.detail),
  }));

  const model = buildSchemeComparisonModel(tabs);
  assert.equal(model.columns.length, 3);
  assert.equal(model.columns[0].sourceLabel, '结合清单推理');
  assert.equal(model.columns[1].sourceLabel, '仅病历推理');
  assert.equal(model.columns[2].sourceLabel, '仅病历推理');
  assert.equal(model.columns[0].isFirst, true);
  assert.equal(model.bestBalanceSchemeId, 'scheme-1');

  const sourceRow = model.rows.find(r => r.key === 'source');
  const confidenceRow = model.rows.find(r => r.key === 'confidence');
  const actualCostRow = model.rows.find(r => r.key === 'actualCost');
  const balanceRow = model.rows.find(r => r.key === 'balance');
  const weightRow = model.rows.find(r => r.key === 'weight');
  assert.equal(sourceRow.hasDiff, true);
  assert.equal(sourceRow.cells[0].text, '结合病历与医保结算清单推理');
  assert.equal(confidenceRow.label, '方案置信度');
  assert.equal(confidenceRow.hasDiff, true);
  assert.equal(confidenceRow.cells[0].text, '96%');
  assert.equal(weightRow.label, '权重');
  assert.equal(actualCostRow.hasDiff, false);
  assert.equal(balanceRow.hasDiff, true);
  assert.ok(model.diffCount >= 7);
  assert.equal(model.detailRows.length, 9);
  assert.ok(!model.detailRows.some(r => ['code', 'name', 'balance'].includes(r.key)));
  assert.equal(model.detailDiffCount, model.detailRows.filter(r => r.hasDiff).length);

  // Applying a fee override to scheme-1 makes actualCost row differ across schemes
  const editedTabs = raw.map(item => ({
    ...item,
    settlement: computeDetailSettlement(
      item.detail,
      item.id === 'scheme-1' ? { actualCost: 28288, standardPay: 28288 } : null,
    ),
  }));
  const editedModel = buildSchemeComparisonModel(editedTabs);
  assert.equal(editedModel.rows.find(r => r.key === 'actualCost').hasDiff, true);
  assert.equal(editedModel.detailDiffCount, model.detailDiffCount + 1);
  assert.equal(editedModel.rows.find(r => r.key === 'balance').cells[0].stateText, '持平');
});



