export const QUALITY_TASK_KEY='qc-quality-tasks-v1';
export const taskTime=(now=new Date())=>now.toLocaleString('sv-SE',{timeZone:'Asia/Shanghai'}).slice(0,19);
const failures=['质控失败','质控不完整'];
export const retryable=row=>failures.includes(row.status)&&row.matchState==='已匹配';
export function recordsForTask(task,patients){
 if(Array.isArray(task.records))return task.records;
 const rows=patients.filter(p=>(task.patientIds||[]).includes(p.id)).map(p=>({id:p.id,patientId:p.id,name:p.name,caseNo:p.caseNo||p.id,dept:p.dept,type:p.type,settlementNo:p.listNo,matchState:'已匹配',status:p.qcStatus==='质控失败'?'质控失败':p.qcStatus==='质控不完整'?'质控不完整':p.qcStatus==='质控中'?'质控失败':'质控成功',reason:p.qcStatus==='质控中'?'上次执行中断，请重新质控。':'',issues:(p.issues||[]).length,attempts:1,lastTime:p.qcTime||'',history:[]}));
 if(!rows.length)(task.caseFiles||[]).forEach((f,i)=>rows.push({id:task.id+'-file-'+i,name:f.name,caseNo:'',dept:'',matchState:'未匹配',status:'导入失败',reason:'文件尚未解析，请补充结构化病例文件。',attempts:0,history:[]}));
 return rows;
}
export function loadQualityTasks(patients,storage=localStorage){
 let tasks;try{const saved=JSON.parse(storage.getItem(QUALITY_TASK_KEY));if(Array.isArray(saved))tasks=saved}catch{}
 if(!tasks)tasks=patients.length?[{id:'QC-LEGACY',name:'历史清单质控计划',time:patients.map(p=>p.qcTime||'').sort().pop().slice(0,16)||'—',patientIds:patients.map(p=>p.id),caseFiles:[],settlementFiles:[]}]:[];
 return tasks.map(t=>({...t,name:t.id.startsWith('QC-WORKFLOW-DEMO-V2')&&['批量病例匹配与重试演示','住院病例批量质控任务'].includes(t.name)?'住院病例批量质控计划':t.id.startsWith('QC-DEMO-TASK-')?t.name.replace(/(?:质控演示任务|清单质控任务)$/, '清单质控计划'):t.id==='QC-LEGACY'&&t.name==='历史清单质控任务'?'历史清单质控计划':t.name,records:recordsForTask(t,patients).map(r=>r.status==='质控中'?{...r,status:'质控失败',reason:'上次执行中断，请重新质控。'}:r)}));
}
export function qualityTaskStats(task,patients=[]){
 const rows=recordsForTask(task,patients),cases=rows.length,matched=rows.filter(r=>r.matchState==='已匹配').length,missing=rows.filter(r=>r.matchState==='未匹配'&&r.status!=='导入失败').length,conflicts=rows.filter(r=>r.matchState==='匹配异常').length,success=rows.filter(r=>r.status==='质控成功').length,failed=rows.filter(r=>failures.includes(r.status)).length,importFailed=rows.filter(r=>r.status==='导入失败').length,running=rows.filter(r=>r.status==='质控中').length,pending=rows.filter(r=>r.status==='待质控').length;
 const state=running?'质控中':cases&&success===cases?'已完成':cases&&failed+importFailed===cases?'质控失败':success||failed||importFailed?'部分完成':'待处理';
 return {cases,matched,missing,conflicts,success,failed,importFailed,running,pending,total:matched,checked:success,issues:rows.filter(r=>r.status==='质控成功').reduce((n,r)=>n+(r.issues||0),0),state};
}
export function createQualityTask(payload,now=new Date()){
 return {id:'QC-TASK-'+now.getTime()+'-'+Math.random().toString(36).slice(2,7),name:(payload.taskName||'').trim()||'未命名质控计划',visitType:payload.visitType||'',time:taskTime(now).slice(0,16),patientIds:[],records:payload.records||[],caseFiles:(payload.caseFiles||[]).map(f=>({name:f.name,size:f.size})),settlementFiles:(payload.settlementFiles||[]).map(f=>({name:f.name,size:f.size}))};
}
export function matchCase(record,patients){
 const candidates=patients.filter(p=>String(p.caseNo||p.id)===String(record.caseNo)&&(!record.type||record.type===p.type)&&(!record.institutionCode||record.institutionCode===p.institutionCode));
 if(candidates.length===1){const p=candidates[0];return {...record,patientId:p.id,settlementNo:p.listNo,name:record.name||p.name,dept:record.dept||p.dept,type:p.type,matchState:'已匹配',status:'待质控',reason:''}}
 return {...record,patientId:null,matchState:candidates.length?'匹配异常':'未匹配',status:candidates.length?'待确认':'待补充清单',reason:candidates.length?'同一就诊对应多份清单，请确认本次质控使用的清单。':'未找到相同就诊号及医疗类型的医保结算清单。'};
}
export function finishAttempt(row,result,now=new Date()){
 const entry={time:taskTime(now),attempt:(row.attempts||0)+1,status:result.status,reason:result.reason||'',issues:result.issues??null};
 return {...row,...result,lastTime:entry.time,attempts:entry.attempt,history:[...(row.history||[]),entry]};
}
export function createWorkflowDemo(patients){
 const task=createQualityTask({taskName:'住院病例批量质控计划'});task.id='QC-WORKFLOW-DEMO-V2';task.demo=true;
 task.records=patients.slice(0,20).map((p,i)=>{
 const status=i<13?'质控成功':i<16?'质控失败':i<19?'待补充清单':'待确认';
 const reasons=['病历解析服务响应超时，请重试。','清单字段读取失败，请核对原始文件后重试。','质控执行中断，请重试。'];
 return {id:task.id+'-'+i,patientId:i<16?p.id:null,demoPatientId:p.id,name:p.name,caseNo:p.caseNo||p.id,dept:p.dept,type:p.type,settlementNo:i<16?p.listNo:'',matchState:i<16?'已匹配':i<19?'未匹配':'匹配异常',status,reason:i>=13&&i<16?reasons[i-13]:i<19&&i>=16?'本批次未提供对应医保结算清单。':i===19?'有多份候选清单，请确认。':'',issues:i<13?(p.issues||[]).length:null,attempts:i<16?1:0,lastTime:i<16?task.time:'',history:i<16?[{time:task.time,attempt:1,status,reason:i>=13?reasons[i-13]:'',issues:i<13?(p.issues||[]).length:null}]:[]};
 });
 task.patientIds=task.records.filter(r=>r.patientId).map(r=>r.patientId);return task;
}

