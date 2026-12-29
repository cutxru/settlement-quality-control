export const PATIENT_FILTER_CHIPS = [
  { key: '已完成', label: '已完成' },
  { key: '进行中', label: '进行中' },
  { key: '分组失败', label: '分组失败' },
];

export const COST_COLORS = {
  drug: '#3b82f6',
  material: '#f59e0b',
  exam: '#10b981',
  treatment: '#a855f7',
  nursing: '#ec4899',
  other: '#06b6d4',
};

export function computeSchemeSettlement(totalCost, payStandard, reimbursementRate = 0.8) {
  const cost = Number(totalCost) || 0;
  const standard = Number(payStandard) || 0;
  const balance = Number((standard - cost).toFixed(2));
  const ratio = standard > 0 ? Number((cost / standard).toFixed(2)) : 0;
  const diffPct = standard > 0 ? Number(((Math.abs(balance) / standard) * 100).toFixed(1)) : 0;
  const fundPay = Number((cost * reimbursementRate).toFixed(2));
  const selfPay = Number((cost - fundPay).toFixed(2));

  let ratioLabel = '正常倍率';
  let ratioTone = 'normal';
  if (ratio > 2) {
    ratioLabel = '高倍率';
    ratioTone = 'high';
  } else if (ratio > 0 && ratio < 0.4) {
    ratioLabel = '低倍率';
    ratioTone = 'low';
  }

  return {
    totalCost: cost,
    payStandard: standard,
    balance,
    isLoss: balance < 0,
    ratio,
    ratioLabel,
    ratioTone,
    diffPct,
    fundPay,
    selfPay,
    reimbursementPct: Number((reimbursementRate * 100).toFixed(1)),
  };
}

export function formatMoney(value, { signed = false } = {}) {
  const num = Number(value) || 0;
  const abs = Math.abs(num).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  if (num < 0) return `-${abs}`;
  if (signed && num > 0) return `+${abs}`;
  return abs;
}

export function getPatientHeadlineBalance(patient) {
  if (!patient || !Array.isArray(patient.schemes) || !patient.schemes.length) return 0;
  const recommended = patient.schemes.find(s => s.recommended) || patient.schemes[0];
  return Number((recommended.payStandard - patient.totalCost).toFixed(2));
}

export function getGroupingStatusCounts(patients, keyword = '') {
  const q = String(keyword || '').trim().toLowerCase();
  const base = (patients || []).filter(p => {
    if (!q) return true;
    const hay = `${p.name} ${p.admissionNo} ${p.department}`.toLowerCase();
    return hay.includes(q);
  });
  const counts = { 已完成: 0, 进行中: 0, 分组失败: 0 };
  for (const p of base) {
    const key = p.groupingStatus || '已完成';
    if (key in counts) counts[key]++;
  }
  return counts;
}

