export function taskStatus(task,records=[]){if(task.auditStatus==='审核中')return '核查中';if(['未开始','核查中','已完成'].includes(task.auditStatus))return task.auditStatus;if(!records.length||records.every(r=>r.status!=='已审核'))return '未开始';return records.every(r=>r.status==='已审核')?'已完成':'核查中'}
export function canOpenTaskResults(task,records=[]){return taskStatus(task,records)==='已完成'}
