const aliases={'基本信息:性别':'sex','基本信息:年龄（岁）':'age','基本信息:病案号':'idnum','住院诊疗信息:入院途径':'route'};
const cell=(label,key)=>({label,key});
const item=(name,key,span=2)=>({name,key,span});
const inpatientIntro=new Set(['住院医疗类型','入院途径','治疗类别','入院时间','入院科别','转科科别','出院时间','出院科别','实际住院天数','门（急）诊诊断']);
const diagnosisKeys=new Set(['住院诊疗信息:入院病情','住院诊疗信息:诊断代码计数','diagnosis','住院诊疗信息:其他诊断','住院诊疗信息:主病','住院诊疗信息:主症']);
const operationKeys=new Set(['surgery','住院诊疗信息:主要手术及操作','住院诊疗信息:其他手术及操作','住院诊疗信息:麻醉方式','住院诊疗信息:术者医师姓名','住院诊疗信息:术者医师代码','住院诊疗信息:麻醉医师姓名','住院诊疗信息:麻醉医师代码','住院诊疗信息:手术及操作代码计数']);
const icuKeys=new Set(['住院诊疗信息:重症监护病房类型','住院诊疗信息:进重症监护室时间','住院诊疗信息:出重症监护室时间','住院诊疗信息:合计（_时_分）']);

