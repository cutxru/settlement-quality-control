import {elementTypes,elementDateFormats,nextElementCode,rulesUsingElement,validateElement} from './data-element-model.js';

const parseOptions=lines=>(lines||'').split(/\r?\n/).map(line=>line.trim()).filter(Boolean).map(line=>{
 const separator=line.search(/[=＝]/);
 return {value:line.slice(0,separator).trim(),label:line.slice(separator+1).trim()};
});

export default {
 props:{elements:{type:Array,required:true},modules:{type:Array,required:true},rules:{type:Array,required:true},saveElements:{type:Function,required:true}},
 data(){return {filter:{keyword:'',module:'',enabled:''},query:{keyword:'',module:'',enabled:''},page:1,pageSize:12,editor:false,editing:false,draft:{},insertMode:'',insertElementKey:'',elementTypes,elementDateFormats}},
 computed:{
  filtered(){const f=this.query,q=f.keyword.trim().toLowerCase();return this.elements.filter(e=>(!f.module||e.module===f.module)&&(!f.enabled||String(e.enabled)===f.enabled)&&(!q||(e.code+' '+e.name+' '+e.key).toLowerCase().includes(q)))},
  rows(){return this.filtered.slice((this.page-1)*this.pageSize,this.page*this.pageSize)},
  references(){return Object.fromEntries(this.elements.map(e=>[e.key,rulesUsingElement(e.key,this.rules).length]))}
 },
 watch:{
  elements(){this.page=Math.min(this.page,Math.max(1,Math.ceil(this.filtered.length/this.pageSize)))},
  'draft.type'(type){if(elementDateFormats[type]&&!elementDateFormats[type].includes(this.draft.dateFormat))this.$set(this.draft,'dateFormat',elementDateFormats[type][0])}
 },
 methods:{
  search(){this.query={...this.filter};this.page=1},
  reset(){this.filter={keyword:'',module:'',enabled:''};this.search()},
  edit(element){
   this.editing=!!element;
   const code=element?.code||nextElementCode(this.elements);
   this.draft={
    key:element?.key||'custom:'+code,code,name:element?.name||'',module:element?.module||this.modules[0]||'',parentKey:element?.parentKey||'',
    type:element?.type||'',unit:element?.unit||'',minValue:element?.minValue??'',maxValue:element?.maxValue??'',
    maxLength:element?.maxLength??'',dateFormat:element?.dateFormat||'',precision:element?.precision??'',
    codeSystem:element?.codeSystem||'',codeVersion:element?.codeVersion||'',rowSchema:(element?.rowSchema||[]).map(child=>({...child})),
    sourceSystem:element?.sourceSystem||'',sourcePath:element?.sourcePath||'',sourceNote:element?.sourceNote||'',nullMeaning:element?.nullMeaning||'',
    options:element?.options||[],optionRows:(element?.options||[]).map(o=>({...o})),optionMode:element?.optionMode||'static',optionDictionary:element?.optionDictionary||'',optionVersion:element?.optionVersion||'',optionLines:(element?.options||[]).map(o=>o.value+'='+o.label).join('\n'),
    sourceKey:element?.sourceKey||'',valueDomain:element?.valueDomain||'',description:element?.description||'',
    enabled:element?.enabled!==false,builtIn:!!element?.builtIn,updated:element?.updated||''
   };
   this.insertMode='';this.insertElementKey='';this.editor=true;
  },
  save(){
   if(!this.editing&&!this.draft.valueDomain?.trim()){this.$toast('请填写取值规则');return}
   this.draft.optionLines=this.draft.optionRows.map(o=>o.value.trim()+'='+o.label.trim()).join('\n');
   const error=validateElement(this.draft,this.elements);
   if(error){this.$toast(error);return}
   const {optionLines,optionRows,...draft}=this.draft;
   const item={
    ...draft,name:draft.name.trim(),sourceKey:draft.sourceKey.trim(),valueDomain:draft.valueDomain.trim(),updated:new Date().toLocaleString('sv-SE'),
    options:draft.type==='选项'&&draft.optionMode==='static'?parseOptions(optionLines):[],rowSchema:draft.type==='重复行'?draft.rowSchema.map(child=>({key:child.key.trim(),name:child.name.trim(),type:child.type})):[],
    minValue:['数值','金额'].includes(draft.type)?draft.minValue:'',maxValue:['数值','金额'].includes(draft.type)?draft.maxValue:'',
    unit:['数值','金额'].includes(draft.type)?draft.unit.trim():'',precision:['数值','金额'].includes(draft.type)?draft.precision:'',maxLength:draft.type==='文本'?draft.maxLength:'',
    dateFormat:elementDateFormats[draft.type]?draft.dateFormat:''
   };
   const rows=this.elements.map(e=>e.key===item.key?item:e);
   if(!this.editing)rows.unshift(item);
   if(this.saveElements(rows)===false)return;
   this.editor=false;this.reset();
  },
  async toggle(element){const count=this.references[element.key]||0;if(element.enabled&&count){try{await this.$dialog.confirm({title:'停用数据元',message:'“'+element.name+'”已被 '+count+' 条规则引用。停用后保留已有引用，新增规则时不可选择。',confirmButtonText:'停用'})}catch{return}}this.$emit('change',this.elements.map(e=>e.key===element.key?{...e,enabled:!e.enabled,updated:new Date().toLocaleString('sv-SE')}:e))},
  addChild(){this.draft.rowSchema.push({key:'',name:'',type:'文本'})},
  removeChild(index){this.draft.rowSchema.splice(index,1)},
  addOption(){if(this.draft.type!=='选项'){this.draft.type='选项';this.draft.optionMode='static'}this.draft.optionRows.push({value:'',label:''})},
  removeOption(index){this.draft.optionRows.splice(index,1)},
  insertRuleToken(){const element=this.elements.find(e=>e.key===this.insertElementKey);if(!element)return;const token=this.insertMode==='field'?'【字段：'+element.name+'】':'【引用：'+element.name+'】';this.draft.valueDomain=(this.draft.valueDomain||'')+token;this.insertMode='';this.insertElementKey=''},
  async remove(element){if(element.builtIn||rulesUsingElement(element.key,this.rules).length)return;try{await this.$dialog.confirm({title:'删除数据元',message:'确定删除“'+element.name+'”？',confirmButtonText:'删除',confirmButtonColor:'#ed6a65'})}catch{return}if(rulesUsingElement(element.key,this.rules).length){this.$toast('数据元已被规则引用，不能删除');return}this.$emit('change',this.elements.filter(e=>e.key!==element.key))}
 },
 template:`<div class="data-elements-page">
 <section class="panel filter-panel"><div class="filters"><input aria-label="搜索数据元" v-model="filter.keyword" placeholder="数据元编号 / 名称" @keyup.enter="search"><select aria-label="数据元模块筛选" v-model="filter.module"><option value="">全部模块</option><option v-for="m in modules" :key="m">{{m}}</option></select><select aria-label="数据元状态筛选" v-model="filter.enabled"><option value="">全部状态</option><option value="true">启用</option><option value="false">停用</option></select><van-button type="info" size="small" icon="search" @click="search">查询</van-button><van-button size="small" @click="reset">重置</van-button></div></section>
 <section class="panel"><div class="toolbar"><van-button type="info" size="small" icon="plus" @click="edit(null)">新增数据元</van-button><span class="toolbar-note">共 {{elements.length}} 个数据元 · 启用 {{elements.filter(e=>e.enabled).length}} 个</span></div>
 <div class="table-wrap"><table class="data-element-table"><thead><tr><th>数据元编号</th><th class="align-left">数据元名称</th><th>所属模块</th><th>数据类型</th><th>引用规则数</th><th>状态</th><th>操作</th></tr></thead><tbody><tr v-for="e in rows" :key="e.key"><td>{{e.code}}</td><td class="align-left">{{e.name}}</td><td>{{e.module}}</td><td>{{e.type||'—'}}</td><td>{{references[e.key]||0}}</td><td><span :class="['tag',e.enabled?'green':'gray']">{{e.enabled?'启用':'停用'}}</span></td><td><button class="link" @click="edit(e)">修改</button><button class="link" @click="toggle(e)">{{e.enabled?'停用':'启用'}}</button><button class="link delete-link" :disabled="e.builtIn||!!references[e.key]" :title="e.builtIn?'预置数据元支持修改或停用':references[e.key]?'已被规则引用，不能删除':'删除数据元'" @click="remove(e)">删除</button></td></tr><tr v-if="!rows.length"><td colspan="7" class="empty">暂无符合条件的数据元</td></tr></tbody></table></div>
 <div class="pagination"><span>共 {{filtered.length}} 条</span><select aria-label="数据元每页条数" v-model.number="pageSize" @change="page=1"><option :value="12">12条/页</option><option :value="20">20条/页</option></select><van-pagination v-model="page" :total-items="filtered.length" :items-per-page="pageSize" :show-page-size="5"/></div></section>
 <van-popup v-model="editor" position="center" class="edit-modal element-edit-modal" closeable :close-on-click-overlay="false" role="dialog" aria-modal="true" :aria-label="editing?'修改数据元':'新增数据元'" @keydown.esc.native="editor=false"><div class="drawer-title">{{editing?'修改数据元':'新增数据元'}}</div><div class="element-editor-body">
  <div class="element-primary-fields"><div><label for="element-parent">父级数据元</label><select id="element-parent" v-model="draft.parentKey"><option value="">请选择父级数据元</option><option v-for="e in elements.filter(item=>item.key!==draft.key&&item.enabled)" :key="e.key" :value="e.key">{{e.name}}</option></select></div></div>
  <div class="element-primary-fields element-primary-row">
   <div><label for="element-type"><em>*</em> 值类型</label><select id="element-type" aria-label="值类型" v-model="draft.type"><option value="" disabled>请选择值类型</option><option v-for="t in elementTypes" :key="t">{{t}}</option></select></div>
   <div><label for="element-module"><em>*</em> 类别</label><select id="element-module" v-model="draft.module" :disabled="draft.builtIn"><option value="" disabled>请选择类别</option><option v-for="m in modules" :key="m">{{m}}</option></select></div>
   <div><label for="element-name"><em>*</em> 数据元名称</label><input id="element-name" aria-label="数据元名称" v-model="draft.name" maxlength="80" placeholder="请输入数据元名称"></div>
  </div>
  <div class="element-value-rule"><label for="element-value-rule"><em>*</em> 取值规则 <button type="button" class="link" @click="insertMode='field'">插入字段</button><button type="button" class="link" @click="insertMode='reference'">插入引用</button></label><textarea id="element-value-rule" v-model="draft.valueDomain" rows="3" placeholder="请输入取值规则"></textarea><div v-if="insertMode" class="element-insert-picker"><select v-model="insertElementKey" :aria-label="insertMode==='field'?'选择插入字段':'选择插入引用'"><option value="">请选择数据元</option><option v-for="e in elements" :key="e.key" :value="e.key">{{e.name}}</option></select><button type="button" class="link" @click="insertRuleToken">插入</button><button type="button" class="link" @click="insertMode=''">取消</button></div><small>此处记录填报口径；自动质控条件在“质控规则”中配置。</small></div>
  <div class="element-option-section"><label>可选项</label><template v-if="draft.type==='选项'"><div><select aria-label="选项来源" v-model="draft.optionMode"><option value="static">本地选项</option><option value="dictionary">引用字典</option></select></div><div v-if="draft.optionMode==='static'"><div v-for="(option,index) in draft.optionRows" :key="index" class="element-option-row"><input :aria-label="'选项'+(index+1)+'值'" v-model="option.value" placeholder="选项值"><input :aria-label="'选项'+(index+1)+'名称'" v-model="option.label" placeholder="选项名称"><button type="button" class="link delete-link" @click="removeOption(index)">删除</button></div></div><div v-else class="form-two"><div><label>字典名称 <em>*</em></label><input v-model="draft.optionDictionary" placeholder="填写已核实的字典名称"></div><div><label>字典版本</label><input v-model="draft.optionVersion" placeholder="选填"></div><small>字典数据接入前不做自动选项校验。</small></div></template><button type="button" class="element-add-option" @click="addOption">＋ 选项</button></div>
 </div><div class="drawer-footer"><van-button size="small" @click="editor=false">取消</van-button><van-button size="small" type="info" @click="save">保存</van-button></div></van-popup>
 </div>`
};
