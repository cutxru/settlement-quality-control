import {previewWorksheet} from './case-ingest.js';

const historyKey='special-import-history-v1';
const now=()=>new Date().toLocaleString('sv-SE',{timeZone:'Asia/Shanghai'});
const paint=()=>new Promise(resolve=>setTimeout(resolve,0));
const demoStatuses=['已完成','解析中','未开始'];
const makeDemoImportRecords=()=>Array.from({length:12},(_,i)=>{
 const status=demoStatuses[i%demoStatuses.length];
 const completed=status==='已完成';
 const imported=completed?28+i*3:null,recommended=completed?8+i%7:null;
 const parseFailed=completed&&i%2===1?2:completed?0:null;
 const message=parseFailed?'2 条病例数据不完整，已跳过':'';
 return {id:'demo-'+i,time:`2026-10-${String(28-Math.floor(i/3)).padStart(2,'0')} ${String(14-i%3).padStart(2,'0')}:30:00`,fileNames:`演示批次-${String(12-i).padStart(2,'0')}.zip`,imported,recommended,notCandidate:completed?imported-recommended:null,parseFailed,status,message};
});

export function loadImportHistory(){
 try{
  const records=JSON.parse(localStorage.getItem(historyKey))||[];
  return Array.isArray(records)?records.map(r=>['待分析','分析中','解析中','未开始'].includes(r.status)?{...r,status:'未开始',message:'上次解析因页面关闭而中断，请取消后重新导入。'}:{...r,status:'已完成'}):[];
 }catch{return []}
}

export async function readArchiveCases(files,existingIds=[],isCancelled=()=>false){
 const [{default:JSZip},excelModule]=await Promise.all([import('jszip'),import('exceljs')]);
 const Excel=excelModule.default||excelModule,seen=[...existingIds],cases=[],messages=[];
 let readableFiles=0,totalRows=0,invalid=0,duplicates=0,expandedBytes=0;
 for(const file of files){
  if(isCancelled())throw Error('导入已取消');
  try{
   if(!/\.zip$/i.test(file.name))throw Error('该压缩格式暂不能解析，请重新打包为 ZIP');
   if(file.size>10*1024*1024)throw Error('单个压缩文件不能超过10MB');
   const zip=await JSZip.loadAsync(await file.arrayBuffer());
   if(isCancelled())throw Error('导入已取消');
   const entries=Object.values(zip.files).filter(e=>!e.dir&&!e.name.startsWith('__MACOSX/')&&/\.xlsx$/i.test(e.name));
   if(!entries.length)throw Error('压缩包内未找到病例数据表（.xlsx）');
   if(entries.length>50)throw Error('单个压缩包最多包含50个病例数据表');
   for(const entry of entries){
    if(isCancelled())throw Error('导入已取消');
    try{
     const declared=entry._data?.uncompressedSize;
     if(!Number.isFinite(declared)||declared>10*1024*1024||expandedBytes+declared>50*1024*1024)throw Error('解压后的病例数据超过大小限制，请拆分文件');
     expandedBytes+=declared;
     const bytes=await entry.async('uint8array');
     if(isCancelled())throw Error('导入已取消');
     const book=new Excel.Workbook();await book.xlsx.load(bytes);
     if(isCancelled())throw Error('导入已取消');
     const sheet=book.getWorksheet('病例数据')||book.worksheets[0];
     if(!sheet)throw Error('没有可用的病例数据表');
     const rows=previewWorksheet(sheet,seen);
     if(totalRows+rows.length>5000)throw Error('本次导入最多处理5000行病例，请拆分文件');
     readableFiles++;totalRows+=rows.length;
     for(const row of rows){
      if(row.errors.length){if(row.status==='重复')duplicates++;else invalid++}
      else{seen.push(row.case.id);cases.push(row.case)}
     }
    }catch(e){messages.push(file.name+' / '+entry.name+'：'+(e.message||'病例数据读取失败'))}
   }
  }catch(e){messages.push(file.name+'：'+(e.message||'压缩文件读取失败'))}
  await paint();
  if(isCancelled())throw Error('导入已取消');
 }
 if(invalid)messages.push(invalid+' 条病例数据不完整，已跳过');
 if(duplicates)messages.push(duplicates+' 条重复病例，已跳过');
 return {cases,messages,readableFiles,totalRows,parseFailed:invalid};
}

