import {evaluateCondition,isUnary} from './rule-condition.js';

const careTypes=['住院','日间手术','门诊慢特病'];

export function appliesToPatient(rule,patient){
 if(!careTypes.includes(patient.type))return false;
 if(rule.module==='住院诊疗信息')return patient.type!=='门诊慢特病';
 if(rule.module==='门诊慢特病诊疗信息')return patient.type==='门诊慢特病';
 return true;
}

export function evaluateManagedRule(rule,patient,elements){
 if(!appliesToPatient(rule,patient))return {status:'excluded',reason:'清单类型不适用'};
 const condition=rule.conditionBuilder;
 if(!condition){
  if(rule.validationMode==='模拟可执行'&&rule.field&&Object.prototype.hasOwnProperty.call(patient.fields||{},rule.field))return {status:String(patient.fields[rule.field]??'').trim()?'passed':'hit'};
  return {status:'skipped',reason:'规则尚未配置可执行条件'};
 }
 const keys=[condition.left];
 if(!isUnary(condition.operator)&&condition.rightType==='reference')keys.push(condition.rightField);
 const values={};
 for(const key of keys){
  const element=elements.find(item=>item.key===key);
  if(!element)return {status:'skipped',reason:'引用的数据元不存在'};
  const source=element.sourceKey||element.key;
  if(!Object.prototype.hasOwnProperty.call(patient.fields||{},source))return {status:'skipped',reason:`${element.name}未接入清单取值`};
  values[key]=patient.fields[source];
 }
 const result=evaluateCondition(condition,values,elements);
 if(result===null)return {status:'skipped',reason:'数据缺失、类型配置不完整或取值无法比较'};
 return {status:result?'hit':'passed'};
}

export function runConfiguredRules(patient,rules,elements){
 const summary={executed:0,skipped:0,excluded:0,skipReasons:[]};
 for(const rule of rules.filter(item=>item.enabled)){
  const result=evaluateManagedRule(rule,patient,elements);
  if(result.status==='excluded'){summary.excluded++;continue}
  if(result.status==='skipped'){
   summary.skipped++;
   if(summary.skipReasons.length<5&&!summary.skipReasons.includes(result.reason))summary.skipReasons.push(result.reason);
   continue;
  }
  summary.executed++;
  const old=patient.issues.find(issue=>issue.ruleId===rule.id);
  if(result.status==='hit'){
   if(!old)patient.issues.push({ruleId:rule.id,name:rule.name,level:rule.level,field:rule.field,category:rule.category,status:'待处理',note:''});
   else if(old.status==='复核通过')old.status='待处理';
  }else if(old)old.status='复核通过';
 }
 return summary;
}
