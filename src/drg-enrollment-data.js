export const DEFAULT_PATIENT_HEADER = {
  caseNo: '202605010001',
  admissionNo: '20260501001',
  admissionTime: '2026-07-05 08:20',
  name: '范娜',
  sex: '女',
  age: '39岁',
};

export const EMR_MENU_ITEMS = [
  { id: 'homepage', label: '病案首页', count: 7, expandable: false },
  { id: 'admission', label: '入院记录', count: 2, expandable: false },
  { id: 'discharge', label: '出院记录', count: 3, expandable: false },
  { id: 'consultation', label: '会诊记录', count: 0, expandable: true },
  { id: 'surgery', label: '手术记录', count: 5, expandable: true },
  { id: 'anesthesia', label: '麻醉记录', count: 3, expandable: true },
  { id: 'progress', label: '病程记录', count: 1, expandable: true },
  { id: 'orders', label: '医嘱记录', count: 0, expandable: true },
  { id: 'reports', label: '报告单记录', count: 1, expandable: true },
  { id: 'handover', label: '交接班记录', count: 0, expandable: true },
  { id: 'nursing', label: '护理记录', count: 0, expandable: true },
  { id: 'consent', label: '签署记录', count: 1, expandable: true },
  { id: 'discussion', label: '病例讨论记录', count: 1, expandable: true },
  { id: 'transferSlip', label: '交接单', count: 0, expandable: true },
];

export const HOMEPAGE_DATA = {
  basicRows: [
    [
      { label: '健康卡号', value: '310105198703124528' },
      { label: '住院次数', value: '1' },
      { label: '费用类型', value: '医保' },
      { label: '出生日期', value: '1987-03-12' },
    ],
    [
      { label: '身份证号', value: '310105198703124528' },
      { label: '婚姻状况', value: '已婚' },
      { label: '职业', value: '公司职员' },
      { label: '联系电话', value: '13816875432' },
    ],
    [
      { label: '国籍', value: '中国' },
      { label: '民族', value: '汉族' },
      { label: '住址', value: '上海市静安区南京西路1266号', span: 2 },
    ],
  ],
  admissionRows: [
    [
      { label: '入院方式', value: '急诊' },
      { label: '入院科室', value: '普外科' },
      { label: '入院病情', value: '危重' },
      { label: '', value: '' },
    ],
    [
      { label: '出院时间', value: '2026-07-19 10:00' },
      { label: '出院方式', value: '医嘱离院' },
      { label: '出院科室', value: '普外科' },
      { label: '出院转归', value: '治愈' },
    ],
    [
      { label: '住院天数', value: '14' },
      { label: '拟接收方', value: '' },
      { label: '记录时间', value: '2026-07-18 14:30' },
      { label: '归档时间', value: '2026-07-20 09:15' },
    ],
    [
      { label: '转科情况', value: '无', span: 4 },
    ],
  ],
  diagnoses: [
    { name: '胃恶性肿瘤（早期）', code: 'C16.900', condition: '危重' },
    { name: '慢性萎缩性胃炎', code: 'K29.400', condition: '一般' },
    { name: '轻度贫血', code: 'D64.900', condition: '一般' },
  ],
  mainDiagnosisName: '胃恶性肿瘤（早期）',
  mainDiagnosisCode: 'C16.900',
  surgeries: [
    {
      name: '腹腔镜胃癌根治术',
      code: '43.9901',
      date: '2026-07-08',
      level: '四级',
      healing: '甲级',
      elective: '择期',
      surgeon: '陈建华',
      firstAssist: '李明轩',
      secondAssist: '周子涵',
      anesthesiaMethod: '全麻',
      anesthesiologist: '吴志远',
    },
  ],
};

