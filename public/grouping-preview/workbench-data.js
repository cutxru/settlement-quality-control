function createMockPatients(){
  const names=['周明远','陈玉兰','李建华','王建国','李秀英','张志强','刘桂兰','陈明华','杨玉珍','赵德胜','黄丽娟','周国平','吴淑芬','徐文杰','孙美玲','胡建军','朱晓燕','高振华','林秀兰','何志远','郭玉梅','马国庆','罗春芳','梁永康','宋丽华','郑文斌','谢淑兰','韩建华','唐桂英','冯志刚'];
  const departments=['心血管内科','呼吸内科','消化内科','神经内科','内分泌科','普通外科'];
  return names.map((name,i)=>({id:'demo-'+String(i+1).padStart(3,'0'),name,sex:i%2?'女':'男',age:i===0?65:i===1?58:i===2?72:42+(i*7)%39,weight:55000+(i*2300)%35000,hospitalDays:[75,18,65,20,10,60][i%6],icuDays:[50,0,10,5,7,36][i%6],admissionDate:"2026-05-01",defaultActualCost:[24000,499.65,133.24,166.55,120,166.55][i%6],mdtRecords:i%6===0||i%6===3?[{time:"2026-05-03 14:30",title:"多学科诊疗（MDT）记录",departments:["心血管内科","重症医学科","内分泌科"],text:"多学科共同讨论病情、诊疗方案及后续管理，已形成MDT记录。"}]:[],ventilatorHours:[120,0,48,0,96,72][i%6],isCritical:[50,0,10,5,7,36][i%6]>0,department:i===0?'呼吸内科':departments[Math.floor(i/5)%departments.length],admission:'DEMO'+String(i+1).padStart(3,'0')}));
}


// The four supplied rules are evaluated independently; one positive result is enough.
function evaluateSpecialCase(patient,payment,actualCost){
  const amount=Number(actualCost),days=Number(patient.hospitalDays),icu=Number(patient.icuDays);
  const hasCost=actualCost!==''&&actualCost!==null&&Number.isFinite(amount)&&amount>=0;
  const hasPayment=Number.isFinite(payment)&&payment>0;
  const hasDays=patient.hospitalDays!==null&&patient.hospitalDays!==undefined&&Number.isFinite(days)&&days>0;
  const hasIcu=patient.icuDays!==null&&patient.icuDays!==undefined&&Number.isFinite(icu)&&icu>=0&&hasDays&&icu<=days;
  const hasMdt=Array.isArray(patient.mdtRecords),mdt=hasMdt?patient.mdtRecords:[];
  const admission=patient.admissionDate||'2026-05-01';
  const dateAfter=(n)=>{const d=new Date(admission+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
  const end=hasDays?dateAfter(days):admission;
  const money=v=>'￥'+v.toFixed(2);
  const mark=v=>v===null?'pending':v?'met':'unmet';
  const rule=(key,title,condition,met,facts,formula,rows)=>({key,title,condition,met,status:mark(met),statusLabel:met===null?'待核对':met?'满足':'不满足',facts,formula,rows});
  const threshold=hasPayment?Math.round(payment*100)*3:null;
  const costMet=hasCost&&hasPayment?Math.round(amount*100)>=threshold:null;
  const costRows=[{time:end+' 10:00',title:'住院费用汇总',text:hasCost?'本次住院总费用 '+money(amount)+'。':'住院总费用待补充。'},{time:end+' 10:05',title:'病组支付标准',text:hasPayment?'当前病组支付标准 '+money(payment)+'，3倍标准 '+money(threshold/100)+'。':'当前病组缺少支付标准，费用倍数暂无法核对。'}];
  const dayRows=[{time:admission+' 08:00',title:'入院登记记录',text:'住院号 '+patient.admission+'，入院日期 '+admission+'。'},{time:end+' 10:00',title:'住院天数汇总',text:hasDays?'截至 '+end+'，累计住院 '+days+' 天。':'累计住院天数待补充。'}];
  const mdtRows=mdt.length?mdt.map(r=>({time:r.time,title:r.title,text:r.departments.join('、')+'共同参与。'+r.text})):[{time:end+' 10:10',title:'MDT记录核对',text:hasMdt?'当前病历未发现多学科诊疗（MDT）记录。':'MDT记录资料待补充。'}];
  const icuRows=hasIcu&&icu>0?[{time:admission+' 12:00',title:'ICU转入记录',text:'患者转入重症医学科，记录ICU入住。'},{time:dateAfter(icu)+' 12:00',title:'ICU转出记录',text:'转出ICU，累计ICU住院 '+icu+' 天。'},{time:end+' 10:00',title:'病区住院天数汇总',text:'总住院 '+days+' 天，ICU '+icu+' 天，占比 '+(icu/days*100).toFixed(1)+'%。'}]:[{time:end+' 10:00',title:'病区流转记录',text:hasIcu?'本次住院无ICU入住记录，ICU天数为0。':'ICU天数资料待补充。'}];
  return [
    rule('cost','住院费用','住院总费用 ≥ 病组支付标准 × 3',costMet,[['住院总费用',hasCost?money(amount):'—'],['病组支付标准',hasPayment?money(payment):'—']],hasCost&&hasPayment?money(amount)+(costMet?' ≥ ':' < ')+money(payment)+' × 3 = '+money(threshold/100):'支付标准或费用资料待补充',costRows),
    rule('days','住院天数','住院天数 > 60天',hasDays?days>60:null,[['累计住院',hasDays?days+'天':'—'],['规则阈值','60天']],hasDays?days+'天'+(days>60?' > ':' ≤ ')+'60天':'住院天数待补充',dayRows),
    rule('mdt','多学科诊疗（MDT）','存在多学科诊疗（MDT）',hasMdt?mdt.length>0:null,[['MDT记录',hasMdt?mdt.length+'次':'—'],['参与科室',mdt.length?[...new Set(mdt.flatMap(r=>r.departments))].join('、'):'—']],mdt.length?'已发现 '+mdt.length+' 次MDT记录':hasMdt?'未发现MDT记录':'MDT资料待补充',mdtRows),
    rule('icu','ICU住院占比','ICU天数 > 住院天数 × 0.6',hasIcu?icu*10>days*6:null,[['ICU住院',hasIcu?icu+'天':'—'],['总住院天数',hasDays?days+'天':'—']],hasIcu?icu+'天'+(icu*10>days*6?' > ':' ≤ ')+days+'天 × 0.6 = '+(days*0.6).toFixed(1)+'天（'+(icu/days*100).toFixed(1)+'%）':'ICU或总住院天数待补充',icuRows)
  ];
}

// Built-in synthetic featured cases are available in every browser. No uploaded files are included.
function createFeaturedDemoPatients(){const templates=createMockPatients();return [
{template:4,name:'许桂芳',sex:'女',age:70,admission:'SIM1645499',hospitalDays:10,defaultActualCost:120},
{template:3,name:'林启明',sex:'男',age:50,admission:'SIM1325468',weight:48000,hospitalDays:9,isCritical:false,ventilatorHours:0,defaultActualCost:20000},
{template:3,name:'沈明辉',sex:'男',age:56,admission:'SIM4978068',defaultActualCost:248.60},
{template:0,name:'郑志远',sex:'男',age:62,admission:'SIM9969980'}
].map(({template,...patient})=>({...templates[template],...patient,id:'featured-'+patient.admission,simulated:true,simulationTemplateId:templates[template].id,stage:template===0?'uncoded':'coded'}))}
