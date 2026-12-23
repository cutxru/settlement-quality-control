import template from './settlement-qc-detail.html?raw';
import './settlement-qc-detail.css';
import {issuePresentation} from './issue-presentation.js';

// 字段键、分区口径与现有「清单质控详情页」(settlement-sheet.js) 保持一致
const aliases={'基本信息:性别':'sex','基本信息:年龄（岁）':'age','基本信息:病案号':'idnum','住院诊疗信息:入院途径':'route'};
const cell=(label,key)=>({label,key});
const inpatientIntro=new Set(['住院医疗类型','入院途径','治疗类别','入院时间','入院科别','转科科别','出院时间','出院科别','实际住院天数','门（急）诊诊断']);
const diagnosisKeys=new Set(['住院诊疗信息:入院病情','住院诊疗信息:诊断代码计数','diagnosis','住院诊疗信息:其他诊断','住院诊疗信息:主病','住院诊疗信息:主症']);
const operationKeys=new Set(['surgery','住院诊疗信息:主要手术及操作','住院诊疗信息:其他手术及操作','住院诊疗信息:麻醉方式','住院诊疗信息:术者医师姓名','住院诊疗信息:术者医师代码','住院诊疗信息:麻醉医师姓名','住院诊疗信息:麻醉医师代码','住院诊疗信息:手术及操作代码计数']);
const icuKeys=new Set(['住院诊疗信息:重症监护病房类型','住院诊疗信息:进重症监护室时间','住院诊疗信息:出重症监护室时间','住院诊疗信息:合计（_时_分）']);
const feeTypes=['床位费','诊察费','检查费','化验费','治疗费','手术费','护理费','卫生材料费','西药费','中药饮片费','中成药费','一般诊疗费','挂号费','其他费'];
const feeColumns=['总额','甲类','乙类','自费','其他'];
const deductWeight={'严重':10,'一般':4,'提示':2};
const shortLabels={basic:'基本信息',inpatient:'住院',diagnosis:'诊断',operation:'手术',icu:'重症',other:'其他',outpatient:'门诊',financial:'收费',fees:'费用'};
const docTypes=[
 {key:'settlement',name:'医保结算清单',ready:true},
 {key:'caseHome',name:'病案首页'},
 {key:'admission',name:'入院记录'},
 {key:'consultation',name:'会诊记录'},
 {key:'surgery',name:'手术记录'},
 {key:'infection',name:'院感记录'},
 {key:'orders',name:'医嘱记录'},
 {key:'examination',name:'检查记录'},
 {key:'handover',name:'交接班记录'},
 {key:'nursing',name:'护理记录'},
 {key:'progress',name:'病程记录'}
];
const fallbackNames={name:'姓名',sex:'性别',age:'年龄（岁）',code:'主要诊断代码',diagnosis:'主要诊断',otherDiagnosis:'其他诊断',surgery:'手术及操作',fee:'金额合计',pay:'个人支付',hospital:'拟接收医疗机构',leave:'离院方式',days:'实际住院天数',route:'入院途径',discharge:'出院时间',admission:'入院时间',dept:'出院科别',id:'患者证件号码',birth:'出生日期',weight:'新生儿出生体重（g）',insurance:'医保类型',idnum:'病案号'};

