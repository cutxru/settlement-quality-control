import {loadDataElements,DATA_ELEMENT_STORAGE_KEY,unavailableConditionElement} from './data-element-model.js';
import {conditionText} from './rule-condition.js';
import {checkElementValue} from './data-element-check.js';

export function dataElementState(specification){return {
 data(){return {dataElements:loadDataElements(specification.fields)}},
 computed:{ruleElementModules(){return [...new Set([...specification.meta.modules,...this.dataElements.map(f=>f.module)])]}},
 methods:{
  saveDataElements(elements){
   try{localStorage.setItem(DATA_ELEMENT_STORAGE_KEY,JSON.stringify(elements))}catch{this.$toast('保存失败，请检查浏览器存储空间');return false}
   this.dataElements=elements;
   this.rules=this.rules.map(r=>({...r,fieldName:elements.find(f=>f.key===r.field)?.name||r.fieldName,...(r.conditionBuilder?{condition:conditionText(r.conditionBuilder,elements)}:{})}));
   this.$toast.success('数据元已保存');return true;
  },
  validateManagedCondition(){
   const c=this.conditionDraft,original=this.rules.find(r=>r.id===this.editing);
   if(unavailableConditionElement(c,this.dataElements,original))return '请选择已启用的数据元；已有规则可保留原来的引用';
   const left=this.dataElements.find(element=>element.key===c.left);
   if(c.operator==='invalid'){
    if(!left?.type)return '请先配置该数据元的数据类型';
    if(left.type==='选项'&&!left.options?.length)return '请先配置数据元选项';
    if(['日期','时间','日期时间'].includes(left.type)&&!left.dateFormat)return '请先配置日期时间格式';
   }
   if(['gt','gte','lt','lte'].includes(c.operator)){
    if(!['数值','日期','时间','日期时间'].includes(left?.type))return '大小比较仅支持数值或日期时间数据元';
    if(c.rightType==='reference'&&this.dataElements.find(element=>element.key===c.rightField)?.type!==left.type)return '比较的两个数据元类型应一致';
    if(c.rightType==='literal'&&checkElementValue(left,c.rightValue).status!=='valid')return '固定值不符合左侧数据元的类型配置';
   }
   if(['eq','ne'].includes(c.operator)&&c.rightType==='literal'&&left?.type==='选项'&&checkElementValue(left,c.rightValue).status!=='valid')return '固定值不在数据元选项中';
   return '';
  }
 }
}}