export const archiveHistoryMixin={
 data(){return {importRecords:loadImportHistory(),demoImportRecords:makeDemoImportRecords(),importHistoryPage:1,importCancellationId:null}},
 computed:{importDisplayRecords(){return this.importRecords.length?this.importRecords:this.demoImportRecords},importHistoryRows(){return this.importDisplayRecords.slice((this.importHistoryPage-1)*5,this.importHistoryPage*5)}},
 methods:{
  persistImportHistory(){try{localStorage.setItem(historyKey,JSON.stringify(this.importRecords))}catch{this.$toast('导入记录保存失败，请检查浏览器存储空间')}},
  cancelHistoryRecord(record){
   if(!['未开始','解析中'].includes(record.status))return;
   if(record.id.startsWith('demo-'))this.demoImportRecords=this.demoImportRecords.filter(r=>r.id!==record.id);
   else if(this.importBusy&&this.importRecords[0]?.id===record.id)this.importCancellationId=record.id;
   else{this.importRecords=this.importRecords.filter(r=>r.id!==record.id);this.persistImportHistory()}
   const total=this.importDisplayRecords.length;
   this.importHistoryPage=Math.max(1,Math.min(this.importHistoryPage,Math.ceil(total/5)));
   this.$toast('已取消导入');
  },
  async confirmArchiveImport(){
   if(this.importBusy)return;
   if(!this.archiveFiles.length){this.$toast('请先选择文件');return}
   const files=[...this.archiveFiles],record={id:Date.now()+'-'+Math.random().toString(36).slice(2,8),time:now(),fileNames:files.map(f=>f.name).join('、'),imported:null,recommended:null,notCandidate:null,parseFailed:null,status:'未开始',message:''};
   this.importRecords.unshift(record);this.importHistoryPage=1;this.archiveTab='history';this.importBusy=true;this.persistImportHistory();
   const isCancelled=()=>this.importCancellationId===record.id;
   try{
    await paint();if(isCancelled())return;
    record.status='解析中';this.persistImportHistory();
    const parsed=await readArchiveCases(files,this.cases.map(c=>c.id),isCancelled);
    if(isCancelled())return;
    if(!parsed.readableFiles)throw Error(parsed.messages.join('；')||'没有可读取的病例数据');
    const additions=parsed.cases.map(c=>({...c,origin:'excel',analysisStatus:'已完成',analysisError:'',createdAt:now(),updatedAt:now()}));
    record.imported=0;record.recommended=0;record.notCandidate=0;record.parseFailed=parsed.parseFailed;
    if(!additions.length){record.status='已完成';record.message=parsed.messages.join('；')||'没有可导入的病例';return}
    record.imported=additions.length;let failed=0;
    for(let i=0;i<additions.length;i+=50){
     if(isCancelled())return;
     for(const c of additions.slice(i,i+50)){
      try{if(this.evaluateCase(c).match)record.recommended++;this.$set(c,'analysisStatus','已完成')}
      catch{failed++;this.$set(c,'analysisStatus','分析失败');this.$set(c,'analysisError','病例规则分析失败，请核对数据后重新导入。')}
     }
     await paint();
    }
    if(isCancelled())return;
    if(!this.storePool([...additions,...this.cases]))throw Error('分析结果保存失败，请重新导入');
    record.notCandidate=record.imported-record.recommended-failed;
    if(failed)parsed.messages.push(failed+' 例分析失败');
    record.status='已完成';record.message=parsed.messages.join('；');
    this.reset();this.$toast.success('已导入 '+record.imported+' 例，推荐 '+record.recommended+' 例');
   }catch(e){if(!isCancelled()){record.status='已完成';record.parseFailed??=files.length;record.message=e.message||'导入分析失败，请重新选择文件'}}
   finally{
    if(isCancelled())this.importRecords=this.importRecords.filter(r=>r.id!==record.id);
    this.importCancellationId=null;this.archiveFiles=[];this.importBusy=false;this.persistImportHistory();
   }
  }
 }
};

export const importHistoryTemplate=`<section class="candidate-import-history" aria-label="导入记录"><div class="table-wrap"><table><thead><tr><th>导入时间</th><th>文件名称</th><th>导入病例数</th><th>推荐数</th><th>未入候选数</th><th>解析失败数</th><th>分析状态</th><th>操作</th></tr></thead><tbody><template v-for="r in importHistoryRows"><tr :key="r.id"><td>{{r.time}}</td><td class="import-history-file">{{r.fileNames}}</td><td>{{r.imported==null?'—':r.imported}}</td><td>{{r.recommended==null?'—':r.recommended}}</td><td>{{r.notCandidate==null?(r.imported!=null&&r.recommended!=null?r.imported-r.recommended:'—'):r.notCandidate}}</td><td>{{r.parseFailed==null?'—':r.parseFailed}}</td><td><span class="tag" :class="r.status==='已完成'?'green':r.status==='解析中'?'lightblue':'gray'">{{r.status}}</span></td><td><button v-if="r.status==='未开始'||r.status==='解析中'" class="link" :disabled="importCancellationId===r.id" @click="cancelHistoryRecord(r)">{{importCancellationId===r.id?'取消中':'取消'}}</button><span v-else>—</span></td></tr></template><tr v-if="!importDisplayRecords.length"><td colspan="8" class="empty">暂无导入记录</td></tr></tbody></table></div><div class="pagination" v-if="importDisplayRecords.length"><span>共 {{importDisplayRecords.length}} 次导入</span><van-pagination v-model="importHistoryPage" :total-items="importDisplayRecords.length" :items-per-page="5" :show-page-size="3"/></div></section>`;