export default {
 name:'SettlementQcDetail',
 props:{
  patients:{type:Array,default:()=>[]},
  fields:{type:Array,default:()=>[]},
  rules:{type:Array,default:()=>[]},
  initialPatientId:{type:String,default:''}
 },
 data(){return {
  currentId:this.initialPatientId||'',
  activeDoc:'settlement',
  activeSection:'basic',
  activeField:'',
  activeIssueId:'',
  expandedId:'',
  levelFilter:'',
  showRuleExplain:false,
  showHelp:false,
  navOpen:true
 }},
 watch:{
  initialPatientId(v){if(v&&v!==this.currentId){this.currentId=v;this.resetFocus()}},
  currentId(){this.resetFocus()}
 },
 computed:{
  docNav(){return docTypes.map(d=>({...d,badge:d.ready?this.openIssues.length:0}))},
  activeDocName(){const d=docTypes.find(x=>x.key===this.activeDoc);return d?d.name:'医保结算清单'},
  patient(){
   const list=this.patients||[];
   return list.find(p=>p.id===this.currentId)||list.find(p=>(p.issues||[]).length>0)||list[0]||null;
  },
  issues(){return this.patient?(this.patient.issues||[]):[]},
  openIssues(){return this.issues.filter(i=>!['已忽略','复核通过'].includes(i.status))},
  score(){const d=this.openIssues.reduce((n,i)=>n+(deductWeight[i.level]||2),0);return Math.max(0,100-d).toFixed(1)},
  defectTotal(){return this.issues.length},
  severeCount(){return this.openIssues.filter(i=>i.level==='严重').length},
  riskLevel(){return this.severeCount>=2?'高风险':(this.severeCount>=1||this.openIssues.length>=3)?'中风险':'低风险'},
  riskClass(){return this.riskLevel==='高风险'?'high':this.riskLevel==='中风险'?'medium':'low'},
  levelOptions(){
   return [{label:'全部',value:'',count:this.issues.length},...['严重','一般','提示'].map(level=>({label:level,value:level,count:this.issues.filter(i=>i.level===level).length}))];
  },
  filteredIssues(){return this.issues.filter(i=>!this.levelFilter||i.level===this.levelFilter)},
  isOutpatient(){return !!(this.patient&&this.patient.type==='门诊慢特病')},
  rulesById(){const map={};for(const r of this.rules||[])map[r.id]=r;return map},
  patientStrip(){
   const p=this.patient;if(!p)return[];
   return [
    ['清单流水号',this.display('基本信息:清单流水号')],
    ['病案号',p.caseNo||p.id||'—'],
    ['入院时间',this.display('admission')],
    ['姓名',p.name||'—'],
    ['性别',p.sex||'—'],
    ['年龄',(p.age===''||p.age==null)?'—':p.age+'岁'],
    ['医疗类型',p.type||'住院'],
    ['质控状态',p.qcStatus||'已质控']
   ];
  },
  sections(){
   const p=this.patient;if(!p)return[];
   const all=this.fields||[];
   const map=f=>({name:f.name,key:aliases[f.key]||f.key});
   const basic=all.filter(f=>f.module==='基本信息').map(map);
   const intro=all.filter(f=>f.module==='住院诊疗信息'&&inpatientIntro.has(f.name)).map(map);
   const others=all.filter(f=>f.module==='住院诊疗信息'&&!inpatientIntro.has(f.name)&&!diagnosisKeys.has(f.key)&&!operationKeys.has(f.key)&&!icuKeys.has(f.key)).map(map);
   const outpatient=all.filter(f=>f.module==='门诊慢特病诊疗信息').map(map);
   const feeDetailKeys=new Set(feeTypes.flatMap(t=>feeColumns.map(c=>this.feeKey(t,c))));
   const financial=all.filter(f=>f.module==='医疗收费信息'&&!feeDetailKeys.has(f.key)).map(map);
   const diagnosisRows=[
    {label:'主要诊断',cells:[cell('主要诊断','diagnosis'),cell('主要诊断代码','code'),cell('主要诊断入院病情','住院诊疗信息:入院病情'),cell('主病','住院诊疗信息:主病'),cell('主病代码','tcmMainCode'),cell('主病入院病情','tcmMainAdmission')]},
    {label:'其他诊断 1',cells:[cell('其他诊断 1','otherDiagnosis'),cell('其他诊断编码 1','otherCode'),cell('其他诊断入院病情 1','otherAdmission'),cell('主症','住院诊疗信息:主症'),cell('主症代码','tcmSyndromeCode'),cell('主症入院病情','tcmSyndromeAdmission')]},
    {label:'其他诊断 2',cells:[cell('其他诊断 2','otherDiagnosis2'),cell('其他诊断编码 2','otherCode2'),cell('其他诊断入院病情 2','otherAdmission2'),cell('其他中医诊断 2','tcmDiagnosis2'),cell('其他中医诊断代码 2','tcmCode2'),cell('其他中医诊断入院病情 2','tcmAdmission2')]},
    {label:'其他诊断 3',cells:[cell('其他诊断 3','otherDiagnosis3'),cell('其他诊断编码 3','otherCode3'),cell('其他诊断入院病情 3','otherAdmission3'),cell('其他中医诊断 3','tcmDiagnosis3'),cell('其他中医诊断代码 3','tcmCode3'),cell('其他中医诊断入院病情 3','tcmAdmission3')]}
   ];
   const operationRows=[1,2,3].map(index=>{
    const suffix=index===1?'':index;
    return {label:index===1?'主要手术及操作':'其他手术及操作 '+(index-1),cells:[
     cell('手术及操作名称 '+index,'surgery'+suffix),cell('手术及操作代码 '+index,'surgeryCode'+suffix),cell('手术及操作日期 '+index,'surgeryDate'+suffix),
     cell('麻醉方式 '+index,index===1?'住院诊疗信息:麻醉方式':'anesthesia'+suffix),
     cell('术者医师姓名 '+index,index===1?'住院诊疗信息:术者医师姓名':'surgeon'+suffix),
     cell('术者医师代码 '+index,index===1?'住院诊疗信息:术者医师代码':'surgeonCode'+suffix),
     cell('麻醉医师姓名 '+index,index===1?'住院诊疗信息:麻醉医师姓名':'anesthetist'+suffix),
     cell('麻醉医师代码 '+index,index===1?'住院诊疗信息:麻醉医师代码':'anesthetistCode'+suffix)
    ]};
   });
   const icuCells=[cell('重症监护病房类型','住院诊疗信息:重症监护病房类型'),cell('进重症监护室时间','住院诊疗信息:进重症监护室时间'),cell('出重症监护室时间','住院诊疗信息:出重症监护室时间'),cell('合计（小时）','住院诊疗信息:合计（_时_分）')];
   const costRows=feeTypes.map(t=>({label:t,cells:feeColumns.map(c=>cell(t+'（'+c+'）',this.feeKey(t,c)))}));
   const keysOf=(rows,extra)=>new Set([...(rows||[]).map(x=>x.key),...(extra||[])]);
   const tableKeys=(rows,extra)=>new Set([...(rows||[]).flatMap(r=>r.cells.map(c=>c.key)),...(extra||[])]);
   const out=[
    {key:'basic',title:'基本信息',short:shortLabels.basic,kind:'fields',rows:basic,keys:keysOf(basic,['name','sex','age']),count:basic.length}
   ];
   if(this.isOutpatient){
    const outpatientCells=[
     cell('诊断名称','门诊慢特病诊疗信息:病种名称'),cell('诊断代码','门诊慢特病诊疗信息:病种代码'),
     cell('手术及操作名称','门诊慢特病诊疗信息:手术及操作名称'),cell('手术及操作代码','门诊慢特病诊疗信息:手术及操作代码')
    ];
    const recordRows=[1,2,3].map(function(n){
     return {label:'记录 '+n,cells:outpatientCells.map(c=>cell(c.label,n===1?c.key:c.key+n))};
    });
    out.push({key:'outpatient',title:'门诊慢特病诊疗信息',short:shortLabels.outpatient,kind:'fields',rows:outpatient,recordRows,keys:tableKeys(recordRows,outpatient.map(x=>x.key)),count:outpatient.length+recordRows.length});
   }else{
    out.push({key:'inpatient',title:'住院诊疗信息',short:shortLabels.inpatient,kind:'fields',rows:intro,keys:keysOf(intro,['admission','discharge','dept','days','route']),count:intro.length});
    out.push({key:'diagnosis',title:'诊断信息',short:shortLabels.diagnosis,kind:'table',columns:['诊断类别','出院西医诊断','疾病代码','入院病情','出院中医诊断','疾病代码','入院病情'],rows:diagnosisRows,footer:[cell('诊断代码计数','住院诊疗信息:诊断代码计数')],keys:tableKeys(diagnosisRows,['住院诊疗信息:诊断代码计数','diagnosis','code']),count:diagnosisRows.length});
    out.push({key:'operation',title:'手术及操作',short:shortLabels.operation,kind:'table',columns:['类别','手术及操作名称','手术及操作代码','日期','麻醉方式','术者医师姓名','术者医师代码','麻醉医师姓名','麻醉医师代码'],rows:operationRows,footer:[cell('手术及操作代码计数','住院诊疗信息:手术及操作代码计数')],keys:tableKeys(operationRows,['住院诊疗信息:手术及操作代码计数','surgery']),count:operationRows.length});
    out.push({key:'icu',title:'重症监护信息',short:shortLabels.icu,kind:'simpletable',columns:icuCells.map(c=>c.label),rows:[{label:'重症监护',cells:icuCells}],keys:tableKeys([{cells:icuCells}]),count:1});
    out.push({key:'other',title:'其他住院诊疗信息',short:shortLabels.other,kind:'fields',rows:others,keys:keysOf(others,['hospital','leave']),count:others.length});
   }
   out.push({key:'financial',title:'医疗收费信息',short:shortLabels.financial,kind:'fields',rows:financial,keys:keysOf(financial,['fee','pay']),count:financial.length});
   out.push({key:'fees',title:'费用明细',short:shortLabels.fees,kind:'cost',columns:['费用类别','金额合计','甲类','乙类','自费','其他'],rows:costRows,keys:tableKeys(costRows),count:costRows.length});
   return out;
  },
  ruleExplainList(){return this.issues.map(i=>({id:i.ruleId,name:i.name,level:i.level,basis:this.ruleBasis(i),category:i.category||'—'}))}
 },
 methods:{
  selectDoc(doc){this.activeDoc=doc.key},
  resetFocus(){
   this.activeField='';this.activeIssueId='';this.levelFilter='';this.showRuleExplain=false;
   this.activeSection=this.sections.length?this.sections[0].key:'basic';
   this.$nextTick(()=>{this.expandedId=this.filteredIssues.length?this.issueKey(this.filteredIssues[0],0):''});
  },
  value(key){
   const p=this.patient;if(!p)return'';
   const f=p.fields||{};
   if(['name','sex','age','dept'].includes(key))return p[key]==null?'':p[key];
   if(key==='idnum')return p.caseNo||p.id||'';
   if(key==='基本信息:清单流水号')return p.listNo||f[key]||'';
   if(key==='住院诊疗信息:住院医疗类型')return p.type||'住院';
   return f[key]==null?'':f[key];
  },
  display(key){const v=this.value(key);return (v===''||v==null)?'—':String(v)},
  feeKey(type,column){return '医疗收费信息:'+type+'（'+column+'）'},
  hasIssue(key){return this.openIssues.some(i=>i.field===key)},
  isChosen(key){return this.activeField===key},
  issueCount(key){const s=this.sections.find(x=>x.key===key);return s?this.openIssues.filter(i=>s.keys.has(i.field)).length:0},
  sectionOf(i){return this.sections.find(s=>s.keys.has(i.field))||{title:'清单',short:'清单',key:''}},
  issueKey(i,n){return (i.ruleId||'R')+'|'+(i.field||'F')+'|'+n},
  present(i){return issuePresentation(i)},
  deduct(i){return deductWeight[i.level]||2},
  ruleBasis(i){return (this.rulesById[i.ruleId]||{}).basis||'依据《医疗保障基金结算清单填写规范》及本院质控规则的适用条件判定'},
  fieldName(i){
   const hit=(this.fields||[]).find(f=>(aliases[f.key]||f.key)===i.field);
   return hit?hit.name:(fallbackNames[i.field]||i.field||'该字段');
  },
  statusTag(i){return i.status==='已忽略'?'忽略':i.status==='复核通过'?'复核':'待处理'},
  goSection(s){
   this.activeSection=s.key;
   this.$nextTick(()=>{const el=document.getElementById('sqd-sec-'+s.key);if(el)el.scrollIntoView({behavior:'smooth',block:'start'})});
  },
  choose(i,n){
   const id=this.issueKey(i,n);
   this.activeIssueId=id;this.expandedId=id;this.activeField=i.field||'';
   const s=this.sectionOf(i);
   if(s&&s.key)this.activeSection=s.key;
   this.$nextTick(()=>{
    const el=document.getElementById('sqd-field-'+this.activeField);
    if(el)el.scrollIntoView({behavior:'smooth',block:'center'});
   });
  },
  setStatus(i,status){
   this.$set(i,'status',status);
   if(status==='已忽略'||status==='复核通过'){if(this.activeField===i.field)this.activeField=''}
   this.$forceUpdate();
  },
  backToList(){this.$emit('back')},
  selectPatient(e){this.currentId=e.target.value}
 },
 mounted(){this.resetFocus()},
 template
};