export function filterPatients(patients, keyword = '', filterKey = '已完成') {
  const q = String(keyword || '').trim().toLowerCase();
  return (patients || []).filter(p => {
    if (q) {
      const hay = `${p.name} ${p.admissionNo} ${p.department}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (filterKey === '已完成' || filterKey === '进行中' || filterKey === '分组失败') {
      return (p.groupingStatus || '已完成') === filterKey;
    }
    if (filterKey === 'DRG' || filterKey === 'DIP') {
      return p.payMode === filterKey;
    }
    if (filterKey === '待审核' || filterKey === '有风险') {
      return p.status === filterKey;
    }
    if (filterKey === 'loss') {
      return getPatientHeadlineBalance(p) < 0;
    }
    return true;
  });
}

export function filterEvidence(patient, tab = 'medical', codeFilter = '') {
  if (!patient) return [];
  const source = tab === 'knowledge'
    ? (patient.knowledgeEvidence || [])
    : (patient.medicalEvidence || []);
  const code = String(codeFilter || '').trim();
  if (!code) return source;
  return source.filter(item =>
    Array.isArray(item.codes) && item.codes.some(c => c === code || c.startsWith(code) || code.startsWith(c)),
  );
}

const EVIDENCE_CATEGORY_ORDER = ['入院记录', '病程记录', '手术记录', '检查报告', '检验报告', '产程记录'];

export function getEvidenceCategory(ev) {
  const section = String(ev?.section || '').trim();
  if (!section) return '病历文书';
  if (section === '既往史') return '入院记录';
  const prefix = section.split('·')[0].trim();
  if (prefix === '手术及操作记录') return '手术记录';
  return prefix || '病历文书';
}

export function getEvidenceSubTitle(ev) {
  const section = String(ev?.section || '').trim();
  if (!section) return '病历摘录';
  const parts = section.split('·').map(s => s.trim()).filter(Boolean);
  return parts.length > 1 ? parts.slice(1).join(' · ') : parts[0];
}

export function getEvidenceText(ev) {
  if (!ev) return '';
  if (Array.isArray(ev.segments) && ev.segments.length) {
    return ev.segments.map(seg => seg.text || '').join('');
  }
  return String(ev.fullRecordText || '');
}

export function groupEvidenceByCategory(items, categoryFilter = 'all') {
  const map = new Map();
  for (const item of items || []) {
    const type = getEvidenceCategory(item);
    if (!map.has(type)) map.set(type, []);
    map.get(type).push(item);
  }
  const orderedTypes = [];
  for (const name of EVIDENCE_CATEGORY_ORDER) {
    if (map.has(name)) orderedTypes.push(name);
  }
  for (const name of map.keys()) {
    if (!orderedTypes.includes(name)) orderedTypes.push(name);
  }
  const allGroups = orderedTypes.map(type => ({ type, items: map.get(type) }));
  if (categoryFilter && categoryFilter !== 'all') {
    return allGroups.filter(g => g.type === categoryFilter);
  }
  return allGroups;
}

export function getEvidenceSummary(patient, activeScheme, medicalItems = [], codeFilter = '') {
  if (!patient) return '';
  const code = String(codeFilter || '').trim();
  if (code) {
    const rows = [
      ...(activeScheme?.diagnoses || []),
      ...(activeScheme?.procedures || []),
    ];
    const matched = rows.find(r => (r.filterCode || r.code) === code || r.code === code);
    const firstEvText = getEvidenceText(medicalItems[0]);
    if (firstEvText && matched) {
      return `${matched.name}（${matched.code}）${matched.effect ? '，' + matched.effect : ''}。${firstEvText}`;
    }
    if (firstEvText) return firstEvText;
    if (matched) return `${matched.name}（${matched.code}）：${matched.effect || '当前暂无直接命中病历摘要'}`;
    return '';
  }
  if (activeScheme) {
    const alertText = activeScheme.qcAlerts?.[0]?.text;
    if (alertText) return `${activeScheme.code} ${activeScheme.title}。${alertText}。`;
    return `${activeScheme.code} ${activeScheme.title}（${activeScheme.groupStatus}）。`;
  }
  return '';
}

export function getGroupingAnalysisSteps(patient, scheme) {
  if (!patient || !scheme) return [];
  const isDip = patient.payMode === 'DIP';
  const mainDiag = (scheme.diagnoses || []).find(d => d.role === '主要诊断') || scheme.diagnoses?.[0];
  const mainProc = (scheme.procedures || [])[0];
  const hasError = (scheme.qcAlerts || []).some(a => a.type === 'error');
  const hasWarn = (scheme.qcAlerts || []).some(a => a.type === 'warning');
  const qcStatus = hasError ? 'error' : (hasWarn ? 'warn' : 'pass');
  const qcSummary = (scheme.qcAlerts || []).map(a => a.text).join('；') || '病案编码与病历依据一致，质控通过。';

  return [
    {
      key: 'mdc',
      title: isDip ? '病种目录判定' : 'MDC 判定',
      code: scheme.mdc,
      status: 'pass',
      detail: mainDiag
        ? `依据主要诊断 ${mainDiag.code}（${mainDiag.name}），归入 ${scheme.mdc}。`
        : `归入 ${scheme.mdc}。`,
    },
    {
      key: 'adrg',
      title: isDip ? '手术与治疗组判定' : 'ADRG 核心组判定',
      code: scheme.adrg,
      status: 'pass',
      detail: mainProc
        ? `结合主要操作 ${mainProc.code}（${mainProc.name}），匹配 ${scheme.adrg}。`
        : `按内科非手术路径匹配 ${scheme.adrg}。`,
    },
    {
      key: 'final',
      title: '并发症及质控核验',
      code: `${scheme.code} · ${scheme.groupStatus}`,
      status: qcStatus,
      detail: qcSummary,
    },
  ];
}

export function getClinicalItemSupport(patient, item) {
  if (!item) return { label: '查看证据', tone: 'neutral' };
  if (item.cc === '异常') return { label: '编码偏差', tone: 'warn' };
  if (item.cc === '待补录') return { label: '部分支持', tone: 'warn' };
  const target = item.filterCode || item.code;
  const medCount = filterEvidence(patient, 'medical', target).length;
  const kbCount = filterEvidence(patient, 'knowledge', target).length;
  if (medCount >= 1 && (kbCount >= 1 || item.role === '主要诊断' || item.role === '主要手术' || item.cc === 'MCC')) {
    return { label: '强支持', tone: 'strong' };
  }
  if (medCount >= 1) return { label: '支持', tone: 'support' };
  return { label: '部分支持', tone: 'warn' };
}

export function getRelationAnalysis(patient, scheme) {
  if (!patient || !scheme) {
    return { hasPair: false, summary: '暂无关联分析数据', dimensions: [] };
  }
  const diagnosis = (scheme.diagnoses || []).find(d => d.role === '主要诊断') || scheme.diagnoses?.[0] || null;
  const operation = (scheme.procedures || [])[0] || null;
  if (!diagnosis) {
    return { hasPair: false, summary: '当前方案缺少主要诊断，无法生成主诊与主手术关联分析。', dimensions: [] };
  }

  const hasError = (scheme.qcAlerts || []).some(a => a.type === 'error');
  const hasWarn = (scheme.qcAlerts || []).some(a => a.type === 'warning');
  const tone = hasError ? 'warn' : (hasWarn ? 'support' : 'strong');
  const levelLabel = hasError ? '存在偏差' : (hasWarn ? '基本一致' : '高度一致');

  const summary = operation
    ? `主要诊断「${diagnosis.name}（${diagnosis.code}）」与主要手术「${operation.name}（${operation.code}）」共同触发 ${scheme.code}（${scheme.title}）。${scheme.qcAlerts?.[0]?.text || ''}`
    : `主要诊断「${diagnosis.name}（${diagnosis.code}）」按内科路径归入 ${scheme.code}（${scheme.title}）。${scheme.qcAlerts?.[0]?.text || ''}`;

  const dimensions = [
    {
      label: '主诊断与主手术匹配度',
      detail: operation ? `${diagnosis.code} ⇄ ${operation.code}，决定核心分组 ${scheme.adrg}` : `${diagnosis.code} 无核心手术，归入内科治疗组`,
      state: hasError ? '需复核' : '一致',
      tone: hasError ? 'warn' : 'strong',
    },
    {
      label: '并发症 / 合并症细化',
      detail: scheme.groupStatus,
      state: hasWarn || hasError ? '可优化' : '完整',
      tone: hasWarn || hasError ? 'warn' : 'strong',
    },
    {
      label: '病历与知识库依据覆盖',
      detail: `共关联 ${patient.medicalEvidence?.length || 0} 条病历证据、${patient.knowledgeEvidence?.length || 0} 条知识库规则`,
      state: (patient.medicalEvidence?.length || 0) > 0 ? '已溯源' : '待补充',
      tone: (patient.medicalEvidence?.length || 0) > 0 ? 'support' : 'warn',
    },
  ];

  return {
    hasPair: true,
    diagnosis,
    operation,
    tone,
    levelLabel,
    summary,
    dimensions,
  };
}

export function createCustomScheme(patient, draft) {
  const index = (patient.schemes?.length || 0) + 1;
  const cnNums = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
  const label = `方案${cnNums[index - 1] || index}`;
  const isDip = patient.payMode === 'DIP';
  const rw = Number(draft.rw) || (isDip ? 1200 : 1.85);
  const rate = Number(draft.rate) || (isDip ? 10 : 12800);
  const payStandard = Number((rw * rate).toFixed(2));
  const code = String(draft.code || '').trim().toUpperCase();
  const title = String(draft.title || '').trim();
  const baseScheme = patient.schemes?.[0];

  return {
    id: `custom-${Date.now()}`,
    name: label,
    code,
    title,
    recommended: false,
    nonCompliant: false,
    custom: true,
    rw,
    rate,
    payStandard,
    groupStatus: `入组成功 · ${draft.ccLevel || '一般并发症'}`,
    mdc: draft.mdc || (baseScheme ? baseScheme.mdc : 'MDCF 循环系统疾病及功能障碍'),
    adrg: draft.adrg || (baseScheme ? baseScheme.adrg : `${code.slice(0, 3)} 核心分组`),
    qcAlerts: [
      {
        type: 'info',
        text: '当前为人工新建模拟方案，请核对主诊断、主要手术与病历证据一致性后再确认入组。',
      },
    ],
    diagnoses: (baseScheme?.diagnoses || []).map(d => ({ ...d })),
    procedures: (baseScheme?.procedures || []).map(p => ({ ...p })),
  };
}

export function createInitialPatients() {
  return [
    {
      id: 'ZY20261202031',
      name: '张建国',
      surname: '张',
      sex: '男',
      age: 67,
      status: '待审核',
      groupingStatus: '已完成',
      payMode: 'DRG',
      payModeBadge: 'DRG 付费',
      admissionNo: 'ZY20261202031',
      doctor: '周明',
      ward: '心内二病区',
      admissionDate: '2026-12-02',
      dischargeDate: '2026-12-11',
      stayDays: 9,
      department: '心血管内科',
      insuranceType: '城镇职工基本医疗保险',
      settlementMethod: '按病组付费',
      reimbursementRate: 0.8,
      totalCost: 41280.5,
      defaultSchemeId: 'zjg-3',
      defaultCodeFilter: '',
      costBreakdown: [
        { key: 'drug', label: '药品费', amount: 9860.2, pct: 24, color: COST_COLORS.drug },
        { key: 'material', label: '耗材费', amount: 18420.0, pct: 45, color: COST_COLORS.material },
        { key: 'exam', label: '检查检验费', amount: 5630.3, pct: 14, color: COST_COLORS.exam },
        { key: 'treatment', label: '治疗费', amount: 4120.0, pct: 10, color: COST_COLORS.treatment },
        { key: 'nursing', label: '护理费', amount: 1380.0, pct: 3, color: COST_COLORS.nursing },
        { key: 'other', label: '床位及其他', amount: 1870.0, pct: 5, color: COST_COLORS.other },
      ],
      schemes: [
        {
          id: 'zjg-1',
          name: '方案一',
          code: 'FM11',
          title: '经皮冠状动脉支架植入，伴严重并发症或合并症',
          recommended: true,
          nonCompliant: false,
          rw: 3.12,
          rate: 12800.0,
          payStandard: 39936.0,
          groupStatus: '入组成功 · 并发症等级 MCC',
          mdc: 'MDCF 循环系统疾病及功能障碍',
          adrg: 'FM1 经皮冠状动脉支架植入',
          qcAlerts: [
            { type: 'success', text: '主诊断急性心肌梗死及 MCC 并发症证据充分，符合国家 DRG 2.0 编码规则' },
          ],
          diagnoses: [
            { role: '主要诊断', code: 'I21.001', name: '急性前壁心肌梗死', effect: '入组核心', cc: '主诊', filterCode: 'I21.0' },
            { role: '次要诊断', code: 'I50.100', name: '急性左心衰竭（Killip III级）', effect: '提升至 FM11', cc: 'MCC', filterCode: 'I50.1' },
            { role: '次要诊断', code: 'I10', name: '高血压病3级（极高危）', effect: '合并症依据', cc: 'CC', filterCode: 'I10' },
            { role: '次要诊断', code: 'E11.900', name: '2型糖尿病', effect: '合并症依据', cc: '一般', filterCode: 'I10' },
          ],
          procedures: [
            { role: '主要手术', code: '36.0600', name: '经皮冠状动脉药物洗脱支架置入术', effect: '进入 FM1', cc: '核心操作', filterCode: '36.06' },
            { role: '其他操作', code: '88.5600', name: '使用双导管冠状动脉造影术', effect: '辅助操作', cc: '诊断性', filterCode: '36.06' },
          ],
        },
        {
          id: 'zjg-2',
          name: '方案二',
          code: 'FM13',
          title: '经皮冠状动脉支架植入，伴一般并发症或合并症',
          recommended: false,
          nonCompliant: false,
          rw: 2.65,
          rate: 12800.0,
          payStandard: 33920.0,
          groupStatus: '入组成功 · 并发症等级 CC',
          mdc: 'MDCF 循环系统疾病及功能障碍',
          adrg: 'FM1 经皮冠状动脉支架植入',
          qcAlerts: [
            { type: 'warning', text: '病历中存在急性左心衰竭（I50.100）记录，补充 MCC 诊断可优化入组至 FM11' },
          ],
          diagnoses: [
            { role: '主要诊断', code: 'I21.001', name: '急性前壁心肌梗死', effect: '入组核心', cc: '主诊', filterCode: 'I21.0' },
            { role: '次要诊断', code: 'I10', name: '高血压病3级（极高危）', effect: '提升至 FM13', cc: 'CC', filterCode: 'I10' },
            { role: '次要诊断', code: 'E11.900', name: '2型糖尿病', effect: '合并症依据', cc: '一般', filterCode: 'I10' },
          ],
          procedures: [
            { role: '主要手术', code: '36.0600', name: '经皮冠状动脉药物洗脱支架置入术', effect: '进入 FM1', cc: '核心操作', filterCode: '36.06' },
            { role: '其他操作', code: '88.5600', name: '使用双导管冠状动脉造影术', effect: '辅助操作', cc: '诊断性', filterCode: '36.06' },
          ],
        },
        {
          id: 'zjg-3',
          name: '方案三',
          code: 'FM15',
          title: '经皮冠状动脉支架植入，不伴并发症或合并症',
          recommended: false,
          nonCompliant: true,
          rw: 2.21,
          rate: 12800.0,
          payStandard: 28288.0,
          groupStatus: '入组成功 · 并发症等级 无',
          mdc: 'MDCF 循环系统疾病及功能障碍',
          adrg: 'FM1 经皮冠状动脉支架植入',
          qcAlerts: [
            { type: 'error', text: '主诊断选择不符合编码规则：急性心肌梗死不应以冠心病替代' },
            { type: 'warning', text: '漏填冠脉造影操作及 CC/MCC 次要诊断' },
          ],
          diagnoses: [
            { role: '主要诊断', code: 'I25.100', name: '冠状动脉粥样硬化性心脏病', effect: '主诊偏差（建议 I21.001）', cc: '异常', filterCode: 'I21.0' },
            { role: '次要诊断', code: 'I10', name: '高血压病（待补录分级）', effect: '未触发 CC', cc: '待补录', filterCode: 'I10' },
          ],
          procedures: [
            { role: '主要手术', code: '36.0600', name: '经皮冠状动脉支架植入术', effect: '进入 FM1', cc: '核心操作', filterCode: '36.06' },
          ],
        },
      ],
      medicalEvidence: [
        {
          id: 'ev-zjg-1',
          section: '既往史',
          time: '2026-12-02 08:40',
          segments: [
            { text: '高血压病史 12 年', highlight: true },
            { text: '，最高 186/104mmHg；' },
            { text: '2 型糖尿病 8 年', highlight: true },
            { text: '，口服二甲双胍。' },
          ],
          codes: ['I10', 'E11.900'],
          displayCode: 'I10',
          fullRecordTitle: '入院记录 · 既往史（2026-12-02 08:40）',
          fullRecordText:
            '患者既往高血压病史 12 年，最高血压达 186/104mmHg，平日间断服用氨氯地平 5mg qd，血压控制欠佳；既往 2 型糖尿病史 8 年，规律口服二甲双胍 0.5g tid，空腹血糖波动于 7.4～9.2 mmol/L。否认肝炎、结核等传染病史，无药物食物过敏史。',
        },
        {
          id: 'ev-zjg-2',
          section: '入院记录 · 现病史',
          time: '2026-12-02 09:15',
          segments: [
            { text: '突发持续性胸骨后压榨样疼痛 3 小时，急查心电图示 ' },
            { text: 'V1-V4 导联 ST 段弓背向上抬高', highlight: true },
            { text: '，高敏肌钙蛋白 I 6.84 ng/mL，诊断 ' },
            { text: '急性前壁心肌梗死', highlight: true },
            { text: '。' },
          ],
          codes: ['I21.0', 'I21.001', 'I25.100'],
          displayCode: 'I21.0',
          fullRecordTitle: '入院记录 · 现病史（2026-12-02 09:15）',
          fullRecordText:
            '患者于 3 小时前无明显诱因突发胸骨后压榨样疼痛，伴大汗、濒死感，含服硝酸甘油不缓解。急诊心电图示 V1-V4 导联 ST 段弓背向上抬高 0.3-0.5mV，高敏肌钙蛋白 I 6.84 ng/mL（参考上限 0.04 ng/mL），明确诊断为急性前壁 ST 段抬高型心肌梗死，立即启动绿色通道行急诊 PCI。',
        },
        {
          id: 'ev-zjg-3',
          section: '病程记录 · 查房记录',
          time: '2026-12-03 10:20',
          segments: [
            { text: '术后夜间出现端坐呼吸，双肺底可闻及湿性啰音，NT-proBNP 4,820 pg/mL，考虑合并 ' },
            { text: '急性左心衰竭（Killip III级）', highlight: true },
            { text: '，予呋塞米静推利尿及无创辅助通气。' },
          ],
          codes: ['I50.1', 'I50.100'],
          displayCode: 'I50.1',
          fullRecordTitle: '上级医师查房记录（2026-12-03 10:20）',
          fullRecordText:
            '患者 PCI 术后第 1 日夜间突发呼吸困难、不能平卧，查体：双肺中下野满布细湿啰音，心率 112 次/分，急查 NT-proBNP 4,820 pg/mL，床旁胸片示肺水肿征象。明确合并急性左心衰竭（Killip III级），予呋塞米 20mg 静推、硝酸甘油微量泵入及无创正压通气治疗后症状缓解。',
        },
        {
          id: 'ev-zjg-4',
          section: '手术及操作记录 · 介入记录',
          time: '2026-12-02 10:30',
          segments: [
            { text: '经右侧桡动脉行 ' },
            { text: '选择性冠状动脉造影', highlight: true },
            { text: ' 示前降支近段 99% 次全闭塞，于 LAD 近段成功置入 ' },
            { text: '药物洗脱支架 2 枚', highlight: true },
            { text: '，术后 TIMI 血流 3 级。' },
          ],
          codes: ['36.06', '36.0600', '88.5600'],
          displayCode: '36.06',
          fullRecordTitle: '冠状动脉介入治疗手术记录（2026-12-02 10:30）',
          fullRecordText:
            '局部麻醉下穿刺右侧桡动脉，行双导管选择性冠状动脉造影：左主干未见明显狭窄，前降支（LAD）近段 99% 次全闭塞伴血栓影，回旋支及右冠轻度斑块。沿导丝送入球囊预扩张后，串联置入 3.0×24mm 及 3.5×18mm 药物洗脱支架 2 枚，高压球囊后扩张，复查造影支架贴壁良好，TIMI 血流 3 级。',
        },
      ],
      knowledgeEvidence: [
        {
          id: 'kb-zjg-1',
          section: '国家医保 DRG 2.0 主诊断选择原则',
          time: 'ICD-10 医保 2.0',
          segments: [
            { text: '当患者因 ' },
            { text: '急性心肌梗死（I21）', highlight: true },
            { text: ' 就诊并实施急诊冠脉支架植入术时，应选择急性心肌梗死作为主要诊断，不得以慢性冠心病（I25.1）替代。' },
          ],
          codes: ['I21.0', 'I21.001', 'I25.100'],
          displayCode: 'I21.0',
          fullRecordTitle: '医保结算清单填写规范 · 主要诊断选择原则',
          fullRecordText:
            '依据《医疗保障基金结算清单填写规范》，急性心肌梗死属于本次住院消耗医疗资源最多、对患者健康危害最大的急性病变，应优先编码为主要诊断（I21.x），而冠状动脉粥样硬化性心脏病（I25.1）属于基础慢性病因，不应替代急性心梗作为主诊。',
        },
        {
          id: 'kb-zjg-2',
          section: 'DRG 2.0 MCC 目录 · FM1 组',
          time: 'CHS-DRG 2.0',
          segments: [
            { text: 'I50.100（急性左心衰竭）在 FM1 核心组内属于 ' },
            { text: '严重并发症/合并症（MCC）', highlight: true },
            { text: '，完整填报可由 FM15 准确入组至 FM11（权重 3.12）。' },
          ],
          codes: ['I50.1', 'I50.100'],
          displayCode: 'I50.1',
          fullRecordTitle: 'CHS-DRG 2.0 FM1 并发症与合并症对照表',
          fullRecordText:
            '在 ADRG 核心组 FM1（经皮冠状动脉支架植入）中，I50.100 急性左心衰竭未列入排除表，有效构成严重并发症或合并症（MCC），支持准确归入 FM11，体现危重症救治成本。',
        },
      ],
    },
    {
      id: 'ZY20261205118',
      name: '李秀兰',
      surname: '李',
      sex: '女',
      age: 58,
      status: '已确认',
      groupingStatus: '已完成',
      payMode: 'DIP',
      payModeBadge: 'DIP 付费',
      admissionNo: 'ZY20261205118',
      doctor: '陈涛',
      ward: '普外一病区',
      admissionDate: '2026-12-05',
      dischargeDate: '2026-12-10',
      stayDays: 5,
      department: '普通外科',
      insuranceType: '城乡居民基本医疗保险',
      settlementMethod: '按病种分值付费',
      reimbursementRate: 0.7,
      totalCost: 13820.8,
      defaultSchemeId: 'lxl-1',
      defaultCodeFilter: '',
      costBreakdown: [
        { key: 'drug', label: '药品费', amount: 2680.4, pct: 19, color: COST_COLORS.drug },
        { key: 'material', label: '耗材费', amount: 4860.0, pct: 35, color: COST_COLORS.material },
        { key: 'exam', label: '检查检验费', amount: 2140.4, pct: 16, color: COST_COLORS.exam },
        { key: 'treatment', label: '治疗费', amount: 2620.0, pct: 19, color: COST_COLORS.treatment },
        { key: 'nursing', label: '护理费', amount: 720.0, pct: 5, color: COST_COLORS.nursing },
        { key: 'other', label: '床位及其他', amount: 800.0, pct: 6, color: COST_COLORS.other },
      ],
      schemes: [
        {
          id: 'lxl-1',
          name: '方案一',
          code: 'K80.0:51.23',
          title: '胆囊结石伴急性胆囊炎，行腹腔镜胆囊切除术',
          recommended: true,
          nonCompliant: false,
          rw: 1428.0,
          rate: 10.0,
          payStandard: 14280.0,
          groupStatus: '入组成功 · 核心病种',
          mdc: '消化系统核心病种目录',
          adrg: 'K80.0 + 51.23 手术治疗组',
          qcAlerts: [
            { type: 'success', text: '主诊与腹腔镜手术记录一致，分值核算合规，预计结余 ¥459.20' },
          ],
          diagnoses: [
            { role: '主要诊断', code: 'K80.000', name: '胆囊结石伴急性胆囊炎', effect: 'DIP 核心病种主诊', cc: '主诊', filterCode: 'K80.0' },
            { role: '次要诊断', code: 'K76.000', name: '脂肪肝', effect: '常规记录', cc: '无', filterCode: 'K80.0' },
          ],
          procedures: [
            { role: '主要手术', code: '51.2300', name: '腹腔镜胆囊切除术', effect: '决定手术病种组', cc: '核心操作', filterCode: '51.23' },
          ],
        },
        {
          id: 'lxl-2',
          name: '方案二',
          code: 'K80.1:51.23',
          title: '胆囊结石伴慢性胆囊炎，行腹腔镜胆囊切除术',
          recommended: false,
          nonCompliant: false,
          rw: 1215.0,
          rate: 10.0,
          payStandard: 12150.0,
          groupStatus: '入组成功 · 核心病种',
          mdc: '消化系统核心病种目录',
          adrg: 'K80.1 + 51.23 手术治疗组',
          qcAlerts: [
            { type: 'warning', text: '病理及血常规提示急性炎症表现，建议按 K80.0 归组以准确反映病情' },
          ],
          diagnoses: [
            { role: '主要诊断', code: 'K80.100', name: '胆囊结石伴慢性胆囊炎', effect: '分值偏低', cc: '主诊', filterCode: 'K80.0' },
          ],
          procedures: [
            { role: '主要手术', code: '51.2300', name: '腹腔镜胆囊切除术', effect: '核心操作', cc: '核心操作', filterCode: '51.23' },
          ],
        },
      ],
      medicalEvidence: [
        {
          id: 'ev-lxl-1',
          section: '检查报告 · 肝胆超声',
          time: '2026-12-05 11:20',
          segments: [
            { text: '胆囊增大，壁厚 5.2mm 呈双边征，颈部见 ' },
            { text: '14mm 强回声结石嵌顿', highlight: true },
            { text: '，超声 Murphy 征阳性，提示 ' },
            { text: '急性结石性胆囊炎', highlight: true },
            { text: '。' },
          ],
          codes: ['K80.0', 'K80.000'],
          displayCode: 'K80.0',
          fullRecordTitle: '腹部超声检查报告（2026-12-05 11:20）',
          fullRecordText:
            '胆囊体积明显增大，约 98×42mm，胆囊壁水肿增厚 5.2mm，内见多发强回声团伴声影，最大一枚约 14mm 嵌顿于胆囊颈部，超声 Murphy 征阳性，符合急性结石性胆囊炎声像改变。',
        },
        {
          id: 'ev-lxl-2',
          section: '手术记录 · 腹腔镜手术',
          time: '2026-12-06 14:10',
          segments: [
            { text: '全麻下行 ' },
            { text: '腹腔镜胆囊切除术（51.2300）', highlight: true },
            { text: '，术中见胆囊充血水肿明显，顺利解剖 Calot 三角并完整切除胆囊。' },
          ],
          codes: ['51.23', '51.2300'],
          displayCode: '51.23',
          fullRecordTitle: '腹腔镜胆囊切除术手术记录（2026-12-06 14:10）',
          fullRecordText:
            '气管插管全麻生效后建立 CO2 气腹，三孔法置入腹腔镜。探查见胆囊肿大充血、壁厚水肿，颈部结石嵌顿。精细分离胆囊动脉及胆囊管，Hem-o-lok 夹闭离断后完整剥离胆囊床，术程顺利，出血约 15ml。',
        },
      ],
      knowledgeEvidence: [
        {
          id: 'kb-lxl-1',
          section: 'DIP 2.0 急性/慢性胆囊炎编码指引',
          time: 'DIP 2.0',
          segments: [
            { text: '同时存在结石与急性胆囊炎临床及影像证据时，优先编码 ' },
            { text: 'K80.0（胆囊结石伴急性胆囊炎）', highlight: true },
            { text: '。' },
          ],
          codes: ['K80.0', 'K80.000'],
          displayCode: 'K80.0',
          fullRecordTitle: 'DIP 病种组合编码规范 · 胆囊疾病',
          fullRecordText:
            '依据 ICD-10 合并编码原则，胆囊结石合并急性胆囊炎应使用 K80.0 合并编码，对应 DIP 急诊手术分值组。',
        },
      ],
    },
    {
      id: 'ZY20261128077',
      name: '王磊',
      surname: '王',
      sex: '男',
      age: 45,
      status: '有风险',
      groupingStatus: '分组失败',
      payMode: 'DRG',
      payModeBadge: 'DRG 付费',
      admissionNo: 'ZY20261128077',
      doctor: '林健',
      ward: '骨科三病区',
      admissionDate: '2026-11-28',
      dischargeDate: '2026-12-09',
      stayDays: 11,
      department: '骨科',
      insuranceType: '城镇职工基本医疗保险',
      settlementMethod: '按病组付费',
      reimbursementRate: 0.8,
      totalCost: 34936.0,
      defaultSchemeId: 'wl-1',
      defaultCodeFilter: '',
      costBreakdown: [
        { key: 'drug', label: '药品费', amount: 4540.0, pct: 13, color: COST_COLORS.drug },
        { key: 'material', label: '耗材费', amount: 18520.0, pct: 53, color: COST_COLORS.material },
        { key: 'exam', label: '检查检验费', amount: 3490.0, pct: 10, color: COST_COLORS.exam },
        { key: 'treatment', label: '治疗费', amount: 5240.0, pct: 15, color: COST_COLORS.treatment },
        { key: 'nursing', label: '护理费', amount: 1396.0, pct: 4, color: COST_COLORS.nursing },
        { key: 'other', label: '床位及其他', amount: 1750.0, pct: 5, color: COST_COLORS.other },
      ],
      schemes: [
        {
          id: 'wl-1',
          name: '方案一',
          code: 'IF23',
          title: '股骨骨折切开复位内固定术，伴一般并发症或合并症',
          recommended: true,
          nonCompliant: false,
          rw: 2.48,
          rate: 12800.0,
          payStandard: 31744.0,
          groupStatus: '入组成功 · 并发症等级 CC',
          mdc: 'MDCI 肌肉、骨骼系统及结缔组织疾病',
          adrg: 'IF2 股骨手术',
          qcAlerts: [
            { type: 'error', text: '高值骨科内固定耗材占比 53%，存在明显超支风险，建议复核集采耗材使用及合并损伤编码' },
          ],
          diagnoses: [
            { role: '主要诊断', code: 'S72.300', name: '股骨干骨折（闭合性）', effect: '入组核心', cc: '主诊', filterCode: 'S72.3' },
            { role: '次要诊断', code: 'D62.x00', name: '急性失血性贫血', effect: '提升至 IF23', cc: 'CC', filterCode: 'D62' },
          ],
          procedures: [
            { role: '主要手术', code: '79.3500', name: '股骨骨折切开复位髓内钉内固定术', effect: '进入 IF2', cc: '核心操作', filterCode: '79.35' },
          ],
        },
        {
          id: 'wl-2',
          name: '方案二',
          code: 'IF25',
          title: '股骨骨折切开复位内固定术，不伴并发症或合并症',
          recommended: false,
          nonCompliant: true,
          rw: 2.05,
          rate: 12800.0,
          payStandard: 26240.0,
          groupStatus: '入组成功 · 并发症等级 无',
          mdc: 'MDCI 肌肉、骨骼系统及结缔组织疾病',
          adrg: 'IF2 股骨手术',
          qcAlerts: [
            { type: 'warning', text: '漏报急性失血性贫血（D62），导致组别下降、亏损扩大' },
          ],
          diagnoses: [
            { role: '主要诊断', code: 'S72.300', name: '股骨干骨折（闭合性）', effect: '入组核心', cc: '主诊', filterCode: 'S72.3' },
          ],
          procedures: [
            { role: '主要手术', code: '79.3500', name: '股骨骨折切开复位髓内钉内固定术', effect: '进入 IF2', cc: '核心操作', filterCode: '79.35' },
          ],
        },
      ],
      medicalEvidence: [
        {
          id: 'ev-wl-1',
          section: '检验报告 · 血常规',
          time: '2026-11-30 07:50',
          segments: [
            { text: '术后复查血红蛋白由 132 g/L 降至 ' },
            { text: '78 g/L', highlight: true },
            { text: '，符合 ' },
            { text: '急性失血性贫血', highlight: true },
            { text: '，已予悬浮红细胞 2U 输注。' },
          ],
          codes: ['D62', 'D62.x00'],
          displayCode: 'D62',
          fullRecordTitle: '术后血常规及输血记录（2026-11-30 07:50）',
          fullRecordText:
            '股骨骨折切开复位内固定术后第 1 日查血常规：Hb 78 g/L，HCT 24.1%，较术前下降 54 g/L，临床诊断急性失血性贫血，予输注同型去白细胞悬浮红细胞 2U 及铁剂治疗。',
        },
        {
          id: 'ev-wl-2',
          section: '手术记录 · 骨科手术',
          time: '2026-11-29 15:20',
          segments: [
            { text: '腰硬联合麻醉下行 ' },
            { text: '右侧股骨干骨折切开复位带锁髓内钉内固定术', highlight: true },
            { text: '，C 臂透视复位力线满意。' },
          ],
          codes: ['S72.3', 'S72.300', '79.35', '79.3500'],
          displayCode: '79.35',
          fullRecordTitle: '骨科手术记录（2026-11-29 15:20）',
          fullRecordText:
            '术中透视见右侧股骨干中段粉碎性骨折移位明显，复位钳辅助解剖复位后置入钛合金带锁髓内钉，远近端各锁钉 2 枚，透视骨折对位对线良好。',
        },
      ],
      knowledgeEvidence: [
        {
          id: 'kb-wl-1',
          section: 'DRG 2.0 术后急性失血性贫血判定',
          time: 'CHS-DRG 2.0',
          segments: [
            { text: '围术期血红蛋白显著下降并实施 ' },
            { text: '输血或专项纠正治疗', highlight: true },
            { text: '，可规范填报 D62 作为 CC 次要诊断。' },
          ],
          codes: ['D62', 'D62.x00'],
          displayCode: 'D62',
          fullRecordTitle: 'CHS-DRG 2.0 贫血编码质控要点',
          fullRecordText:
            '急性失血性贫血（D62）需有术前术后血红蛋白动态下降证据及相应治疗记录（如输血、蔗糖铁静滴），满足条件可有效入组 CC。',
        },
      ],
    },
    {
      id: 'ZY20261208009',
      name: '赵德明',
      surname: '赵',
      sex: '男',
      age: 72,
      status: '已确认',
      groupingStatus: '已完成',
      payMode: 'DRG',
      payModeBadge: 'DRG 付费',
      admissionNo: 'ZY20261208009',
      doctor: '许芳',
      ward: '呼吸二病区',
      admissionDate: '2026-12-08',
      dischargeDate: '2026-12-16',
      stayDays: 8,
      department: '呼吸与危重症医学科',
      insuranceType: '城镇职工基本医疗保险',
      settlementMethod: '按病组付费',
      reimbursementRate: 0.85,
      totalCost: 13116.0,
      defaultSchemeId: 'zdm-1',
      defaultCodeFilter: '',
      costBreakdown: [
        { key: 'drug', label: '药品费', amount: 5240.0, pct: 40, color: COST_COLORS.drug },
        { key: 'material', label: '耗材费', amount: 1180.0, pct: 9, color: COST_COLORS.material },
        { key: 'exam', label: '检查检验费', amount: 3150.0, pct: 24, color: COST_COLORS.exam },
        { key: 'treatment', label: '治疗费', amount: 1836.0, pct: 14, color: COST_COLORS.treatment },
        { key: 'nursing', label: '护理费', amount: 790.0, pct: 6, color: COST_COLORS.nursing },
        { key: 'other', label: '床位及其他', amount: 920.0, pct: 7, color: COST_COLORS.other },
      ],
      schemes: [
        {
          id: 'zdm-1',
          name: '方案一',
          code: 'ES23',
          title: '慢性阻塞性肺病伴急性加重，伴一般并发症或合并症',
          recommended: true,
          nonCompliant: false,
          rw: 1.14,
          rate: 12800.0,
          payStandard: 14592.0,
          groupStatus: '入组成功 · 并发症等级 CC',
          mdc: 'MDCE 呼吸系统疾病及功能障碍',
          adrg: 'ES2 慢性阻塞性气道疾病',
          qcAlerts: [
            { type: 'success', text: '呼吸内科常规入组路径，费用控制良好，预计结余 ¥1,476.00' },
          ],
          diagnoses: [
            { role: '主要诊断', code: 'J44.100', name: '慢性阻塞性肺病伴有急性加重', effect: '入组核心', cc: '主诊', filterCode: 'J44.1' },
            { role: '次要诊断', code: 'J96.000', name: 'I型呼吸衰竭', effect: '提升至 ES23', cc: 'CC', filterCode: 'J96.0' },
          ],
          procedures: [
            { role: '主要操作', code: '93.9000', name: '无创正压机械通气治疗', effect: '辅助呼吸支持', cc: '治疗性', filterCode: 'J96.0' },
          ],
        },
        {
          id: 'zdm-2',
          name: '方案二',
          code: 'ES25',
          title: '慢性阻塞性肺病伴急性加重，不伴并发症或合并症',
          recommended: false,
          nonCompliant: false,
          rw: 0.89,
          rate: 12800.0,
          payStandard: 11392.0,
          groupStatus: '入组成功 · 并发症等级 无',
          mdc: 'MDCE 呼吸系统疾病及功能障碍',
          adrg: 'ES2 慢性阻塞性气道疾病',
          qcAlerts: [
            { type: 'warning', text: '未纳入血气分析证实的呼吸衰竭诊断' },
          ],
          diagnoses: [
            { role: '主要诊断', code: 'J44.100', name: '慢性阻塞性肺病伴有急性加重', effect: '入组核心', cc: '主诊', filterCode: 'J44.1' },
          ],
          procedures: [],
        },
      ],
      medicalEvidence: [
        {
          id: 'ev-zdm-1',
          section: '检验报告 · 动脉血气分析',
          time: '2026-12-08 16:05',
          segments: [
            { text: '未吸氧状态下 PaO2 ' },
            { text: '54.2 mmHg', highlight: true },
            { text: '，PaCO2 46.8 mmHg，符合 ' },
            { text: 'I型呼吸衰竭', highlight: true },
            { text: '，启动无创通气。' },
          ],
          codes: ['J96.0', 'J96.000'],
          displayCode: 'J96.0',
          fullRecordTitle: '动脉血气分析报告（2026-12-08 16:05）',
          fullRecordText:
            '动脉血气：pH 7.38，PaO2 54.2 mmHg（<60 mmHg），PaCO2 46.8 mmHg，SaO2 87%。结合慢阻肺急性加重病史，明确合并 I 型呼吸衰竭，予 BiPAP 无创辅助通气。',
        },
      ],
      knowledgeEvidence: [],
    },
    {
      id: 'ZY20261210052',
      name: '陈思雨',
      surname: '陈',
      sex: '女',
      age: 31,
      status: '已确认',
      groupingStatus: '已完成',
      payMode: 'DIP',
      payModeBadge: 'DIP 付费',
      admissionNo: 'ZY20261210052',
      doctor: '吴敏',
      ward: '产科一病区',
      admissionDate: '2026-12-10',
      dischargeDate: '2026-12-14',
      stayDays: 4,
      department: '产科',
      insuranceType: '生育保险（职工）',
      settlementMethod: '按病种分值付费',
      reimbursementRate: 0.85,
      totalCost: 8950.4,
      defaultSchemeId: 'csy-1',
      defaultCodeFilter: '',
      costBreakdown: [
        { key: 'drug', label: '药品费', amount: 1520.4, pct: 17, color: COST_COLORS.drug },
        { key: 'material', label: '耗材费', amount: 2330.0, pct: 26, color: COST_COLORS.material },
        { key: 'exam', label: '检查检验费', amount: 1700.0, pct: 19, color: COST_COLORS.exam },
        { key: 'treatment', label: '治疗费', amount: 1960.0, pct: 22, color: COST_COLORS.treatment },
        { key: 'nursing', label: '护理费', amount: 720.0, pct: 8, color: COST_COLORS.nursing },
        { key: 'other', label: '床位及其他', amount: 720.0, pct: 8, color: COST_COLORS.other },
      ],
      schemes: [
        {
          id: 'csy-1',
          name: '方案一',
          code: 'O82.1:74.10',
          title: '急诊剖宫产分娩，行子宫下段剖宫产术',
          recommended: true,
          nonCompliant: false,
          rw: 880.0,
          rate: 10.0,
          payStandard: 8800.0,
          groupStatus: '入组成功 · 核心病种',
          mdc: '产科核心病种目录',
          adrg: 'O82.1 + 74.10 剖宫产术组',
          qcAlerts: [
            { type: 'success', text: '病案编码准确，总费用略高于标准 ¥150.40（在正常倍率范围内）' },
          ],
          diagnoses: [
            { role: '主要诊断', code: 'O82.100', name: '经急诊剖宫产术分娩', effect: 'DIP 核心主诊', cc: '主诊', filterCode: 'O82.1' },
            { role: '次要诊断', code: 'O68.000', name: '伴胎心率异常的分娩并发胎儿窘迫', effect: '手术指征', cc: '指征', filterCode: 'O82.1' },
          ],
          procedures: [
            { role: '主要手术', code: '74.1000', name: '子宫下段剖宫产术', effect: '核心术式', cc: '核心操作', filterCode: '74.10' },
          ],
        },
      ],
      medicalEvidence: [
        {
          id: 'ev-csy-1',
          section: '产程记录 · 胎心监护',
          time: '2026-12-10 21:30',
          segments: [
            { text: '胎心监护反复出现 ' },
            { text: '晚期减速，最低 92 次/分', highlight: true },
            { text: '，考虑急性胎儿窘迫，立即行 ' },
            { text: '急诊子宫下段剖宫产术', highlight: true },
            { text: '。' },
          ],
          codes: ['O82.1', 'O82.100', '74.10', '74.1000'],
          displayCode: 'O82.1',
          fullRecordTitle: '产程观察及急诊手术指征记录（2026-12-10 21:30）',
          fullRecordText:
            '宫口开大 4cm，连续胎心监护示变异减少伴频发晚期减速，最低胎心 92 次/分，吸氧改变体位后无好转，向家属交代病情后行急诊子宫下段剖宫产术，顺利娩出一活婴，Apgar 评分 9-10 分。',
        },
      ],
      knowledgeEvidence: [],
    },
    {
      id: 'ZY20261201066',
      name: '刘芳',
      surname: '刘',
      sex: '女',
      age: 61,
      status: '待审核',
      groupingStatus: '进行中',
      payMode: 'DRG',
      payModeBadge: 'DRG 付费',
      admissionNo: 'ZY20261201066',
      doctor: '孙哲',
      ward: '肿瘤内二病区',
      admissionDate: '2026-12-01',
      dischargeDate: '2026-12-07',
      stayDays: 6,
      department: '肿瘤内科',
      insuranceType: '城镇职工基本医疗保险',
      settlementMethod: '按病组付费',
      reimbursementRate: 0.8,
      totalCost: 11268.0,
      defaultSchemeId: 'lf-1',
      defaultCodeFilter: '',
      costBreakdown: [
        { key: 'drug', label: '药品费', amount: 6535.0, pct: 58, color: COST_COLORS.drug },
        { key: 'material', label: '耗材费', amount: 790.0, pct: 7, color: COST_COLORS.material },
        { key: 'exam', label: '检查检验费', amount: 2028.0, pct: 18, color: COST_COLORS.exam },
        { key: 'treatment', label: '治疗费', amount: 1015.0, pct: 9, color: COST_COLORS.treatment },
        { key: 'nursing', label: '护理费', amount: 450.0, pct: 4, color: COST_COLORS.nursing },
        { key: 'other', label: '床位及其他', amount: 450.0, pct: 4, color: COST_COLORS.other },
      ],
      schemes: [
        {
          id: 'lf-1',
          name: '方案一',
          code: 'RU13',
          title: '恶性肿瘤维持性化学治疗，伴一般并发症或合并症',
          recommended: true,
          nonCompliant: false,
          rw: 0.83,
          rate: 12800.0,
          payStandard: 10624.0,
          groupStatus: '入组成功 · 并发症等级 CC',
          mdc: 'MDCR 骨髓增生性疾病和功能障碍、低分化肿瘤',
          adrg: 'RU1 恶性肿瘤维持性化学治疗',
          qcAlerts: [
            { type: 'warning', text: '请核实化疗后骨髓抑制（D70.x）粒细胞计数是否达到 CC 编码标准' },
          ],
          diagnoses: [
            { role: '主要诊断', code: 'Z51.100', name: '恶性肿瘤化学治疗', effect: '入组核心', cc: '主诊', filterCode: 'Z51.1' },
            { role: '次要诊断', code: 'C34.900', name: '肺恶性肿瘤', effect: '原发肿瘤', cc: '病因', filterCode: 'Z51.1' },
            { role: '次要诊断', code: 'D70.x01', name: '化疗后粒细胞减少症', effect: '提升至 RU13', cc: 'CC', filterCode: 'D70' },
          ],
          procedures: [
            { role: '主要操作', code: '99.2500', name: '静脉注射化疗药物', effect: '支持 RU1', cc: '治疗性', filterCode: 'Z51.1' },
          ],
        },
      ],
      medicalEvidence: [
        {
          id: 'ev-lf-1',
          section: '检验报告 · 血常规',
          time: '2026-12-05 08:15',
          segments: [
            { text: '化疗第 4 日中性粒细胞绝对值降至 ' },
            { text: '1.12 × 10^9/L', highlight: true },
            { text: '，予 ' },
            { text: '重组人粒细胞刺激因子', highlight: true },
            { text: ' 皮下注射升白治疗。' },
          ],
          codes: ['D70', 'D70.x01'],
          displayCode: 'D70',
          fullRecordTitle: '化疗期间血常规及用药记录（2026-12-05 08:15）',
          fullRecordText:
            '患者行培美曲塞联合顺铂第 3 周期化疗，化疗后第 4 日复查白细胞 2.3×10^9/L，中性粒细胞绝对值 1.12×10^9/L，予重组人粒细胞刺激因子 150μg 皮下注射连续 2 日，出院前复查升至 3.6×10^9/L。',
        },
      ],
      knowledgeEvidence: [],
    },
  ];
}
