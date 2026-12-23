export const caseColumns=[
 ['id','住院号',true,'文本；同一住院号不重复导入'],['name','患者姓名',true,'文本'],['sex','性别',false,'男 / 女 / 未知；留空为未知'],['age','年龄',false,'0～130的整数；可留空'],['dept','科室',true,'科室名称'],['discharge','出院日期',true,'YYYY-MM-DD或Excel日期'],['diagnosis','主要诊断',true,'诊断名称'],['type','分组类型',true,'DRG / DIP'],['group','DRG/DIP组',true,'本病例实际组编码'],['groupName','组名称',false,'可留空'],['days','住院天数',true,'非负整数'],['cost','总费用（元）',true,'非负数，不超过两位小数'],['standard','支付标准（元）',true,'大于0，不超过两位小数'],['expected','预计支付（元）',true,'非负数，不超过两位小数'],['avgDays','同组平均住院日',true,'大于0，最多两位小数'],['icu','ICU天数',false,'非负整数，不能大于住院天数；留空为0'],['drug','创新药品',false,'是 / 否；留空为否'],['material','创新耗材',false,'是 / 否；留空为否'],['tech','新技术/新术式',false,'是 / 否；留空为否'],['critical','疑难危重',false,'是 / 否；留空为否'],['highMultipleCase','高倍率病例标识',false,'分组结果中的高倍率病例标识：是 / 否；留空为否'],['multidisciplinary','多学科联合诊疗',false,'是 / 否；留空为否'],['caseNo','病案号',false,'文本；按病案系统实际编号填写，保留前导零']
].map(([key,label,required,note])=>({key,label,required,note}));
export const emptyCase=()=>({caseNo:'',id:'',name:'',sex:'未知',age:'',dept:'',discharge:new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Shanghai'}),diagnosis:'',type:'DRG',group:'',groupName:'',days:'',cost:'',standard:'',expected:'',avgDays:'',icu:0,drug:false,material:false,tech:false,critical:false,multidisciplinary:false,highMultipleCase:false});
function text(v){return v==null?'':String(v).trim()}
export function validateCase(raw,existingIds=[]){
 const c={},errors=[];
 for(const col of caseColumns){const v=raw[col.key];if(col.required&&text(v)==='')errors.push(col.label+'不能为空')}
 for(const key of ['id','caseNo','name','dept','diagnosis','group','groupName'])c[key]=text(raw[key]);
 if(c.caseNo.length>64)errors.push('病案号长度不能超过64位');
 if(c.id.length>64||['__proto__','prototype','constructor'].includes(c.id))errors.push('住院号格式不合法');
 if(c.name.length>80||c.dept.length>80||c.group.length>80||c.groupName.length>150||c.diagnosis.length>500)errors.push('文本长度超过限制');
 c.type=text(raw.type).toUpperCase();if(!['DRG','DIP'].includes(c.type))errors.push('分组类型须为DRG或DIP');
 c.sex=text(raw.sex)||'未知';if(!['男','女','未知'].includes(c.sex))errors.push('性别须为男、女或未知');
 c.age=text(raw.age)===''?'':Number(raw.age);if(c.age!==''&&(!Number.isInteger(c.age)||c.age<0||c.age>130))errors.push('年龄须为0～130的整数');
 c.discharge=raw.discharge instanceof Date&&!Number.isNaN(raw.discharge.getTime())?raw.discharge.toISOString().slice(0,10):text(raw.discharge).replaceAll('/','-');
 if(!/^\d{4}-\d{2}-\d{2}$/.test(c.discharge)||Number.isNaN(Date.parse(c.discharge+'T00:00:00Z'))||new Date(c.discharge+'T00:00:00Z').toISOString().slice(0,10)!==c.discharge)errors.push('出院日期须为有效的YYYY-MM-DD日期');
 for(const key of ['days','cost','standard','expected','avgDays','icu']){
  const v=text(raw[key]).replaceAll(',','');c[key]=v===''&&key==='icu'?0:Number(v);
  if(!Number.isFinite(c[key])||c[key]<0||c[key]>1e10)errors.push(caseColumns.find(x=>x.key===key).label+'须为有效非负数');
  else if(['days','icu'].includes(key)&&!Number.isInteger(c[key]))errors.push(caseColumns.find(x=>x.key===key).label+'须为整数');
  else if(!['days','icu'].includes(key)&&Math.abs(c[key]*100-Math.round(c[key]*100))>0.0001)errors.push(caseColumns.find(x=>x.key===key).label+'最多保留两位小数');
 }
 if(c.standard<=0)errors.push('支付标准须大于0');if(c.avgDays<=0)errors.push('同组平均住院日须大于0');if(c.icu>c.days)errors.push('ICU天数不能大于住院天数');
 for(const key of ['drug','material','tech','critical','multidisciplinary','highMultipleCase']){const v=raw[key];if(v===true||v===1||text(v)==='是')c[key]=true;else if(v===false||v===0||['','否'].includes(text(v)))c[key]=false;else errors.push(caseColumns.find(x=>x.key===key).label+'须为是或否')}
 const duplicate=existingIds.includes(c.id);if(duplicate)errors.push('住院号已存在，已跳过；如需修改请在病例库编辑');
 return {case:c,errors:[...new Set(errors)],duplicate};
}
export function previewWorksheet(sheet,existingIds){
 if(sheet.rowCount>5001)throw Error('单次最多导入5000行病例，请拆分文件');
 const header=sheet.getRow(1),mapping={},aliases={'患者':'患者姓名','出院时间':'出院日期','总费用':'总费用（元）','支付标准':'支付标准（元）','预计支付':'预计支付（元）','新技术':'新技术/新术式'};
 header.eachCell((cell,index)=>{const label=String(cell.text||'').trim();const col=caseColumns.find(c=>c.label===(aliases[label]||label));if(col){if(mapping[col.key])throw Error('列名重复：'+col.label);mapping[col.key]=index}});
 const missing=caseColumns.filter(c=>c.required&&!mapping[c.key]);if(missing.length)throw Error('缺少必填列：'+missing.map(c=>c.label).join('、'));
 const seen=[...existingIds],rows=[];
 for(let i=2;i<=sheet.rowCount;i++){
  const raw={},cellErrors=[];let populated=false;
  for(const col of caseColumns){const cell=mapping[col.key]?sheet.getRow(i).getCell(mapping[col.key]):null;let v=cell?.value??'';if(v&&typeof v==='object'&&!(v instanceof Date)){if(v.formula||v.sharedFormula){cellErrors.push(col.label+'为公式，请粘贴为值');v=''}else if(v.richText)v=v.richText.map(x=>x.text).join('');else if(v.text!=null)v=v.text;else {cellErrors.push(col.label+'格式不支持');v=''}}if(v!=='')populated=true;raw[col.key]=v}
  if(!populated&&!cellErrors.length)continue;
  const check=validateCase(raw,seen),errors=[...cellErrors,...check.errors];if(!errors.length)seen.push(check.case.id);
  rows.push({row:i,name:check.case.name,id:check.case.id,dept:check.case.dept,case:check.case,errors,status:errors.length?(check.duplicate?'重复':'错误'):'通过'});
 }
 if(!rows.length)throw Error('该工作表没有病例数据，请从第2行填写');
 return rows;
}
export function safeCsv(value){const s=String(value??'');return '"'+(/^[\s]*[=+@-]/.test(s)?"'":'')+s.replaceAll('"','""')+'"'}
