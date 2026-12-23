export const DATA_ELEMENT_STORAGE_KEY='qc-data-elements-v1';
export const elementTypes=['文本','选项','数值','金额','日期','时间','日期时间','编码','重复行'];
export const elementDateFormats={
 日期:['YYYY-MM-DD','YYYY/MM/DD','YYYYMMDD'],
 时间:['HH:mm','HH:mm:ss'],
 日期时间:['YYYY-MM-DD HH:mm:ss','YYYY/MM/DD HH:mm:ss','YYYYMMDDHHmmss']
};

export function defaultElementType(field){
 const n=field.name||'';
 if(/时间/.test(n)&&!/使用时间|昏迷时间|起止时间/.test(n))return {type:'日期时间',dateFormat:'YYYY-MM-DD HH:mm:ss'};
 if(/日期/.test(n))return {type:'日期',dateFormat:'YYYY-MM-DD'};
 if(/天数|年龄|体重|计数|输血量|使用时间|昏迷时间|合计（/.test(n))return {type:'数值',precision:/体重|输血量/.test(n)?2:0};
 if(field.module==='医疗收费信息'&&!/流水号|票据|期间|名称|代码|支付方式/.test(n))return {type:'金额',unit:'元',precision:2};
 if(/代码|编号|流水号|病案号|证件号码|邮编/.test(n))return {type:'编码'};
 return {type:'文本'};
}

export function loadDataElements(fields,storage=globalThis.localStorage){
 let saved=[];
 try{const value=JSON.parse(storage.getItem(DATA_ELEMENT_STORAGE_KEY)||'[]');if(Array.isArray(value))saved=value}catch{}
 const seeds=fields.map((f,i)=>({...f,code:'DE'+String(i+1).padStart(5,'0'),unit:'',valueDomain:'',description:'',enabled:true,builtIn:true,updated:'',...defaultElementType(f)}));
 const merged=new Map(seeds.map(f=>[f.key,f]));
 for(const f of saved){
  if(!f||typeof f.key!=='string'||!f.key||typeof f.name!=='string'||!f.name.trim()||typeof f.code!=='string'||!f.code)continue;
  const base=merged.get(f.key);
  merged.set(f.key,{...base,...f,...(base&&!f.type?defaultElementType(base):{}),builtIn:!!base?.builtIn,enabled:f.enabled!==false});
 }
 return [...merged.values()];
}

export function referencedElementKeys(rule){
 const keys=new Set(rule.field?[rule.field]:[]),c=rule.conditionBuilder;
 if(c?.left)keys.add(c.left);
 if(c?.rightType==='reference'&&!['empty','notEmpty'].includes(c.operator)&&c.rightField)keys.add(c.rightField);
 return [...keys];
}
export function rulesUsingElement(key,rules){return rules.filter(r=>referencedElementKeys(r).includes(key))}
export function nextElementCode(elements){return 'DE'+String(Math.max(0,...elements.map(f=>/^DE\d+$/.test(f.code)?Number(f.code.slice(2)):0))+1).padStart(5,'0')}
export function validateElement(draft,elements){
 if(!draft.name?.trim())return '请填写数据元名称';
 if(!draft.module)return '请选择所属模块';
 if(draft.parentKey){
  let parent=draft.parentKey;
  const visited=new Set([draft.key]);
  while(parent){
   if(visited.has(parent))return '父级数据元不能形成循环引用';
   visited.add(parent);
   const current=elements.find(element=>element.key===parent);
   if(!current)return '请选择有效的父级数据元';
   parent=current.parentKey;
  }
 }
 if(elements.some(f=>f.key!==draft.key&&f.module===draft.module&&f.name.trim()===draft.name.trim()))return '该模块下已存在同名数据元';
 if(!elementTypes.includes(draft.type))return '请选择数据类型';
 if(draft.type==='选项'){
  if(draft.optionMode==='dictionary'){
   if(!draft.optionDictionary?.trim())return '请填写已核实的选项字典名称';
  }else{
  const lines=(draft.optionLines||'').split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
  if(!lines.length)return '请配置至少一个选项';
  const values=new Set();
  for(const line of lines){
   const match=line.match(/^([^=＝]+)[=＝](.+)$/);
   if(!match||!match[1].trim()||!match[2].trim())return '选项请按“值=名称”逐行填写';
   const value=match[1].trim();
   if(values.has(value))return '选项值不能重复';
   values.add(value);
  }
  }
 }
 if(['数值','金额'].includes(draft.type)){
  for(const [label,value] of [['最小值',draft.minValue],['最大值',draft.maxValue]])if(value!==''&&value!=null&&!Number.isFinite(Number(value)))return label+'应为数字';
  if(draft.minValue!==''&&draft.minValue!=null&&draft.maxValue!==''&&draft.maxValue!=null&&Number(draft.minValue)>Number(draft.maxValue))return '最小值不能大于最大值';
  if(draft.precision!==''&&draft.precision!=null&&(!Number.isInteger(Number(draft.precision))||Number(draft.precision)<0||Number(draft.precision)>8))return '小数位数应为 0 至 8 的整数';
 }
 if(draft.type==='重复行'&&Array.isArray(draft.rowSchema)&&draft.rowSchema.length){
  const childKeys=new Set();
  for(const child of draft.rowSchema){
   if(!child.key?.trim()||!child.name?.trim()||!elementTypes.includes(child.type)||child.type==='重复行')return '请填写子字段标识、名称和数据类型';
   if(childKeys.has(child.key.trim()))return '重复行子字段标识不能重复';
   childKeys.add(child.key.trim());
  }
 }
 if(draft.type==='文本'&&draft.maxLength!==''&&draft.maxLength!=null&&(!Number.isInteger(Number(draft.maxLength))||Number(draft.maxLength)<1))return '最大长度应为正整数';
 if(elementDateFormats[draft.type]&&!elementDateFormats[draft.type].includes(draft.dateFormat))return '请选择日期或时间格式';
 return '';
}
export function unavailableConditionElement(condition,elements,original){
 const keys=[condition.left];
 if(condition.rightType==='reference'&&!['empty','notEmpty'].includes(condition.operator))keys.push(condition.rightField);
 const previous=original?referencedElementKeys(original):[];
 return keys.find(key=>key&&(!elements.some(f=>f.key===key)||(elements.find(f=>f.key===key).enabled===false&&!previous.includes(key))));
}
