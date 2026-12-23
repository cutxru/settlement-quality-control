import JSZip from 'jszip';
import SettlementImport from './settlement-import.js';
import {enrichDemoRows} from './suspicion-demo-enrichment.js';
import {taskStatus as getTaskStatus,canOpenTaskResults} from './suspicion-task-status.js';
import {initialRows} from './suspicion-review.js';
import './suspicion-tasks.css';
import taskTemplate from './suspicion-tasks.html?raw';
import SuspicionRulePicker from './suspicion-rule-picker.js';
function read(key,fallback){try{const v=JSON.parse(localStorage.getItem(key));return Array.isArray(v)?v:fallback}catch{return fallback}}
const seedTasks=[{id:'DEMO-T001',name:'住院费用疑点核查',type:'离线',time:'2026-11-16 09:30',importStatus:'已导入'},{id:'DEMO-T002',name:'门诊费用疑点核查',type:'离线',time:'2026-11-16 10:15',auditStatus:'已完成'}];
function loadTasks(){const tasks=read('suspicion-tasks-v1',seedTasks);const next=tasks.map(t=>t.id==='DEMO-T002'&&t.auditStatus!=='已完成'?{...t,auditStatus:'已完成'}:t);if(next.some((t,i)=>t!==tasks[i])){try{localStorage.setItem('suspicion-tasks-v1',JSON.stringify(next))}catch{}}return next}
export default {
 components:{SuspicionRulePicker,SettlementImport},
 data(){let ruleSelections={};try{ruleSelections=JSON.parse(localStorage.getItem('suspicion-task-rule-selections-v1'))||{}}catch{}return {ruleTask:null,ruleSelections,tasks:loadTasks(),records:enrichDemoRows(read('suspicion-review-v1',initialRows()),initialRows()),keyword:'',query:'',page:1,size:10,importOpen:false,error:'',busy:false}},
 computed:{filtered(){return this.tasks.filter(t=>t.name.includes(this.query))},rows(){return this.filtered.slice((this.page-1)*this.size,this.page*this.size)},pages(){return Math.max(1,Math.ceil(this.filtered.length/this.size))}},
 methods:{taskProgress(task){const records=this.recordsForTask(task),total=records.length,done=records.filter(r=>r.status==='已审核').length;return {done,total,percentage:total?Math.round(done/total*100):0}},taskStatus(task){return getTaskStatus(task,this.recordsForTask(task))},canOpenResults(task){return canOpenTaskResults(task,this.recordsForTask(task))},recordsForTask(task){if(task.metadataOnly)return this.records.filter(r=>r.taskId===task.id);return this.records.filter(r=>r.taskId?r.taskId===task.id:r.task===task.name)},money(n){if(n==null)return '—';return Number(n).toLocaleString('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:2})},stats(task){if(task.metadataOnly)return {cases:'—',checkedCases:'—',count:'—',amount:null,ok:'—',okAmount:null,status:this.taskStatus(task)};const rs=this.recordsForTask(task),ok=rs.filter(r=>r.status==='已审核'&&r.result==='合规');return {cases:new Set(rs.map(r=>r.visit)).size,checkedCases:new Set(rs.filter(r=>r.status==='已审核').map(r=>r.visit)).size,count:rs.length,amount:rs.reduce((n,r)=>n+r.amount,0),ok:ok.length,okAmount:ok.reduce((n,r)=>n+r.amount,0),status:this.taskStatus(task)}},search(){this.query=this.keyword.trim();this.page=1},reset(){this.keyword='';this.search()},openImport(){this.error='';this.importOpen=true},saveState(){localStorage.setItem('suspicion-tasks-v1',JSON.stringify(this.tasks));localStorage.setItem('suspicion-review-v1',JSON.stringify(this.records))},openTask(t,action){if(action==='list'&&!this.canOpenResults(t))return;if(action==='rules'){this.ruleTask=t;return}this.$emit('navigate-task',{task:t.name,taskId:t.id,action})},saveTaskRules(keys){this.$set(this.ruleSelections,this.ruleTask.id,[...keys]);localStorage.setItem('suspicion-task-rule-selections-v1',JSON.stringify(this.ruleSelections));this.ruleTask=null;this.$toast.success('已保存规则配置')},async remove(t){try{await this.$dialog.confirm({title:'删除计划',message:'删除“'+t.name+'”及其本地疑点数据？'});this.tasks=this.tasks.filter(r=>r.id!==t.id);const owned=new Set(this.recordsForTask(t).map(r=>r.id));this.records=this.records.filter(r=>!owned.has(r.id));this.saveState();this.page=Math.min(this.page,this.pages)}catch{}},
 async createPlan({taskName,archive}){
   if(this.busy)return;
   this.error='';
   this.busy=true;
   try{
     let zip;
     try{
       zip=await JSZip.loadAsync(await archive.arrayBuffer());
     }catch{
       this.error='无法读取压缩包，请检查文件后重新上传';
       return;
     }
     if(!Object.values(zip.files).some(entry=>!entry.dir&&!entry.name.startsWith('__MACOSX/')&&entry.name!=='.DS_Store')){
       this.error='压缩包内没有可导入的文件';
       return;
     }
     const task={
       id:'TASK-'+Date.now()+'-'+Math.random().toString(36).slice(2,8),
       name:taskName,
       type:'离线',
       metadataOnly:true,
       importStatus:'已导入',
       auditStatus:'未开始',
       time:new Date().toLocaleString('sv-SE',{timeZone:'Asia/Shanghai'}).slice(0,16),
       file:archive.name,
       archive:{name:archive.name,size:archive.size,lastModified:archive.lastModified}
     };
     const nextTasks=[task,...this.tasks];
     localStorage.setItem('suspicion-tasks-v1',JSON.stringify(nextTasks));
     this.tasks=nextTasks;
     this.reset();
     this.importOpen=false;
     this.$toast.success('计划已创建');
   }catch{
     this.error='计划保存失败，请重试';
   }finally{
     this.busy=false;
   }
 }},
 template:taskTemplate
};
