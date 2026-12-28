export const GU_PATIENT_ID = 'SIM20260718';

export const GU_BASE_RATE = 12800;
export const GU_ACTUAL_COST = 31130.5;

export const GU_CASE_INFO = {
  name: '顾明远',
  sex: '男',
  age: 62,
  admission: 'SIM20260718',
  department: '心血管内科',
  ward: '心内一病区',
  physician: '林志强',
  admissionDate: '2026-07-10',
  dischargeDate: '2026-07-18',
  hospitalDays: 8,
  settlementMethod: '城镇职工基本医疗保险',
  groupingScheme: '北京市 DRG 2.0',
  dischargeWay: '医嘱离院',
  chiefComplaint: '反复胸痛 2 周，加重 2 天。',
};

export const GU_COST_ITEMS = [
  { key: 'consumables', label: '耗材费', amount: 14680.0, color: '#2563eb' },
  { key: 'drugs', label: '药品费', amount: 6420.5, color: '#0ea5e9' },
  { key: 'exams', label: '检查检验费', amount: 4250.0, color: '#f59e0b' },
  { key: 'treatment', label: '治疗费', amount: 3180.0, color: '#10b981' },
  { key: 'nursing', label: '护理费', amount: 1120.0, color: '#8b5cf6' },
  { key: 'other', label: '床位及其他', amount: 1480.0, color: '#94a3b8' },
];

export const GU_ITEMS = [
  {
    id: 'dx-main',
    role: '主要诊断',
    roleType: 'main',
    name: '不稳定型心绞痛',
    code: 'I20.000',
    ccTag: '',
    evidencePrefix: '患者因反复胸痛两周、加重两天入院，冠脉造影提示前降支近段重度狭窄。',
    evidenceHighlight: '出院主要诊断为不稳定型心绞痛',
    evidenceSuffix: '。',
    docSource: '出院记录 · 出院诊断',
    docDate: '2026-07-18',
    fullExcerpt: '患者顾明远，男，62岁，因“反复胸痛2周，加重2天”入院。完善肌钙蛋白、心电图及冠脉造影检查，提示左前降支近段狭窄约90%，无心肌坏死标志物持续升高。经PCI介入治疗后胸痛症状明显缓解，复查生命体征平稳。出院主要诊断为不稳定型心绞痛（I20.000），医嘱规律抗血小板及调脂治疗，定期心内科门诊随访。',
    excludedInFM15: false,
  },
  {
    id: 'dx-hf',
    role: '其他诊断',
    roleType: 'sub',
    name: '心力衰竭',
    code: 'I50.900',
    ccTag: 'CC',
    evidencePrefix: '患者活动后气促，双肺底可闻及湿啰音，超声心动图提示左室射血分数 42%。',
    evidenceHighlight: '查房诊断心力衰竭',
    evidenceSuffix: '，予利尿治疗并监测出入量。',
    docSource: '病程记录 · 主任医师查房',
    docDate: '2026-07-11',
    fullExcerpt: '主任医师查房记录：患者入院第2日诉轻度活动后气促，夜间需高枕卧位。查体：双肺底可闻及细湿啰音，下肢无明显浮肿。心脏超声提示左室射血分数（LVEF）42%，NT-proBNP 明显升高。查房诊断心力衰竭（I50.900），属于一般并发症或合并症（CC），予呋塞米利尿减轻心脏负荷并严格记录24小时出入量。',
    excludedInFM15: true,
    fm15Note: '当前方案未计入该 CC 诊断，DRG 分组降为 FM15。',
  },
  {
    id: 'dx-htn',
    role: '其他诊断',
    roleType: 'sub',
    name: '原发性高血压',
    code: 'I10.x00',
    ccTag: '',
    evidencePrefix: '既往',
    evidenceHighlight: '原发性高血压病史 8 年',
    evidenceSuffix: '，长期口服降压药物，住院期间继续监测血压。',
    docSource: '入院记录 · 既往史',
    docDate: '2026-07-10',
    fullExcerpt: '入院记录既往史：既往原发性高血压病史 8 年，最高血压 170/100 mmHg，平日规律口服氨氯地平及缬沙坦控制血压，自诉血压控制尚可。住院期间继续每日早晚监测血压，根据血压波动调整降压方案。',
    excludedInFM15: false,
  },
  {
    id: 'proc-main',
    role: '主要手术',
    roleType: 'main',
    name: '经皮冠状动脉药物洗脱支架置入术',
    code: '36.0700',
    ccTag: '',
    evidencePrefix: '球囊预扩张后，于左前降支近段病变处',
    evidenceHighlight: '置入药物洗脱支架 1 枚',
    evidenceSuffix: '。复查造影支架贴壁良好，远端血流 TIMI 3 级。',
    docSource: '手术记录 · 介入治疗',
    docDate: '2026-07-12',
    fullExcerpt: '经皮冠状动脉介入治疗手术记录：在冠脉造影确认前降支近段重度狭窄后，送入指引导管及导丝至前降支远端，行球囊预扩张后，于左前降支近段病变处准确置入药物洗脱支架 1 枚（3.0×24mm）。复查造影显示支架膨胀完全、贴壁良好，残余狭窄 <10%，远端血流 TIMI 3 级，术程顺利，患者安返病房。',
    excludedInFM15: false,
  },
  {
    id: 'proc-angio',
    role: '其他操作',
    roleType: 'sub',
    name: '双导管冠状动脉造影术',
    code: '88.5600',
    ccTag: '',
    evidencePrefix: '经右桡动脉入路，',
    evidenceHighlight: '分别行左、右冠状动脉造影',
    evidenceSuffix: '，左前降支近段狭窄约 90%。',
    docSource: '手术记录 · 冠脉造影',
    docDate: '2026-07-12',
    fullExcerpt: '冠脉造影记录：常规消毒铺巾，局麻下经右桡动脉穿刺置入动脉鞘管，分别行左、右冠状动脉造影。结果显示左主干未见明显狭窄，左前降支近段局限性重度狭窄约 90%，左回旋支轻度斑块，右冠状动脉未见显著狭窄。',
    excludedInFM15: false,
  },
];

