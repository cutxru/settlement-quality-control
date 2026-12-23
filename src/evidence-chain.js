const docDefinitions={
 cost:[['charges','费用明细'],['standard','支付标准']],days:[['stay','入出院记录']],icu:[['icu','ICU护理记录']],high:[['grouping','DRG/DIP分组结果']],drug:[['drugs','药品使用明细']],material:[['materials','耗材使用明细']],tech:[['operation','手术及操作记录']],critical:[['clinical','病情摘要']],multidisciplinary:[['mdt','多学科会诊记录']]
};
const formatMoney=n=>Number(n||0).toLocaleString('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:2});
const yuan=n=>'¥ '+formatMoney(n);
function sampleRows(key,c){
 const date=c.discharge||'未提供';
 if(key==='charges')return [['费用统计范围','本次就诊'],['费用合计',yuan(c.cost)],['核对字段','病例总费用']];
 if(key==='standard')return [['分组方案',c.type],['组编码',c.group],['组名称',c.groupName||'未提供'],['支付标准',yuan(c.standard)]];
 if(key==='stay')return [['出院日期',date],['实际住院天数',c.days+' 天']];
 if(key==='icu')return [['本次ICU累计天数',c.icu+' 天'],['统计范围','本次住院']];
 if(key==='grouping')return [['分组方案',c.type],['组编码',c.group],['组名称',c.groupName||'未提供'],['高倍率病例标识',c.highMultipleCase?'是':'否']];
 if(key==='drugs')return [['创新药品标识',c.drug?'是':'否'],['示例药品','示例创新药品A（模拟）'],['使用日期',date]];
 if(key==='materials')return [['创新耗材标识',c.material?'是':'否'],['示例耗材','示例创新耗材A（模拟）'],['使用日期',date]];
 if(key==='operation')return [['新技术／新术式标识',c.tech?'是':'否'],['示例项目','示例新术式A（模拟）'],['操作日期',date]];
 if(key==='clinical')return [['主要诊断',c.diagnosis],['疑难危重标识',c.critical?'是':'否'],['病情摘要','模拟摘要：病情复杂，需要结合完整诊疗记录核查。']];
 return [['多学科联合诊疗标识',c.multidisciplinary?'是':'否'],['示例参与科室',c.dept+'、重症医学科（模拟）'],['会诊日期',date]];
}
const sourceFields={cost:'病例数据：总费用、支付标准',days:'病例数据：实际住院天数',icu:'病例数据：ICU天数',high:'分组结果：高倍率病例标识',drug:'病例数据：创新药品标识',material:'病例数据：创新耗材标识',tech:'病例数据：新技术／新术式标识',critical:'病例数据：疑难危重标识',multidisciplinary:'病例数据：多学科联合诊疗标识'};
export function evidenceJudgment(c,h,settings){
 if(h.key==='cost'){
  const cost=Number(c.cost),standard=Number(c.standard),threshold=Number(settings.costMultiple);
  if(Number.isFinite(cost)&&standard>0&&Number.isFinite(standard)&&Number.isFinite(threshold)){
   const ratio=cost/standard,matched=ratio>=threshold;
   return `总费用 ${yuan(cost)} ÷ 支付标准 ${yuan(standard)} = ${ratio.toFixed(2)} 倍，${matched?'≥':'<'} ${threshold} 倍，${matched?'满足':'不满足'}高费用筛选条件。`;
  }
 }
 if(h.key==='days'||h.key==='icu'){
  const actual=Number(h.key==='days'?c.days:c.icu),threshold=Number(h.key==='days'?settings.daysMinimum:settings.icuDays);
  if(Number.isFinite(actual)&&Number.isFinite(threshold)){
   const name=h.key==='days'?'实际住院天数':'ICU累计天数',difference=actual-threshold;
   return `${name} ${actual} 天，${difference>=0?'≥':'<'} ${threshold} 天，${difference>0?'超出阈值 '+difference+' 天':difference===0?'达到筛选阈值':'低于阈值 '+Math.abs(difference)+' 天'}，${difference>=0?'满足':'不满足'}筛选条件。`;
  }
 }
 const flags={high:['highMultipleCase','分组结果中的高倍率病例标识','高倍率病例'],drug:['drug','创新药品标识','存在创新药品'],material:['material','创新耗材标识','存在创新耗材'],tech:['tech','新技术／新术式标识','存在新技术／新术式'],critical:['critical','疑难危重标识','疑难危重病例'],multidisciplinary:['multidisciplinary','多学科联合诊疗标识','存在多学科联合诊疗']};
 const flag=flags[h.key];
 if(flag){const enabled=Boolean(c[flag[0]]);return `${flag[1]}为“${enabled?'是':'否'}”，${enabled?'满足':'不满足'}“${flag[2]}”筛选条件。`}
 return h.detail||'';
}
export function buildEvidenceChain(c,settings){
 const simulated=c.origin==='demo',ready=(c.analysisStatus||'已完成')==='已完成',materials=new Map();
 const evidence=(ready?c.hits||[]:[]).map((h,index)=>{const refs=(docDefinitions[h.key]||[]).map(([key,title])=>{const id=c.id+':'+key;if(!materials.has(id))materials.set(id,{id,key,title,status:simulated?'模拟材料':'待补充',rows:simulated?sampleRows(key,c):[]});return id});return {...h,detail:evidenceJudgment(c,h,settings),no:index+1,source:sourceFields[h.key]||'病例数据',refs,conclusion:'命中“'+h.label+'”候选条件'};});
 if(ready&&c.manual){const id=c.id+':manual';materials.set(id,{id,key:'manual',title:'人工加入说明',status:'已记录',rows:[['加入原因',c.manualReason||'未填写'],['记录来源','本机人工操作记录']]});evidence.push({key:'manual',no:evidence.length+1,label:'手工加入候选',actual:'人工纳入',threshold:'人工补充筛选',source:'人工加入记录',detail:c.manualReason||'未填写加入原因',conclusion:'按人工说明纳入候选',refs:[id]})}
 let conclusion=!ready?'该病例'+c.analysisStatus+'，暂未形成推荐证据。':c.matched?'符合当前候选筛选组合，建议纳入特例候选核查。':c.manual?'由人工补充纳入候选，需结合加入原因核查。':'当前未满足候选筛选组合，按历史评估记录保留。';
 return {patient:JSON.parse(JSON.stringify(c)),evidence,materials:[...materials.values()],combination:settings.combine==='any'?'满足任一条件':'至少命中 '+settings.minimum+' 项条件',conclusion,simulated,ready};
}
export const evidenceMixin={data(){return {evidenceOpen:false,evidenceChain:null,evidenceMaterial:null}},methods:{openEvidence(c){this.evidenceChain=buildEvidenceChain(c,{...this.settings});this.evidenceMaterial=null;this.evidenceOpen=true},materialById(id){return this.evidenceChain?.materials.find(m=>m.id===id)},previewEvidenceMaterial(id){const m=this.materialById(id);if(m&&m.status!=='待补充')this.evidenceMaterial=m}}};
export const evidenceTemplate=`
<van-popup v-model="evidenceOpen" position="center" class="edit-modal candidate-evidence-modal" closeable :close-on-click-overlay="false" role="dialog" aria-modal="true" aria-label="推荐证据链" @keydown.esc.native="evidenceOpen=false"><div class="drawer-title">推荐证据链</div><div v-if="evidenceChain" class="candidate-evidence-body"><div class="evidence-patient-header"><div><strong>{{evidenceChain.patient.name}}</strong><span>病案号：{{evidenceChain.patient.caseNo||'—'}}</span><span>{{evidenceChain.patient.dept}}</span></div></div><div class="evidence-case-summary"><div><label>主要诊断</label><span>{{evidenceChain.patient.diagnosis}}</span></div><div><label>分组</label><span>{{evidenceChain.patient.type}} · {{evidenceChain.patient.group}}</span></div><div><label>住院天数</label><span>{{evidenceChain.patient.days}} 天</span></div><div><label>总费用</label><span>¥ {{money(evidenceChain.patient.cost)}}</span></div></div><div class="evidence-decision"><strong>{{evidenceChain.conclusion}}</strong><p>自动命中 {{evidenceChain.patient.hits.length}} 项 · {{evidenceChain.combination}}<span v-if="evidenceChain.patient.manual"> · 含人工加入说明</span></p></div><div class="evidence-list-heading"><h3>推荐依据 <span>{{evidenceChain.patient.hits.length}} 项命中</span></h3></div><div class="evidence-hit-tags" v-if="evidenceChain.patient.hits.length"><span v-for="h in evidenceChain.patient.hits" :key="h.key"><van-icon name="success"/>{{h.label}}</span></div><div class="evidence-adaptive-list"><article class="evidence-compact-item" v-for="e in evidenceChain.evidence" :key="e.key"><div class="evidence-row-header"><span class="evidence-step">{{e.no}}</span><span class="evidence-row-content"><span class="evidence-row-title"><strong>{{e.label}}</strong><span class="tag" :class="e.key==='manual'?'lightblue':'green'">{{e.key==='manual'?'人工加入':'已命中'}}</span></span><span class="evidence-rule-comparison"><span>病例数据 <b>{{e.actual}}</b></span><span>筛选条件 <b>{{e.threshold}}</b></span></span></span></div><div class="evidence-row-detail"><p><span>判断依据</span>{{e.detail}}</p><p><span>数据来源</span>{{e.source}}</p></div></article></div><div v-if="!evidenceChain.evidence.length" class="empty">暂无可展示的推荐证据</div><p class="evidence-chain-note">候选推荐供院内核查使用，不代表已具备申报资格。</p></div><div class="drawer-footer"><van-button size="small" @click="evidenceOpen=false">关闭</van-button></div></van-popup>

`;
