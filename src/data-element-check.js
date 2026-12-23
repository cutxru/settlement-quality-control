const text=value=>String(value??'').trim();

function validDateParts(year,month,day){
 const date=new Date(Date.UTC(Number(year),Number(month)-1,Number(day)));
 return date.getUTCFullYear()===Number(year)&&date.getUTCMonth()+1===Number(month)&&date.getUTCDate()===Number(day);
}

export function checkElementValue(element,value){
 if(!element?.type)return {status:'unconfigured',reason:'数据元未配置类型'};
 const raw=text(value);
 if(!raw)return {status:'empty'};
 if(element.type==='文本'){
  if(element.maxLength!==''&&element.maxLength!=null&&[...raw].length>Number(element.maxLength))return {status:'invalid',reason:`长度超过 ${element.maxLength} 个字符`};
  return {status:'valid'};
 }
 if(element.type==='选项'){
  if(element.optionMode==='dictionary')return {status:'unconfigured',reason:'选项字典尚未接入'};
  if(!Array.isArray(element.options)||!element.options.length)return {status:'unconfigured',reason:'未配置选项'};
  return element.options.some(option=>String(option.value)===raw)?{status:'valid'}:{status:'invalid',reason:'取值不在配置选项中'};
 }
 if(['数值','金额'].includes(element.type)){
  if(!/^[+-]?(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(raw))return {status:'invalid',reason:'不是有效数值'};
  const number=Number(raw.replaceAll(',',''));
  if(element.precision!==''&&element.precision!=null&&raw.split('.')[1]?.length>Number(element.precision))return {status:'invalid',reason:`小数位超过 ${element.precision} 位`};
  if(element.minValue!==''&&element.minValue!=null&&number<Number(element.minValue))return {status:'invalid',reason:`小于最小值 ${element.minValue}`};
  if(element.maxValue!==''&&element.maxValue!=null&&number>Number(element.maxValue))return {status:'invalid',reason:`大于最大值 ${element.maxValue}`};
  return {status:'valid'};
 }
 if(element.type==='编码')return {status:'unconfigured',reason:'编码目录尚未接入'};
 if(element.type==='重复行')return {status:'unconfigured',reason:'重复行需按子字段校验'};
 const format=element.dateFormat;
 const patterns={
  'YYYY-MM-DD':/^(\d{4})-(\d{2})-(\d{2})$/,
  'YYYY/MM/DD':/^(\d{4})\/(\d{2})\/(\d{2})$/,
  'YYYYMMDD':/^(\d{4})(\d{2})(\d{2})$/,
  'HH:mm':/^(\d{2}):(\d{2})$/,
  'HH:mm:ss':/^(\d{2}):(\d{2}):(\d{2})$/,
  'YYYY-MM-DD HH:mm:ss':/^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2}):(\d{2})$/,
  'YYYY/MM/DD HH:mm:ss':/^(\d{4})\/(\d{2})\/(\d{2}) (\d{2}):(\d{2}):(\d{2})$/,
  'YYYYMMDDHHmmss':/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})$/
 };
 if(!patterns[format])return {status:'unconfigured',reason:'未配置日期时间格式'};
 const match=raw.match(patterns[format]);
 if(!match)return {status:'invalid',reason:`格式应为 ${format}`};
 const parts=match.slice(1).map(Number);
 const hasDate=format.startsWith('YYYY');
 if(hasDate&&!validDateParts(...parts.slice(0,3)))return {status:'invalid',reason:'日期不存在'};
 const time=hasDate?parts.slice(3):parts;
 if(time.length&&(time[0]>23||time[1]>59||(time.length>2&&time[2]>59)))return {status:'invalid',reason:'时间不存在'};
 return {status:'valid'};
}
