const samples={
 diagnosis:{problem:'清单主要诊断与病案诊断记录存在差异，诊断信息需进一步核实。',suggestion:'核对病案首页及出院诊断，明确主要诊断后保持各处填报一致。'},
 code:{problem:'主要诊断编码含有非标准字符，与当前诊断名称的对应关系存疑。',suggestion:'核对医保疾病编码目录，选择与诊断名称一致的有效编码。'},
 hospital:{problem:'离院方式为转院，接收机构名称与转诊记录的机构信息不一致。',suggestion:'核对转诊记录，填写实际接收医疗机构的标准名称。'},
 fee:{problem:'医疗费用总额与来源收费明细或支付构成存在差异。',suggestion:'核对收费明细、基金支付与个人支付金额，检查费用归集和金额计算。'}
};
export function issuePresentation(issue){return {title:issue.name,problem:issue.problem||samples[issue.field]?.problem||'该字段未满足'+issue.category+'要求，需核对来源资料和填报内容。',suggestion:issue.suggestion||samples[issue.field]?.suggestion||'对照规则依据核查该字段，补充或更正相应清单信息。'}};
