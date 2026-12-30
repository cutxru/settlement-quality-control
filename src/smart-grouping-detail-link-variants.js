import './smart-grouping-detail-link-variants.css';
import template from './smart-grouping-detail-link-variants.html?raw';
import {
  buildFactorDocGroups,
  getEvidenceForClinicalItem,
} from './smart-grouping-detail-data.js';

export default {
  name: 'SmartGroupingDetailLinkVariants',
  template,
  props: {
    layoutVariant: {
      type: String,
      required: true,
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
      clinicalTab: 'diagnosis',
      processExpanded: false,
      relationExpanded: this.layoutVariant === 'layout-f',
      collapsedCodeGroups: {},
      inlineExpandedKey: '',
    };
  },
  computed: {
    factorDocGroups() {
      return buildFactorDocGroups(this.factorItems);
    },
    activeClinicalGroups() {
      return this.clinicalTab === 'procedure'
        ? this.procedureGroups
        : this.diagnosisGroups;
    },
    activeClinicalSection() {
      return this.clinicalTab === 'procedure' ? 'proc' : 'dx';
    },
    inlineEvidenceMap() {
      const map = {};
      const items = [
        ...(this.detail?.diagnoses || []),
        ...(this.detail?.procedures || []),
      ];
      for (const item of items) {
        map[item.key] = getEvidenceForClinicalItem(this.detail, item.key);
      }
      return map;
    },
  },
  watch: {
    layoutVariant: {
      immediate: true,
      handler(next) {
        this.clinicalTab = 'diagnosis';
        this.processExpanded = false;
        this.relationExpanded = next === 'layout-f';
        this.collapsedCodeGroups = {};
        this.initDefaultInlineKey(next);
      },
    },
    'detail.admission'() {
      this.clinicalTab = 'diagnosis';
      this.processExpanded = false;
      this.relationExpanded = this.layoutVariant === 'layout-f';
      this.collapsedCodeGroups = {};
      this.initDefaultInlineKey(this.layoutVariant);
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
    initDefaultInlineKey(variant) {
      if (variant === 'layout-f') {
        const firstDx = this.detail?.diagnoses?.[0];
        this.inlineExpandedKey = firstDx ? firstDx.key : '';
      } else {
        this.inlineExpandedKey = '';
      }
    },
    isGroupCollapsed(section, key) {
      return !!this.collapsedCodeGroups[`${section}:${key}`];
    },
    toggleCodeGroup(section, key) {
      const id = `${section}:${key}`;
      this.$set(this.collapsedCodeGroups, id, !this.collapsedCodeGroups[id]);
    },
    getItemEvidence(itemKey) {
      return this.inlineEvidenceMap[itemKey] || { medical: [], knowledge: [], total: 0 };
    },
    toggleInlineItem(itemKey) {
      if (this.inlineExpandedKey === itemKey) {
        this.inlineExpandedKey = '';
        if (this.focusKey === itemKey) {
          this.$emit('reset-focus');
        }
      } else {
        this.inlineExpandedKey = itemKey;
        if (this.focusKey !== itemKey) {
          this.$emit('toggle-focus', itemKey);
        }
      }
    },
    onActualCostInput(val) {
      this.$emit('update-actual-cost', String(val || '').trim());
    },
  },
};
