import {populateSettlementDemo} from './settlement-demo.js';
import {loadQualityTasks,QUALITY_TASK_KEY} from './quality-tasks-model.js';
export function addMonthlyQualityDemo(patients,fields,rules,today,storage=localStorage){
 const month=today.slice(0,7),marker='qc-monthly-demo-v1:'+month;
 if(storage.getItem(marker))return patients;
 const specs=[['心血管内科',18,3],['骨科',21,2],['神经内科',23,4],['普通外科',19,1],['呼吸内科',22,2],['妇科',17,1]];
 const issueIds=['QC10391','QC10234','QC10226','QC10228','QC10018'];
 const added=[];const dayMax=Number(today.slice(8,10));
 specs.forEach(([dept,total,failed],d)=>{for(let j=0;j<total;j++){
 const id='QC-DEMO-'+month.replace('-','')+'-'+d+'-'+j;if(patients.some(p=>p.id===id))continue;
 const day=String(1+(j*3+d)%dayMax).padStart(2,'0'),date=month+'-'+day;
 const issues=j<failed?[issueIds[(j+d)%5],...(j%2===0?[issueIds[(j+d+1)%5]]:[])].map(ruleId=>rules.find(r=>r.id===ruleId)).filter(Boolean).map(r=>({ruleId:r.id,name:r.name,field:r.field,level:r.level,category:r.category,status:'待处理',note:'',demo:true})):[];
 const p={id,name:['张','李','王','陈','刘','赵'][d]+'某'+String(j+1).padStart(2,'0'),sex:d===5?'女':j%2?'女':'男',age:28+(j*7+d*3)%52,dept,type:'住院',discharge:date,listNo:'DEMO'+month.replace('-','')+d+String(j).padStart(3,'0'),caseNo:id,qcTime:date+' 15:'+String(j%60).padStart(2,'0')+':00',qcStatus:'已质控',reviewed:!issues.length,returned:false,demo:true,fields:{admission:month+'-01',discharge:date,leave:'医嘱离院',hospital:'不适用',fee:String(3800+j*317+d*560),pay:String(760+j*63),id:'******************'},issues};
 added.push(populateSettlementDemo(p,fields,patients.length+added.length));
 }});
 const next=[...patients,...added],tasks=loadQualityTasks(patients,storage),taskId='QC-DEMO-TASK-'+month;
 try{storage.setItem('qc-patients',JSON.stringify(next));if(added.length&&!tasks.some(t=>t.id===taskId))storage.setItem(QUALITY_TASK_KEY,JSON.stringify([...tasks,{id:taskId,name:month+'月清单质控计划',time:today+' 09:00',patientIds:added.map(p=>p.id),caseFiles:[],settlementFiles:[],demo:true}]));storage.setItem(marker,'1')}catch{}
 return next;
}
