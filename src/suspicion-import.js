export function isViolationFile(name){return /\.(xlsx|xls|csv)$/i.test(name||'')}

export async function readViolationRecords(file,taskName,stamp=Date.now()){
 if(!isViolationFile(file.name))throw Error('请上传 .xlsx、.xls 或 .csv 格式的违规单');
 const XLSX=await import('xlsx');
 const bytes=await file.arrayBuffer();
 let book;
 if(/\.csv$/i.test(file.name)){
  let text;
  try{text=new TextDecoder('utf-8',{fatal:true}).decode(bytes)}catch{text=new TextDecoder('gb18030').decode(bytes)}
  book=XLSX.read(text.replace(/^\uFEFF/,''),{type:'string',raw:true});
 }else{
  if(/\.xls$/i.test(file.name)){const codepage=await import('xlsx/dist/cpexcel.full.mjs');XLSX.set_cptable(codepage)}
  book=XLSX.read(bytes,{type:'array'});
 }
 const sheet=book.Sheets[book.SheetNames[0]];
 if(!sheet)throw Error('文件中没有工作表');
 const grid=XLSX.utils.sheet_to_json(sheet,{header:1,defval:'',raw:false,blankrows:true});
 const header=(grid[0]||[]).map(v=>String(v).trim());
 const required=['住院号/门诊号','医保目录编码','医保目录名称','疑点费用（元）'];
 for(const col of required)if(!header.includes(col))throw Error('缺少必填列：'+col);
 const duplicated=header.find((v,i)=>v&&header.indexOf(v)!==i);
 if(duplicated)throw Error('存在重复字段：'+duplicated);
 const parsed=[];
 grid.slice(1).forEach((row,index)=>{
  if(!row.some(v=>String(v).trim()))return;
  const get=key=>String(row[header.indexOf(key)]??'').trim();
  const visit=get(required[0]),code=get(required[1]),item=get(required[2]),rawAmount=get(required[3]),amount=Number(rawAmount.replace(/,/g,''));
  if(!visit||!code||!item||!rawAmount||!Number.isFinite(amount)||amount<0)throw Error('第'+(index+2)+'行：就诊号、目录编码、名称或费用不完整/格式错误');
  const rawScope=get('符合范围金额（元）'),scope=rawScope?Number(rawScope.replace(/,/g,'')):null;
  if(scope!=null&&(!Number.isFinite(scope)||scope<0||scope>amount))throw Error('第'+(index+2)+'行：符合范围金额应在0至疑点费用之间');
  parsed.push({id:'YD-IMPORT-'+stamp+'-'+(index+2),task:taskName,visit,code,item,amount,scopeAmount:scope,date:get('结算日期'),description:get('违规描述')||item+'待核查',rule:get('规则名称')||'导入疑点待配置规则',ruleType:'导入疑点',content:get('规则内容')||'—',level:get('机构等级')||'—',insurance:get('保险类型')||'—',scene:get('医疗类别')||'—',name:get('姓名')||'—',identity:get('身份证号')||'—',sex:get('性别')||'—',age:get('年龄')||'—',status:'未审核',result:'—',evidence:get('依据')||'待补充原始资料',note:''});
 });
 if(!parsed.length)throw Error('没有可导入的数据');
 return parsed;
}
