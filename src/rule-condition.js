import {checkElementValue} from './data-element-check.js';
export const operators=[['eq','等于'],['ne','不等于'],['gt','大于'],['gte','大于等于'],['lt','小于'],['lte','小于等于'],['contains','包含'],['notContains','不包含'],['empty','为空'],['notEmpty','不为空'],['invalid','不符合数据元配置']].map(([value,label])=>({value,label}));
export const isUnary=op=>['empty','notEmpty','invalid'].includes(op);
export function validateCondition(c){
 if(!c.left)return '请选择左侧数据元';
 if(!operators.some(o=>o.value===c.operator))return '请选择判断方式';
 if(!isUnary(c.operator)&&c.rightType==='reference'&&!c.rightField)return '请选择引用数据元';
 if(!isUnary(c.operator)&&c.rightType==='literal'&&!String(c.rightValue??'').trim())return '请输入固定值';
 return '';
}
export function conditionText(c,fields){const field=k=>{const f=fields.find(f=>f.key===k);return f?f.module+' / '+f.name:k};const op=operators.find(o=>o.value===c.operator)?.label||'';return field(c.left)+' '+op+(isUnary(c.operator)?'':c.rightType==='reference'?' 引用 '+field(c.rightField):' 固定值 '+c.rightValue)}
export function evaluateCondition(c,values,elements=[]){
 if(validateCondition(c))return null;
 const left=values[c.left];if(left===undefined||left===null)return null;
 if(c.operator==='empty')return String(left).trim()==='';
 if(c.operator==='notEmpty')return String(left).trim()!=='';
 if(c.operator==='invalid'){
  const result=checkElementValue(elements.find(element=>element.key===c.left),left);
  return result.status==='invalid'?true:result.status==='valid'?false:null;
 }
 const right=c.rightType==='reference'?values[c.rightField]:c.rightValue;if(right===undefined||right===null)return null;
 const a=String(left).trim(),b=String(right).trim();
 if(c.operator==='eq')return a===b;if(c.operator==='ne')return a!==b;
 if(c.operator==='contains')return a.includes(b);if(c.operator==='notContains')return !a.includes(b);
 if(!a||!b)return null;
 const number=v=>/^[+-]?(?:\d+(?:,\d{3})*)(?:\.\d+)?$/.test(v)?Number(v.replaceAll(',','')):NaN;
 const compactDate=v=>/^\d{8}$/.test(v)?v.slice(0,4)+'-'+v.slice(4,6)+'-'+v.slice(6):/^\d{14}$/.test(v)?v.slice(0,4)+'-'+v.slice(4,6)+'-'+v.slice(6,8)+' '+v.slice(8,10)+':'+v.slice(10,12)+':'+v.slice(12):v.replaceAll('/','-');
 const time=v=>/^\d{2}:\d{2}(?::\d{2})?$/.test(v)?v.split(':').map(Number).reduce((total,part)=>total*60+part,0):NaN;
 const type=elements.find(element=>element.key===c.left)?.type;
 let x,y;
 if(type==='数值'){x=number(a);y=number(b)}
 else if(type==='时间'){x=time(a);y=time(b)}
 else if(type==='日期'||type==='日期时间'){x=Date.parse(compactDate(a));y=Date.parse(compactDate(b))}
 else {x=number(a);y=number(b);if(!Number.isFinite(x)||!Number.isFinite(y)){x=Date.parse(compactDate(a));y=Date.parse(compactDate(b))}}
 if(!Number.isFinite(x)||!Number.isFinite(y))return null;
 return {gt:x>y,gte:x>=y,lt:x<y,lte:x<=y}[c.operator];
}
