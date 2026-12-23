const marker='suspicion-multi-violation-demo-v1';
export function enrichDemoRows(rows,seeds,storage=localStorage){
 rows=rows.map(r=>{if(r.dept||r.department)return r;const seed=seeds.find(d=>d.task===r.task&&d.visit===r.visit);return seed&&r.ruleType==='院内核查示例'?{...r,dept:seed.dept}:r});
 rows=completeDemoReviews(rows,seeds,storage);
 if(storage.getItem(marker))return enrichFocusDemo(rows,seeds,storage);
 const next=[...rows];
 for(const [id,items] of [['YD00003',[4,7]],['YD00008',[2,4]],['YD00027',[4,7]]]){
 const base=rows.find(r=>r.id===id),seed=seeds.find(r=>r.id===id);
 if(!base||!seed||base.taskId||base.ruleType!=='院内核查示例'||base.visit!==seed.visit||base.name!==seed.name||base.item!==seed.item||base.status!=='已审核'||base.result!=='违规')continue;
 for(const index of items){const sample=seeds[index],newId='DEMO-MULTI-'+id+'-'+index;if(next.some(r=>r.id===newId))continue;
 next.push({...base,id:newId,item:sample.item,code:sample.code,description:sample.description,rule:sample.rule,content:sample.content,evidence:sample.evidence,amount:sample.amount,scopeAmount:sample.scopeAmount,note:'',demo:true});}
 }
 try{storage.setItem('suspicion-review-v1',JSON.stringify(next));storage.setItem(marker,'1')}catch{}
 return enrichFocusDemo(next,seeds,storage);
}

function enrichFocusDemo(rows,seeds,storage){
 const key='suspicion-focus-case-demo-v1';
 if(storage.getItem(key))return enrichViolationDemo(rows,seeds,storage);
 const base=rows.find(r=>r.id==='YD00006'),seed=seeds.find(r=>r.id==='YD00006');
 const next=[...rows];
 if(base&&seed&&!base.taskId&&base.ruleType==='院内核查示例'&&base.visit===seed.visit&&base.name===seed.name&&base.item===seed.item){
 const items=[
 ['血清白蛋白测定',25,'合规','检查项目适用情形核查','核对检查申请与诊疗记录','检查申请与病程记录均载明肝功能评估，报告日期及收费日期一致。'],
 ['B型钠尿肽测定',180,'合规','检查项目适用情形核查','核对心功能评估记录及检验报告','呼吸困难主诉与心功能评估申请相符，本次已关联检验报告，收费一次。'],
 ['血常规（五分类）',28,'合规','重复收费核查','核对检验次数和收费记录','已关联两次不同时间的复查报告，其中一笔收费已退费，净收费与执行次数一致。'],
 ['静脉输液',48,'合规','收费数量与执行记录核查','核对输液医嘱、执行次数和收费次数','本次输液医嘱与四次执行记录完整对应，净收费四次。'],
 ['一次性使用输液器',22.4,'合规','收费数量与执行记录核查','核对耗材使用与领用记录','四次输液各使用一套输液器，领用、使用和收费数量相符。'],
 ['胸部CT平扫',240,'待核实','检查项目适用情形核查','核对检查申请、影像报告与病程','已获取收费明细和申请单，影像报告尚未关联，需补充检查完成记录。'],
 ['二级护理',126,'待核实','收费数量与执行记录核查','核对护理级别、起止时间与收费天数','护理级别调整当日记录不完整，需补充护理执行单后核对收费天数。'],
 ['床位费',180,'待核实','重复收费核查','核对转床时间与床位收费区间','同日存在转床记录，两类床位收费区间需要结合转床时间进一步核对。'],
 ['血清电解质测定',45,'待核实','重复收费核查','核对同日复查次数及退费信息','同日出现两笔收费，仅关联一份报告，需核实是否复查或发生退费。']
 ];
 items.forEach((item,i)=>{const id='DEMO-FOCUS-YD00006-'+(i+1);if(next.some(r=>r.id===id))return;const [name,amount,result,rule,content,evidence]=item;next.push({...base,id,item:name,code:'DEMO-FOCUS-'+(i+1),description:name+'—'+rule,rule,content,evidence,amount,scopeAmount:amount,status:'已审核',result,note:'',demo:true})});
 }
 try{storage.setItem('suspicion-review-v1',JSON.stringify(next));storage.setItem(key,'1')}catch{}
 return enrichViolationDemo(next,seeds,storage);
}

function completeDemoReviews(rows,seeds,storage){
 const key='suspicion-demo-review-complete-v1';
 if(storage.getItem(key))return rows;
 const next=rows.map(row=>{
  const seed=seeds.find(r=>r.id===row.id);
  if(!seed||row.taskId||row.ruleType!=='院内核查示例'||row.status!=='未审核'||row.result!=='—'||row.note||row.visit!==seed.visit||row.task!==seed.task||row.item!==seed.item||row.name!==seed.name)return row;
  return {...row,status:'已审核',result:seed.result};
 });
 try{storage.setItem('suspicion-review-v1',JSON.stringify(next));storage.setItem(key,'1')}catch{}
 return next;
}

function enrichViolationDemo(rows,seeds,storage){
 const key='suspicion-violation-case-demo-v1';if(storage.getItem(key))return rows;
 const base=rows.find(r=>r.id==='YD00006'),seed=seeds.find(r=>r.id==='YD00006'),next=[...rows];
 if(base&&seed&&base.ruleType==='院内核查示例'&&!base.taskId&&base.visit===seed.visit&&base.task===seed.task&&base.name===seed.name){
 const samples=[
 ['尿常规检查',32,'重复收费核查','同日同项目收费次数不得超过实际检查执行次数。','11月7日尿常规检查收费2次，实际执行1次，多收1次费用32.00元。','收费明细第18、19笔各32.00元；当天仅有1份检验申请、1次采样及1份报告，未查见第二次执行或退费记录。'],
 ['静脉输液',36,'收费数量与执行记录核查','按实际执行次数核对收费数量，未执行部分不得计费。','11月8日输液收费5次，执行记录2次，多收3次费用36.00元。','当日输液执行单记录09:10、16:20两次；费用明细单价12.00元、数量5次，核对停嘱与退费记录后仍有3次差额。'],
 ['普通病房床位费',72,'重复收费核查','按日计价的床位服务应核对同日收费是否重复。','11月9日同一普通床位计收2日费用，重复计收1日72.00元。','床位使用记录显示当日全程使用同一床位，未发生转床；费用明细两笔各72.00元，未见冲销记录。']
 ];
 samples.forEach(([item,amount,rule,content,description,evidence],i)=>{const id='DEMO-VIOLATION-YD00006-'+(i+1);if(next.some(r=>r.id===id))return;next.push({...base,id,item,code:'DEMO-VIOLATION-'+(i+1),amount,scopeAmount:amount,rule,content,description,evidence,status:'已审核',result:'违规',note:'',demo:true})});
 }
 try{storage.setItem('suspicion-review-v1',JSON.stringify(next));storage.setItem(key,'1')}catch{}
 return next;
}