export const EMR_DOCUMENTS = {
  admission: {
    title: '入院记录',
    subtitle: '普外科 · 记录时间 2026-07-05 10:15 · 记录医师：李明轩',
    sections: [
      {
        heading: '主诉与现病史',
        rows: [
          { label: '主诉', value: '反复上腹隐痛伴纳差3月，加重伴黑便2天。' },
          { label: '现病史', value: '患者3月前无明显诱因出现上腹饱胀、隐痛，近2天加重并排黑便2次，急诊行胃镜检查示胃窦小弯侧溃疡型病灶，活检病理提示中分化腺癌，收住普外科行进一步手术治疗。' },
        ],
      },
      {
        heading: '既往史与体格检查',
        rows: [
          { label: '既往史', value: '慢性萎缩性胃炎病史4年，间断服用抑酸护胃药物；无高血压、糖尿病史。' },
          { label: '专科查体', value: '神志清楚，贫血貌，睑结膜略苍白；上腹部轻压痛，无反跳痛及肌紧张，肠鸣音正常。' },
        ],
      },
      {
        heading: '入院初步诊断',
        rows: [
          { label: '初步诊断', value: '1. 胃恶性肿瘤（早期） C16.900；2. 慢性萎缩性胃炎 K29.400；3. 轻度贫血 D64.901。' },
        ],
      },
    ],
  },
  discharge: {
    title: '出院记录',
    subtitle: '普外科 · 出院时间 2026-07-19 10:00 · 主治医师：陈建华',
    sections: [
      {
        heading: '诊疗经过',
        rows: [
          { label: '手术治疗', value: '完善术前评估及备血后，于2026-07-08在全身麻醉下行腹腔镜胃癌根治术（D2淋巴结清扫），术程顺利，出血约80 mL。' },
          { label: '术后恢复', value: '术后予抗感染、抑酸、营养支持及补铁纠正贫血，切口甲级愈合，恢复半流质饮食，无腹痛发热，准予出院。' },
        ],
      },
      {
        heading: '出院诊断与医嘱',
        rows: [
          { label: '出院诊断', value: '胃恶性肿瘤（早期） C16.900；慢性萎缩性胃炎 K29.400；轻度贫血 D64.901。' },
          { label: '出院指导', value: '少食多餐，口服琥珀酸亚铁片纠正贫血，术后1个月普外科门诊复查血常规、肿瘤标志物及上腹部CT。' },
        ],
      },
    ],
  },
  surgery: {
    title: '手术记录',
    subtitle: '手术日期 2026-07-08 09:00-12:15 · 术者：陈建华 · Ⅰ助：李明轩',
    sections: [
      {
        heading: '手术基本信息',
        rows: [
          { label: '拟行/已行手术', value: '腹腔镜胃癌根治术（ICD-9-CM-3: 43.9901） · 四级手术 · 择期' },
          { label: '麻醉方式', value: '气管插管全身麻醉（麻醉师：吴志远）' },
        ],
      },
      {
        heading: '术中所见与操作经过',
        rows: [
          { label: '术中所见', value: '腹腔无腹水，肝脏、盆腔未见转移结节；胃窦小弯侧见约2.2 cm×1.8 cm病灶，未侵透浆膜层，周围黏膜呈萎缩改变。' },
          { label: '手术经过', value: '建立五孔腹腔镜通道，超声刀游离大网膜及胃结肠韧带，离断胃网膜右动静脉，清扫第1、3、4、5、6、7、8a、9、11p、12a组淋巴结，行远端胃大部切除及Billroth-II式吻合，冲洗腹腔后置引流管关腹。' },
        ],
      },
    ],
  },
  anesthesia: {
    title: '麻醉记录',
    subtitle: '麻醉日期 2026-07-08 · ASA分级 II级 · 麻醉医师：吴志远',
    sections: [
      {
        heading: '麻醉实施摘要',
        rows: [
          { label: '麻醉方法', value: '静吸复合全身麻醉，气管插管顺利，术中生命体征平稳。' },
          { label: '出入量与复苏', value: '晶体液1600 mL，胶体液500 mL，出血量80 mL，尿量450 mL；术后拔管安返病房。' },
        ],
      },
    ],
  },
  progress: {
    title: '病程记录',
    subtitle: '术后第3日查房记录 · 2026-07-11 08:40 · 记录医师：陈建华',
    sections: [
      {
        heading: '查房情况',
        rows: [
          { label: '病情观察', value: '患者已肛门排气，无腹胀发热，腹腔引流液淡红清亮约35 mL/日；复查血红蛋白104 g/L，继续肠内营养支持及抑酸护胃治疗。' },
        ],
      },
    ],
  },
  reports: {
    title: '报告单记录',
    subtitle: '病理与检验汇总 · 审核时间 2026-07-12 15:20',
    sections: [
      {
        heading: '胃镜及术后病理报告',
        rows: [
          { label: '病理诊断', value: '（远端胃）中分化管状腺癌，浸润至黏膜下层（早期胃癌 pT1bN0M0），上下切缘均阴性；周围胃黏膜呈中度慢性萎缩性胃炎伴肠化。' },
        ],
      },
      {
        heading: '血常规检验报告',
        rows: [
          { label: '血红蛋白', value: '入院 HGB 96 g/L（参考值 115-150 g/L），RBC 3.38×10¹²/L，提示轻度贫血；出院前复查 HGB 108 g/L。' },
        ],
      },
    ],
  },
  consent: {
    title: '签署记录',
    subtitle: '术前知情同意书 · 签署时间 2026-07-07 16:05',
    sections: [
      {
        heading: '签署文件',
        rows: [
          { label: '知情同意', value: '已完成《腹腔镜胃癌根治术手术知情同意书》《全身麻醉知情同意书》《自费耗材使用告知书》签署，患者本人及家属签字确认。' },
        ],
      },
    ],
  },
  discussion: {
    title: '病例讨论记录',
    subtitle: '普外科术前讨论 · 2026-07-07 14:00 · 主持人：陈建华主任',
    sections: [
      {
        heading: '讨论意见',
        rows: [
          { label: '术前结论', value: '胃窦早期腺癌诊断明确，无远处转移征象，合并慢性萎缩性胃炎及轻度贫血，具备腹腔镜胃癌根治术指征，拟于2026-07-08择期手术。' },
        ],
      },
    ],
  },
};

