import {officialRules} from './suspicion-official-rules.js';
const STORAGE_KEY='suspicion-rule-library-v1';
const VERSION_KEY='suspicion-rule-library-nhsa-v1';
export const seedRules=officialRules;
const cloneRules=rules=>rules.map(r=>({...r,domain:({'急诊':'急诊科','住院':'各科室通用','重症医学':'重症医学科'}[r.domain]||r.domain||'各科室通用'),enabled:r.enabled!==false,scenes:[...(r.scenes||['住院','门诊'])],referenceCodes:[...(r.referenceCodes||[])]}));
function legacyDemo(r){return r.origin==='示例'||/^DEMO-R[0-9]+$/.test(r.id)||r.name==='护理执行记录完整性核查（本地示例）'&&String(r.basis||'').includes('本地演示规则')}
export function loadSuspicionRules(storage=localStorage){let current;try{current=JSON.parse(storage.getItem(STORAGE_KEY))}catch{}const valid=Array.isArray(current)?current.filter(r=>r&&r.id&&r.name):null;if(storage.getItem(VERSION_KEY)==='1')return cloneRules(valid||seedRules);if(valid&&valid.length===0){try{storage.setItem(VERSION_KEY,'1')}catch{}return []}const retained=(valid||[]).filter(r=>!legacyDemo(r));const ids=new Set(retained.map(r=>r.id));const next=cloneRules([...seedRules.filter(r=>!ids.has(r.id)),...retained]);try{if(valid&&!storage.getItem('suspicion-rule-library-backup-before-nhsa-v1'))storage.setItem('suspicion-rule-library-backup-before-nhsa-v1',JSON.stringify(valid));storage.setItem(STORAGE_KEY,JSON.stringify(next));storage.setItem(VERSION_KEY,'1')}catch{}return next}
export function persistSuspicionRules(rules,storage=localStorage){storage.setItem(STORAGE_KEY,JSON.stringify(rules))}
export function ruleCoversRecord(rule,record){
 if(rule.enabled===false)return false;
 const scenes=rule.scenes||['住院','门诊'];
 if(scenes.length&&!scenes.some(s=>String(record.scene||'').includes(s)))return false;
 if(rule.origin==='国家医保局公开'){const terms=rule.matchItems||[rule.item];return terms.some(term=>term&&String(record.item||'').includes(term))}
 if(rule.origin==='示例')return rule.key===record.rule+'|'+record.item;
 if(rule.itemCode&&String(record.code||'')!==rule.itemCode)return false;
 if(rule.item&&!String(record.item||'').includes(rule.item))return false;
 return true;
}
export function recordsForRules(records,keys,rules=loadSuspicionRules()){
 const selected=rules.filter(r=>r.enabled!==false&&keys.includes(r.key));
 return records.filter(record=>selected.some(rule=>ruleCoversRecord(rule,record)));
}
export function newSuspicionRule(rules){const id='LOCAL-'+Date.now().toString(36).toUpperCase()+'-'+Math.random().toString(36).slice(2,6).toUpperCase();return {id,key:id,name:'',family:'',item:'',itemCode:'',trigger:'',content:'',description:'',suggestion:'',domain:'各科室通用',category:'检查',scenes:['住院','门诊'],scene:'住院、门诊',source:'本地自定义',sourceLevel:'医院内部',limit:'其他',basis:'',region:'本院',effectiveDate:'',enabled:true,origin:'本地自定义',updated:''}}
