import './smart-grouping-detail-variants.css';
import template from './smart-grouping-detail-variants.html?raw';
import { buildFactorDocGroups } from './smart-grouping-detail-data.js';

export default {
  name: 'SmartGroupingDetailVariants',
  template,
  props: {
    layoutVariant: {
      type: String,
      required: true,
    },
    scene: {
      type: String,
      default: '',
    },
    swapColumns: {
      type: Boolean,
      default: false,
    },
    verticalLayout: {
      type: Boolean,
      default: false,
    },
    detail: {
      type: Object,
      required: true,
    },
    factorItems: {
      type: Array,
      default: () => [],
    },
    diagnosisGroups: {
      type: Array,
      default: () => [],
    },
    procedureGroups: {
      type: Array,
      default: () => [],
    },
    settlement: {
      type: Object,
      required: true,
    },
    evidence: {
      type: Object,
      required: true,
    },
    focusKey: {
      type: String,
      default: 'all',
    },
    docType: {
      type: String,
      default: 'all',
    },
    evidenceTab: {
      type: String,
      default: 'medical',
    },
    copiedKey: {
      type: String,
      default: '',
    },
    feeEditing: {
      type: Boolean,
      default: false,
    },
    feeDraft: {
      type: Object,
      default: () => ({ actualCost: '', standardPay: '' }),
    },
    feeError: {
      type: String,
      default: '',
    },
    highlightText: {
      type: Function,
      required: true,
    },
  },
  data() {
    return {
      relationExpanded: true,
      b3RelationExpanded: false,
      processExpanded: false,
      collapsedCodeGroups: {},
    };
  },
  computed: {
    factorDocGroups() {
      return buildFactorDocGroups(this.factorItems);
    },
    isNoPaymentScene() {
      return this.scene === 'noPayment';
    },
    isUngroupedScene() {
      return this.scene === 'ungrouped';
    },
    noPaymentReason() {
      const code = this.detail?.result?.code || '当前分组';
      const standard = this.detail?.result?.standard || '当前目录';
      return `${code} 在 ${standard} 下暂未匹配到支付标准与权重，可能因医保目录尚未发布该细分组标准，或该病例付费方式不参与按病组结算。`;
    },
    ungroupedReason() {
      const standard = this.detail?.result?.standard || '当前地区目录';
      return `在 ${standard} 下该地区没有相关综合病种，暂无法匹配到对应分组。`;
    },
  },
  watch: {
    layoutVariant() {
      this.relationExpanded = true;
      this.processExpanded = false;
      this.collapsedCodeGroups = {};
    },
    'detail.admission'() {
      this.relationExpanded = true;
      this.processExpanded = false;
      this.collapsedCodeGroups = {};
    },
    feeEditing(isEditing) {
      if (!isEditing) return;
      this.$nextTick(() => {
        const input = this.$refs.actualCostInput;
        if (input && typeof input.focus === 'function') {
          input.focus();
          if (typeof input.select === 'function') input.select();
        }
      });
    },
  },
  methods: {
    isGroupCollapsed(section, key) {
      return !!this.collapsedCodeGroups[`${section}:${key}`];
    },
    toggleCodeGroup(section, key) {
      const id = `${section}:${key}`;
      this.$set(this.collapsedCodeGroups, id, !this.collapsedCodeGroups[id]);
    },
    onActualCostInput(val) {
      this.$emit('update-actual-cost', String(val || '').trim());
    },
    evidenceCountFor(itemKey) {
      const records = this.detail?.medicalRecords || [];
      return records.filter(rec => Array.isArray(rec.linkedKeys) && rec.linkedKeys.includes(itemKey)).length;
    },
    shortCategoryLabel(item, kind) {
      if (kind === 'proc') {
        return item.isPrimary ? '主手术' : '其他手术';
      }
      if (item.isPrimary || item.category === 'mainDiagnosis') return '主诊';
      const map = {
        associated: '伴随诊断',
        comorbidity: '伴随诊断',
        complications: '并发症',
        complication: '并发症',
        differential: '待确认',
        pending: '待确认',
        other: '其他诊断',
      };
      return map[item.category] || item.roleLabel || '其他诊断';
    },
    shortCategoryTone(item, kind) {
      if (kind === 'proc') {
        return item.isPrimary ? 'primary' : 'other';
      }
      if (item.isPrimary || item.category === 'mainDiagnosis') return 'primary';
      const map = {
        associated: 'comorbidity',
        comorbidity: 'comorbidity',
        complications: 'complication',
        complication: 'complication',
        differential: 'pending',
        pending: 'pending',
        other: 'other',
      };
      return map[item.category] || 'other';
    },
    formatCardLinks(linkedKeys) {
      const items = (Array.isArray(linkedKeys) ? linkedKeys : [])
        .filter(k => typeof k === 'string' && (k.startsWith('dx:') || k.startsWith('proc:')))
        .map(k => {
          const isDx = k.startsWith('dx:');
          return {
            key: k,
            prefix: isDx ? '诊' : '术',
            code: k.slice(isDx ? 3 : 5),
            type: isDx ? 'dx' : 'proc',
          };
        });
      return {
        visible: items.slice(0, 4),
        overflow: Math.max(0, items.length - 4),
      };
    },
    formatShortTime(timeStr) {
      const raw = String(timeStr || '').trim();
      if (!raw) return '';
      return /^\d{4}-/.test(raw) ? raw.slice(5) : raw;
    },
  },
};
