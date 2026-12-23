export function importDateOf(record,tasks=[]){
 const direct=record.importDate||record.importedAt;
 if(direct)return String(direct).slice(0,10);
 const matches=record.taskId?tasks.filter(t=>t.id===record.taskId):tasks.filter(t=>!t.metadataOnly&&t.name===record.task);
 if(matches.length===1){const time=matches[0].importedAt||matches[0].time||matches[0].createdAt;if(time)return String(time).slice(0,10)}
 // Explicit import date for the bundled demonstration tasks.
 if(record.ruleType==='院内核查示例'&&/^(YD\d{5}|DEMO-(FOCUS|MULTI)-)/.test(record.id)&&['住院费用疑点核查','门诊费用疑点核查'].includes(record.task))return '2026-11-16';
 return '';
}
