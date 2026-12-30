export const DOC_TYPE_ORDER = [
  '入院记录',
  '病程记录',
  '手术记录',
  '检验检查',
  '会诊记录',
  '出院记录',
];

export function round2(value) {
  return Math.round((Number(value || 0) + Number.EPSILON) * 100) / 100;
}

export function formatMoney(value) {
  const num = Number(value) || 0;
  return num.toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function buildRecord(id, docType, sectionTitle, time, summary, highlight, fullText, linkedKeys) {
  return {
    id,
    docType,
    sectionTitle,
    time,
    summary,
    highlight: highlight || '',
    fullText: fullText || summary,
    linkedKeys: Array.isArray(linkedKeys) ? linkedKeys : [],
  };
}

function buildKnowledge(id, title, source, chapter, content, linkedKeys) {
  return {
    id,
    title,
    source,
    chapter,
    content,
    linkedKeys: Array.isArray(linkedKeys) ? linkedKeys : [],
  };
}

const PATIENT_DETAILS = {
  SIM20260718: {
    admission: 'SIM20260718',
    name: '顾明远',
    sex: '男',
    age: 62,
    department: '心血管内科',
    ward: '心内一病区',
    admissionDate: '2026-07-10',
    dischargeDate: '2026-07-18',
    factors: {
      paymentMethod: '城镇职工基本医疗保险',
      institutionLevel: '三级甲等',
      weight: '68.5 kg',
      ageText: '62 岁',
      hospitalDays: 8,
      hospitalDaysText: '8 天',
      isSevere: false,
      severeText: '否',
      severeDetail: '',
      extra: [
        { key: 'icuDays', label: 'ICU 住院天数', value: '', mono: true },
        { key: 'ventilatorHours', label: '呼吸机使用时长', value: '', mono: true },
        { key: 'newbornWeight', label: '新生儿出生体重', value: '', mono: true },
      ],
    },
    result: {
      standard: '北京市 DRG 2.0',
      payMode: 'DRG',
      statusText: '分组成功',
      code: 'FM13',
      name: '经皮冠状动脉支架植入，伴一般并发症或合并症',
      shortCategory: '外科手术组 · 伴 CC',
      standardPay: 33920.0,
      actualCost: 31130.5,
      weightLabel: '权重',
      weightValue: '2.65',
      baseRateText: '费率 ¥ 12,800.00',
      mdc: 'MDCF 循环系统疾病及功能障碍',
      adrg: 'FM1 经皮冠状动脉支架植入',
    },
    processSteps: [
      {
        step: '01',
        value: 'MDCF',
        title: '循环系统疾病及功能障碍',
        detail: '主要诊断为不稳定型心绞痛（I20.000），归入循环系统疾病。',
      },
      {
        step: '02',
        value: 'FM1',
        title: '经皮冠状动脉支架植入',
        detail: '根据主要手术经皮冠状动脉药物洗脱支架置入术（36.0700），确定核心病组。',
      },
      {
        step: '03',
        value: 'FM13',
        title: '伴一般并发症或合并症',
        detail: '本方案将心力衰竭（I50.900）计为一般合并症（CC）。',
      },
    ],
    diagnoses: [
      {
        key: 'dx:I20.000',
        code: 'I20.000',
        previousCoding: { code: 'I20.900', name: '心绞痛，未特指' },
        name: '不稳定型心绞痛',
        isPrimary: true,
        category: 'mainDiagnosis',
        roleLabel: '主要诊断',
        impactTag: '核心入组',
        supportLabel: '强支持',
        supportTone: 'strong',
        brief: '反复胸痛加重入院，造影示前降支近段重度狭窄约 90%。',
      },
      {
        key: 'dx:I25.103',
        code: 'I25.103',
        previousCoding: { code: 'I25.100', name: '动脉粥样硬化性心脏病' },
        name: '冠状动脉粥样硬化性心脏病',
        isPrimary: false,
        category: 'associated',
        roleLabel: '伴随诊断',
        impactTag: '',
        supportLabel: '强支持',
        supportTone: 'strong',
        brief: '冠脉造影证实前降支重度狭窄、回旋支轻度斑块形成。',
      },
      {
        key: 'dx:I10.x00',
        code: 'I10.x00',
        name: '原发性高血压',
        isPrimary: false,
        category: 'associated',
        roleLabel: '伴随诊断',
        impactTag: '',
        supportLabel: '支持',
        supportTone: 'support',
        brief: '高血压病史 8 年，住院期间持续监测血压并规律降压。',
      },
      {
        key: 'dx:E11.900',
        code: 'E11.900',
        name: '2型糖尿病',
        isPrimary: false,
        category: 'associated',
        roleLabel: '伴随诊断',
        impactTag: '',
        supportLabel: '强支持',
        supportTone: 'strong',
        brief: '糖化血红蛋白 7.8%，空腹血糖 8.4 mmol/L，住院期间调整降糖方案。',
      },
      {
        key: 'dx:E78.200',
        code: 'E78.200',
        name: '混合型高脂血症',
        isPrimary: false,
        category: 'associated',
        roleLabel: '伴随诊断',
        impactTag: '',
        supportLabel: '支持',
        supportTone: 'support',
        brief: 'LDL-C 4.12 mmol/L、甘油三酯 2.65 mmol/L，予强化他汀调脂。',
      },
      {
        key: 'dx:I50.900',
        code: 'I50.900',
        name: '心力衰竭',
        isPrimary: false,
        category: 'complications',
        roleLabel: '并发症与不良事件',
        impactTag: 'CC',
        supportLabel: '强支持',
        supportTone: 'strong',
        brief: '双肺底湿啰音、LVEF 42%、NT-proBNP 升高，已予利尿治疗。',
      },
      {
        key: 'dx:I49.300',
        code: 'I49.300',
        name: '室性期前收缩',
        isPrimary: false,
        category: 'complications',
        roleLabel: '并发症与不良事件',
        impactTag: '',
        supportLabel: '支持',
        supportTone: 'support',
        brief: '动态心电图记录频发室性早搏 1,840 次/24h，予 β 受体阻滞剂控制。',
      },
      {
        key: 'dx:E87.600',
        code: 'E87.600',
        name: '低钾血症',
        isPrimary: false,
        category: 'complications',
        roleLabel: '并发症与不良事件',
        impactTag: '',
        supportLabel: '部分支持',
        supportTone: 'warn',
        brief: '利尿治疗后复查血钾 3.24 mmol/L，已予口服补钾后复查恢复正常。',
      },
      {
        key: 'dx:I21.400',
        code: 'I21.400',
        name: '急性非ST段抬高型心肌梗死',
        isPrimary: false,
        category: 'differential',
        roleLabel: '待确认或鉴别诊断',
        impactTag: '',
        supportLabel: '待确认',
        supportTone: 'pending',
        brief: '入院胸痛伴 ST-T 动态改变，两次高敏肌钙蛋白未见升高，已列鉴别。',
      },
      {
        key: 'dx:K21.900',
        code: 'K21.900',
        name: '胃食管反流病',
        isPrimary: false,
        category: 'differential',
        roleLabel: '待确认或鉴别诊断',
        impactTag: '',
        supportLabel: '待确认',
        supportTone: 'pending',
        brief: '胸骨后烧灼感需与心绞痛鉴别，住院期间未行胃镜进一步明确。',
      },
      {
        key: 'dx:I70.806',
        code: 'I70.806',
        name: '颈动脉粥样硬化',
        isPrimary: false,
        category: 'other',
        roleLabel: '其他诊断',
        impactTag: '',
        supportLabel: '支持',
        supportTone: 'support',
        brief: '颈动脉超声示双侧颈总动脉内中膜增厚伴右侧斑块形成。',
      },
      {
        key: 'dx:K76.000',
        code: 'K76.000',
        name: '非酒精性脂肪肝',
        isPrimary: false,
        category: 'other',
        roleLabel: '其他诊断',
        impactTag: '',
        supportLabel: '部分支持',
        supportTone: 'warn',
        brief: '上腹部超声提示轻度脂肪肝回声改变，肝功能转氨酶正常。',
      },
    ],
    procedures: [
      {
        key: 'proc:36.0700',
        code: '36.0700',
        previousCoding: { code: '36.0600', name: '经皮冠状动脉非药物洗脱支架置入术' },
        name: '经皮冠状动脉药物洗脱支架置入术',
        isPrimary: true,
        category: 'mainProcedure',
        roleLabel: '主要手术',
        impactTag: '决定 ADRG',
        supportLabel: '强支持',
        supportTone: 'strong',
        brief: '于左前降支近段病变处置入药物洗脱支架 1 枚，术后 TIMI 3 级。',
      },
      {
        key: 'proc:88.5600',
        code: '88.5600',
        name: '双导管冠状动脉造影术',
        isPrimary: false,
        category: 'otherProcedures',
        roleLabel: '其他手术',
        impactTag: '',
        supportLabel: '强支持',
        supportTone: 'strong',
        brief: '经右桡动脉行左右冠脉造影，明确前降支近段 90% 狭窄。',
      },
      {
        key: 'proc:00.6600',
        code: '00.6600',
        name: '经皮腔内冠状动脉成形术（球囊扩张）',
        isPrimary: false,
        category: 'otherProcedures',
        roleLabel: '其他手术',
        impactTag: '',
        supportLabel: '强支持',
        supportTone: 'strong',
        brief: '支架置入前行 2.5×15 mm 预扩张球囊扩张及术后高压后扩张塑形。',
      },
      {
        key: 'proc:00.2400',
        code: '00.2400',
        name: '冠状动脉血管内超声检查（IVUS）',
        isPrimary: false,
        category: 'otherProcedures',
        roleLabel: '其他手术',
        impactTag: '',
        supportLabel: '强支持',
        supportTone: 'strong',
        brief: '术中行 IVUS 评估斑块负荷与支架贴壁，最小支架面积 6.8 mm²。',
      },
      {
        key: 'proc:88.7200',
        code: '88.7200',
        name: '经胸超声心动图检查',
        isPrimary: false,
        category: 'otherProcedures',
        roleLabel: '其他手术',
        impactTag: '',
        supportLabel: '支持',
        supportTone: 'support',
        brief: '床旁心脏彩超评估室壁运动及射血分数（LVEF 42%）。',
      },
      {
        key: 'proc:89.5000',
        code: '89.5000',
        name: '动态心电图监测（Holter）',
        isPrimary: false,
        category: 'otherProcedures',
        roleLabel: '其他手术',
        impactTag: '',
        supportLabel: '支持',
        supportTone: 'support',
        brief: '完成 24 小时连续心电记录，捕捉频发室性早搏及一过性 ST 段压低。',
      },
    ],
    relation: {
      key: 'rel:main',
      verdict: '高度一致',
      tone: 'strong',
      primaryDxCode: 'I20.000',
      primaryDxName: '不稳定型心绞痛',
      primaryProcCode: '36.0700',
      primaryProcName: '经皮冠状动脉药物洗脱支架置入术',
      summary:
        '主要诊断「不稳定型心绞痛」与主要手术「经皮冠状动脉药物洗脱支架置入术」在冠脉造影责任血管（LAD 近段 90% 狭窄）、介入指征及术后症状缓解上形成完整闭环，共同触发外科手术核心组 FM1。',
      checks: [
        { label: '适应证与责任病变匹配', result: '一致', detail: '造影证实前降支近段重度狭窄，符合 PCI 血运重建指征' },
        { label: '并发症/合并症核验', result: '命中 CC', detail: 'I50.900 心力衰竭具备心超与利尿治疗记录，无排除项冲突' },
        { label: '医疗资源消耗合理性', result: '正常倍率', detail: '费用倍率 0.92，住院 8 天与同类 PCI 病例周期相符' },
      ],
    },
    medicalRecords: [
      buildRecord(
        'gu-r1',
        '出院记录',
        '出院诊断与诊疗经过',
        '2026-07-18 09:30',
        '患者因反复胸痛两周、加重两天入院，冠脉造影提示前降支近段重度狭窄。出院主要诊断为不稳定型心绞痛，PCI 术后症状缓解出院。',
        '出院主要诊断为不稳定型心绞痛',
        '患者顾明远，男，62岁，因“反复胸痛2周，加重2天”入院。完善肌钙蛋白、心电图及冠脉造影检查，提示左前降支近段狭窄约90%，无心肌坏死标志物持续升高。经PCI介入治疗后胸痛症状明显缓解，复查生命体征平稳。出院主要诊断为不稳定型心绞痛（I20.000），合并冠状动脉粥样硬化性心脏病、心力衰竭、原发性高血压、2型糖尿病、混合型高脂血症，医嘱规律抗血小板、降糖及调脂治疗。',
        ['dx:I20.000', 'dx:I25.103', 'rel:main'],
      ),
      buildRecord(
        'gu-r2',
        '病程记录',
        '主任医师查房记录',
        '2026-07-11 10:15',
        '患者活动后气促，双肺底可闻及湿啰音，超声心动图提示左室射血分数 42%。查房诊断心力衰竭，予利尿治疗并监测出入量。',
        '查房诊断心力衰竭',
        '主任医师查房记录：患者入院第2日诉轻度活动后气促，夜间需高枕卧位。查体：双肺底可闻及细湿啰音，下肢无明显浮肿。心脏超声提示左室射血分数（LVEF）42%，NT-proBNP 明显升高。查房诊断心力衰竭（I50.900），属于一般并发症或合并症（CC），予呋塞米利尿减轻心脏负荷并严格记录24小时出入量。',
        ['dx:I50.900'],
      ),
      buildRecord(
        'gu-r3',
        '检验检查',
        '超声心动图与心肌标志物',
        '',
        '超声心动图示左室前壁运动轻度减低，LVEF 42%；NT-proBNP 1,980 pg/mL，肌钙蛋白 I 未见持续升高。',
        'LVEF 42%；NT-proBNP 1,980 pg/mL',
        '辅助检查汇总：1）经胸超声心动图示左室舒张末期内径 55 mm，前壁运动轻度减低，LVEF 42%，提示心功能减低；2）实验室检验 NT-proBNP 1,980 pg/mL（参考上限 125 pg/mL），连续两次高敏肌钙蛋白 I 均在正常参考范围内，排除急性非ST段抬高型心肌梗死，支持不稳定型心绞痛合并心力衰竭。',
        ['dx:I20.000', 'dx:I50.900', 'dx:I21.400', 'proc:88.7200'],
      ),
      buildRecord(
        'gu-r4',
        '入院记录',
        '既往史与胸痛鉴别记录',
        '2026-07-10 15:20',
        '既往原发性高血压病史 8 年、2 型糖尿病病史 5 年；入院胸痛伴轻微胸骨后烧灼感，拟与急性冠脉综合征及胃食管反流病鉴别。',
        '原发性高血压病史 8 年',
        '入院记录既往史与鉴别分析：既往原发性高血压病史 8 年（最高血压 170/100 mmHg）、2型糖尿病病史 5 年，规律口服降压降糖药物。患者近两周劳力及静息胸痛伴偶发胸骨后烧灼感，入院初步鉴别诊断包括急性非ST段抬高型心肌梗死（I21.400）及胃食管反流病（K21.900），住院期间监测血压、血糖并完善冠脉评估。',
        ['dx:I10.x00', 'dx:E11.900', 'dx:I21.400', 'dx:K21.900'],
      ),
      buildRecord(
        'gu-r5',
        '手术记录',
        '经皮冠状动脉介入与 IVUS 记录',
        '2026-07-12 11:05',
        '行球囊预扩张后于左前降支近段置入药物洗脱支架 1 枚，并行血管内超声（IVUS）确认支架贴壁良好，远端血流 TIMI 3 级。',
        '置入药物洗脱支架 1 枚',
        '经皮冠状动脉介入治疗手术记录：送入指引导管及导丝至前降支远端，先以 2.5×15 mm 球囊行经皮腔内冠状动脉成形术（00.6600）充分预扩张，于左前降支近段病变处准确置入药物洗脱支架 1 枚（3.0×24 mm，36.0700）并高压后扩张。随即行冠状动脉血管内超声检查（IVUS，00.2400），示支架膨胀完全、贴壁良好、无夹层，最小支架面积 6.8 mm²，远端血流 TIMI 3 级。',
        ['proc:36.0700', 'proc:00.6600', 'proc:00.2400', 'rel:main'],
      ),
      buildRecord(
        'gu-r6',
        '手术记录',
        '冠脉造影操作记录',
        '2026-07-12 10:35',
        '经右桡动脉入路，分别行左、右冠状动脉造影，示左前降支近段局限性重度狭窄约 90%，左回旋支轻度斑块。',
        '分别行左、右冠状动脉造影',
        '冠脉造影记录：常规消毒铺巾，局麻下经右桡动脉穿刺置入动脉鞘管，分别行左、右冠状动脉造影（88.5600）。结果显示左主干未见明显狭窄，左前降支近段局限性重度狭窄约 90%，左回旋支轻度动脉粥样硬化斑块，明确冠状动脉粥样硬化性心脏病（I25.103）。',
        ['proc:88.5600', 'dx:I20.000', 'dx:I25.103', 'rel:main'],
      ),
      buildRecord(
        'gu-r7',
        '检验检查',
        '血糖、血脂与电解质检验汇总',
        '',
        '糖化血红蛋白 7.8%，空腹血糖 8.4 mmol/L；LDL-C 4.12 mmol/L、甘油三酯 2.65 mmol/L；利尿后血钾 3.24 mmol/L。',
        '血钾 3.24 mmol/L',
        '生化检验报告：1）糖代谢：HbA1c 7.8%，空腹血糖 8.4 mmol/L，住院期间加用二甲双胍联合达格列净控制血糖；2）血脂谱：TC 6.18 mmol/L，LDL-C 4.12 mmol/L，TG 2.65 mmol/L，符合混合型高脂血症（E78.200）；3）电解质：呋塞米利尿后复查血清钾 3.24 mmol/L，提示轻度低钾血症（E87.600），予氯化钾缓释片口服后复查血钾 4.05 mmol/L。',
        ['dx:E11.900', 'dx:E78.200', 'dx:E87.600'],
      ),
      buildRecord(
        'gu-r8',
        '检验检查',
        '动态心电图与颈动脉、腹部超声',
        '2026-07-14 14:20',
        '24 小时动态心电图记录频发室性期前收缩 1,840 次；颈动脉超声示右侧颈动脉斑块；腹部超声提示轻度脂肪肝。',
        '频发室性期前收缩 1,840 次',
        '辅助检查汇总：1）24 小时动态心电图监测（89.5000）示窦性心律，共检出室性期前收缩 1,840 次（I49.300），已予琥珀酸美托洛尔控制；2）颈部血管彩超提示双侧颈总动脉内中膜增厚伴右侧分叉处低回声斑块，符合颈动脉粥样硬化（I70.806）；3）腹部超声提示肝实质回声细密增强，符合轻度非酒精性脂肪肝（K76.000），肝功能正常。',
        ['dx:I49.300', 'dx:I70.806', 'dx:K76.000', 'proc:89.5000'],
      ),
    ],
    knowledgeItems: [
      buildKnowledge(
        'gu-k1',
        '不稳定型心绞痛主要诊断选择规范',
        '《CHS-DRG 2.0 细分组方案技术说明》',
        '第四章 主要诊断选择与循环系统入组规则',
        '患者以胸痛加重入院、冠脉造影证实重度狭窄且无心肌坏死标志物升高，经 PCI 支架置入治疗，消耗医疗资源最多，应选择不稳定型心绞痛（I20.000）作为主要诊断，同时鉴别排除急性非ST段抬高型心肌梗死（I21.400）。',
        ['dx:I20.000', 'dx:I25.103', 'dx:I21.400', 'rel:main'],
      ),
      buildKnowledge(
        'gu-k2',
        '心力衰竭（I50.900）CC 并发症判定依据',
        '《CHS-DRG 2.0 并发症与合并症（CC/MCC）目录》',
        'MDCF 循环系统 · FM1 排除项核验',
        'I50.900（心力衰竭）在主诊为 I20.000 且入组 FM1 时属于有效一般并发症/合并症（CC），需病历具备客观心功能指标（如 LVEF 降低、NT-proBNP 升高）及相应利尿/扩管治疗记录。',
        ['dx:I50.900', 'proc:88.7200', 'rel:main'],
      ),
      buildKnowledge(
        'gu-k3',
        '药物洗脱支架置入术及同期辅助操作编码规则',
        '《北京市 DRG 2.0 手术操作分组映射表》',
        'FM1 经皮冠状动脉支架植入操作列表',
        'ICD-9-CM-3 编码 36.0700 属于核心治疗性介入手术，与同期实施的冠脉造影（88.5600）、球囊扩张（00.6600）及血管内超声（00.2400）并存时，优先作为主要手术决定入组 FM1，其余操作按规范补充编码。',
        ['proc:36.0700', 'proc:88.5600', 'proc:00.6600', 'proc:00.2400', 'rel:main'],
      ),
      buildKnowledge(
        'gu-k4',
        '伴随慢病与并发症规范填报要求',
        '《医疗保障基金结算清单填写规范》',
        '第四章 第三节 其他诊断填写规则',
        '住院期间持续进行监测、调药或补液干预的原发性高血压、2型糖尿病、高脂血症、室性早搏及利尿相关低钾血症均影响诊疗管理，应如实填报；缺乏进一步检查确诊的鉴别诊断需标注待确认。',
        ['dx:I10.x00', 'dx:E11.900', 'dx:E78.200', 'dx:I49.300', 'dx:E87.600', 'dx:K21.900', 'dx:I70.806', 'dx:K76.000', 'proc:89.5000'],
      ),
    ],
  },

  SIM1645499: {
    admission: 'SIM1645499',
    name: '许桂芳',
    sex: '女',
    age: 70,
    department: '心血管内科',
    ward: '冠心病监护病区（CCU）',
    admissionDate: '2026-05-01',
    dischargeDate: '2026-05-11',
    factors: {
      paymentMethod: '新农合（城乡居民医保）',
      institutionLevel: '三级甲等',
      weight: '58.0 kg',
      ageText: '70 岁',
      hospitalDays: 10,
      hospitalDaysText: '10 天',
      isSevere: true,
      severeText: '是（重症）',
      severeDetail: 'ICU 住院 7 天 · 呼吸机使用时长 96 小时',
    },
    result: {
      standard: '韶关市 DIP 2.0',
      payMode: 'DIP',
      statusText: '分组成功',
      code: 'I21.9:37.2200',
      name: '急性心肌梗死，行冠状动脉造影术',
      shortCategory: '核心病种 · 呼吸机重症',
      standardPay: 19985.98,
      actualCost: 24860.0,
      weightLabel: '最终分值',
      weightValue: '166.55',
      baseRateText: '点值 ¥ 120.00 / 分',
      mdc: '循环系统核心病种目录',
      adrg: 'I21.9 + 37.2200 诊断与操作组合',
    },
    processSteps: [
      {
        step: '01',
        title: '主要诊断识别',
        value: 'I21.900',
        detail: '结合胸痛、ST 段抬高及肌钙蛋白升高确定急性心肌梗死',
      },
      {
        step: '02',
        title: '主要操作组合',
        value: '37.2200',
        detail: '匹配住院期间完成的左心导管选择性冠状动脉造影术',
      },
      {
        step: '03',
        title: 'DIP 目录匹配',
        value: '核心病种',
        detail: '命中韶关市 DIP 2.0 核心病种组合 I21.9:37.2200',
      },
      {
        step: '04',
        title: '分值与系数核定',
        value: '166.55 分',
        detail: '三级甲等机构系数加权后核定支付标准 ¥ 19,985.98',
      },
    ],
    diagnoses: [
      {
        key: 'dx:I21.900',
        code: 'I21.900',
        name: '急性心肌梗死',
        isPrimary: true,
        category: 'mainDiagnosis',
        roleLabel: '主要诊断',
        impactTag: '核心入组',
        supportLabel: '强支持',
        supportTone: 'strong',
        brief: '持续胸痛 2 小时，V1-V4 导联 ST 段抬高，肌钙蛋白 I 5.26 ng/mL。',
      },
      {
        key: 'dx:I25.103',
        code: 'I25.103',
        name: '冠状动脉粥样硬化性心脏病',
        isPrimary: false,
        category: 'associated',
        roleLabel: '伴随诊断',
        impactTag: '',
        supportLabel: '强支持',
        supportTone: 'strong',
        brief: '冠脉造影示前降支近段重度狭窄伴血栓影，回旋支轻度斑块。',
      },
      {
        key: 'dx:I10.x03',
        code: 'I10.x03',
        name: '高血压病 3 级（极高危）',
        isPrimary: false,
        category: 'associated',
        roleLabel: '伴随诊断',
        impactTag: '',
        supportLabel: '支持',
        supportTone: 'support',
        brief: '高血压病史 10 余年，入院血压 186/112 mmHg，合并急性心梗。',
      },
      {
        key: 'dx:E11.900',
        code: 'E11.900',
        name: '2 型糖尿病',
        isPrimary: false,
        category: 'associated',
        roleLabel: '伴随诊断',
        impactTag: '',
        supportLabel: '强支持',
        supportTone: 'strong',
        brief: '糖化血红蛋白 8.2%，空腹血糖 8.9 mmol/L，经内分泌科会诊调整降糖。',
      },
      {
        key: 'dx:E78.500',
        code: 'E78.500',
        name: '高脂血症',
        isPrimary: false,
        category: 'associated',
        roleLabel: '伴随诊断',
        impactTag: '',
        supportLabel: '部分支持',
        supportTone: 'warn',
        brief: '总胆固醇 6.8 mmol/L、LDL-C 4.2 mmol/L，病程未进一步细分分型。',
      },
      {
        key: 'dx:I50.900',
        code: 'I50.900',
        name: '心功能不全（Killip II级）',
        isPrimary: false,
        category: 'complications',
        roleLabel: '并发症与不良事件',
        impactTag: '重症相关',
        supportLabel: '强支持',
        supportTone: 'strong',
        brief: '双肺底湿啰音，NT-proBNP 2,480 pg/mL，LVEF 44%。',
      },
      {
        key: 'dx:J96.000',
        code: 'J96.000',
        name: '急性呼吸衰竭',
        isPrimary: false,
        category: 'complications',
        roleLabel: '并发症与不良事件',
        impactTag: '重症相关',
        supportLabel: '强支持',
        supportTone: 'strong',
        brief: 'PCI 术后合并低氧血症，予呼吸机辅助通气 96 小时。',
      },
      {
        key: 'dx:E87.600',
        code: 'E87.600',
        name: '低钾血症',
        isPrimary: false,
        category: 'complications',
        roleLabel: '并发症与不良事件',
        impactTag: '',
        supportLabel: '支持',
        supportTone: 'support',
        brief: '利尿治疗期间血钾 3.31 mmol/L，予静脉及口服补钾纠正。',
      },
      {
        key: 'dx:I70.806',
        code: 'I70.806',
        name: '颈动脉粥样硬化',
        isPrimary: false,
        category: 'other',
        roleLabel: '其他诊断',
        impactTag: '',
        supportLabel: '支持',
        supportTone: 'support',
        brief: '床旁血管超声示双侧颈动脉内中膜增厚伴斑块形成。',
      },
    ],
    procedures: [
      {
        key: 'proc:37.2200',
        code: '37.2200',
        name: '左心导管冠状动脉造影术',
        isPrimary: true,
        category: 'mainProcedure',
        roleLabel: '主要手术',
        impactTag: '核心组合',
        supportLabel: '强支持',
        supportTone: 'strong',
        brief: '经桡动脉行选择性冠脉造影，明确前降支近段重度狭窄伴血栓影。',
      },
      {
        key: 'proc:36.0600',
        code: '36.0600',
        name: '经皮冠状动脉介入治疗（PCI）',
        isPrimary: false,
        category: 'otherProcedures',
        roleLabel: '其他手术',
        impactTag: '建议复核主操作',
        supportLabel: '强支持',
        supportTone: 'strong',
        brief: '对前降支责任病变完成球囊扩张及支架置入，可评估是否升级为主操作。',
      },
      {
        key: 'proc:96.7200',
        code: '96.7200',
        name: '持续侵入性机械通气（≥96小时）',
        isPrimary: false,
        category: 'otherProcedures',
        roleLabel: '其他手术',
        impactTag: '重症支持',
        supportLabel: '强支持',
        supportTone: 'strong',
        brief: 'ICU 期间呼吸机辅助通气累计 96 小时，呼吸支持记录完整。',
      },
      {
        key: 'proc:88.7200',
        code: '88.7200',
        name: '经胸超声心动图检查',
        isPrimary: false,
        category: 'otherProcedures',
        roleLabel: '其他手术',
        impactTag: '',
        supportLabel: '支持',
        supportTone: 'support',
        brief: '评估左室前壁运动及射血分数（LVEF 44%）。',
      },
      {
        key: 'proc:89.5000',
        code: '89.5000',
        name: '动态心电图监测',
        isPrimary: false,
        category: 'otherProcedures',
        roleLabel: '其他手术',
        impactTag: '',
        supportLabel: '支持',
        supportTone: 'support',
        brief: 'CCU 连续心电监护评估缺血演变及心律失常风险。',
      },
    ],
    relation: {
      key: 'rel:main',
      verdict: '临床一致 · 可核对主操作排序',
      tone: 'support',
      primaryDxCode: 'I21.900',
      primaryDxName: '急性心肌梗死',
      primaryProcCode: '37.2200',
      primaryProcName: '左心导管冠状动脉造影术',
      summary:
        '主要诊断「急性心肌梗死」与住院期间实施的冠脉造影及 PCI 介入治疗在责任血管定位、术前指征和术后恢复上完全一致；因同时实施了治疗性 PCI（36.0600），建议病案质控核对主操作排序对 DIP 分值的影响。',
      checks: [
        { label: '适应证与责任血管匹配', result: '一致', detail: '前壁 ST 段抬高与造影所见前降支近段重度狭窄高度对应' },
        { label: '主操作优先级提示', result: '待核对', detail: '治疗性操作 PCI 通常优先于诊断性造影作为主要操作' },
        { label: '重症监护与费用倍率', result: '1.24 倍（超支）', detail: 'ICU 7 天及呼吸机 96 小时导致实际费用高于当前病种标准' },
      ],
    },
    medicalRecords: [
      buildRecord(
        'xu-r1',
        '入院记录',
        '主诉与现病史',
        '2026-05-01 08:10',
        '持续胸痛 2 小时，伴胸闷、出汗，急诊心电图示 V1-V4 导联 ST 段抬高，考虑急性前壁心肌梗死收入心血管内科。',
        '持续胸痛 2 小时，考虑急性前壁心肌梗死',
        '急诊及入院记录：患者女，70岁，突发持续性胸骨后压榨样胸痛2小时，伴胸闷、大汗。心电图示 V1～V4 导联 ST 段弓背向上抬高；急诊收入 CCU 监护。',
        ['dx:I21.900', 'rel:main'],
      ),
      buildRecord(
        'xu-r7',
        '入院记录',
        '既往史',
        '2026-05-01 08:20',
        '既往高血压病史 10 余年（最高 190/110 mmHg）、2 型糖尿病病史 6 年，入院血压 186/112 mmHg。',
        '高血压病史 10 余年',
        '既往史：高血压病史 10 余年，规律服药但波动较大；2 型糖尿病病史 6 年，平时口服降糖药控制。',
        ['dx:I10.x03', 'dx:E11.900'],
      ),
      buildRecord(
        'xu-r2',
        '检验检查',
        '心肌标志物与生化检验',
        '2026-05-01 08:35',
        '肌钙蛋白 I 5.26 ng/mL 显著升高；NT-proBNP 2,480 pg/mL；糖化血红蛋白 8.2%，总胆固醇 6.8 mmol/L，LDL-C 4.2 mmol/L，血钾 3.31 mmol/L。',
        '肌钙蛋白 I 5.26 ng/mL',
        '关键检验与检查报告：1）高敏肌钙蛋白 I 5.26 ng/mL；2）NT-proBNP 2,480 pg/mL；3）空腹血糖 8.9 mmol/L，HbA1c 8.2%；4）TC 6.8 mmol/L，LDL-C 4.2 mmol/L；5）血钾 3.31 mmol/L。',
        ['dx:I21.900', 'dx:I50.900', 'dx:E11.900', 'dx:E78.500', 'dx:E87.600'],
      ),
      buildRecord(
        'xu-r8',
        '检验检查',
        '心脏与颈部血管超声',
        '',
        '经胸超声心动图示前壁运动减低、LVEF 44%；双侧颈动脉内中膜增厚伴斑块形成。',
        'LVEF 44%',
        '超声检查：心脏彩超示前壁运动减低、LVEF 44%；颈动脉超声提示双侧颈动脉内中膜增厚伴右侧斑块。',
        ['proc:88.7200', 'dx:I50.900', 'dx:I70.806'],
      ),
      buildRecord(
        'xu-r3',
        '手术记录',
        '冠脉造影及 PCI 手术经过',
        '2026-05-01 11:15',
        '经桡动脉完成左心导管选择性冠脉造影，示前降支近段重度狭窄伴血栓影，随即行球囊扩张及支架置入术。',
        '前降支近段重度狭窄伴血栓影，完成球囊扩张及支架置入',
        '导管室手术记录：经右侧桡动脉完成左右冠状动脉选择性造影（37.2200），示前降支近段重度狭窄伴血栓影。随即完成球囊预扩张及药物洗脱支架置入（36.0600），远端血流 TIMI 3 级。',
        ['proc:37.2200', 'proc:36.0600', 'dx:I21.900', 'dx:I25.103', 'rel:main'],
      ),
      buildRecord(
        'xu-r4',
        '病程记录',
        'CCU 重症监护与查房记录',
        '2026-05-03 11:20',
        'PCI 术后合并急性心功能不全与呼吸衰竭，在 ICU 监护治疗 7 天并予机械通气支持累计 96 小时，持续心电监护。',
        'ICU 监护治疗 7 天，机械通气支持 96 小时',
        '上级医师查房记录：患者并发心功能不全（Killip II级）及低氧性呼吸衰竭，予 ICU 监护 7 天、呼吸机辅助通气 96 小时及连续心电监测后逐步平稳。',
        ['dx:I21.900', 'dx:I50.900', 'dx:J96.000', 'proc:96.7200', 'proc:89.5000', 'dx:I10.x03'],
      ),
      buildRecord(
        'xu-r5',
        '会诊记录',
        '内分泌科会诊意见',
        '2026-05-02 14:30',
        '结合既往 6 年糖尿病史与 HbA1c 8.2%，明确 2 型糖尿病诊断并制定住院期间胰岛素皮下强化降糖方案。',
        '明确 2 型糖尿病诊断并调整降糖方案',
        '内分泌科会诊意见：患者应激状态下血糖波动明显，结合既往史与糖化血红蛋白 8.2%，建议采用基础+餐时胰岛素控制血糖。',
        ['dx:E11.900'],
      ),
      buildRecord(
        'xu-r6',
        '出院记录',
        '出院诊断',
        '2026-05-11 10:00',
        '主要诊断：急性心肌梗死；伴冠心病、高血压病 3 级、2 型糖尿病、心功能不全及急性呼吸衰竭，好转出院。',
        '主要诊断：急性心肌梗死',
        '出院小结：主要诊断急性心肌梗死（I21.900），其他诊断冠心病、高血压病3级、2型糖尿病、心功能不全、急性呼吸衰竭、低钾血症、高脂血症、颈动脉粥样硬化。',
        ['dx:I21.900', 'dx:I25.103', 'dx:I10.x03', 'dx:E11.900', 'rel:main'],
      ),
    ],
    knowledgeItems: [
      buildKnowledge(
        'xu-k1',
        '急性心肌梗死临床诊断与主诊选择',
        '《内科学（第9版）》 / 《医保结算清单填写规范》',
        '第三篇 第八章 急性心肌梗死',
        '持续胸痛伴相邻导联 ST 段抬高及肌钙蛋白升高超过第 99 百分位即可确诊急性心肌梗死；本次急诊入院并接受血运重建，消耗资源最多，应列为主要诊断。',
        ['dx:I21.900', 'dx:I25.103', 'rel:main'],
      ),
      buildKnowledge(
        'xu-k2',
        '治疗性介入（PCI）与诊断性造影主操作排序规则',
        '《住院病案首页数据填写质量规范》',
        '第五条 主要手术及操作选择原则',
        '同一次住院同时实施冠状动脉造影（37.2200，诊断性操作）与 PCI（36.0600，治疗性操作）时，应优先选择与主要诊断相对应的治疗性操作作为主要手术，以准确匹配 DIP 病种分值。',
        ['proc:37.2200', 'proc:36.0600', 'proc:96.7200', 'proc:88.7200', 'proc:89.5000', 'rel:main'],
      ),
      buildKnowledge(
        'xu-k3',
        '高血压 3 级极高危与糖尿病合并症填报标准',
        '《中国高血压防治指南（2024）》 / 《CHS-DIP 技术规范》',
        '伴随慢性病与并发症填报章节',
        '收缩压 ≥180 mmHg 或合并急性心肌梗死判定为极高危；经内分泌会诊并实施降糖干预的 2 型糖尿病应如实填报其他诊断。',
        ['dx:I10.x03', 'dx:E11.900', 'dx:I50.900', 'dx:J96.000'],
      ),
      buildKnowledge(
        'xu-k4',
        '高脂血症检验异常与并发症规范填报要求',
        '《医疗保障基金结算清单填写规范》',
        '第四章 第三节 其他诊断填报规范',
        'TC ≥6.2 mmol/L 或 LDL-C ≥4.1 mmol/L 提示血脂异常；住院期间明确干预的低钾血症及颈动脉粥样硬化均应如实填报。',
        ['dx:E78.500', 'dx:E87.600', 'dx:I70.806'],
      ),
    ],
  },

  SIM4978068: {
    admission: 'SIM4978068',
    name: '沈明辉',
    sex: '男',
    age: 56,
    department: '心血管内科',
    ward: '心内二病区',
    admissionDate: '2026-05-01',
    dischargeDate: '2026-05-21',
    factors: {
      paymentMethod: '城镇职工基本医疗保险',
      institutionLevel: '三级甲等',
      weight: '74.0 kg',
      ageText: '56 岁',
      hospitalDays: 20,
      hospitalDaysText: '20 天',
      isSevere: true,
      severeText: '是（重症）',
      severeDetail: 'ICU 住院 5 天 · 完成多学科诊疗（MDT）1 次',
    },
    result: {
      standard: '韶关市 DIP 2.0',
      payMode: 'DIP',
      statusText: '分组成功',
      code: 'I21.0:36.0600',
      name: '急性前壁心肌梗死，行经皮冠状动脉支架置入术',
      shortCategory: '核心病种 · 治疗性介入',
      standardPay: 42680.0,
      actualCost: 38940.5,
      weightLabel: '最终分值',
      weightValue: '355.67',
      baseRateText: '点值 ¥ 120.00 / 分',
      mdc: '循环系统核心病种目录',
      adrg: 'I21.0 + 36.0600 精细部位核心病种',
    },
    processSteps: [
      { step: '01', title: '部位细分主诊', value: 'I21.001', detail: '心电图与造影明确前壁受累，细编至急性前壁心肌梗死' },
      { step: '02', title: '治疗性主手术', value: '36.0600', detail: '以药物洗脱支架置入术作为主要手术操作' },
      { step: '03', title: 'DIP 病种匹配', value: '核心病种', detail: '入组核心病种 I21.0:36.0600，匹配高分值治疗组' },
      { step: '04', title: '分值结算核定', value: '355.67 分', detail: '支付标准 ¥ 42,680.00，较实际费用结余 ¥ 3,739.50' },
    ],
    diagnoses: [
      {
        key: 'dx:I21.001',
        code: 'I21.001',
        previousCoding: { code: 'I21.900', name: '急性心肌梗死，未特指' },
        name: '急性前壁心肌梗死',
        isPrimary: true,
        category: 'mainDiagnosis',
        roleLabel: '主要诊断',
        impactTag: '核心入组',
        supportLabel: '强支持',
        supportTone: 'strong',
        brief: '前壁导联 ST 段显著抬高，肌钙蛋白 I 7.12 ng/mL，LAD 近段闭塞。',
      },
      {
        key: 'dx:I25.103',
        code: 'I25.103',
        name: '冠状动脉粥样硬化性心脏病',
        isPrimary: false,
        category: 'associated',
        roleLabel: '伴随诊断',
        impactTag: '',
        supportLabel: '强支持',
        supportTone: 'strong',
        brief: '急诊冠脉造影示左前降支近段 100% 闭塞，回旋支轻度病变。',
      },
      {
        key: 'dx:I10.x00',
        code: 'I10.x00',
        name: '原发性高血压',
        isPrimary: false,
        category: 'associated',
        roleLabel: '伴随诊断',
        impactTag: '',
        supportLabel: '支持',
        supportTone: 'support',
        brief: '高血压病史 6 年，入院血压 162/98 mmHg，持续降压管理。',
      },
      {
        key: 'dx:E11.900',
        code: 'E11.900',
        name: '2 型糖尿病',
        isPrimary: false,
        category: 'associated',
        roleLabel: '伴随诊断',
        impactTag: '',
        supportLabel: '支持',
        supportTone: 'support',
        brief: 'MDT 联合内分泌科规范血糖管理，监测空腹及餐后血糖。',
      },
      {
        key: 'dx:E78.500',
        code: 'E78.500',
        name: '高脂血症',
        isPrimary: false,
        category: 'associated',
        roleLabel: '伴随诊断',
        impactTag: '',
        supportLabel: '支持',
        supportTone: 'support',
        brief: 'LDL-C 3.96 mmol/L，启动高强度他汀稳定斑块治疗。',
      },
      {
        key: 'dx:I48.901',
        code: 'I48.901',
        name: '阵发性心房颤动',
        isPrimary: false,
        category: 'complications',
        roleLabel: '并发症与不良事件',
        impactTag: '',
        supportLabel: '强支持',
        supportTone: 'strong',
        brief: '床旁心电图捕捉阵发房颤持续 2 小时，已评估抗栓方案。',
      },
      {
        key: 'dx:I50.100',
        code: 'I50.100',
        name: '急性左心衰竭',
        isPrimary: false,
        category: 'complications',
        roleLabel: '并发症与不良事件',
        impactTag: '重症相关',
        supportLabel: '强支持',
        supportTone: 'strong',
        brief: '术后夜间气促伴肺底湿啰音，LVEF 40%，予利尿扩管改善。',
      },
      {
        key: 'dx:E87.600',
        code: 'E87.600',
        name: '低钾血症',
        isPrimary: false,
        category: 'complications',
        roleLabel: '并发症与不良事件',
        impactTag: '',
        supportLabel: '部分支持',
        supportTone: 'warn',
        brief: '血钾最低 3.28 mmol/L，补钾后复查恢复正常。',
      },
      {
        key: 'dx:I21.400',
        code: 'I21.400',
        name: '急性非ST段抬高型心肌梗死',
        isPrimary: false,
        category: 'differential',
        roleLabel: '待确认或鉴别诊断',
        impactTag: '',
        supportLabel: '待确认',
        supportTone: 'pending',
        brief: '急诊早期鉴别诊断，经心电图动态演变已确认前壁 ST 段抬高。',
      },
      {
        key: 'dx:K76.000',
        code: 'K76.000',
        name: '脂肪肝',
        isPrimary: false,
        category: 'other',
        roleLabel: '其他诊断',
        impactTag: '',
        supportLabel: '支持',
        supportTone: 'support',
        brief: '腹部超声提示轻度脂肪肝，肝功能正常。',
      },
    ],
    procedures: [
      {
        key: 'proc:36.0600',
        code: '36.0600',
        previousCoding: { code: '36.0100', name: '经皮腔内冠状动脉成形术' },
        name: '经皮冠状动脉药物洗脱支架置入术',
        isPrimary: true,
        category: 'mainProcedure',
        roleLabel: '主要手术',
        impactTag: '核心组合',
        supportLabel: '强支持',
        supportTone: 'strong',
        brief: '于前降支近段成功置入药物洗脱支架 2 枚，恢复 TIMI 3 级血流。',
      },
      {
        key: 'proc:88.5600',
        code: '88.5600',
        name: '选择性冠状动脉造影术',
        isPrimary: false,
        category: 'otherProcedures',
        roleLabel: '其他手术',
        impactTag: '',
        supportLabel: '强支持',
        supportTone: 'strong',
        brief: '急诊冠脉造影明确 LAD 近段完全闭塞。',
      },
      {
        key: 'proc:00.4500',
        code: '00.4500',
        name: '置入两根血管支架',
        isPrimary: false,
        category: 'otherProcedures',
        roleLabel: '其他手术',
        impactTag: '',
        supportLabel: '强支持',
        supportTone: 'strong',
        brief: '串联置入药物洗脱支架 2 枚覆盖完整闭塞病变段。',
      },
      {
        key: 'proc:00.6600',
        code: '00.6600',
        name: '经皮腔内冠状动脉成形术（球囊扩张）',
        isPrimary: false,
        category: 'otherProcedures',
        roleLabel: '其他手术',
        impactTag: '',
        supportLabel: '强支持',
        supportTone: 'strong',
        brief: '支架置入前行预扩张球囊扩张成形。',
      },
      {
        key: 'proc:88.7200',
        code: '88.7200',
        name: '经胸超声心动图检查',
        isPrimary: false,
        category: 'otherProcedures',
        roleLabel: '其他手术',
        impactTag: '',
        supportLabel: '支持',
        supportTone: 'support',
        brief: '评估左室前壁室壁运动及射血分数（LVEF 40%）。',
      },
      {
        key: 'proc:89.5000',
        code: '89.5000',
        name: '动态心电图监测（Holter）',
        isPrimary: false,
        category: 'otherProcedures',
        roleLabel: '其他手术',
        impactTag: '',
        supportLabel: '支持',
        supportTone: 'support',
        brief: '连续监测捕捉阵发性心房颤动及室性早搏负荷。',
      },
    ],
    relation: {
      key: 'rel:main',
      verdict: '高度一致',
      tone: 'strong',
      primaryDxCode: 'I21.001',
      primaryDxName: '急性前壁心肌梗死',
      primaryProcCode: '36.0600',
      primaryProcName: '经皮冠状动脉药物洗脱支架置入术',
      summary: '主要诊断细编至前壁解剖部位（I21.001）且主手术准确选用治疗性 PCI（36.0600），诊断、造影定位、介入治疗及 MDT 围术期管理证据完整闭环。',
      checks: [
        { label: '解剖部位与责任血管一致', result: '一致', detail: 'V1-V4 前壁抬高与 LAD 近段闭塞支架置入完全匹配' },
        { label: '多学科 MDT 记录完整', result: '已核实', detail: '心血管内科、重症医学科、内分泌科联合讨论病情与方案' },
        { label: '费用控制与结余表现', result: '结余 8.8%', detail: '费用倍率 0.91，在保证重症救治前提下实现医保结余' },
      ],
    },
    medicalRecords: [
      buildRecord(
        'sm-r1',
        '入院记录',
        '主诉与现病史',
        '2026-05-01 09:05',
        '突发胸骨后剧痛 3 小时伴大汗，心电图示 V1-V4 导联 ST 段抬高，急诊考虑急性前壁心肌梗死。',
        '急性前壁心肌梗死',
        '患者沈明辉，男，56岁，因突发胸痛3小时急诊入院。心电图提示 V1-V4 导联 ST 段弓背向上抬高 0.3-0.5 mV，急查高敏肌钙蛋白 I 7.12 ng/mL，立即启动胸痛中心绿色通道。',
        ['dx:I21.001', 'dx:I21.400', 'rel:main'],
      ),
      buildRecord(
        'sm-r6',
        '入院记录',
        '既往史',
        '2026-05-01 09:12',
        '既往原发性高血压病史 6 年（入院血压 162/98 mmHg）、2 型糖尿病病史 4 年，平日间断服药。',
        '原发性高血压病史 6 年',
        '既往史：高血压 6 年，未规律监测血压；2 型糖尿病 4 年，间断口服二甲双胍。',
        ['dx:I10.x00', 'dx:E11.900'],
      ),
      buildRecord(
        'sm-r2',
        '手术记录',
        '手术经过',
        '2026-05-01 10:40',
        '造影示左前降支近段 100% 闭塞，血栓抽吸及球囊预扩张后串联置入药物洗脱支架 2 枚，复查远端血流 TIMI 3 级。',
        '置入药物洗脱支架 2 枚',
        '急诊冠脉介入记录：经右桡动脉完成双导管选择性冠脉造影（88.5600），见 LAD 近段完全闭塞。行球囊预扩张（00.6600）后串联置入药物洗脱支架 2 枚（36.0600、00.4500），术后 TIMI 3 级。',
        ['proc:36.0600', 'proc:88.5600', 'proc:00.4500', 'proc:00.6600', 'dx:I25.103', 'rel:main'],
      ),
      buildRecord(
        'sm-r3',
        '会诊记录',
        'MDT 联合讨论意见',
        '2026-05-03 14:30',
        '心血管内科、重症医学科、内分泌科共同讨论围术期心律失常与血糖管理方案，形成完整 MDT 记录。',
        '多学科诊疗（MDT）记录',
        'MDT 联合讨论记录：参与科室包括心血管内科、重症医学科、内分泌科。围绕患者急性前壁心梗 PCI 术后合并阵发房颤及 2 型糖尿病，制定双抗+抗凝风险平衡方案及强化血糖监测策略。',
        ['dx:I48.901', 'dx:E11.900', 'rel:main'],
      ),
      buildRecord(
        'sm-r4',
        '病程记录',
        'ICU 查房与心律监测记录',
        '2026-05-02 02:10',
        '夜间床旁心电图提示阵发性心房颤动（持续 2 小时转复窦律），伴急性左心衰竭表现，LVEF 40%，血钾 3.28 mmol/L。',
        '阵发性心房颤动',
        'ICU 病程记录：床旁心电图及动态心电图证实阵发性心房颤动，经胺碘酮及补钾治疗后转复窦性心律；合并急性左心衰竭予呋塞米利尿扩管，共在 ICU 监护 5 天。',
        ['dx:I48.901', 'dx:I50.100', 'dx:E87.600', 'proc:89.5000'],
      ),
      buildRecord(
        'sm-r7',
        '检验检查',
        '生化检验与超声报告',
        '',
        'LDL-C 3.96 mmol/L；经胸超声心动图示前壁运动减低、LVEF 40%；腹部超声提示轻度脂肪肝。',
        'LDL-C 3.96 mmol/L',
        '辅助检查：1）血脂示 LDL-C 3.96 mmol/L；2）心脏超声（88.7200）示 LVEF 40%；3）腹部超声示轻度脂肪肝。',
        ['dx:E78.500', 'dx:I50.100', 'dx:K76.000', 'proc:88.7200'],
      ),
      buildRecord(
        'sm-r5',
        '出院记录',
        '出院诊断',
        '2026-05-21 10:00',
        '住院 20 天病情稳定，出院主要诊断急性前壁心肌梗死，主要手术经皮冠状动脉药物洗脱支架置入术。',
        '急性前壁心肌梗死',
        '出院记录：患者住院期间完成急诊冠脉介入治疗、5天重症监护及多学科协作管理，出院时无胸痛及心悸，心功能稳定，按规范开具二级预防药物。',
        ['dx:I21.001', 'proc:36.0600', 'dx:I25.103', 'rel:main'],
      ),
    ],
    knowledgeItems: [
      buildKnowledge(
        'sm-k1',
        '急性心梗部位细分编码规范（I21.001）',
        '《疾病分类与代码国家临床版 2.0》',
        '第九章 循环系统疾病（I21 亚目细分）',
        '心电图及造影均明确前壁心肌受累及前降支责任病变时，主诊编码应细化至 I21.001，有助于精准匹配 DIP 核心治疗病种分值。',
        ['dx:I21.001', 'dx:I25.103', 'dx:I21.400', 'rel:main'],
      ),
      buildKnowledge(
        'sm-k2',
        '阵发性心房颤动与并发症填报规范',
        '《内科学（第9版）》',
        '第三篇 第三章 心律失常与心功能不全',
        '持续 ≤7 天且自行或药物转复窦律的房颤属阵发性房颤；住院期间实施干预的急性左心衰竭、高血压、糖尿病、高脂血症、低钾血症等均应如实填报。',
        ['dx:I48.901', 'dx:I50.100', 'dx:I10.x00', 'dx:E11.900', 'dx:E78.500', 'dx:E87.600', 'dx:K76.000'],
      ),
      buildKnowledge(
        'sm-k3',
        '经皮冠脉支架置入术及同期辅助操作编码规则',
        '《韶关市 DIP 2.0 手术操作分组映射规范》',
        'PCI 核心治疗性操作与附加编码',
        '主手术选用治疗性支架置入术（36.0600），同期实施的冠脉造影、球囊预扩张、双支架数量附加码及超声评估按规范补充填报。',
        ['proc:36.0600', 'proc:88.5600', 'proc:00.4500', 'proc:00.6600', 'proc:88.7200', 'proc:89.5000', 'rel:main'],
      ),
    ],
  },

  SIM9969980: {
    admission: 'SIM9969980',
    name: '郑志远',
    sex: '男',
    age: 62,
    department: '呼吸内科',
    ward: '呼吸重症监护室（RICU）',
    admissionDate: '2026-05-01',
    dischargeDate: '2026-07-15',
    factors: {
      paymentMethod: '城乡居民基本医疗保险',
      institutionLevel: '三级甲等',
      weight: '64.0 kg',
      ageText: '62 岁',
      hospitalDays: 75,
      hospitalDaysText: '75 天',
      isSevere: true,
      severeText: '是（危重症）',
      severeDetail: '',
      extra: [
        { key: 'mdtCount', label: 'MDT 会诊', value: '1 次', mono: true },
      ],
    },
    result: {
      standard: '北京市 DRG 2.0',
      payMode: 'DRG',
      statusText: '分组成功',
      code: 'ER11',
      name: '呼吸系统感染/炎症，伴严重并发症或合并症',
      shortCategory: '内科组 · 伴 MCC · 符合特病单议条件',
      standardPay: 52480.0,
      actualCost: 68920.0,
      weightLabel: '权重',
      weightValue: '4.10',
      baseRateText: '费率 ¥ 12,800.00',
      mdc: 'MDCE 呼吸系统疾病及功能障碍',
      adrg: 'ER1 呼吸系统感染/炎症',
    },
    processSteps: [
      { step: '01', title: '主要诊断大类', value: 'MDCE', detail: '主诊 J18.901（重症肺炎）归入呼吸系统疾病大类' },
      { step: '02', title: '治疗方式分流', value: '内科操作组', detail: '以机械通气及纤支镜肺泡灌洗等重症支持为主' },
      { step: '03', title: '核心分组 ADRG', value: 'ER1', detail: '匹配呼吸系统感染/炎症核心组 ER1' },
      { step: '04', title: '严重并发症判定', value: '伴 MCC', detail: '合并 I 型呼吸衰竭（J96.000）及脓毒症，命中 MCC' },
      { step: '05', title: '最终入组与提示', value: 'ER11', detail: '住院 75 天且 ICU 占比 66.7%，建议同步关注特病单议申报' },
    ],
    diagnoses: [
      {
        key: 'dx:J18.901',
        code: 'J18.901',
        previousCoding: { code: 'J18.900', name: '肺炎，未特指' },
        name: '重症肺炎',
        isPrimary: true,
        category: 'mainDiagnosis',
        roleLabel: '主要诊断',
        impactTag: '核心入组',
        supportLabel: '强支持',
        supportTone: 'strong',
        brief: '双肺多叶实变影，氧合指数 <200 mmHg，收入 RICU 救治。',
      },
      {
        key: 'dx:J44.100',
        code: 'J44.100',
        previousCoding: { code: 'J44.900', name: '慢性阻塞性肺疾病' },
        name: '慢性阻塞性肺疾病伴急性加重',
        isPrimary: false,
        category: 'associated',
        roleLabel: '伴随诊断',
        impactTag: '',
        supportLabel: '强支持',
        supportTone: 'strong',
        brief: '慢阻肺病史 9 年，本次感染诱发急性加重。',
      },
      {
        key: 'dx:I10.x00',
        code: 'I10.x00',
        name: '原发性高血压',
        isPrimary: false,
        category: 'associated',
        roleLabel: '伴随诊断',
        impactTag: '',
        supportLabel: '支持',
        supportTone: 'support',
        brief: '既往高血压病史，ICU 期间持续动态监测血压。',
      },
      {
        key: 'dx:E11.900',
        code: 'E11.900',
        name: '2 型糖尿病',
        isPrimary: false,
        category: 'associated',
        roleLabel: '伴随诊断',
        impactTag: '',
        supportLabel: '支持',
        supportTone: 'support',
        brief: '应激性高血糖伴既往糖尿病史，予胰岛素静脉泵控。',
      },
      {
        key: 'dx:J96.000',
        code: 'J96.000',
        previousCoding: { code: 'J96.900', name: '呼吸衰竭，未特指' },
        name: '急性呼吸衰竭',
        isPrimary: false,
        category: 'complications',
        roleLabel: '并发症与不良事件',
        impactTag: 'MCC',
        supportLabel: '强支持',
        supportTone: 'strong',
        brief: '血气分析 PaO2 52 mmHg，行气管插管及机械通气累计 120 小时。',
      },
      {
        key: 'dx:A41.900',
        code: 'A41.900',
        name: '脓毒症',
        isPrimary: false,
        category: 'complications',
        roleLabel: '并发症与不良事件',
        impactTag: 'MCC',
        supportLabel: '支持',
        supportTone: 'support',
        brief: '降钙素原 14.6 ng/mL，SOFA 评分增加 ≥2 分，联合抗感染治疗。',
      },
      {
        key: 'dx:E87.200',
        code: 'E87.200',
        name: '代谢性酸中毒',
        isPrimary: false,
        category: 'complications',
        roleLabel: '并发症与不良事件',
        impactTag: '',
        supportLabel: '强支持',
        supportTone: 'strong',
        brief: '动脉乳酸 3.4 mmol/L，经补液与抗休克纠酸后改善。',
      },
      {
        key: 'dx:D69.600',
        code: 'D69.600',
        name: '血小板减少症',
        isPrimary: false,
        category: 'complications',
        roleLabel: '并发症与不良事件',
        impactTag: '',
        supportLabel: '支持',
        supportTone: 'support',
        brief: '感染相关血小板降至 92×10^9/L，密切监测凝血。',
      },
      {
        key: 'dx:R57.200',
        code: 'R57.200',
        name: '感染性休克',
        isPrimary: false,
        category: 'differential',
        roleLabel: '待确认或鉴别诊断',
        impactTag: '',
        supportLabel: '待确认',
        supportTone: 'pending',
        brief: '初期低血压伴乳酸升高，短期补液后稳定，需核对诊断依据。',
      },
      {
        key: 'dx:J90.x00',
        code: 'J90.x00',
        name: '少量胸腔积液',
        isPrimary: false,
        category: 'other',
        roleLabel: '其他诊断',
        impactTag: '',
        supportLabel: '支持',
        supportTone: 'support',
        brief: '胸部 CT 示双侧少量胸腔积液，未行穿刺引流。',
      },
    ],
    procedures: [
      {
        key: 'proc:96.7200',
        code: '96.7200',
        previousCoding: { code: '96.7100', name: '持续侵入性机械通气（<96小时）' },
        name: '持续侵入性机械通气（≥96小时）',
        isPrimary: true,
        category: 'mainProcedure',
        roleLabel: '主要手术',
        impactTag: '重症支持',
        supportLabel: '强支持',
        supportTone: 'strong',
        brief: '呼吸机连续机械通气累计 120 小时，呼吸力学监测记录完整。',
      },
      {
        key: 'proc:33.2400',
        code: '33.2400',
        previousCoding: { code: '33.2200', name: '纤维支气管镜检查' },
        name: '纤维支气管镜支气管肺泡灌洗术',
        isPrimary: false,
        category: 'otherProcedures',
        roleLabel: '其他手术',
        impactTag: '',
        supportLabel: '强支持',
        supportTone: 'strong',
        brief: '床旁纤支镜吸痰灌洗并留取肺泡灌洗液送病原学培养。',
      },
      {
        key: 'proc:96.0400',
        code: '96.0400',
        name: '气管内插管术',
        isPrimary: false,
        category: 'otherProcedures',
        roleLabel: '其他手术',
        impactTag: '',
        supportLabel: '强支持',
        supportTone: 'strong',
        brief: '经口气管插管建立人工气道并接有创呼吸机。',
      },
      {
        key: 'proc:38.9300',
        code: '38.9300',
        name: '中心静脉置管术（CVC）',
        isPrimary: false,
        category: 'otherProcedures',
        roleLabel: '其他手术',
        impactTag: '',
        supportLabel: '支持',
        supportTone: 'support',
        brief: '建立深静脉通路用于抗感染、血管活性药及营养支持。',
      },
      {
        key: 'proc:87.4100',
        code: '87.4100',
        name: '胸部 CT 检查',
        isPrimary: false,
        category: 'otherProcedures',
        roleLabel: '其他手术',
        impactTag: '',
        supportLabel: '支持',
        supportTone: 'support',
        brief: '明确双肺多叶实变影及双侧少量胸腔积液。',
      },
      {
        key: 'proc:38.9100',
        code: '38.9100',
        name: '动脉置管监测（ABP）',
        isPrimary: false,
        category: 'otherProcedures',
        roleLabel: '其他手术',
        impactTag: '',
        supportLabel: '支持',
        supportTone: 'support',
        brief: '连续有创动脉血压监测及反复动脉血气采集。',
      },
    ],
    relation: {
      key: 'rel:main',
      verdict: '高度一致 · 符合特病单议条件',
      tone: 'warn',
      primaryDxCode: 'J18.901',
      primaryDxName: '重症肺炎',
      primaryProcCode: '96.7200',
      primaryProcName: '持续侵入性机械通气（≥96小时）',
      summary: '重症肺炎合并急性呼吸衰竭、脓毒症，行长期机械通气与纤支镜灌洗完全符合危重症救治规范；住院 75 天（>60 天）且 ICU 占比 66.7%（>60%），超支金额可通过特病单议通道申请合理补偿。',
      checks: [
        { label: '危重症诊断与通气支持匹配', result: '一致', detail: '低氧血症血气记录与 120 小时机械通气完整对应' },
        { label: 'MCC 严重并发症核验', result: '命中 MCC', detail: 'J96.000 与 A41.900 均具备客观检验及治疗支持' },
        { label: '特病单议触发条件', result: '满足 3 项', detail: '住院 >60 天、ICU 占比 >60% 且存在 MDT 记录' },
      ],
    },
    medicalRecords: [
      buildRecord(
        'zz-r1',
        '入院记录',
        '主诉与现病史',
        '2026-05-01 11:20',
        '高热、气促 4 天加重半天，胸部 CT 示双肺多叶斑片实变影及少量胸腔积液，氧合指数 168 mmHg，以重症肺炎收入 RICU。',
        '重症肺炎，氧合指数 168 mmHg',
        '患者郑志远，男，62岁，因发热、咳嗽气促4天伴呼吸困难加重入院。胸部 CT（87.4100）示双下肺及右中叶大片实变渗出并少量胸腔积液，诊断重症肺炎合并急性呼吸衰竭。',
        ['dx:J18.901', 'dx:J96.000', 'dx:J90.x00', 'proc:87.4100', 'rel:main'],
      ),
      buildRecord(
        'zz-r5',
        '入院记录',
        '既往史',
        '2026-05-01 11:30',
        '慢性阻塞性肺疾病病史 9 年，原发性高血压及 2 型糖尿病病史 5 年，本次感染诱发急性加重。',
        '慢性阻塞性肺疾病病史 9 年',
        '既往史：COPD 9 年，规律吸入支气管扩张剂；高血压与 2 型糖尿病 5 年。',
        ['dx:J44.100', 'dx:I10.x00', 'dx:E11.900'],
      ),
      buildRecord(
        'zz-r2',
        '手术记录',
        '气管插管与机械通气经过',
        '2026-05-02 09:40',
        '行经口气管插管连接呼吸机辅助通气累计 120 小时，建立深静脉及动脉置管通路，并行床旁纤支镜肺泡灌洗。',
        '机械通气累计 120 小时',
        '重症操作记录：行气管插管（96.0400）接有创呼吸机（96.7200），累计通气 120 小时；留置 CVC（38.9300）及动脉监测（38.9100）；床旁纤支镜灌洗（33.2400）送检 mNGS。',
        ['proc:96.7200', 'proc:33.2400', 'proc:96.0400', 'proc:38.9300', 'proc:38.9100', 'rel:main'],
      ),
      buildRecord(
        'zz-r3',
        '检验检查',
        '感染指标与动脉血气汇总',
        '2026-05-02 07:15',
        '降钙素原（PCT）14.6 ng/mL，白细胞 19.4×10^9/L，血小板 92×10^9/L，动脉血气 PaO2 52 mmHg，乳酸 3.4 mmol/L。',
        'PCT 14.6 ng/mL，PaO2 52 mmHg',
        '危急值与检验汇总：PCT 14.6 ng/mL，乳酸 3.4 mmol/L 提示代谢性酸中毒，血小板 92×10^9/L，SOFA 评分上升 4 分，符合脓毒症及 I 型急性呼吸衰竭。',
        ['dx:J96.000', 'dx:A41.900', 'dx:E87.200', 'dx:D69.600', 'dx:R57.200'],
      ),
      buildRecord(
        'zz-r4',
        '会诊记录',
        'MDT 联合救治意见',
        '2026-05-03 14:30',
        '呼吸内科、重症医学科、临床药学联合制定抗感染降阶梯及脱机康复方案，累计住院 75 天后康复出院。',
        '多学科联合救治方案',
        'MDT 会诊记录：结合肺泡灌洗液病原学结果，优化碳青霉烯联合替加环素抗感染方案及早期肺康复计划。患者在 ICU 救治 50 天后顺利脱机转普通病房，总住院 75 天好转出院。',
        ['dx:J18.901', 'dx:A41.900', 'dx:R57.200', 'rel:main'],
      ),
    ],
    knowledgeItems: [
      buildKnowledge(
        'zz-k1',
        '重症肺炎合并呼吸衰竭 MCC 分组规则',
        '《CHS-DRG 2.0 呼吸系统分组技术说明》',
        'MDCE · ER1 呼吸系统感染/炎症',
        '重症肺炎伴急性呼吸衰竭（J96.000）或脓毒症（A41.900）符合严重并发症/合并症（MCC）标准，入组 ER11；合并的 COPD、代谢性酸中毒、血小板减少及基础慢病均应完整填报。',
        ['dx:J18.901', 'dx:J96.000', 'dx:A41.900', 'dx:J44.100', 'dx:I10.x00', 'dx:E11.900', 'dx:E87.200', 'dx:D69.600', 'dx:R57.200', 'dx:J90.x00', 'rel:main'],
      ),
      buildKnowledge(
        'zz-k2',
        '超长住院与高 ICU 占比病例特病单议政策',
        '《按病组（DRG）付费特病单议经办规程》',
        '第二章 申报条件与评审依据',
        '住院天数超过 60 天、ICU 住院占比超过 60% 或开展多学科诊疗的危重症超支病例，可整理完整病历证据（含机械通气、插管、置管及灌洗记录）申报特病单议。',
        ['proc:96.7200', 'proc:33.2400', 'proc:96.0400', 'proc:38.9300', 'proc:87.4100', 'proc:38.9100', 'rel:main'],
      ),
    ],
  },

  SIM1325468: {
    admission: 'SIM1325468',
    name: '林启明',
    sex: '男',
    age: 50,
    department: '心血管内科',
    ward: '心内一病区',
    admissionDate: '2026-05-01',
    dischargeDate: '2026-05-10',
    factors: {
      paymentMethod: '城镇职工基本医疗保险',
      institutionLevel: '三级甲等',
      weight: '48.0 kg',
      ageText: '50 岁',
      hospitalDays: 9,
      hospitalDaysText: '9 天',
      isSevere: false,
      severeText: '否',
      severeDetail: '',
    },
    result: {
      standard: '北京市 DRG 2.0',
      payMode: 'DRG',
      statusText: '分组成功',
      code: 'FM15',
      name: '经皮冠状动脉支架植入，不伴并发症或合并症',
      shortCategory: '外科手术组 · 无 CC/MCC',
      standardPay: 28288.0,
      actualCost: 24650.0,
      weightLabel: '权重',
      weightValue: '2.21',
      baseRateText: '费率 ¥ 12,800.00',
      mdc: 'MDCF 循环系统疾病及功能障碍',
      adrg: 'FM1 经皮冠状动脉支架植入',
    },
    processSteps: [
      { step: '01', title: '主要诊断大类', value: 'MDCF', detail: '主诊 I25.103（冠心病）归入循环系统疾病大类' },
      { step: '02', title: '治疗方式分流', value: '外科手术组', detail: '实施主要手术 36.0700（药物洗脱支架置入术）' },
      { step: '03', title: '核心分组 ADRG', value: 'FM1', detail: '匹配经皮冠状动脉支架植入核心组 FM1' },
      { step: '04', title: '并发症判定', value: '无 CC/MCC', detail: '伴随诊断未命中 CC/MCC 清单' },
      { step: '05', title: '最终入组结果', value: 'FM15', detail: '入组 FM15，权重 2.21，支付标准 ¥ 28,288.00' },
    ],
    diagnoses: [
      {
        key: 'dx:I25.103',
        code: 'I25.103',
        previousCoding: { code: 'I25.100', name: '动脉粥样硬化性心脏病' },
        name: '冠状动脉粥样硬化性心脏病',
        isPrimary: true,
        category: 'mainDiagnosis',
        roleLabel: '主要诊断',
        impactTag: '核心入组',
        supportLabel: '强支持',
        supportTone: 'strong',
        brief: '劳力性胸闷半年，造影示右冠中段狭窄 85%，行择期 PCI。',
      },
      {
        key: 'dx:I10.x00',
        code: 'I10.x00',
        name: '原发性高血压',
        isPrimary: false,
        category: 'associated',
        roleLabel: '伴随诊断',
        impactTag: '',
        supportLabel: '支持',
        supportTone: 'support',
        brief: '既往血压偏高 4 年，住院期间持续监测并规律降压。',
      },
      {
        key: 'dx:E78.500',
        code: 'E78.500',
        name: '高脂血症',
        isPrimary: false,
        category: 'associated',
        roleLabel: '伴随诊断',
        impactTag: '',
        supportLabel: '支持',
        supportTone: 'support',
        brief: 'LDL-C 4.18 mmol/L，住院期间强化他汀降脂治疗。',
      },
      {
        key: 'dx:R73.000',
        code: 'R73.000',
        name: '糖耐量异常',
        isPrimary: false,
        category: 'associated',
        roleLabel: '伴随诊断',
        impactTag: '',
        supportLabel: '支持',
        supportTone: 'support',
        brief: '空腹血糖 6.4 mmol/L，嘱饮食控制并门诊复查 OGTT。',
      },
      {
        key: 'dx:I49.100',
        code: 'I49.100',
        name: '房性期前收缩',
        isPrimary: false,
        category: 'complications',
        roleLabel: '并发症与不良事件',
        impactTag: '',
        supportLabel: '部分支持',
        supportTone: 'warn',
        brief: 'Holter 提示偶发房早，无血流动力学影响。',
      },
      {
        key: 'dx:I20.000',
        code: 'I20.000',
        name: '不稳定型心绞痛',
        isPrimary: false,
        category: 'differential',
        roleLabel: '待确认或鉴别诊断',
        impactTag: '',
        supportLabel: '待确认',
        supportTone: 'pending',
        brief: '入院前劳力性胸闷偶有加重，暂无静息胸痛记录。',
      },
      {
        key: 'dx:I70.806',
        code: 'I70.806',
        name: '颈动脉粥样硬化',
        isPrimary: false,
        category: 'other',
        roleLabel: '其他诊断',
        impactTag: '',
        supportLabel: '支持',
        supportTone: 'support',
        brief: '颈动脉超声示内膜轻度增厚伴小斑块。',
      },
      {
        key: 'dx:K76.000',
        code: 'K76.000',
        name: '非酒精性脂肪肝',
        isPrimary: false,
        category: 'other',
        roleLabel: '其他诊断',
        impactTag: '',
        supportLabel: '支持',
        supportTone: 'support',
        brief: '上腹超声示轻度脂肪肝回声改变。',
      },
    ],
    procedures: [
      {
        key: 'proc:36.0700',
        code: '36.0700',
        previousCoding: { code: '36.0600', name: '经皮冠状动脉非药物洗脱支架置入术' },
        name: '经皮冠状动脉药物洗脱支架置入术',
        isPrimary: true,
        category: 'mainProcedure',
        roleLabel: '主要手术',
        impactTag: '决定 ADRG',
        supportLabel: '强支持',
        supportTone: 'strong',
        brief: '于右冠中段置入药物洗脱支架 1 枚，复查残余狭窄 <5%。',
      },
      {
        key: 'proc:88.5600',
        code: '88.5600',
        name: '双导管冠状动脉造影术',
        isPrimary: false,
        category: 'otherProcedures',
        roleLabel: '其他手术',
        impactTag: '',
        supportLabel: '强支持',
        supportTone: 'strong',
        brief: '经右桡动脉完成左右冠脉造影，明确右冠中段 85% 狭窄。',
      },
      {
        key: 'proc:00.6600',
        code: '00.6600',
        name: '经皮腔内冠状动脉成形术（球囊扩张）',
        isPrimary: false,
        category: 'otherProcedures',
        roleLabel: '其他手术',
        impactTag: '',
        supportLabel: '强支持',
        supportTone: 'strong',
        brief: '支架置入前行预扩张球囊扩张成形。',
      },
      {
        key: 'proc:88.7200',
        code: '88.7200',
        name: '经胸超声心动图检查',
        isPrimary: false,
        category: 'otherProcedures',
        roleLabel: '其他手术',
        impactTag: '',
        supportLabel: '支持',
        supportTone: 'support',
        brief: '术前评估心脏结构及射血分数（LVEF 61%）。',
      },
      {
        key: 'proc:89.5000',
        code: '89.5000',
        name: '动态心电图监测（Holter）',
        isPrimary: false,
        category: 'otherProcedures',
        roleLabel: '其他手术',
        impactTag: '',
        supportLabel: '支持',
        supportTone: 'support',
        brief: '完成 24 小时心电监测排除恶性心律失常。',
      },
    ],
    relation: {
      key: 'rel:main',
      verdict: '高度一致',
      tone: 'strong',
      primaryDxCode: 'I25.103',
      primaryDxName: '冠状动脉粥样硬化性心脏病',
      primaryProcCode: '36.0700',
      primaryProcName: '经皮冠状动脉药物洗脱支架置入术',
      summary: '择期冠脉介入治疗病例，冠脉狭窄证据与单支支架置入完全对应，无严重并发症，整体诊疗路径标准且实现医保结余 ¥ 3,638.00。',
      checks: [
        { label: '诊断与手术匹配度', result: '一致', detail: '右冠中段 85% 狭窄行支架置入，符合择期 PCI 指征' },
        { label: '费用倍率与住院周期', result: '0.87 倍 · 结余', detail: '住院 9 天，耗材及药品费用控制良好' },
      ],
    },
    medicalRecords: [
      buildRecord(
        'lq-r1',
        '入院记录',
        '现病史',
        '2026-05-01 10:15',
        '活动后胸闷气短半年，门诊冠脉 CTA 提示右冠状动脉中段重度狭窄，拟行择期介入治疗收入院。',
        '右冠状动脉中段重度狭窄',
        '患者林启明，男，50岁，体重 48 kg，劳力性胸闷半年，休息 5 分钟可缓解。门诊冠脉 CTA 示右冠中段钙化斑块伴重度狭窄，拟排除不稳定型心绞痛。',
        ['dx:I25.103', 'dx:I20.000', 'rel:main'],
      ),
      buildRecord(
        'lq-r5',
        '入院记录',
        '既往史',
        '2026-05-01 10:25',
        '既往原发性高血压病史 4 年，近期体检发现空腹血糖 6.4 mmol/L（糖耐量异常）。',
        '原发性高血压病史 4 年',
        '既往史：高血压病史 4 年，最高 156/94 mmHg；体检发现糖耐量异常。',
        ['dx:I10.x00', 'dx:R73.000'],
      ),
      buildRecord(
        'lq-r2',
        '手术记录',
        '手术经过',
        '2026-05-03 14:20',
        '经右桡动脉完成双导管冠脉造影示右冠中段狭窄约 85%，球囊预扩张后置入药物洗脱支架 1 枚，远端血流 TIMI 3 级。',
        '置入药物洗脱支架 1 枚',
        '择期冠脉介入手术记录：冠脉造影（88.5600）示右冠中段局限性狭窄 85%，予预扩张（00.6600）后置入药物洗脱支架 1 枚（36.0700），术程平稳。',
        ['proc:36.0700', 'proc:88.5600', 'proc:00.6600', 'rel:main'],
      ),
      buildRecord(
        'lq-r3',
        '检验检查',
        '血脂与生化检验',
        '2026-05-02 07:30',
        '低密度脂蛋白胆固醇 4.18 mmol/L，高于冠心病极高危控制目标，加用强化他汀治疗。',
        'LDL-C 4.18 mmol/L',
        '检验报告：血清总胆固醇 6.32 mmol/L，LDL-C 4.18 mmol/L，空腹血糖 6.4 mmol/L，启动强化他汀联合依折麦布调脂。',
        ['dx:E78.500', 'dx:R73.000'],
      ),
      buildRecord(
        'lq-r6',
        '检验检查',
        '超声与动态心电图',
        '',
        '心脏超声 LVEF 61%；动态心电图偶发房性期前收缩；颈动脉轻度斑块，腹部超声轻度脂肪肝。',
        'LVEF 61%',
        '辅助检查：经胸超声心动图（88.7200）正常范围；Holter（89.5000）偶发房早；颈动脉及上腹超声提示颈动脉粥样硬化及轻度脂肪肝。',
        ['proc:88.7200', 'proc:89.5000', 'dx:I49.100', 'dx:I70.806', 'dx:K76.000'],
      ),
      buildRecord(
        'lq-r4',
        '出院记录',
        '出院小结',
        '2026-05-10 09:30',
        '术后恢复良好，胸闷症状完全消失，出院主要诊断冠状动脉粥样硬化性心脏病。',
        '冠状动脉粥样硬化性心脏病',
        '出院记录：住院 9 天，择期 PCI 术后无穿刺点出血及心律失常，嘱规律双联抗血小板及调脂治疗，1 个月后门诊复查。',
        ['dx:I25.103', 'proc:36.0700'],
      ),
    ],
    knowledgeItems: [
      buildKnowledge(
        'lq-k1',
        '择期 PCI 单支支架入组 FM15 规则',
        '《北京市 DRG 2.0 细分组说明》',
        'MDCF · FM1 并发症分级规则',
        '冠心病择期行经皮冠状动脉支架植入术且不伴有效 CC/MCC 并发症时，标准入组 FM15（权重 2.21）；同期造影、球囊扩张及心超按规范补充编码。',
        ['dx:I25.103', 'dx:I20.000', 'proc:36.0700', 'proc:88.5600', 'proc:00.6600', 'proc:88.7200', 'proc:89.5000', 'rel:main'],
      ),
      buildKnowledge(
        'lq-k2',
        '伴随慢病与辅助检查发现填报规范',
        '《医疗保障基金结算清单填写规范》',
        '第四章 第三节 其他诊断填写规则',
        '住院期间实施降压、强化调脂及血糖管理的原发性高血压、高脂血症、糖耐量异常等均应如实填报；不影响本次治疗的超声发现列其他诊断。',
        ['dx:I10.x00', 'dx:E78.500', 'dx:R73.000', 'dx:I49.100', 'dx:I70.806', 'dx:K76.000'],
      ),
    ],
  },

  DRG001: {
    admission: 'DRG001',
    name: '赵志明',
    sex: '男',
    age: 54,
    department: '消化内科',
    ward: '消化一病区',
    admissionDate: '2026-05-01',
    dischargeDate: '2026-05-09',
    factors: {
      paymentMethod: '商业医疗保险',
      institutionLevel: '三级甲等',
      weight: '71.0 kg',
      ageText: '54 岁',
      hospitalDays: 8,
      hospitalDaysText: '8 天',
      isSevere: false,
      severeText: '否',
      severeDetail: '',
    },
    result: {
      standard: '北京市 DRG 2.0',
      payMode: 'DRG',
      statusText: '分组成功',
      code: 'GB23',
      name: '胃镜下黏膜切除/剥离术，伴一般并发症或合并症',
      shortCategory: '内镜手术组 · 伴 CC',
      standardPay: 18560.0,
      actualCost: 16240.0,
      weightLabel: '权重',
      weightValue: '1.45',
      baseRateText: '费率 ¥ 12,800.00',
      mdc: 'MDCG 消化系统疾病及功能障碍',
      adrg: 'GB2 胃/十二指肠内镜下治疗性操作',
    },
    processSteps: [
      { step: '01', title: '主要诊断大类', value: 'MDCG', detail: '主诊 D13.100（胃黏膜高级别上皮内瘤变）归入消化系统大类' },
      { step: '02', title: '治疗方式分流', value: '内镜手术组', detail: '行内镜下胃黏膜剥离术（ESD，43.4101）' },
      { step: '03', title: '核心分组 ADRG', value: 'GB2', detail: '匹配胃内镜微创切除核心组 GB2' },
      { step: '04', title: '并发症判定', value: '伴 CC', detail: '合并消化道出血（K92.200）经止血夹处理，命中 CC' },
      { step: '05', title: '最终入组结果', value: 'GB23', detail: '最终入组 GB23，权重 1.45，预计结余 ¥ 2,320.00' },
    ],
    diagnoses: [
      {
        key: 'dx:D13.100',
        code: 'D13.100',
        name: '胃窦黏膜良性肿瘤（高级别上皮内瘤变）',
        isPrimary: true,
        category: 'mainDiagnosis',
        roleLabel: '主要诊断',
        impactTag: '核心入组',
        supportLabel: '强支持',
        supportTone: 'strong',
        brief: '胃镜及活检证实胃窦前壁 2.2 cm 黏膜病变，具备 ESD 切除指征。',
      },
      {
        key: 'dx:K29.500',
        code: 'K29.500',
        name: '慢性萎缩性胃炎',
        isPrimary: false,
        category: 'associated',
        roleLabel: '伴随诊断',
        impactTag: '',
        supportLabel: '强支持',
        supportTone: 'strong',
        brief: '背景胃黏膜呈萎缩改变，伴肠上皮化生。',
      },
      {
        key: 'dx:B96.801',
        code: 'B96.801',
        name: '幽门螺杆菌感染',
        isPrimary: false,
        category: 'associated',
        roleLabel: '伴随诊断',
        impactTag: '',
        supportLabel: '支持',
        supportTone: 'support',
        brief: '呼气试验阳性，出院拟行四联根除治疗。',
      },
      {
        key: 'dx:I10.x00',
        code: 'I10.x00',
        name: '原发性高血压',
        isPrimary: false,
        category: 'associated',
        roleLabel: '伴随诊断',
        impactTag: '',
        supportLabel: '支持',
        supportTone: 'support',
        brief: '高血压病史 5 年，围术期平稳控压。',
      },
      {
        key: 'dx:K92.200',
        code: 'K92.200',
        name: '胃黏膜出血',
        isPrimary: false,
        category: 'complications',
        roleLabel: '并发症与不良事件',
        impactTag: 'CC',
        supportLabel: '支持',
        supportTone: 'support',
        brief: '术中创面渗血予钛夹及热活检钳止血，术后予静脉抑酸止血治疗。',
      },
      {
        key: 'dx:C16.900',
        code: 'C16.900',
        name: '早期胃癌（待排除）',
        isPrimary: false,
        category: 'differential',
        roleLabel: '待确认或鉴别诊断',
        impactTag: '',
        supportLabel: '待确认',
        supportTone: 'pending',
        brief: '术前活检高级别内瘤变，术后全瘤病理未见浸润。',
      },
      {
        key: 'dx:K76.000',
        code: 'K76.000',
        name: '轻度脂肪肝',
        isPrimary: false,
        category: 'other',
        roleLabel: '其他诊断',
        impactTag: '',
        supportLabel: '支持',
        supportTone: 'support',
        brief: '上腹超声发现轻度脂肪肝，肝功正常。',
      },
    ],
    procedures: [
      {
        key: 'proc:43.4101',
        code: '43.4101',
        name: '内镜下胃黏膜剥离术（ESD）',
        isPrimary: true,
        category: 'mainProcedure',
        roleLabel: '主要手术',
        impactTag: '决定 ADRG',
        supportLabel: '强支持',
        supportTone: 'strong',
        brief: '完整剥离胃窦病变黏膜，切缘阴性，术后病理与术前一致。',
      },
      {
        key: 'proc:44.4300',
        code: '44.4300',
        name: '内镜下胃出血控制术（钛夹止血）',
        isPrimary: false,
        category: 'otherProcedures',
        roleLabel: '其他手术',
        impactTag: '',
        supportLabel: '强支持',
        supportTone: 'strong',
        brief: '术中创面渗血处予金属钛夹 4 枚封闭止血。',
      },
      {
        key: 'proc:45.1600',
        code: '45.1600',
        name: '胃镜检查伴活检',
        isPrimary: false,
        category: 'otherProcedures',
        roleLabel: '其他手术',
        impactTag: '',
        supportLabel: '强支持',
        supportTone: 'strong',
        brief: '术前电子胃镜定位病灶并取多点组织送病理检查。',
      },
      {
        key: 'proc:88.7600',
        code: '88.7600',
        name: '超声内镜检查（EUS）',
        isPrimary: false,
        category: 'otherProcedures',
        roleLabel: '其他手术',
        impactTag: '',
        supportLabel: '支持',
        supportTone: 'support',
        brief: '明确病变局限于黏膜层，固有肌层完整。',
      },
      {
        key: 'proc:44.4900',
        code: '44.4900',
        name: '创面热活检钳电凝止血术',
        isPrimary: false,
        category: 'otherProcedures',
        roleLabel: '其他手术',
        impactTag: '',
        supportLabel: '支持',
        supportTone: 'support',
        brief: '对微小出血血管行热活检钳预防性电凝处理。',
      },
    ],
    relation: {
      key: 'rel:main',
      verdict: '高度一致',
      tone: 'strong',
      primaryDxCode: 'D13.100',
      primaryDxName: '胃窦黏膜良性肿瘤（高级别上皮内瘤变）',
      primaryProcCode: '43.4101',
      primaryProcName: '内镜下胃黏膜剥离术（ESD）',
      summary: '术前病理证实高级别上皮内瘤变，行 ESD 完整整块切除且切缘阴性，诊断与内镜微创手术高度匹配，费用控制合理。',
      checks: [
        { label: '内镜手术指征匹配', result: '一致', detail: '病变局限于黏膜层，符合内镜黏膜下剥离术适应证' },
        { label: '结余表现', result: '结余 ¥ 2,320.00', detail: '费用倍率 0.88，术后无迟发性穿孔' },
      ],
    },
    medicalRecords: [
      buildRecord(
        'dg-r1',
        '检验检查',
        '术前胃镜与超声内镜',
        '2026-05-01 14:00',
        '胃窦前壁见约 2.2×1.8 cm 扁平隆起病变，背景伴慢性萎缩性胃炎；超声内镜示病变局限于黏膜层，活检高级别上皮内瘤变。',
        '高级别上皮内瘤变',
        '消化内镜与病理报告：电子胃镜伴活检（45.1600）与超声内镜（88.7600）提示胃窦黏膜高级别上皮内瘤变，需与早期胃癌鉴别。',
        ['dx:D13.100', 'dx:K29.500', 'dx:C16.900', 'proc:45.1600', 'proc:88.7600', 'rel:main'],
      ),
      buildRecord(
        'dg-r4',
        '检验检查',
        '碳13呼气试验与超声',
        '',
        '幽门螺杆菌呼气试验阳性；上腹部超声提示轻度脂肪肝。',
        '幽门螺杆菌呼气试验阳性',
        '辅助检查：13C-呼气试验阳性（B96.801）；上腹超声见轻度脂肪肝回声（K76.000）。',
        ['dx:B96.801', 'dx:K76.000'],
      ),
      buildRecord(
        'dg-r5',
        '入院记录',
        '既往史',
        '2026-05-01 09:30',
        '既往原发性高血压病史 5 年，规律口服降压药，入院血压 134/82 mmHg。',
        '原发性高血压病史 5 年',
        '入院记录既往史：高血压 5 年，控制平稳，围术期继续监测。',
        ['dx:I10.x00'],
      ),
      buildRecord(
        'dg-r2',
        '手术记录',
        '手术经过',
        '2026-05-03 10:10',
        '黏膜下注射后环周切开并完整剥离病变，术中少量创面渗血予电凝及金属钛夹 4 枚封闭止血。',
        '完整剥离病变，钛夹封闭止血',
        'ESD 手术记录：行胃窦病变 ESD（43.4101），术中予热活检钳电凝（44.4900）及金属钛夹止血（44.4300）。',
        ['proc:43.4101', 'proc:44.4300', 'proc:44.4900', 'dx:K92.200', 'rel:main'],
      ),
      buildRecord(
        'dg-r3',
        '出院记录',
        '出院诊断',
        '2026-05-09 09:00',
        '术后病理切缘阴性，过渡至流质饮食无黑便及腹痛，平稳出院。',
        '术后病理切缘阴性',
        '出院小结：住院 8 天，ESD 术后恢复良好，复查血红蛋白稳定，嘱继续口服质子泵抑制剂 8 周并择期根除幽门螺杆菌。',
        ['dx:D13.100', 'proc:43.4101'],
      ),
    ],
    knowledgeItems: [
      buildKnowledge(
        'dg-k1',
        '消化内镜 ESD 手术入组 GB23 规则',
        '《北京市 DRG 2.0 细分组方案》',
        'MDCG · GB2 内镜治疗性操作组',
        '胃黏膜高级别上皮内瘤变行内镜下黏膜剥离术（43.4101）且伴术中/术后出血处理记录者，归入 GB23；伴随胃炎、幽门螺杆菌及同期止血操作按规范填报。',
        ['dx:D13.100', 'dx:K29.500', 'dx:B96.801', 'dx:I10.x00', 'dx:K92.200', 'dx:C16.900', 'dx:K76.000', 'proc:43.4101', 'proc:44.4300', 'proc:45.1600', 'proc:88.7600', 'proc:44.4900', 'rel:main'],
      ),
    ],
  },
};

export function validateFeeEdit({ actualCost, standardPay } = {}) {
  const rawActual = String(actualCost ?? '').trim().replace(/,/g, '');
  const rawStandard = String(standardPay ?? '').trim().replace(/,/g, '');

  if (!rawActual) {
    return { valid: false, field: 'actualCost', message: '请输入实际费用' };
  }
  const parsedActual = Number(rawActual);
  if (!Number.isFinite(parsedActual) || parsedActual < 0) {
    return { valid: false, field: 'actualCost', message: '实际费用须为大于或等于 0 的数字' };
  }
  if (parsedActual > 99999999) {
    return { valid: false, field: 'actualCost', message: '实际费用超出合理范围' };
  }

  if (!rawStandard) {
    return { valid: false, field: 'standardPay', message: '请输入支付标准' };
  }
  const parsedStandard = Number(rawStandard);
  if (!Number.isFinite(parsedStandard) || parsedStandard <= 0) {
    return { valid: false, field: 'standardPay', message: '支付标准须为大于 0 的数字' };
  }
  if (parsedStandard > 99999999) {
    return { valid: false, field: 'standardPay', message: '支付标准超出合理范围' };
  }

  return {
    valid: true,
    field: '',
    message: '',
    actualCost: round2(parsedActual),
    standardPay: round2(parsedStandard),
  };
}

export function computeDetailSettlement(detail, overrides = null) {
  const baseStandardPay = round2(detail?.result?.standardPay || 0);
  const baseActualCost = round2(detail?.result?.actualCost || 0);
  const standardPay =
    overrides && Number.isFinite(overrides.standardPay) ? round2(overrides.standardPay) : baseStandardPay;
  const actualCost =
    overrides && Number.isFinite(overrides.actualCost) ? round2(overrides.actualCost) : baseActualCost;
  const balance = round2(standardPay - actualCost);
  const isEven = balance === 0;
  const isGain = balance > 0;
  const balanceState = isEven ? 'even' : isGain ? 'gain' : 'loss';
  const balanceStateText = isEven ? '持平' : isGain ? '结余' : '超支';
  const balanceSign = isEven ? '' : isGain ? '+' : '-';
  const ratio = standardPay > 0 ? round2(actualCost / standardPay) : 0;
  const ratioLabel = ratio >= 2 ? '高倍率' : ratio <= 0.4 ? '低倍率' : '正常倍率';
  const ratioTone = ratio >= 2 ? 'high' : ratio <= 0.4 ? 'low' : 'normal';
  const isModified = standardPay !== baseStandardPay || actualCost !== baseActualCost;
  return {
    standardPay,
    actualCost,
    baseStandardPay,
    baseActualCost,
    isModified,
    balance,
    absBalance: Math.abs(balance),
    isGain,
    isEven,
    balanceState,
    balanceStateText,
    balanceSign,
    ratio,
    ratioLabel,
    ratioTone,
    formattedStandardPay: formatMoney(standardPay),
    formattedActualCost: formatMoney(actualCost),
    formattedAbsBalance: formatMoney(Math.abs(balance)),
  };
}

export function getDocumentTypeTabs(records = []) {
  const counts = new Map();
  for (const record of records) {
    const key = record.docType || '其他文书';
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  const orderedKeys = [
    ...DOC_TYPE_ORDER.filter(type => counts.has(type)),
    ...[...counts.keys()].filter(type => !DOC_TYPE_ORDER.includes(type)),
  ];
  return [
    { key: 'all', label: '全部', count: records.length },
    ...orderedKeys.map(type => ({ key: type, label: type, count: counts.get(type) })),
  ];
}

export function filterDetailEvidence(detail, { focusKey = 'all', docType = 'all' } = {}) {
  const allMedical = Array.isArray(detail?.medicalRecords) ? detail.medicalRecords : [];
  const allKnowledge = Array.isArray(detail?.knowledgeItems) ? detail.knowledgeItems : [];

  let focusLabel = '全部入组证据';
  let focusSub = '涵盖诊断、手术及主诊与主手术关联分析';

  if (focusKey && focusKey !== 'all') {
    const dx = (detail?.diagnoses || []).find(item => item.key === focusKey);
    const proc = (detail?.procedures || []).find(item => item.key === focusKey);
    if (dx) {
      focusLabel = `${dx.code} ${dx.name}`;
      focusSub = `${dx.roleLabel} · ${dx.supportLabel}`;
    } else if (proc) {
      focusLabel = `${proc.code} ${proc.name}`;
      focusSub = `${proc.roleLabel} · ${proc.supportLabel}`;
    } else if (detail?.relation && detail.relation.key === focusKey) {
      focusLabel = '主诊与主手术关联分析';
      focusSub = detail.relation.verdict;
    }
  }

  const medicalForFocus =
    focusKey && focusKey !== 'all'
      ? allMedical.filter(record => record.linkedKeys.includes(focusKey))
      : allMedical;

  const knowledgeForFocus =
    focusKey && focusKey !== 'all'
      ? allKnowledge.filter(item => item.linkedKeys.includes(focusKey))
      : allKnowledge;

  const docTabs = getDocumentTypeTabs(medicalForFocus);
  const effectiveDocType = docTabs.some(tab => tab.key === docType) ? docType : 'all';
  const medicalRecords =
    effectiveDocType === 'all'
      ? medicalForFocus
      : medicalForFocus.filter(record => record.docType === effectiveDocType);

  return {
    focusKey: focusKey || 'all',
    focusLabel,
    focusSub,
    effectiveDocType,
    docTabs,
    medicalForFocusCount: medicalForFocus.length,
    medicalRecords,
    knowledgeItems: knowledgeForFocus,
  };
}

const DETAIL_ALIAS_MAP = {
  SIM20260801: 'SIM9969980',
  SIM20260802: 'SIM9969980',
  SIM20260803: 'SIM9969980',
};

const ALIAS_PATIENT_META = {
  SIM20260801: { name: '周明哲', sex: '男', age: 58, ageText: '58 岁', paymentMethod: '城镇职工基本医疗保险' },
  SIM20260802: { name: '孙雅琴', sex: '女', age: 66, ageText: '66 岁', paymentMethod: '城乡居民基本医疗保险' },
  SIM20260803: { name: '吴国强', sex: '男', age: 61, ageText: '61 岁', paymentMethod: '城镇职工基本医疗保险' },
};

function resolveDetailBaseId(admission) {
  const id = String(admission || '').trim();
  if (PATIENT_DETAILS[id]) return id;
  if (DETAIL_ALIAS_MAP[id]) return DETAIL_ALIAS_MAP[id];
  return 'SIM20260718';
}

export function getSmartGroupingDetail(admission, rowOverride = null) {
  const baseId = resolveDetailBaseId(admission);
  const base = PATIENT_DETAILS[baseId] || PATIENT_DETAILS.SIM20260718;
  const clone = JSON.parse(JSON.stringify(base));
  const aliasMeta = ALIAS_PATIENT_META[String(admission || '').trim()];
  if (aliasMeta) {
    clone.admission = String(admission).trim();
    clone.name = aliasMeta.name;
    clone.sex = aliasMeta.sex;
    clone.age = aliasMeta.age;
    if (clone.factors) {
      clone.factors.ageText = aliasMeta.ageText;
      clone.factors.paymentMethod = aliasMeta.paymentMethod;
    }
  }
  if (rowOverride) {
    if (rowOverride.name) clone.name = rowOverride.name;
    if (rowOverride.admission) clone.admission = rowOverride.admission;
    if (rowOverride.department) clone.department = rowOverride.department;
    if (rowOverride.admissionTime) clone.admissionDate = rowOverride.admissionTime;
    if (rowOverride.dischargeTime) clone.dischargeDate = rowOverride.dischargeTime;
    if (rowOverride.groupingScheme) clone.result.standard = rowOverride.groupingScheme;
  }
  return clone;
}

export function getEvidenceForClinicalItem(detail, itemKey) {
  if (!detail || !itemKey) {
    return { medical: [], knowledge: [], total: 0 };
  }
  const filtered = filterDetailEvidence(detail, { focusKey: itemKey, docType: 'all' });
  const medical = filtered.medicalRecords || [];
  const knowledge = filtered.knowledgeItems || [];
  return {
    medical,
    knowledge,
    total: medical.length + knowledge.length,
  };
}

const PATIENT_ALT_SCHEMES = {
  SIM20260718: [
    {
      result: {
        code: 'FM15',
        name: '经皮冠状动脉支架植入，不伴并发症或合并症',
        shortCategory: '外科手术组 · 无 CC/MCC',
        standardPay: 28288.0,
        weightValue: '2.21',
      },
      processSteps: [
        { step: '01', value: 'MDCF', title: '循环系统疾病及功能障碍', detail: '主要诊断为不稳定型心绞痛（I20.000），归入循环系统疾病。' },
        { step: '02', value: 'FM1', title: '经皮冠状动脉支架植入', detail: '根据主要手术经皮冠状动脉药物洗脱支架置入术（36.0700），确定核心病组。' },
        { step: '03', value: 'FM15', title: '不伴并发症或合并症', detail: '未将心力衰竭（I50.900）计为一般合并症（CC），按基础组 FM15 测算预计超支 ¥ 2,842.50。' },
      ],
      relation: {
        verdict: '降组参考 · 未计 CC',
        tone: 'warn',
        summary: '若未将心力衰竭（I50.900）作为有效 CC 填报，病例将降组至 FM15（支付标准 ¥ 28,288.00），较实际费用超支 ¥ 2,842.50；建议核实心超与利尿记录以维持 FM13。',
      },
    },
    {
      result: {
        code: 'FM13-B',
        name: '经皮冠状动脉支架植入',
        shortCategory: '外科手术组 · 持平参考',
        standardPay: 31130.5,
        weightValue: '2.43',
      },
      processSteps: [
        { step: '01', value: 'MDCF', title: '循环系统疾病及功能障碍', detail: '主诊 I20.000 归入循环系统疾病大类。' },
        { step: '02', value: 'FM1', title: '经皮冠状动脉支架植入', detail: '匹配药物洗脱支架置入核心手术组 FM1。' },
        { step: '03', value: 'FM13-B', title: '最终入组结果', detail: '按平衡权重 2.43 测算，支付标准与实际费用 ¥ 31,130.50 持平。' },
      ],
      relation: {
        verdict: '收支平衡参考',
        tone: 'support',
        summary: '当前住院耗材与诊疗费用为 ¥ 31,130.50，与该方案支付标准完全持平，可作为科室单病种控费基准参考。',
      },
    },
  ],
  SIM4978068: [
    {
      result: {
        code: 'I21.9:37.2200',
        name: '急性心肌梗死，行选择性冠状动脉造影术',
        shortCategory: '核心病种 · 诊断性操作',
        standardPay: 31800.0,
        weightValue: '265.00',
      },
      processSteps: [
        { step: '01', title: '未细分主诊', value: 'I21.900', detail: '主诊未细分前壁部位，按未特指急性心肌梗死入组' },
        { step: '02', title: '诊断性操作', value: '88.5600', detail: '若主操作误选为冠脉造影，将落入较低分值诊断操作病种' },
        { step: '03', title: '最终入组结果', value: 'I21.9:37.2200', detail: '入组低分值诊断操作病种，分值 265.00，支付标准 ¥ 31,800.00' },
      ],
      relation: {
        verdict: '主操作偏低 · 预计超支',
        tone: 'warn',
        summary: '若以诊断性冠脉造影替代治疗性支架置入作为主操作，DIP 病种分值降至 265.00 分，产生超支 ¥ 7,140.50。',
      },
    },
    {
      result: {
        code: 'I21.0:36.0600-B',
        name: '急性前壁心肌梗死，行支架置入术',
        shortCategory: '核心病种 · 持平参考',
        standardPay: 38940.5,
        weightValue: '324.50',
      },
      processSteps: [
        { step: '01', title: '部位细分主诊', value: 'I21.001', detail: '明确急性前壁心肌梗死（I21.001）' },
        { step: '02', title: '治疗性主手术', value: '36.0600', detail: '采用经皮冠状动脉药物洗脱支架置入术' },
        { step: '03', title: '最终入组结果', value: 'I21.0:36.0600-B', detail: '按平衡分值 324.50 测算，支付标准与实际住院费用 ¥ 38,940.50 持平' },
      ],
      relation: {
        verdict: '收支平衡参考',
        tone: 'support',
        summary: '按平衡分值 324.50 测算，支付标准与当前住院实际费用 ¥ 38,940.50 持平，反映该病例费用处于合理中位线。',
      },
    },
  ],
  SIM9969980: [
    {
      result: {
        code: 'ER11-S',
        name: '呼吸系统感染/炎症，伴严重并发症',
        shortCategory: '内科组 · 伴 MCC · 特病单议通过',
        standardPay: 74240.0,
        weightValue: '5.80',
      },
      processSteps: [
        { step: '01', title: '主要诊断大类', value: 'MDCE', detail: '主诊 J18.901（重症肺炎）归入呼吸系统疾病大类' },
        { step: '02', title: '危重症支持组', value: 'ER11', detail: '伴 I 型呼吸衰竭、脓毒症及 120 小时有创机械通气' },
        { step: '03', title: '最终入组结果', value: 'ER11-S', detail: '特病单议核定通过，权重上浮至 5.80，核定支付标准 ¥ 74,240.00' },
      ],
      relation: {
        verdict: '特病单议通过 · 预计结余',
        tone: 'strong',
        summary: '申报特病单议并核定危重症资源消耗后，支付标准上调至 ¥ 74,240.00，可完全覆盖 RICU 长期救治成本并结余 ¥ 5,320.00。',
      },
    },
    {
      result: {
        code: 'ER11-E',
        name: '呼吸系统感染/炎症',
        shortCategory: '内科组 · 特病单议按实结算',
        standardPay: 68920.0,
        weightValue: '5.38',
      },
      processSteps: [
        { step: '01', title: '主要诊断大类', value: 'MDCE', detail: '主诊 J18.901 归入呼吸系统疾病大类' },
        { step: '02', title: '危重症核验', value: '伴 MCC', detail: '确认呼吸衰竭、脓毒症及 MDT 联合诊疗证据完整' },
        { step: '03', title: '最终入组结果', value: 'ER11-E', detail: '特病单议按实际合理医疗费用 ¥ 68,920.00 核定，收支持平' },
      ],
      relation: {
        verdict: '按实单议 · 收支持平',
        tone: 'support',
        summary: '按医保特病单议“据实补偿”口径测算，支付标准与住院实际费用 ¥ 68,920.00 完全持平，无超支压力。',
      },
    },
  ],
  SIM1325468: [
    {
      result: {
        code: 'FM25',
        name: '冠状动脉造影及诊断性介入，不伴并发症或合并症',
        shortCategory: '内科操作组 · 无 CC/MCC',
        standardPay: 19840.0,
        weightValue: '1.55',
      },
      processSteps: [
        { step: '01', title: '主要诊断大类', value: 'MDCF', detail: '主诊 I25.103（冠心病）归入循环系统疾病大类' },
        { step: '02', title: '治疗方式分流', value: '内科操作组', detail: '若漏报支架置入术，仅按双导管冠脉造影术（88.5600）入组' },
        { step: '03', title: '核心分组 ADRG', value: 'FM2', detail: '落入冠脉造影诊断性操作组 FM2' },
        { step: '04', title: '并发症判定', value: '无 CC/MCC', detail: '伴随诊断未命中 CC/MCC 清单' },
        { step: '05', title: '最终入组结果', value: 'FM25', detail: '入组 FM25，权重 1.55，支付标准 ¥ 19,840.00，预计超支 ¥ 4,810.00' },
      ],
      relation: {
        verdict: '漏报主手术风险 · 预计超支',
        tone: 'warn',
        summary: '若结算清单仅填报诊断性冠脉造影而漏报药物洗脱支架置入术（36.0700），将降入 FM25 并造成超支 ¥ 4,810.00。',
      },
    },
    {
      result: {
        code: 'FM15-B',
        name: '经皮冠状动脉支架植入',
        shortCategory: '外科手术组 · 持平参考',
        standardPay: 24650.0,
        weightValue: '1.93',
      },
      processSteps: [
        { step: '01', title: '主要诊断大类', value: 'MDCF', detail: '主诊 I25.103 归入循环系统疾病大类' },
        { step: '02', title: '核心分组 ADRG', value: 'FM1', detail: '匹配经皮冠状动脉支架植入核心组 FM1' },
        { step: '03', title: '最终入组结果', value: 'FM15-B', detail: '按平衡权重 1.93 测算，支付标准与实际费用 ¥ 24,650.00 持平' },
      ],
      relation: {
        verdict: '收支平衡参考',
        tone: 'support',
        summary: '择期单支支架置入实际费用为 ¥ 24,650.00，在该参考权重下支付标准与实际费用完全持平。',
      },
    },
  ],
  SIM1645499: [
    {
      result: {
        code: 'I21.9:36.0600',
        name: '急性心肌梗死，行经皮冠状动脉介入治疗（PCI）',
        shortCategory: '核心病种 · 治疗性介入升级',
        standardPay: 29400.0,
        weightValue: '245.00',
      },
      processSteps: [
        { step: '01', title: '主要诊断识别', value: 'I21.900', detail: '确定急性心肌梗死为主要诊断' },
        { step: '02', title: '主操作调整', value: '36.0600', detail: '将治疗性操作 PCI 调整为主要手术，优先于诊断性冠脉造影' },
        { step: '03', title: '最终入组结果', value: 'I21.9:36.0600', detail: '升级入组核心治疗病种，分值 245.00，支付标准 ¥ 29,400.00' },
      ],
      relation: {
        verdict: '主操作修正 · 预计结余',
        tone: 'strong',
        summary: '按病案首页填报原则将治疗性 PCI（36.0600）列为主要操作后，DIP 支付标准由 ¥ 19,985.98 提升至 ¥ 29,400.00，转为结余 ¥ 4,540.00。',
      },
    },
    {
      result: {
        code: 'I21.9:36.0600-E',
        name: '急性心肌梗死，行冠脉介入',
        shortCategory: '核心病种 · 持平参考',
        standardPay: 24860.0,
        weightValue: '207.17',
      },
      processSteps: [
        { step: '01', title: '主要诊断识别', value: 'I21.900', detail: '确定急性心肌梗死（I21.900）' },
        { step: '02', title: '操作组合核定', value: '36.0600', detail: '综合冠脉介入及重症呼吸支持测算平衡分值' },
        { step: '03', title: '最终入组结果', value: 'I21.9:36.0600-E', detail: '按平衡分值 207.17 测算，支付标准与实际费用 ¥ 24,860.00 持平' },
      ],
      relation: {
        verdict: '收支平衡参考',
        tone: 'support',
        summary: '按平衡分值 207.17 测算，支付标准与住院实际费用 ¥ 24,860.00 持平，可作为主操作优化前的盈亏平衡线。',
      },
    },
  ],
  DRG001: [
    {
      result: {
        code: 'GB25',
        name: '胃镜下黏膜切除/剥离术，不伴并发症或合并症',
        shortCategory: '内镜手术组 · 无 CC/MCC',
        standardPay: 14720.0,
        weightValue: '1.15',
      },
      processSteps: [
        { step: '01', title: '主要诊断大类', value: 'MDCG', detail: '主诊 D13.100 归入消化系统疾病大类' },
        { step: '02', title: '核心分组 ADRG', value: 'GB2', detail: '匹配胃内镜微创切除核心组 GB2' },
        { step: '03', title: '并发症判定', value: '无 CC/MCC', detail: '未纳入胃黏膜出血（K92.200）合并症，入组基础组 GB25' },
        { step: '04', title: '最终入组结果', value: 'GB25', detail: '权重 1.15，支付标准 ¥ 14,720.00，预计超支 ¥ 1,520.00' },
      ],
      relation: {
        verdict: '未计 CC · 预计超支',
        tone: 'warn',
        summary: '若未填报术中胃黏膜出血（K92.200）及止血处理记录，病例将降组至 GB25，产生超支 ¥ 1,520.00。',
      },
    },
    {
      result: {
        code: 'GB23-B',
        name: '胃镜下黏膜剥离术',
        shortCategory: '内镜手术组 · 持平参考',
        standardPay: 16240.0,
        weightValue: '1.27',
      },
      processSteps: [
        { step: '01', title: '主要诊断大类', value: 'MDCG', detail: '主诊 D13.100 归入消化系统大类' },
        { step: '02', title: '核心分组 ADRG', value: 'GB2', detail: '行内镜下胃黏膜剥离术（43.4101）' },
        { step: '03', title: '最终入组结果', value: 'GB23-B', detail: '核定支付标准与实际费用 ¥ 16,240.00 持平' },
      ],
      relation: {
        verdict: '收支平衡参考',
        tone: 'support',
        summary: '按平衡权重 1.27 测算，支付标准与住院实际费用 ¥ 16,240.00 完全持平。',
      },
    },
  ],
};

function mergeSchemeDetail(baseDetail, patch) {
  const next = JSON.parse(JSON.stringify(baseDetail));
  if (patch.result) {
    next.result = { ...next.result, ...patch.result };
  }
  if (Array.isArray(patch.processSteps)) {
    next.processSteps = JSON.parse(JSON.stringify(patch.processSteps));
  }
  if (patch.relation) {
    next.relation = { ...next.relation, ...patch.relation };
  }
  if (Array.isArray(patch.diagnoses)) {
    next.diagnoses = JSON.parse(JSON.stringify(patch.diagnoses));
  }
  if (Array.isArray(patch.procedures)) {
    next.procedures = JSON.parse(JSON.stringify(patch.procedures));
  }
  return next;
}

const SCHEME_SOURCE_DEFS = {
  emr: {
    sourceType: 'emr',
    sourceLabel: '仅病历推理',
    sourceFullLabel: '仅病历文件推理',
  },
  settlement: {
    sourceType: 'settlement',
    sourceLabel: '结合清单推理',
    sourceFullLabel: '结合病历与医保结算清单推理',
  },
};

const DEFAULT_SCHEME_CONFIDENCE = [
  { score: 96, text: '96%', levelText: '高置信度', note: '病历与医保结算清单双源互验' },
  { score: 89, text: '89%', levelText: '较高置信度', note: '基于病历文书与诊疗记录推理' },
  { score: 81, text: '81%', levelText: '中等置信度', note: '基于病历文书与费用测算推理' },
];

export function getSmartGroupingDetailSchemes(admission, rowOverride = null) {
  const primary = getSmartGroupingDetail(admission, rowOverride);
  const key = resolveDetailBaseId(admission);
  const altPatches = PATIENT_ALT_SCHEMES[key] || [];

  const schemes = [
    {
      id: 'scheme-1',
      tabName: '方案 1',
      ...SCHEME_SOURCE_DEFS.settlement,
      confidence: { ...DEFAULT_SCHEME_CONFIDENCE[0] },
      detail: primary,
    },
  ];

  altPatches.forEach((patch, idx) => {
    const confDefault = DEFAULT_SCHEME_CONFIDENCE[idx + 1] || DEFAULT_SCHEME_CONFIDENCE[2];
    const confidence = patch.confidence ? { ...confDefault, ...patch.confidence } : { ...confDefault };
    schemes.push({
      id: `scheme-${idx + 2}`,
      tabName: `方案 ${idx + 2}`,
      ...SCHEME_SOURCE_DEFS.emr,
      confidence,
      detail: mergeSchemeDetail(primary, patch),
    });
  });

  return schemes;
}

export function buildSchemeComparisonModel(schemeTabs = []) {
  const list = Array.isArray(schemeTabs) ? schemeTabs : [];
  if (!list.length) {
    return {
      columns: [],
      rows: [],
      diffCount: 0,
      bestBalanceSchemeId: '',
    };
  }

  let bestBalanceSchemeId = list[0].id;
  let bestBalance = Number(list[0].settlement?.balance ?? -Infinity);
  for (const item of list) {
    const bal = Number(item.settlement?.balance ?? -Infinity);
    if (bal > bestBalance) {
      bestBalance = bal;
      bestBalanceSchemeId = item.id;
    }
  }

  const baseBalance = Number(list[0].settlement?.balance ?? 0);

  const columns = list.map((item, idx) => {
    const settle = item.settlement || computeDetailSettlement(item.detail);
    const delta = round2(Number(settle.balance || 0) - baseBalance);
    const deltaSign = delta > 0 ? '+' : delta < 0 ? '-' : '';
    return {
      id: item.id,
      tabName: item.tabName,
      sourceType: item.sourceType || 'emr',
      sourceLabel: item.sourceLabel || '仅病历推理',
      sourceFullLabel: item.sourceFullLabel || '仅病历文件推理',
      code: item.detail?.result?.code || '—',
      name: item.detail?.result?.name || '—',
      settlement: settle,
      isBestBalance: item.id === bestBalanceSchemeId && list.length > 1,
      isFirst: idx === 0,
      deltaVsFirst: delta,
      deltaVsFirstText:
        idx === 0
          ? '基准方案'
          : delta === 0
            ? '与方案 1 持平'
            : `较方案 1 ${deltaSign}¥ ${formatMoney(Math.abs(delta))}`,
      deltaTone: idx === 0 ? 'neutral' : delta > 0 ? 'gain' : delta < 0 ? 'loss' : 'neutral',
    };
  });

  const buildRow = (key, label, valueGetter, extra = {}) => {
    const cells = list.map((item, idx) => valueGetter(item, columns[idx], idx));
    const comparable = cells.map(c => (c.compareKey !== undefined ? String(c.compareKey) : String(c.text ?? '')));
    const hasDiff = new Set(comparable).size > 1;
    return {
      key,
      label,
      hasDiff,
      cells,
      ...extra,
    };
  };

  const rows = [
    buildRow('source', '数据来源', (item) => ({
      text: item.sourceFullLabel || item.sourceLabel || '仅病历文件推理',
      compareKey: item.sourceType || 'emr',
      kind: 'source',
      sourceType: item.sourceType || 'emr',
    })),
    buildRow('confidence', '方案置信度', (item) => {
      const conf = item.confidence || { score: 85, text: '85%' };
      return {
        text: conf.text || `${conf.score}%`,
        levelText: '',
        subText: '',
        compareKey: `${conf.score ?? conf.text}`,
        kind: 'confidence',
        mono: true,
      };
    }),
    buildRow('code', '分组编码', (item) => ({
      text: item.detail?.result?.code || '—',
      subText: item.detail?.result?.shortCategory || '',
      compareKey: item.detail?.result?.code || '',
      mono: true,
      strong: true,
    })),
    buildRow('name', '分组名称', (item) => ({
      text: item.detail?.result?.name || '—',
      compareKey: item.detail?.result?.name || '',
    })),
    buildRow('balance', '预计结余', (item, col) => {
      const s = col.settlement;
      const sign = s.balanceSign ? `${s.balanceSign} ` : '';
      return {
        text: `${sign}¥ ${s.formattedAbsBalance}`,
        subText: col.deltaVsFirstText,
        stateText: s.balanceStateText,
        stateTone: s.balanceState,
        deltaTone: col.deltaTone,
        compareKey: `${s.balance}`,
        kind: 'balance',
        mono: true,
      };
    }),
    buildRow('standardPay', '支付标准', (item, col) => ({
      text: `¥ ${col.settlement.formattedStandardPay}`,
      compareKey: `${col.settlement.standardPay}`,
      mono: true,
    })),
    buildRow('actualCost', '实际费用', (item, col) => ({
      text: `¥ ${col.settlement.formattedActualCost}`,
      subText: col.settlement.isModified ? '已手动修改' : '',
      compareKey: `${col.settlement.actualCost}`,
      mono: true,
    })),
    buildRow('weight', list[0]?.detail?.result?.weightLabel || '权重', (item) => ({
      text: String(item.detail?.result?.weightValue ?? '—'),
      compareKey: String(item.detail?.result?.weightValue ?? ''),
      mono: true,
    })),
    buildRow('ratio', '费用倍率', (item, col) => ({
      text: col.settlement.ratio.toFixed(2),
      subText: col.settlement.ratioLabel,
      tone: col.settlement.ratioTone,
      compareKey: `${col.settlement.ratio.toFixed(2)}:${col.settlement.ratioLabel}`,
      kind: 'ratio',
      mono: true,
    })),
    buildRow('pair', '主诊与主手术', (item) => {
      const rel = item.detail?.relation || {};
      const dx = rel.primaryDxCode ? `${rel.primaryDxCode} ${rel.primaryDxName || ''}`.trim() : '—';
      const proc = rel.primaryProcCode ? `${rel.primaryProcCode} ${rel.primaryProcName || ''}`.trim() : '—';
      return {
        text: `${dx} ⇄ ${proc}`,
        dxText: dx,
        procText: proc,
        compareKey: `${rel.primaryDxCode || ''}|${rel.primaryProcCode || ''}`,
        kind: 'pair',
      };
    }),
    buildRow('process', '入组路径', (item) => {
      const steps = Array.isArray(item.detail?.processSteps) ? item.detail.processSteps : [];
      const chain = steps.map(s => s.value).filter(Boolean);
      return {
        text: chain.join(' → ') || '—',
        steps: chain,
        compareKey: chain.join('>'),
        kind: 'process',
      };
    }),
    buildRow('relation', '关联分析结论', (item) => {
      const rel = item.detail?.relation || {};
      return {
        text: rel.summary || '—',
        compareKey: rel.summary || '',
        kind: 'relation',
      };
    }),
  ];

  const diffCount = rows.filter(r => r.hasDiff).length;
  const heroKeys = new Set(['code', 'name', 'balance']);
  const detailRows = rows.filter(r => !heroKeys.has(r.key));
  const detailDiffCount = detailRows.filter(r => r.hasDiff).length;

  return {
    columns,
    rows,
    diffCount,
    detailRows,
    detailDiffCount,
    bestBalanceSchemeId,
  };
}

function resolveFactorDocType(item, { sourceType = 'settlement', isSevere = false } = {}) {
  if (item?.docType && String(item.docType).trim() !== '') {
    return String(item.docType).trim();
  }
  const useSettlement = sourceType === 'settlement';
  const key = String(item?.key || '');
  const label = String(item?.label || '');
  if (key === 'paymentMethod' || label.includes('付费方式')) {
    return useSettlement ? '医保结算清单' : '病案首页';
  }
  if (key === 'institutionLevel' || label.includes('机构级别')) {
    return useSettlement ? '医保结算清单' : '病案首页';
  }
  if (key === 'ageText' || label.includes('年龄')) {
    return useSettlement ? '医保结算清单' : '入院记录';
  }
  if (key === 'hospitalDaysText' || label.includes('住院天数')) {
    return useSettlement ? '医保结算清单' : '出院记录';
  }
  if (key === 'newbornWeight' || label.includes('新生儿')) {
    return '病案首页';
  }
  if (key === 'weight' || label.includes('体重')) {
    return '入院记录';
  }
  if (key === 'mdtCount' || label.includes('MDT') || label.includes('会诊')) {
    return '会诊记录';
  }
  if (key === 'icuDays' || key === 'ventilatorHours' || label.includes('ICU') || label.includes('呼吸机')) {
    return '重症监护记录';
  }
  if (key === 'severeText' || label.includes('重症')) {
    return isSevere ? '重症监护记录' : '病程记录';
  }
  return useSettlement ? '医保结算清单' : '病案首页';
}

export function buildFactorItems(detail, options = {}) {
  const sourceType = options?.sourceType || 'settlement';
  const isSevere = Boolean(detail?.factors?.isSevere);

  const normalize = (list) =>
    list
      .filter(item => item && item.label && String(item.label).trim() !== '')
      .map((item, index) => {
        const raw = item.value === undefined || item.value === null ? '' : String(item.value).trim();
        const isEmpty = raw === '';
        return {
          key: item.key || `factor-${index}`,
          label: String(item.label).trim(),
          value: raw,
          displayValue: isEmpty ? '—' : raw,
          docType: resolveFactorDocType(item, { sourceType, isSevere }),
          isEmpty,
          mono: Boolean(item.mono),
          tone: isEmpty ? '' : item.tone || '',
        };
      });

  if (Array.isArray(detail?.factorItems) && detail.factorItems.length) {
    return normalize(detail.factorItems);
  }

  const factors = detail?.factors || {};
  const candidates = [
    { key: 'paymentMethod', label: '医疗付费方式', value: factors.paymentMethod },
    { key: 'institutionLevel', label: '机构级别', value: factors.institutionLevel },
    { key: 'ageText', label: '年龄', value: factors.ageText, mono: true },
    { key: 'weight', label: '体重', value: factors.weight, mono: true },
    { key: 'hospitalDaysText', label: '住院天数', value: factors.hospitalDaysText, mono: true },
    {
      key: 'severeText',
      label: '是否重症',
      value: factors.severeText,
      tone: factors.isSevere ? 'severe' : '',
    },
    ...(Array.isArray(factors.extra) ? factors.extra : []),
  ];

  return normalize(candidates);
}

export function buildFactorDocGroups(factorItems = []) {
  const list = Array.isArray(factorItems) ? factorItems : [];
  const map = new Map();
  for (const item of list) {
    if (!item) continue;
    const docType = String(item.docType || '其他文书').trim() || '其他文书';
    if (!map.has(docType)) {
      map.set(docType, {
        docType,
        isSettlement: docType === '医保结算清单',
        items: [],
      });
    }
    map.get(docType).items.push(item);
  }
  return Array.from(map.values());
}

export const DIAGNOSIS_GROUP_DEFS = [
  { key: 'mainDiagnosis', label: '主诊', tone: 'primary', isPrimary: true },
  { key: 'associated', label: '伴随诊断', tone: 'associated', isPrimary: false },
  { key: 'complications', label: '并发症与不良事件', tone: 'complication', isPrimary: false },
  { key: 'differential', label: '待确认或鉴别诊断', tone: 'differential', isPrimary: false },
  { key: 'other', label: '其他诊断', tone: 'other', isPrimary: false },
];

export const PROCEDURE_GROUP_DEFS = [
  { key: 'mainProcedure', label: '主手术', tone: 'primary', isPrimary: true },
  { key: 'otherProcedures', label: '其他手术', tone: 'associated', isPrimary: false },
];

export function buildDiagnosisGroups(diagnoses = []) {
  const list = Array.isArray(diagnoses) ? diagnoses : [];
  const buckets = {
    mainDiagnosis: [],
    associated: [],
    complications: [],
    differential: [],
    other: [],
  };
  for (const item of list) {
    if (!item) continue;
    if (item.isPrimary || item.category === 'mainDiagnosis') {
      buckets.mainDiagnosis.push(item);
    } else if (item.category === 'complications') {
      buckets.complications.push(item);
    } else if (item.category === 'differential') {
      buckets.differential.push(item);
    } else if (item.category === 'other') {
      buckets.other.push(item);
    } else if (item.category === 'associated') {
      buckets.associated.push(item);
    } else {
      buckets.other.push(item);
    }
  }
  return DIAGNOSIS_GROUP_DEFS
    .map(def => ({ ...def, items: buckets[def.key] }))
    .filter(group => group.items.length > 0);
}

export function buildProcedureGroups(procedures = []) {
  const list = Array.isArray(procedures) ? procedures : [];
  const buckets = {
    mainProcedure: [],
    otherProcedures: [],
  };
  for (const item of list) {
    if (!item) continue;
    if (item.isPrimary || item.category === 'mainProcedure') {
      buckets.mainProcedure.push(item);
    } else {
      buckets.otherProcedures.push(item);
    }
  }
  return PROCEDURE_GROUP_DEFS
    .map(def => ({ ...def, items: buckets[def.key] }))
    .filter(group => group.items.length > 0);
}

export function listAllDetailIds() {
  return Object.keys(PATIENT_DETAILS);
}

export function getDetailLayoutVariant(admission) {
  const id = String(admission || '').trim();
  if (id === 'SIM20260718') return 'split';
  if (id === 'SIM4978068') return 'layout-a';
  if (id === 'SIM9969980') return 'layout-b';
  if (id === 'SIM1325468') return 'layout-c';
  if (id === 'SIM20260801') return 'layout-d';
  if (id === 'SIM20260802') return 'layout-e';
  if (id === 'SIM20260803') return 'layout-f';
  return 'classic';
}