export const DRG_SCHEMES = [
  {
    id: 'scheme-1',
    label: '方案 1',
    version: '云南省DRG 2.0',
    drgCode: 'GR13',
    drgName: '消化系统恶性肿瘤，伴并发症或合并症',
    standardPay: 8312.34,
    defaultActualCost: 86420.50,
    weight: 1.0137,
    highRatioThreshold: 2.0,
    lowRatioThreshold: 0.5,
    processChain: ['MDCG', '内科操作组', 'GR1', '伴 CC', 'GR13'],
    groupingSteps: [
      { stage: '步骤 1 · MDC 判定', result: 'MDCG 消化系统疾病及功能障碍', detail: '根据主要诊断 C16.900（胃恶性肿瘤）匹配进入 MDCG 消化系统大类。' },
      { stage: '步骤 2 · 核心病组 ADRG', result: 'GR1 消化系统恶性肿瘤', detail: '当前预览方案按内科恶性肿瘤主组路径匹配至 ADRG GR1。' },
      { stage: '步骤 3 · CC/MCC 判定', result: '伴一般并发症或合并症（CC）', detail: '其他诊断 K29.400（慢性萎缩性胃炎）与 D64.901（轻度贫血）命中 CC 列表，细分为 GR13。' },
      { stage: '步骤 4 · 费用与倍率测算', result: 'GR13 · 高倍率病例', detail: '实际费用显著高于 GR13 支付标准，触发高倍率结算提示，建议核对手术编码入组方案。' },
    ],
    diagnosisGroups: [
      {
        key: 'main',
        title: '主诊断',
        markerColor: '#3b82f6',
        items: [
          {
            code: 'C16.900',
            name: '胃恶性肿瘤',
            supportLevel: 'strong',
            supportLabel: '强支持',
            showStatusIcon: true,
            previousCoding: { code: 'C16.800', name: '胃恶性肿瘤交搭跨越损害' },
            evidenceField: '胃镜及术后病理诊断',
            evidenceDocType: '报告单记录',
            targetDocId: 'reports',
            evidenceText: '病理回报（远端胃）中分化管状腺癌，浸润至黏膜下层（早期胃癌 pT1bN0M0），与主诊断 C16.900 完全一致。',
          },
        ],
      },
      {
        key: 'other',
        title: '其他诊断',
        markerColor: '#7c9cf8',
        items: [
          {
            code: 'K29.400',
            name: '慢性萎缩性胃炎',
            supportLevel: 'support',
            supportLabel: '支持',
            showStatusIcon: false,
            evidenceField: '既往史与病理黏膜描述',
            evidenceDocType: '入院记录',
            targetDocId: 'admission',
            evidenceText: '既往慢性萎缩性胃炎病史4年，术后病理亦提示周围胃黏膜呈中度慢性萎缩性胃炎伴肠化。',
          },
          {
            code: 'D64.901',
            name: '轻度贫血',
            supportLevel: 'strong',
            supportLabel: '强支持',
            showStatusIcon: true,
            previousCoding: { code: 'D64.900', name: '贫血，未特指' },
            evidenceField: '血常规检验结果',
            evidenceDocType: '报告单记录',
            targetDocId: 'reports',
            evidenceText: '入院血常规示血红蛋白 HGB 96 g/L（低于正常下限 115 g/L），住院期间已予补铁纠贫治疗。',
          },
        ],
      },
    ],
    surgeryGroups: [
      {
        key: 'mainSurgery',
        title: '主手术',
        markerColor: '#3b82f6',
        items: [
          {
            code: '43.9901',
            name: '腹腔镜胃癌根治术',
            supportLevel: 'strong',
            supportLabel: '强支持',
            showStatusIcon: true,
            previousCoding: { code: '43.9900', name: '胃部分切除术，其他' },
            evidenceField: '手术操作经过',
            evidenceDocType: '手术记录',
            targetDocId: 'surgery',
            evidenceText: '2026-07-08 在全麻下行腹腔镜远端胃大部切除+D2淋巴结清扫术，手术记录与麻醉记录完整吻合。',
          },
        ],
      },
    ],
    relationAnalysis: {
      pairLabel: 'C16.900 胃恶性肿瘤 ⇄ 43.9901 腹腔镜胃癌根治术',
      tag: '主诊主术高度一致',
      summary: '主要诊断胃恶性肿瘤（C16.900）经胃镜活检及术后病理确诊，与所行四级主手术腹腔镜胃癌根治术（43.9901）临床适应证高度一致；若按外科手术路径归入 GD13 胃切除手术组，支付标准与费用倍率将更贴合实际医疗资源消耗。',
    },
  },
  {
    id: 'scheme-2',
    label: '方案 2',
    version: '云南省DRG 2.0',
    drgCode: 'GD13',
    drgName: '胃、食管和十二指肠大型手术，伴并发症或合并症',
    standardPay: 48620.00,
    defaultActualCost: 86420.50,
    weight: 5.9293,
    highRatioThreshold: 2.0,
    lowRatioThreshold: 0.5,
    processChain: ['MDCG', '外科手术组', 'GD1', '伴 CC', 'GD13'],
    groupingSteps: [
      { stage: '步骤 1 · MDC 判定', result: 'MDCG 消化系统疾病及功能障碍', detail: '主要诊断 C16.900（胃恶性肿瘤）匹配进入 MDCG 消化系统大类。' },
      { stage: '步骤 2 · 外科手术室操作判定', result: 'ADRG GD1 胃、食管和十二指肠大型手术', detail: '主手术 43.9901（腹腔镜胃癌根治术）为 MDCG 对应核心手术室操作，进入外科手术组 GD1。' },
      { stage: '步骤 3 · CC/MCC 判定', result: '伴一般并发症或合并症（CC）', detail: '合并 D64.901（轻度贫血）及 K29.400（慢性萎缩性胃炎），细分为 GD13。' },
      { stage: '步骤 4 · 费用与倍率测算', result: 'GD13 · 正常倍率病例', detail: '费用倍率为 1.7775（未超过 2.0 极高倍率线），按 DRG 正常倍率标准结算。' },
    ],
    diagnosisGroups: [
      {
        key: 'main',
        title: '主诊断',
        markerColor: '#3b82f6',
        items: [
          {
            code: 'C16.900',
            name: '胃恶性肿瘤',
            supportLevel: 'strong',
            supportLabel: '强支持',
            showStatusIcon: true,
            previousCoding: { code: 'C16.800', name: '胃恶性肿瘤交搭跨越损害' },
            evidenceField: '胃镜及术后病理诊断',
            evidenceDocType: '报告单记录',
            targetDocId: 'reports',
            evidenceText: '病理回报（远端胃）中分化管状腺癌，浸润至黏膜下层（早期胃癌 pT1bN0M0），与主诊断 C16.900 完全一致。',
          },
        ],
      },
      {
        key: 'other',
        title: '其他诊断',
        markerColor: '#7c9cf8',
        items: [
          {
            code: 'K29.400',
            name: '慢性萎缩性胃炎',
            supportLevel: 'support',
            supportLabel: '支持',
            showStatusIcon: false,
            evidenceField: '既往史与病理黏膜描述',
            evidenceDocType: '入院记录',
            targetDocId: 'admission',
            evidenceText: '既往慢性萎缩性胃炎病史4年，术后病理亦提示周围胃黏膜呈中度慢性萎缩性胃炎伴肠化。',
          },
          {
            code: 'D64.901',
            name: '轻度贫血',
            supportLevel: 'strong',
            supportLabel: '强支持',
            showStatusIcon: true,
            previousCoding: { code: 'D64.900', name: '贫血，未特指' },
            evidenceField: '血常规检验结果',
            evidenceDocType: '报告单记录',
            targetDocId: 'reports',
            evidenceText: '入院血常规示血红蛋白 HGB 96 g/L（低于正常下限 115 g/L），住院期间已予补铁纠贫治疗。',
          },
        ],
      },
    ],
    surgeryGroups: [
      {
        key: 'mainSurgery',
        title: '主手术',
        markerColor: '#3b82f6',
        items: [
          {
            code: '43.9901',
            name: '腹腔镜胃癌根治术',
            supportLevel: 'strong',
            supportLabel: '强支持',
            showStatusIcon: true,
            previousCoding: { code: '43.9900', name: '胃部分切除术，其他' },
            evidenceField: '手术操作经过',
            evidenceDocType: '手术记录',
            targetDocId: 'surgery',
            evidenceText: '2026-07-08 在全麻下行腹腔镜远端胃大部切除+D2淋巴结清扫术，手术记录与麻醉记录完整吻合。',
          },
        ],
      },
    ],
    relationAnalysis: {
      pairLabel: 'C16.900 胃恶性肿瘤 ⇄ 43.9901 腹腔镜胃癌根治术',
      tag: '推荐外科手术入组',
      summary: '方案 2 完整纳入四级主手术腹腔镜胃癌根治术（43.9901），由内科组 GR13 调整至外科手术组 GD13，支付标准提升至 ¥ 48620.00，费用倍率回落至正常区间，符合临床实际诊疗路径。',
    },
  },
];