export const GU_SCHEMES = {
  FM13: {
    code: 'FM13',
    name: '经皮冠状动脉支架植入',
    subtitle: '伴一般并发症或合并症',
    statusText: '分组成功',
    mdc: 'MDCF 循环系统疾病及功能障碍',
    adrg: 'FM1 经皮冠状动脉支架植入',
    complicationLevel: '伴一般并发症或合并症（CC）',
    complicationShort: 'CC',
    rw: 2.65,
    baseRate: GU_BASE_RATE,
    actualCost: GU_ACTUAL_COST,
    steps: [
      { step: '01', title: '主要诊断大类判定（MDC）', result: 'MDCF', detail: '根据主要诊断 I20.000（不稳定型心绞痛），归入循环系统疾病及功能障碍大类。' },
      { step: '02', title: '治疗方式分流', result: '外科手术组', detail: '存在主要手术 36.0700（经皮冠状动脉药物洗脱支架置入术），进入手术操作组。' },
      { step: '03', title: '核心疾病诊断相关组（ADRG）', result: 'FM1', detail: '主要手术匹配「经皮冠状动脉支架植入」，入组核心组 FM1。' },
      { step: '04', title: '并发症与合并症判定（CC/MCC）', result: '命中 CC', detail: '其他诊断 I50.900（心力衰竭）经病历证据核实为一般并发症/合并症（CC），排除项核验通过。' },
      { step: '05', title: '最终 DRG 入组结果', result: 'FM13', detail: 'FM1 + 一般并发症/合并症（CC）→ 最终入组 FM13，相对权重 RW 2.65。' },
    ],
  },
  FM15: {
    code: 'FM15',
    name: '经皮冠状动脉支架植入',
    subtitle: '不伴并发症或合并症',
    statusText: '分组成功',
    mdc: 'MDCF 循环系统疾病及功能障碍',
    adrg: 'FM1 经皮冠状动脉支架植入',
    complicationLevel: '不伴并发症或合并症（无）',
    complicationShort: '无',
    rw: 2.21,
    baseRate: GU_BASE_RATE,
    actualCost: GU_ACTUAL_COST,
    steps: [
      { step: '01', title: '主要诊断大类判定（MDC）', result: 'MDCF', detail: '根据主要诊断 I20.000（不稳定型心绞痛），归入循环系统疾病及功能障碍大类。' },
      { step: '02', title: '治疗方式分流', result: '外科手术组', detail: '存在主要手术 36.0700（经皮冠状动脉药物洗脱支架置入术），进入手术操作组。' },
      { step: '03', title: '核心疾病诊断相关组（ADRG）', result: 'FM1', detail: '主要手术匹配「经皮冠状动脉支架植入」，入组核心组 FM1。' },
      { step: '04', title: '并发症与合并症判定（CC/MCC）', result: '未命中', detail: '假设不纳入 I50.900（心力衰竭）CC 诊断，其他诊断 I10.x00 未触发 CC/MCC。' },
      { step: '05', title: '最终 DRG 入组结果', result: 'FM15', detail: 'FM1 + 无并发症/合并症 → 降组至 FM15，相对权重 RW 2.21。' },
    ],
  },
};

export function round2(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

export function formatMoney(value) {
  const num = Number(value) || 0;
  return num.toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function computeSchemeSettlement(schemeCode) {
  const scheme = GU_SCHEMES[schemeCode] || GU_SCHEMES.FM13;
  const standardPay = round2(scheme.rw * scheme.baseRate);
  const actualCost = round2(scheme.actualCost);
  const balance = round2(standardPay - actualCost);
  const ratio = standardPay > 0 ? round2(actualCost / standardPay) : 0;
  const isGain = balance >= 0;
  const ratioLabel = ratio >= 2 ? '高倍率' : ratio <= 0.4 ? '低倍率' : '正常倍率';
  const fundPay = round2(actualCost * 0.8);
  const selfPay = round2(actualCost - fundPay);
  return {
    code: scheme.code,
    name: scheme.name,
    subtitle: scheme.subtitle,
    rw: scheme.rw,
    baseRate: scheme.baseRate,
    standardPay,
    actualCost,
    balance,
    isGain,
    ratio,
    ratioLabel,
    fundPay,
    selfPay,
    reimburseRate: 80,
    balancePct: standardPay > 0 ? round2((Math.abs(balance) / standardPay) * 100) : 0,
  };
}

export function computeCostBreakdown(items = GU_COST_ITEMS) {
  const total = round2(items.reduce((sum, item) => sum + Number(item.amount || 0), 0));
  return {
    total,
    items: items.map(item => ({
      ...item,
      pct: total > 0 ? round2((item.amount / total) * 100) : 0,
    })),
  };
}

export function getSchemeComparison() {
  const fm13 = computeSchemeSettlement('FM13');
  const fm15 = computeSchemeSettlement('FM15');
  return {
    fm13,
    fm15,
    payDiff: round2(fm13.standardPay - fm15.standardPay),
    rwDiff: round2(fm13.rw - fm15.rw),
    balanceDiff: round2(fm13.balance - fm15.balance),
  };
}
