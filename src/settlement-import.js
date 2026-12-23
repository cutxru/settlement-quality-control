import template from './settlement-import.html?raw';
export default {
 props:{value:Boolean,requireTaskName:Boolean,requireVisitType:Boolean,busy:Boolean,importError:String,planTitle:{type:String,default:'创建质控计划'},archiveLabel:{type:String,default:'病例与清单压缩包'}},
 data(){return {taskName:'',visitType:'',archive:null,step:1,caseFiles:[],settlementFiles:[],error:''}},
 computed:{archiveUploadFiles(){return this.archive?[{name:this.archive.name,uid:this.archive.uid,raw:this.archive,status:"ready"}]:[]},caseUploadFiles(){return this.caseFiles.map(f=>({name:f.name,uid:f.uid,raw:f,status:'ready'}))},settlementUploadFiles(){return this.settlementFiles.map(f=>({name:f.name,uid:f.uid,raw:f,status:'ready'}))}},
 watch:{value(open){if(open)this.reset()}},
 methods:{
 selectArchive(file){this.error='';if(!/\.zip$/i.test(file.name)){this.error='请上传 ZIP 格式的压缩包';return}this.archive=file.raw},
 removeArchive(file){if(this.archive?.uid===file.uid)this.archive=null},
 reset(){this.taskName='';this.visitType='';this.archive=null;this.step=1;this.caseFiles=[];this.settlementFiles=[];this.error=''},addFile(type,file){const key=type==='cases'?'caseFiles':'settlementFiles',raw=file.raw||file;this[key]=[...this[key],raw].filter((f,i,all)=>all.findIndex(x=>x.name===f.name&&x.size===f.size&&x.lastModified===f.lastModified)===i);this.error=''},removeFile(type,file){const key=type==='cases'?'caseFiles':'settlementFiles';this[key]=this[key].filter(f=>!(file.uid!=null&&f.uid===file.uid)&&!(f.name===file.name&&f.size===(file.raw||file).size))},next(){this.error='';this.step=2},previous(){this.step=1;this.error=''},close(){this.$emit('input',false)},confirm(){if(this.busy)return;this.error='';
 if(this.requireTaskName){
  if(!this.taskName.trim()){this.error='请输入计划名称';return}
  if(this.requireVisitType&&!['住院','门诊慢特病'].includes(this.visitType)){this.error='请选择医疗类型';return}
  if(!this.archive){this.error='请选择一个 ZIP 压缩包';return}
  this.$emit('confirm',{taskName:this.taskName.trim(),...(this.requireVisitType?{visitType:this.visitType}:{}),archive:this.archive});return;
 }
 this.$emit('confirm',{taskName:this.taskName.trim(),caseFiles:[...this.caseFiles],settlementFiles:[...this.settlementFiles]});this.$emit('input',false)}},
 template
};