export const MEDICATION_CHECK_ITEMS = [
  {
    id: 'med-1',
    name: '注射用头孢呋辛钠（围术期预防用药）',
    status: 'pass',
    statusText: '合理',
    detail: '术前 30 分钟静脉滴注 1.5g，术后 24 小时内停药，符合胃部Ⅱ类切口围术期抗菌药物预防使用规范。',
    targetDocId: 'surgery',
    targetDocLabel: '查看手术记录',
  },
  {
    id: 'med-2',
    name: '注射用艾司奥美拉唑钠',
    status: 'pass',
    statusText: '合理',
    detail: '胃癌根治术后抑酸护胃，预防吻合口应激性溃疡，疗程与剂量均在指南推荐范围内。',
    targetDocId: 'progress',
    targetDocLabel: '查看病程记录',
  },
  {
    id: 'med-3',
    name: '琥珀酸亚铁片',
    status: 'tip',
    statusText: '已关联诊断',
    detail: '针对入院 HGB 96 g/L（D64.901 轻度贫血）给予口服补铁，有明确检验指标及出院诊断支撑。',
    targetDocId: 'reports',
    targetDocLabel: '查看报告单记录',
  },
];

export const SURGERY_CHECK_ITEMS = [
  {
    id: 'sur-1',
    name: '手术级别与主刀资质核查',
    status: 'pass',
    statusText: '通过',
    detail: '腹腔镜胃癌根治术（43.9901）为四级手术，术者陈建华具备四级微创胃肠手术授权，已完成术前讨论及知情同意签署。',
    targetDocId: 'discussion',
    targetDocLabel: '查看病例讨论',
  },
  {
    id: 'sur-2',
    name: '手术记录与病案首页一致性',
    status: 'pass',
    statusText: '一致',
    detail: '手术日期（2026-07-08）、麻醉方式（全麻）、切口愈合等级（甲级）与病案首页及麻醉记录完全一致。',
    targetDocId: 'anesthesia',
    targetDocLabel: '查看麻醉记录',
  },
  {
    id: 'sur-3',
    name: '编码入组提示',
    status: 'warn',
    statusText: '建议核对',
    detail: '当前方案 1 未按主手术 43.9901 归入外科手术组（入组 GR13 导致 10.3967 高倍率），建议切换查看方案 2（GD13）进行核对。',
    targetDocId: 'homepage',
    targetDocLabel: '定位病案首页',
  },
];

