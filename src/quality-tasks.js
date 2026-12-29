import template from './quality-tasks.html?raw';
import './quality-tasks.css';
import {readQualityPlanArchive} from './quality-plan-archive.js';
import SettlementImport from './settlement-import.js';
import {runConfiguredRules} from './quality-engine.js';
import {QUALITY_TASK_KEY,loadQualityTasks,qualityTaskStats,createQualityTask,createWorkflowDemo,matchCase,retryable,finishAttempt,taskTime} from './quality-tasks-model.js';
import {admissionDate,dischargeDate} from './patient-list.js';
import {buildDetailHref,parseHashRoute,setDetailDocumentTitle} from './detail-tab-nav.js';
export default {
 components:{SettlementImport},
 props:{patients:{type:Array,default:()=>[]},rules:{type:Array,default:()=>[]},elements:{type:Array,default:()=>[]}},
 data(){return {tasks:loadQualityTasks(this.patients),planTimeRange:null,planTimeQuery:[],page:1,size:10,importOpen:false,importError:'',detailQuery:{},activeId:null,detailKeyword:'',matchFilter:'',qcFilter:'',deptFilter:'',admissionRange:null,dischargeRange:null,detailPage:1,selected:[],busy:false,disposed:false,matchOpen:false,matchRow:null,chosenPatient:'',historyRow:null}},
 computed:{
 filtered(){const s=this.planTimeQuery[0]||'',e=this.planTimeQuery[1]||'';return this.tasks.filter(t=>{const day=(t.time||'').slice(0,10);return (!s||day>=s)&&(!e||day<=e)})},
 rows(){return this.filtered.slice((this.page-1)*this.size,this.page*this.size)},
 active(){return this.tasks.find(t=>t.id===this.activeId)},
 summary(){return this.active?this.stats(this.active):{}},
 detailRows(){
  const {keyword,match,qc,dept,admissionRange,dischargeRange}=this.detailQuery;
  const admS=admissionRange?.[0]||'',admE=admissionRange?.[1]||'',disS=dischargeRange?.[0]||'',disE=dischargeRange?.[1]||'';
  return (this.active?.records||[]).filter(row=>{
   const patient=this.patients.find(p=>p.id===row.patientId);
   const adm=patient?admissionDate(patient):'',dis=patient?dischargeDate(patient):'';
   return (!keyword||(row.name+' '+row.caseNo).includes(keyword)) &&
   (!match||row.matchState===match) &&
   (!qc||(qc==='failed'?retryable(row):row.status===qc)) &&
   (!dept||row.dept===dept) &&
   (!admS||adm>=admS) && (!admE||adm<=admE) &&
   (!disS||dis>=disS) && (!disE||dis<=disE);
  });
 },
 detailPageRows(){return this.detailRows.slice((this.detailPage-1)*10,this.detailPage*10)},
 departments(){return [...new Set((this.active?.records||[]).map(r=>r.dept).filter(Boolean))]},
 candidates(){if(!this.matchRow)return [];return this.patients.filter(p=>String(p.caseNo||p.id)===String(this.matchRow.caseNo)&&(!this.matchRow.type||p.type===this.matchRow.type)&&(!this.matchRow.institutionCode||p.institutionCode===this.matchRow.institutionCode))},
 retryCount(){return (this.active?.records||[]).filter(retryable).length}
 },
 created(){if(this.patients.length&&!this.tasks.some(t=>t.id==='QC-WORKFLOW-DEMO-V2'))this.commit([createWorkflowDemo(this.patients),...this.tasks]);this.ensureDemoCandidates();window.addEventListener('hashchange',this.syncFromHash);this.syncFromHash()},
 beforeDestroy(){this.disposed=true;window.removeEventListener('hashchange',this.syncFromHash);setDetailDocumentTitle('')},
 methods:{
 ensureDemoCandidates(){
  const demo=this.tasks.find(t=>t.id==='QC-WORKFLOW-DEMO-V2');if(!demo)return;
  const extra=[];
  (demo.records||[]).filter(r=>r.matchState==='匹配异常'||r.status==='待确认').forEach(row=>{
   const base=this.patients.find(p=>String(p.caseNo||p.id)===String(row.caseNo)&&(!row.type||p.type===row.type));
   if(!base)return;
   ['-2','-3'].forEach(suffix=>{
    const id=String(base.id)+'-ALT'+suffix,listNo=String(base.listNo||'')+suffix;
    const existing=this.patients.find(p=>p.id===id);
    if(existing){if(String(existing.listNo)!==listNo)extra.push({...existing,listNo});return}
    extra.push({...JSON.parse(JSON.stringify(base)),id,listNo});
   });
  });
  if(extra.length)this.$emit('patients-update',extra);
 },
 stats(t){return qualityTaskStats(t,this.patients)},retryable,
 color(state){return ['质控成功','已完成','已匹配'].includes(state)?'success':['质控失败','质控不完整','导入失败'].includes(state)?'danger':['待补充清单','未匹配','部分完成','匹配异常','待确认'].includes(state)?'warning':'info'},
 commit(next){try{localStorage.setItem(QUALITY_TASK_KEY,JSON.stringify(next));this.tasks=next;return true}catch{this.$message.error('保存失败，请检查浏览器存储空间后重试');return false}},
 replaceTask(task){task={...task,patientIds:[...new Set(task.records.filter(r=>r.patientId).map(r=>r.patientId))]};return this.commit(this.tasks.map(t=>t.id===task.id?task:t))},
 patchRow(id,patch){return this.replaceTask({...this.active,records:this.active.records.map(r=>r.id===id?{...r,...patch}:r)})},
 search(){this.planTimeQuery=this.planTimeRange?[...this.planTimeRange]:[];this.page=1},reset(){this.planTimeRange=null;this.search()},
 taskDetailHref(t){return buildDetailHref('qualityTasks',t?.id)},
 patientResultHref(row){return buildDetailHref('patients',row?.patientId)},
 syncFromHash(){const route=parseHashRoute(window.location.hash);if(route.page!=='qualityTasks')return;if(!route.detailId){this.activeId=null;setDetailDocumentTitle('');return}const found=this.tasks.find(t=>String(t.id)===route.detailId);if(found){this.activeId=found.id;this.clearDetailFilters();setDetailDocumentTitle((found.name||'质控计划')+' · 计划明细')}},
 closeDetail(){this.activeId=null;setDetailDocumentTitle('');if(parseHashRoute(window.location.hash).detailId){window.location.hash='qualityTasks'}},
 openDetail(t){this.activeId=t.id;this.clearDetailFilters()},
 searchDetail(){
  this.detailQuery={keyword:this.detailKeyword.trim(),match:this.matchFilter,qc:this.qcFilter,dept:this.deptFilter,admissionRange:this.admissionRange?[...this.admissionRange]:null,dischargeRange:this.dischargeRange?[...this.dischargeRange]:null};
  this.detailPage=1;
  this.selected=[];
  this.$refs?.detailTable?.clearSelection();
 },
 clearDetailFilters(){this.detailKeyword='';this.matchFilter='';this.qcFilter='';this.deptFilter='';this.admissionRange=null;this.dischargeRange=null;this.searchDetail()},
 openTask(t){this.$emit('open-task',{...t,patientIds:t.records.filter(r=>r.status==='质控成功').map(r=>r.patientId).filter(Boolean)})},
 viewResult(row){this.$emit('view-result',row.patientId)},
 async readJson(file){if(!/\.json$/i.test(file.name))throw new Error('暂不支持该文件格式，请上传 JSON 结构化文件。');const value=JSON.parse(await file.text());const rows=Array.isArray(value)?value:(value.records||[value]);if(!rows.length)throw new Error('文件内没有病例记录');return rows},
 async parseCases(files,taskId,patients){
 const rows=[];for(const file of files){try{const parsed=await this.readJson(file);parsed.forEach((r,i)=>{if(!r.caseNo)throw new Error('缺少 caseNo（就诊号）');});parsed.forEach((r,i)=>rows.push(matchCase({id:taskId+'-'+rows.length,name:r.name||'',caseNo:String(r.caseNo),dept:r.dept||'',type:r.type||'',institutionCode:r.institutionCode||'',sourceFile:file.name,attempts:0,history:[]},patients)))}catch(e){rows.push({id:taskId+'-'+rows.length,name:file.name,caseNo:'',dept:'',matchState:'未匹配',status:'导入失败',reason:e.message,sourceFile:file.name,attempts:0,history:[]})}}return rows.filter((r,i)=>!r.caseNo||rows.findIndex(x=>x.caseNo===r.caseNo&&x.type===r.type&&x.institutionCode===r.institutionCode)===i)},
 async readSettlements(files){
 const added=[];for(const file of files){const rows=await this.readJson(file);for(const r of rows){if(!r.caseNo||!r.listNo||!r.fields||typeof r.fields!=='object'||Array.isArray(r.fields))throw new Error('清单需要 caseNo、listNo 和 fields 字段。');const existing=this.patients.find(p=>p.listNo===String(r.listNo)&&String(p.caseNo||p.id)===String(r.caseNo));added.push({...existing,id:existing?.id||'QC-IMPORT-'+encodeURIComponent(String(r.caseNo))+'-'+encodeURIComponent(String(r.listNo)),caseNo:String(r.caseNo),listNo:String(r.listNo),name:r.name||existing?.name||'未提供',sex:r.sex||existing?.sex||'',age:r.age??existing?.age??'',dept:r.dept||existing?.dept||'未提供',type:r.type||'住院',institutionCode:r.institutionCode||'',discharge:r.discharge||r.fields.discharge||taskTime().slice(0,10),fields:r.fields,issues:existing?.issues||[],qcStatus:existing?.qcStatus||'待质控',qcTime:existing?.qcTime||''})}}return added},
 async saveTask(payload){
 if(this.busy)return;this.busy=true;this.importError='';try{const files=await readQualityPlanArchive(payload.archive);payload={...payload,...files};const task=createQualityTask(payload),added=await this.readSettlements(payload.settlementFiles),pool=[...this.patients.filter(p=>!added.some(a=>a.id===p.id)),...added];task.records=await this.parseCases(payload.caseFiles,task.id,pool);task.patientIds=task.records.filter(r=>r.patientId).map(r=>r.patientId);if(this.commit([task,...this.tasks])){if(added.length)this.$emit('patients-update',added);this.importOpen=false;this.reset();this.openDetail(task);this.$message.success('计划已创建，请查看匹配明细')}}catch(e){this.importError=e.message}finally{this.busy=false}},
 showMatch(row){this.matchRow=row;this.chosenPatient='';this.matchOpen=true},
 confirmMatch(){const p=this.candidates.find(p=>p.id===this.chosenPatient);if(!p)return;if(this.patchRow(this.matchRow.id,{patientId:p.id,settlementNo:p.listNo,matchState:'已匹配',status:'待质控',reason:'',dept:p.dept,type:p.type})){this.matchOpen=false;this.$message.success('清单已匹配，可以开始质控')}},
 rematch(){const records=this.active.records.map(r=>['待补充清单','待确认'].includes(r.status)?matchCase(r,this.patients):r);this.replaceTask({...this.active,records});this.$message.success('已重新匹配，请查看匹配状态')},
 async supplement(event,kind){
 const files=[...event.target.files];event.target.value='';if(!files.length)return;this.busy=true;try{
 if(kind==='settlements'){const added=await this.readSettlements(files),pool=[...this.patients.filter(p=>!added.some(a=>a.id===p.id)),...added];const records=this.active.records.map(r=>['待补充清单','待确认'].includes(r.status)?matchCase(r,pool):r);if(this.replaceTask({...this.active,records,settlementFiles:[...(this.active.settlementFiles||[]),...files.map(f=>({name:f.name,size:f.size}))]})){this.$emit('patients-update',added);this.$message.success('清单已补充并重新匹配')}}
 else{const added=await this.parseCases(files,this.active.id+'-supp-'+Date.now(),this.patients);if(added.some(r=>r.status==='导入失败'))throw new Error(added.find(r=>r.status==='导入失败').reason);const successfulFiles=new Set(files.map(f=>f.name));const records=this.active.records.filter(r=>!(r.status==='导入失败'&&successfulFiles.has(r.sourceFile)));for(const row of added){const index=records.findIndex(r=>r.caseNo===row.caseNo&&r.type===row.type);if(index<0)records.push(row);else if(records[index].status==='导入失败')records.splice(index,1,row)}this.replaceTask({...this.active,records});this.$message.success('病例已补充并匹配；同一就诊记录不会重复添加')}
 }catch(e){this.$message.error(e.message)}finally{this.busy=false}},
 async run(mode,row){
 if(this.busy||!this.active)return;
 const eligible=this.active.records.filter(r=>r.matchState==='已匹配'&&(mode==='pending'?r.status==='待质控':retryable(r))&&(!row||r.id===row.id)&&(mode!=='selected'||this.selected.some(s=>s.id===r.id)));
 if(!eligible.length){this.$message.info('没有符合条件的病例');return}this.busy=true;
 try{for(const item of eligible){
 if(!this.patchRow(item.id,{status:'质控中',reason:''}))break;
 await new Promise(resolve=>setTimeout(resolve,this.active.demo?450:0));
 let result;
 if(this.disposed){result={status:'质控失败',reason:'离开页面后执行中断，请重新质控。'}}
 else{try{const p=this.patients.find(p=>p.id===item.patientId);if(!p)throw new Error('对应清单已不存在，请重新匹配。');
 if(this.active.demo)result={status:'质控成功',reason:'',issues:(p.issues||[]).length};
 else{const patient=JSON.parse(JSON.stringify(p));const coverage=runConfiguredRules(patient,this.rules,this.elements);result={status:coverage.executed&&coverage.skipped===0?'质控成功':'质控不完整',reason:coverage.skipped?'有 '+coverage.skipped+' 条规则未执行：'+coverage.skipReasons.join('；'):coverage.executed?'':'没有可执行的质控规则。',issues:patient.issues.length};patient.qcStatus=result.status==='质控成功'?'已质控':result.status;patient.qcTime=taskTime();patient.qcCoverage=coverage;this.$emit('patients-update',[patient])}
 }catch(e){result={status:'质控失败',reason:e.message,issues:null}}}
 if(!this.patchRow(item.id,finishAttempt(item,result)))break;if(this.disposed)break;
 }if(!this.disposed)this.$message.success('本次执行已结束，请查看成功和失败明细');this.selected=[];
 }finally{this.busy=false}
 },
 demoAgain(){const task=createWorkflowDemo(this.patients);task.id+='-'+Date.now();task.records=task.records.map((r,i)=>({...r,id:task.id+'-'+i}));if(this.commit([task,...this.tasks])){this.reset();this.openDetail(task)}}
 },template
};
