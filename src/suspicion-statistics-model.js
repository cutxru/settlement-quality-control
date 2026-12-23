import {enrichDemoRows} from './suspicion-demo-enrichment.js';
export function loadStatistics(fallbackRows=[],storage=localStorage){
 const read=(key,fallback)=>{try{const value=JSON.parse(storage.getItem(key));return Array.isArray(value)?value:fallback}catch{return fallback}};
 const records=enrichDemoRows(read('suspicion-review-v1',fallbackRows),fallbackRows,storage);
 const defaults=[...new Set(records.map(r=>r.task))].map((name,i)=>({id:name==='住院费用疑点核查'?'DEMO-T001':name==='门诊费用疑点核查'?'DEMO-T002':'LEGACY-'+i,name}));
 const tasks=read('suspicion-tasks-v1',defaults);
 const attached=records.flatMap(r=>{const task=r.taskId?tasks.find(t=>t.id===r.taskId):tasks.find(t=>!t.metadataOnly&&t.name===r.task);return task?[{...r,statTaskId:task.id}]:[]});
 return {tasks,records:attached};
}
export function selectStatistics(data,query={}){
 const records=data.records.filter(r=>(!query.taskId||r.statTaskId===query.taskId)&&(!query.dept||(r.dept||r.department)===query.dept)&&(!query.start||r.date>=query.start)&&(!query.end||r.date<=query.end)&&(!(query.start||query.end)||!!r.date));
 const ids=new Set(records.map(r=>r.statTaskId));
 const tasks=data.tasks.filter(t=>(!query.taskId||t.id===query.taskId)&&(!(query.start||query.end||query.dept)||ids.has(t.id)));
 return {tasks,records};
}
export function summaryOf(records){
 const reviewed=records.filter(r=>r.status==='已审核');
 const compliant=reviewed.filter(r=>r.result==='合规').length,noncompliant=reviewed.filter(r=>r.result==='违规').length;
 const amount=records.reduce((sum,r)=>sum+(typeof r.amount==='number'&&Number.isFinite(r.amount)?r.amount:0),0);
 return {total:records.length,reviewed:reviewed.length,compliant,noncompliant,uncertain:reviewed.length-compliant-noncompliant,pending:records.length-reviewed.length,amount,reviewRate:records.length?reviewed.length/records.length*100:0,compliantRate:reviewed.length?compliant/reviewed.length*100:0};
}
export function groupStatistics(records,dimension){
 const groups=new Map();
 records.forEach(r=>{const key=dimension==='project'?[r.code||'',r.item||'未填写项目'].join('|'):r.rule||'未配置规则';if(!groups.has(key))groups.set(key,{key,name:dimension==='project'?r.item||'未填写项目':r.rule||'未配置规则',code:dimension==='project'?r.code||'—':'',records:[]});groups.get(key).records.push(r)});
 return [...groups.values()].map(g=>({...g,...summaryOf(g.records)})).sort((a,b)=>b.total-a.total||b.amount-a.amount);
}
export function taskStatistics(scope){return scope.tasks.map(t=>{const records=scope.records.filter(r=>r.statTaskId===t.id);return {key:t.id,name:t.name,unavailable:!records.length,...summaryOf(records)}})}