export function formatAmountPlain(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return '0.00';
  return Math.abs(num).toFixed(2);
}

export function computeEnrollmentSettlement(scheme, actualCostOverride = null) {
  const standardPay = Number(scheme?.standardPay) || 0;
  const rawCost = actualCostOverride === null || actualCostOverride === undefined
    ? Number(scheme?.defaultActualCost)
    : Number(actualCostOverride);
  const actualCost = Number.isFinite(rawCost) && rawCost >= 0 ? rawCost : 0;

  const balance = Number((standardPay - actualCost).toFixed(2));
  const costRatio = standardPay > 0 ? Number((actualCost / standardPay).toFixed(4)) : 0;

  const highThreshold = Number(scheme?.highRatioThreshold) || 2.0;
  const lowThreshold = Number(scheme?.lowRatioThreshold) || 0.5;

  let settlementType = '正常倍率';
  let ratioTone = 'normal';
  if (standardPay > 0 && costRatio >= highThreshold) {
    settlementType = '高倍率';
    ratioTone = 'high';
  } else if (standardPay > 0 && costRatio > 0 && costRatio <= lowThreshold) {
    settlementType = '低倍率';
    ratioTone = 'low';
  }

  const isLoss = balance < 0;

  return {
    standardPay,
    actualCost,
    balance,
    isLoss,
    balanceTag: isLoss ? '亏损' : '结余',
    balanceText: `${isLoss ? '- ' : ''}¥ ${formatAmountPlain(balance)}`,
    standardPayText: `¥ ${formatAmountPlain(standardPay)}`,
    actualCostText: `¥ ${formatAmountPlain(actualCost)}`,
    weightText: Number(scheme?.weight || 0).toFixed(4),
    costRatio,
    costRatioText: costRatio.toFixed(4),
    settlementType,
    ratioTone,
  };
}

export function countGroupItems(groups) {
  if (!Array.isArray(groups)) return 0;
  return groups.reduce((sum, group) => sum + (Array.isArray(group.items) ? group.items.length : 0), 0);
}
