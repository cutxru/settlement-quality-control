const policyUrl='https://www.nhsa.gov.cn/art/2026/2/13/art_173_19681.html';
const demoConclusions={
 'DEMO-FOCUS-YD00006-1':'检查目的与病程记录一致，申请、报告及收费相互对应，支持本项合规。',
 'DEMO-FOCUS-YD00006-2':'检查具有相应病情记录，报告与单次收费对应，支持本项合规。',
 'DEMO-FOCUS-YD00006-3':'退费后净收费与实际复查次数一致，本次重复收费疑点可排除。',
 'DEMO-FOCUS-YD00006-4':'输液医嘱、执行和净收费次数一致，本次数量差异疑点可排除。',
 'DEMO-FOCUS-YD00006-5':'耗材使用数量与输液执行及收费对应，本次数量差异疑点可排除。'
};
export function complianceBasis(record){
 const demo=record.demo===true&&demoConclusions[record.id];
 const isDemo=!!demo||record.ruleType==='院内核查示例'&&(/^YD\d{5}$/.test(record.id)||record.demo===true&&/^DEMO-(FOCUS|VIOLATION)-YD00006-\d+$/.test(record.id));
 const knowledge=Array.isArray(record.knowledgeBasis)?record.knowledgeBasis:isDemo?[{title:'医疗保障基金使用监督管理条例实施细则',clause:'第十一条',content:'核查诊疗必要性，并结合结算地项目目录、支付标准及价格规定审查费用。',url:policyUrl}]:[];
 const conclusion=record.result==='待核实'?(record.uncertainConclusion||'当前资料尚不足以核清收费与执行或支付条件的对应关系，需进一步核实。'):record.result==='违规'?(record.violationConclusion||(isDemo?record.description:'')||'当前复核结果为违规，具体依据见下。'):(record.complianceConclusion||demo||'当前复核结果为合规，具体依据见下。');
 return {conclusion,medical:record.medicalRecordBasis||record.evidence||'待补充病历依据',knowledge};
}
