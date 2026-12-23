import framework from './rule-library-framework.json' with {type:'json'};

// Merge the workbook by rule name or official code without discarding local edits.
export function mergeFramework(state){
 const deleted=state.deleted||[], used=new Set();
 const rules=framework.filter(r=>!deleted.some(d=>d.id===r.id||d.name===r.name)).map(source=>{
  const existing=state.rules.find(r=>r.name===source.name)||state.rules.find(r=>r.id===source.id);
  if(existing)used.add(existing);
  const base={...source,enabled:false,updated:'',scene:'',message:'',conditions:[]};
  const result={...base,...existing,id:source.id,category:source.category,primaryCategory:source.primaryCategory,frameworkName:source.name,frameworkDefinition:source.definition};
  if(!existing?.definition||existing.definition===existing.name+'的院内审核配置示例。')result.definition=source.definition;
  if(!existing?.logic||existing.logic==='根据就诊信息、收费记录及目录范围进行审核。')result.logic=source.logic;
  if(!existing?.source||existing.source==='院内模拟规则配置')result.source=source.source;
  return result;
 });
 return {...state,rules:[...rules,...state.rules.filter(r=>!used.has(r)&&!rules.some(x=>x.id===r.id))]};
}