export default {
 props:['patient','fields','activeField'],
 computed:{
  isOutpatient(){return this.patient.type==='门诊慢特病'},
  feeTypes(){return ['床位费','诊察费','检查费','化验费','治疗费','手术费','护理费','卫生材料费','西药费','中药饮片费','中成药费','一般诊疗费','挂号费','其他费']},
  feeColumns(){return ['总额','甲类','乙类','自费','其他']},
  basicFields(){return this.fields.filter(f=>f.module==='基本信息').map(f=>({...f,key:aliases[f.key]||f.key,span:['现住址','工作单位及地址','联系人地址','定点医疗机构名称'].includes(f.name)?3:2}))},
  hospitalIntro(){return this.fields.filter(f=>f.module==='住院诊疗信息'&&inpatientIntro.has(f.name)).map(f=>({...f,key:aliases[f.key]||f.key,span:2}))},
  hospitalOther(){return this.fields.filter(f=>f.module==='住院诊疗信息'&&!inpatientIntro.has(f.name)&&!diagnosisKeys.has(f.key)&&!operationKeys.has(f.key)&&!icuKeys.has(f.key)).map(f=>({...f,span:2}))},
  outpatientIntro(){return this.fields.filter(f=>f.module==='门诊慢特病诊疗信息'&&['诊断科别','就诊日期'].includes(f.name)).map(f=>({...f,span:3}))},
  financialFields(){const details=new Set(this.feeTypes.flatMap(type=>this.feeColumns.map(column=>this.feeKey(type,column))));return this.fields.filter(f=>f.module==='医疗收费信息'&&!details.has(f.key)).map(f=>({...f,span:2}))},
  diagnosisRows(){return [
   {label:'主要诊断',cells:[cell('主要诊断','diagnosis'),cell('主要诊断代码','code'),cell('主要诊断入院病情','住院诊疗信息:入院病情'),cell('主病','住院诊疗信息:主病'),cell('主病代码','tcmMainCode'),cell('主病入院病情','tcmMainAdmission')]},
   {label:'其他诊断 1',cells:[cell('其他诊断 1','otherDiagnosis'),cell('其他诊断编码 1','otherCode'),cell('其他诊断入院病情 1','otherAdmission'),cell('主症','住院诊疗信息:主症'),cell('主症代码','tcmSyndromeCode'),cell('主症入院病情','tcmSyndromeAdmission')]},
   {label:'其他诊断 2',cells:[cell('其他诊断 2','otherDiagnosis2'),cell('其他诊断编码 2','otherCode2'),cell('其他诊断入院病情 2','otherAdmission2'),cell('其他中医诊断 2','tcmDiagnosis2'),cell('其他中医诊断代码 2','tcmCode2'),cell('其他中医诊断入院病情 2','tcmAdmission2')]},
   {label:'其他诊断 3',cells:[cell('其他诊断 3','otherDiagnosis3'),cell('其他诊断编码 3','otherCode3'),cell('其他诊断入院病情 3','otherAdmission3'),cell('其他中医诊断 3','tcmDiagnosis3'),cell('其他中医诊断代码 3','tcmCode3'),cell('其他中医诊断入院病情 3','tcmAdmission3')]}
  ]},
  operationRows(){return [1,2,3].map(index=>{
   const suffix=index===1?'':index;
   return {label:index===1?'主要手术及操作':`其他手术及操作 ${index-1}`,cells:[
    cell(`手术及操作名称 ${index}`,'surgery'+suffix),cell(`手术及操作代码 ${index}`,'surgeryCode'+suffix),cell(`手术及操作日期 ${index}`,'surgeryDate'+suffix),
    cell(`麻醉方式 ${index}`,index===1?'住院诊疗信息:麻醉方式':'anesthesia'+suffix),
    cell(`术者医师姓名 ${index}`,index===1?'住院诊疗信息:术者医师姓名':'surgeon'+suffix),
    cell(`术者医师代码 ${index}`,index===1?'住院诊疗信息:术者医师代码':'surgeonCode'+suffix),
    cell(`麻醉医师姓名 ${index}`,index===1?'住院诊疗信息:麻醉医师姓名':'anesthetist'+suffix),
    cell(`麻醉医师代码 ${index}`,index===1?'住院诊疗信息:麻醉医师代码':'anesthetistCode'+suffix)
   ]}
  })},
  sections(){
   const sections=[{title:'基本信息',kind:'fields',fields:this.basicFields}];
   if(this.isOutpatient){
    sections.push({title:'门诊慢特病诊疗信息',kind:'outpatient',fields:this.outpatientIntro});
   }else{
    sections.push({title:'住院诊疗信息',kind:'fields',fields:this.hospitalIntro});
    sections.push({title:'诊断信息',kind:'diagnosis',rows:this.diagnosisRows});
    sections.push({title:'手术及操作',kind:'operation',rows:this.operationRows,footer:[item('手术及操作代码计数','住院诊疗信息:手术及操作代码计数')]});
    sections.push({title:'重症监护信息',kind:'icu'});
    sections.push({title:'其他住院诊疗信息',kind:'fields',fields:this.hospitalOther});
   }
   sections.push({title:'医疗收费信息',kind:'fields',fields:this.financialFields});
   return sections;
  }
 },
 methods:{
  cell,
  value(key){if(['name','sex','age','dept'].includes(key))return this.patient[key];if(key==='idnum')return this.patient.caseNo||this.patient.id;if(key==='基本信息:清单流水号')return this.patient.listNo||this.patient.fields[key]||'';if(key==='住院诊疗信息:住院医疗类型')return this.patient.type||'住院';return this.patient.fields[key]??''},
  update(key,value){
   const mirrors={name:['name'],sex:['基本信息:性别'],age:['基本信息:年龄（岁）'],dept:['dept'],otherDiagnosis:['住院诊疗信息:其他诊断'],surgery:['住院诊疗信息:主要手术及操作'],surgery2:['住院诊疗信息:其他手术及操作']};
   if(['name','sex','age','dept'].includes(key))this.$set(this.patient,key,value);
   if(key==='idnum'){this.$set(this.patient,'caseNo',value);this.$set(this.patient.fields,'基本信息:病案号',value)}
   else if(key==='基本信息:清单流水号'){this.$set(this.patient,'listNo',value);this.$set(this.patient.fields,key,value)}
   else this.$set(this.patient.fields,key,value);
   for(const mirror of mirrors[key]||[])this.$set(this.patient.fields,mirror,value);
  },
  hasIssue(key){return this.patient.issues.some(issue=>issue.field===key&&!['复核通过','已忽略'].includes(issue.status))},
  feeKey(type,column){return '医疗收费信息:'+type+'（'+column+'）'}
 },
 template:`<section class="panel settlement-sheet settlement-sections"><div class="section-title">医保结算清单</div><div class="settlement-sections-body">
  <section v-for="section in sections" :key="section.title" class="settlement-info-section">
   <h3>{{section.title}}<small v-if="patient.id==='DEMO202690001' && ['诊断信息','手术及操作'].includes(section.title)">部分记录为展示用演示数据</small><span v-if="section.title==='诊断信息'" :id="'field-住院诊疗信息:诊断代码计数'" :class="['settlement-title-count',{highlight:activeField==='住院诊疗信息:诊断代码计数','has-issue':hasIssue('住院诊疗信息:诊断代码计数')}]"><label>诊断代码计数</label><input aria-label="诊断代码计数" :value="value('住院诊疗信息:诊断代码计数')" placeholder="—" @input="update('住院诊疗信息:诊断代码计数',$event.target.value)"><van-icon v-if="hasIssue('住院诊疗信息:诊断代码计数')" name="warning-o" class="danger"/></span></h3>
   <div v-if="section.fields && section.fields.length" class="settlement-info-grid">
    <div v-for="field in section.fields" :key="field.key" :id="'field-'+field.key" :class="['settlement-info-field',{highlight:activeField===field.key,'has-issue':hasIssue(field.key)}]">
     <label>{{field.name}}<van-icon v-if="hasIssue(field.key)" name="warning-o" class="danger"/></label><input :aria-label="field.name" :value="value(field.key)" placeholder="—" @input="update(field.key,$event.target.value)">
    </div>
   </div>
   <div v-if="section.kind==='outpatient'" class="table-wrap"><table class="settlement-record-table"><thead><tr><th>诊断名称</th><th>诊断代码</th><th>手术及操作名称</th><th>手术及操作代码</th></tr></thead><tbody><tr v-for="index in 3" :key="index"><td v-for="(entry,col) in [cell('诊断名称','门诊慢特病诊疗信息:病种名称'),cell('诊断代码','门诊慢特病诊疗信息:病种代码'),cell('手术及操作名称','门诊慢特病诊疗信息:手术及操作名称'),cell('手术及操作代码','门诊慢特病诊疗信息:手术及操作代码')]" :key="col" :id="'field-'+(index===1?entry.key:entry.key+index)"><input :aria-label="entry.label+' '+index" :value="value(index===1?entry.key:entry.key+index)" placeholder="—" @input="update(index===1?entry.key:entry.key+index,$event.target.value)"></td></tr></tbody></table></div>
   <div v-if="section.kind==='diagnosis'" class="table-wrap"><table class="settlement-record-table diagnosis-record-table"><thead><tr><th>诊断类别</th><th>出院西医诊断</th><th>疾病代码</th><th>入院病情</th><th>出院中医诊断</th><th>疾病代码</th><th>入院病情</th></tr></thead><tbody><tr v-for="row in section.rows" :key="row.label"><th scope="row">{{row.label}}</th><td v-for="entry in row.cells" :key="entry.key" :id="'field-'+entry.key" :class="{highlight:activeField===entry.key,'has-issue':hasIssue(entry.key)}"><input :aria-label="entry.label" :value="value(entry.key)" placeholder="—" @input="update(entry.key,$event.target.value)"></td></tr></tbody></table></div>
   <div v-if="section.kind==='operation'" class="table-wrap"><table class="settlement-record-table operation-record-table"><thead><tr><th>类别</th><th>手术及操作名称</th><th>手术及操作代码</th><th>日期</th><th>麻醉方式</th><th>术者医师姓名</th><th>术者医师代码</th><th>麻醉医师姓名</th><th>麻醉医师代码</th></tr></thead><tbody><tr v-for="row in section.rows" :key="row.label"><th scope="row">{{row.label}}</th><td v-for="entry in row.cells" :key="entry.key" :id="'field-'+entry.key" :class="{highlight:activeField===entry.key,'has-issue':hasIssue(entry.key)}"><input :aria-label="entry.label" :value="value(entry.key)" placeholder="—" @input="update(entry.key,$event.target.value)"></td></tr></tbody></table></div>
   <div v-if="section.kind==='icu'" class="table-wrap"><table class="settlement-record-table icu-record-table"><thead><tr><th>重症监护病房类型</th><th>进重症监护室时间</th><th>出重症监护室时间</th><th>合计（小时）</th></tr></thead><tbody><tr><td v-for="entry in [cell('重症监护病房类型','住院诊疗信息:重症监护病房类型'),cell('进重症监护室时间','住院诊疗信息:进重症监护室时间'),cell('出重症监护室时间','住院诊疗信息:出重症监护室时间'),cell('合计（小时）','住院诊疗信息:合计（_时_分）')]" :key="entry.key" :id="'field-'+entry.key"><input :aria-label="entry.label" :value="value(entry.key)" placeholder="—" @input="update(entry.key,$event.target.value)"></td></tr></tbody></table></div>
   <div v-if="section.footer" class="settlement-info-grid settlement-record-footer"><div v-for="field in section.footer" :key="field.key" :id="'field-'+field.key" class="settlement-info-field"><label>{{field.name}}</label><input :aria-label="field.name" :value="value(field.key)" placeholder="—" @input="update(field.key,$event.target.value)"></div></div>
  </section>
  <section class="settlement-info-section"><h3>费用明细</h3><div class="table-wrap"><table class="settlement-cost-table"><thead><tr><th>费用类别</th><th v-for="column in feeColumns" :key="column">{{column==='总额'?'金额合计':column}}</th></tr></thead><tbody><tr v-for="type in feeTypes" :key="type"><td>{{type}}</td><td v-for="column in feeColumns" :key="column" :id="'field-'+feeKey(type,column)" :class="{highlight:activeField===feeKey(type,column)}"><input :aria-label="type+'（'+column+'）'" :value="value(feeKey(type,column))" placeholder="—" inputmode="decimal" @input="update(feeKey(type,column),$event.target.value)"></td></tr></tbody></table></div></section>
 </div></section>`
};
