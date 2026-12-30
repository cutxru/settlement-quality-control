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
      processExpanded: this.layoutVariant === 'layout-c',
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
    layoutVariant(next) {
      this.relationExpanded = true;
      this.processExpanded = next === 'layout-c';
      this.collapsedCodeGroups = {};
    },
    'detail.admission'() {
      this.relationExpanded = true;
      this.processExpanded = this.layoutVariant === 'layout-c';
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
  },
};
