export const settlementTypes=['住院','日间手术','门诊慢特病'];
export const qcNow=()=>new Date().toLocaleString('sv-SE',{timeZone:'Asia/Shanghai'});
export function preparePatients(records,defaults){
 const all=JSON.parse(JSON.stringify(records));
 // Keep existing records and their review history; add two separate demonstration cases.
 for(const [i,type] of ['日间手术','门诊慢特病'].entries()){
  const id='DEMO2026'+(90001+i);
  if(!all.some(p=>p.id===id)){
   const p=JSON.parse(JSON.stringify(defaults[i+1]));
   Object.assign(p,{id,name:['赵静','陈华'][i],type,caseNo:'BA20269000'+(i+1),listNo:'26990000'+(i+1),qcTime:'2026-10-16 10:30:00',issues:[],reviewed:true,returned:false});
   if(type==='日间手术'){p.fields.days='1';p.fields.leave='医嘱离院';p.fields.hospital='';p.fields.surgery='模拟日间手术';p.fields.admission=p.discharge;p.fields.discharge=p.discharge}
   if(type==='门诊慢特病'){p.fields['门诊慢特病诊疗信息:就诊日期']=p.discharge;p.fields['门诊慢特病诊疗信息:诊断科别']=p.dept;p.fields['门诊慢特病诊疗信息:病种名称']='模拟门诊慢特病';p.fields['门诊慢特病诊疗信息:病种代码']='待核定'}
   all.unshift(p);
  }
 }
 return all.map((p,i)=>{
  p.type=p.type||'住院';p.listNo=p.fields['基本信息:清单流水号']||p.listNo||'26'+String(i+1).padStart(7,'0');
  p.caseNo=p.fields['基本信息:病案号']||p.caseNo||'BA2026'+String(i+1).padStart(5,'0');
  p.qcTime=p.qcTime||'2026-10-16 09:'+String(i%60).padStart(2,'0')+':00';
  p.fields['基本信息:清单流水号']=p.listNo;p.fields['基本信息:病案号']=p.caseNo;
  return p;
 });
}
export function admissionDate(p){return String(p.fields?.admission||p.fields?.['住院诊疗信息:入院时间']||'').slice(0,10)}
export function dischargeDate(p){return String(p.discharge||p.fields?.discharge||p.fields?.['住院诊疗信息:出院时间']||'').slice(0,10)}
export function matchesPatient(p,f,state){const day=(p.qcTime||'').slice(0,10),adm=admissionDate(p),dis=dischargeDate(p);return (!f.keyword||(p.name+p.caseNo+p.listNo+(p.taskName||p.planName||'')).includes(f.keyword))&&(!f.type||p.type===f.type)&&(!f.dept||p.dept===f.dept)&&(!f.state||state===f.state)&&(!f.start||day>=f.start)&&(!f.end||day<=f.end)&&(!f.admissionStart||adm>=f.admissionStart)&&(!f.admissionEnd||adm<=f.admissionEnd)&&(!f.dischargeStart||dis>=f.dischargeStart)&&(!f.dischargeEnd||dis<=f.dischargeEnd)}
