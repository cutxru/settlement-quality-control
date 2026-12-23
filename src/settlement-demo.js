const money=n=>(n/100).toFixed(2);
const cents=v=>Math.round(Number(String(v||0).replaceAll(',',''))*100)||0;
function addRepeatedDemoRows(patient){
 if(patient.id!=='DEMO202690001')return;
 const values=patient.fields;
 const add=(key,value)=>{if(values[key]==null||String(values[key]).trim()==='')values[key]=value};
 add('otherDiagnosis2','演示诊断 2');add('otherCode2','DEMO-DX02');
 add('otherDiagnosis3','演示诊断 3');add('otherCode3','DEMO-DX03');
 add('surgery2','演示手术及操作 2');add('surgeryCode2','DEMO-OP02');add('surgeryDate2',patient.discharge+' 10:00');
 add('surgery3','演示手术及操作 3');add('surgeryCode3','DEMO-OP03');add('surgeryDate3',patient.discharge+' 11:00');
 if(String(values['住院诊疗信息:诊断代码计数'])==='2')values['住院诊疗信息:诊断代码计数']='4';
 if(String(values['住院诊疗信息:手术及操作代码计数'])==='1')values['住院诊疗信息:手术及操作代码计数']='3';
}
export function populateSettlementDemo(p,fields,index=0){
 if(p.demoDataVersion===3)return p;
 if(p.demoDataVersion===1||p.demoDataVersion===2){addRepeatedDemoRows(p);p.demoDataVersion=3;return p}
 const v=p.fields||(p.fields={}),out=p.type==='门诊慢特病',surgery=p.type==='日间手术',start=v.admission||'2026-10-02',end=p.discharge||v.discharge||'2026-10-15';
 const days=out?0:Math.max(1,Math.round((Date.parse(end)-Date.parse(start))/86400000));
 const diagnosis=out?'2型糖尿病':p.dept==='骨科'?'股骨颈骨折':p.dept==='神经内科'?'脑梗死':p.dept==='妇科'?'子宫平滑肌瘤':p.dept==='呼吸内科'?'社区获得性肺炎':'冠状动脉粥样硬化性心脏病';
 const set=(key,value)=>{if(v[key]==null||String(v[key]).trim()==='')v[key]=String(value)};
 const basic={'清单流水号':p.listNo,'定点医疗机构名称':'广州市示例医院（模拟）','定点医疗机构代码':'H44010000001','医保结算等级':'三级','医保编号':'YB2026'+String(index+1).padStart(7,'0'),'病案号':p.caseNo,'申报时间':end+' 16:00:00','姓名':p.name,'性别':p.sex,'出生日期':(2026-Number(p.age))+'-08-20','年龄（岁）':p.age,'（年龄不足1周岁）年龄（天）':'不适用','国籍':'中国','民族':'汉族','患者证件类别':'居民身份证','患者证件号码':v.id||'440***********1234','职业':'职员','现住址':'广州市示例区示例路88号（模拟）','工作单位及地址':'示例单位／示例路66号（模拟）','单位电话':'020-****8800','工作单位邮编':'510000','联系人姓名':p.name.slice(0,1)+'某（模拟家属）','联系人与患者关系':'配偶','联系人地址':'广州市示例区示例路88号（模拟）','联系人电话':'138****'+String(2000+index),'医保类型':'职工基本医疗保险','特殊人员类型':'普通参保人员','参保地':'广东省广州市','新生儿入院类型':'不适用','新生儿出生体重（g）':'不适用','新生儿入院体重（g）':'不适用'};
 const clinical={'住院医疗类型':p.type,'入院途径':'门诊','治疗类别':'西医','入院时间':start,'入院科别':p.dept,'转科科别':'未转科','出院时间':end,'出院科别':p.dept,'实际住院天数':days,'门（急）诊诊断':diagnosis,'出院诊断':diagnosis,'入院病情':'有','诊断代码计数':'2','手术及操作':surgery?'皮肤病损切除术':'无','麻醉方式':surgery?'局部麻醉':'不适用','术者医师姓名':surgery?'李医师（模拟）':'不适用','术者医师代码':surgery?'YS000101':'不适用','麻醉医师姓名':surgery?'王医师（模拟）':'不适用','麻醉医师代码':surgery?'YS000102':'不适用','手术及操作起止时间':surgery?end+' 09:00—09:30':'不适用','麻醉起止时间':surgery?end+' 08:50—09:40':'不适用','手术及操作代码计数':surgery?'1':'0','呼吸机使用时间':'0小时0分','颅脑损伤患者昏迷时间':'0小时0分','重症监护病房类型':'未入住','进重症监护室时间':'不适用','出重症监护室时间':'不适用','合计（_时_分）':'0小时0分','输血品种':'未输血','输血量':'0','输血计量单位':'单位','护理天数':days,'离院方式':'医嘱离院','是否有31天内再住院计划':'无','主诊医师姓名':'陈医师（模拟）','主诊医师代码':'YS000103','责任护士姓名':'周护士（模拟）','责任护士代码':'HS000201','拟接收医疗机构':v.leave==='转院'?'广州市第二示例医院（模拟）':'不适用','再住院目的':'无','主要诊断':diagnosis,'其他诊断':'原发性高血压','主病':'不适用','主症':'不适用','主要手术及操作':surgery?'皮肤病损切除术':'无','其他手术及操作':'无','特级护理天数':'0','一级护理天数':'0','二级护理天数':days,'三级护理天数':'0'};
 const outpatient={'诊断科别':p.dept,'就诊日期':end,'病种名称':'2型糖尿病','病种代码':'E11.900','手术及操作名称':'无','手术及操作代码':'不适用'};
 for(const f of fields){if(f.module==='基本信息')set(f.key,basic[f.name]??'不适用');else if(f.module==='住院诊疗信息')set(f.key,clinical[f.name]??'不适用');else if(f.module==='门诊慢特病诊疗信息')set(f.key,outpatient[f.name]??'不适用')}
 set('diagnosis',diagnosis);set('code',out?'E11.900':'I25.100');set('otherDiagnosis','原发性高血压');set('otherCode','I10.x00');set('surgeryCode',surgery?'86.300':'不适用');set('surgeryDate',surgery?end+' 09:00':'不适用');
 const total=cents(v.fee)||1286000,pay=Math.min(cents(v.pay)||256000,total),fund=total-pay;
 const financial={'业务流水号':'JS202610'+String(index+1).padStart(6,'0'),'票据代码':'44000126','票据号码':String(10000001+index),'结算期间':start+' 至 '+end,'金额合计':money(total),'“XX（按病种收费名称+代码）”':'不适用','医保统筹基金支付':money(fund),'补充医疗保险支付':'0.00','医疗救助支付':'0.00','个人负担':money(pay),'其他支付（仅含一单制结算的基金或资金）':'0.00','个人支付':money(pay),'医保支付方式':'按病种付费','个人自付':'0.00','个人自费':money(pay),'按病种收费':money(total),'职工大额补助':'0.00','居民大病保险':'0.00','公务员医疗补助':'0.00','个人账户支付':'0.00','个人现金支付':money(pay)};
 for(const f of fields)if(f.module==='医疗收费信息'&&f.name in financial)set(f.key,financial[f.name]);
 const types=['床位费','诊察费','检查费','化验费','治疗费','手术费','护理费','卫生材料费','西药费','中药饮片费','中成药费','一般诊疗费','挂号费','其他费'],weights=surgery?[5,4,10,8,12,20,5,12,20,0,0,2,1,1]:[10,4,12,10,15,0,8,6,24,0,5,3,1,2];
 const weight=weights.reduce((a,b)=>a+b,0);let used=0,selfUsed=0;
 types.forEach((t,i)=>{const amount=i===types.length-1?total-used:Math.floor(total*weights[i]/weight);used+=amount;const self=i===types.length-1?pay-selfUsed:Math.floor(pay*weights[i]/weight);selfUsed+=self;const covered=amount-self,gradeA=Math.floor(covered*.7),gradeB=covered-gradeA;
 for(const [col,n] of Object.entries({'总额':amount,'甲类':gradeA,'乙类':gradeB,'自费':self,'其他':0}))set('医疗收费信息:'+t+'（'+col+'）',money(n));set('医疗收费信息:'+t,money(amount));});
 for(const f of fields)set(f.key,f.module==='医疗收费信息'?'0.00':'不适用');
 addRepeatedDemoRows(p);p.demoDataVersion=3;return p;
}
