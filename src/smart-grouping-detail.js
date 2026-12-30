import './smart-grouping-detail.css';
import template from './smart-grouping-detail.html?raw';
import SmartGroupingDetailVariants from './smart-grouping-detail-variants.js';
import SmartGroupingDetailLinkVariants from './smart-grouping-detail-link-variants.js';
import {
  buildDiagnosisGroups,
  buildFactorDocGroups,
  buildFactorItems,
  buildProcedureGroups,
  buildSchemeComparisonModel,
  computeDetailSettlement,
  filterDetailEvidence,
  getDetailLayoutVariant,
  getSmartGroupingDetailSchemes,
  validateFeeEdit,
} from './smart-grouping-detail-data.js';

function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export default {
  name: 'SmartGroupingDetail',
  components: { SmartGroupingDetailVariants, SmartGroupingDetailLinkVariants },
  template,
  props: {
    patient: {
      type: Object,
      default: null,
    },
    splitLayout: {
      type: Boolean,
      default: false,
    },
    scene: {
      type: String,
      default: '',
    },
  },
  data() {
    return {
      activeSchemeId: 'scheme-1',
      focusKey: 'all',
      docType: 'all',
      evidenceTab: 'medical',
      processExpanded: false,
      relationExpanded: true,
      collapsedCodeGroups: {},
      expandedIds: {},
      copiedKey: '',
      copiedTimer: null,
      feeOverridesByScheme: {},
      feeEditing: false,
      feeDraft: {
        actualCost: '',
        standardPay: '',
      },
      feeError: '',
      feeErrorField: '',
      compareModalVisible: false,
      compareOnlyDiff: false,
    };
  },
  computed: {
    layoutVariant() {
      if (this.splitLayout) return 'split';
      return getDetailLayoutVariant(this.patient?.admission);
    },
    isCustomVariant() {
      return (
        this.layoutVariant === 'layout-a' ||
        this.layoutVariant === 'layout-b' ||
        this.layoutVariant === 'layout-c'
      );
    },
    isLinkVariant() {
      return (
        this.layoutVariant === 'layout-d' ||
        this.layoutVariant === 'layout-e' ||
        this.layoutVariant === 'layout-f'
      );
    },
    isAnyVariant() {
      return this.isCustomVariant || this.isLinkVariant;
    },
    useModernTypography() {
      return this.layoutVariant !== 'classic';
    },
    isUngroupedScene() {
      return this.scene === 'ungrouped';
    },
    activeScene() {
      if (this.isUngroupedScene && this.activeSchemeId !== 'scheme-1') {
        return '';
      }
      return this.scene;
    },
    shouldSwapLayoutBColumns() {
      return (
        this.layoutVariant === 'layout-b' &&
        !this.scene &&
        this.activeSchemeId === 'scheme-2'
      );
    },
    shouldUseVerticalScheme3() {
      return (
        this.layoutVariant === 'layout-b' &&
        !this.scene &&
        (this.activeSchemeId === 'scheme-1' || this.activeSchemeId === 'scheme-3')
      );
    },
    rawSchemes() {
      return getSmartGroupingDetailSchemes(this.patient?.admission, this.patient);
    },
    schemeTabs() {
      const list = this.rawSchemes.map(item => ({
        id: item.id,
        tabName: item.tabName,
        sourceType: item.sourceType,
        sourceLabel: item.sourceLabel,
        sourceFullLabel: item.sourceFullLabel,
        confidence: item.confidence,
        detail: item.detail,
        settlement: computeDetailSettlement(item.detail, this.feeOverridesByScheme[item.id] || null),
      }));
      return this.isUngroupedScene ? list.filter(item => item.id !== 'scheme-3') : list;
    },
    schemeComparison() {
      return buildSchemeComparisonModel(this.schemeTabs);
    },
    visibleComparisonRows() {
      const list = this.schemeComparison.detailRows || [];
      if (!this.compareOnlyDiff) return list;
      return list.filter(row => row.hasDiff);
    },
    activeScheme() {
      return this.schemeTabs.find(item => item.id === this.activeSchemeId) || this.schemeTabs[0];
    },
    detail() {
      return this.activeScheme.detail;
    },
    factorItems() {
      return buildFactorItems(this.detail, { sourceType: this.activeScheme?.sourceType }).filter(
        item => !item.isEmpty,
      );
    },
    factorDocGroups() {
      return buildFactorDocGroups(this.factorItems);
    },
    diagnosisGroups() {
      return buildDiagnosisGroups(this.detail.diagnoses);
    },
    procedureGroups() {
      return buildProcedureGroups(this.detail.procedures);
    },
    settlement() {
      return this.activeScheme.settlement;
    },
    evidence() {
      return filterDetailEvidence(this.detail, {
        focusKey: this.focusKey,
        docType: this.docType,
      });
    },
  },
  watch: {
    'patient.admission'() {
      this.activeSchemeId = 'scheme-1';
      this.focusKey = 'all';
      this.docType = 'all';
      this.evidenceTab = 'medical';
      this.processExpanded = false;
      this.relationExpanded = true;
      this.expandedIds = {};
      this.copiedKey = '';
      this.feeOverridesByScheme = {};
      this.feeEditing = false;
      this.feeError = '';
      this.feeErrorField = '';
      this.compareModalVisible = false;
      this.compareOnlyDiff = false;
    },
    scene() {
      if (this.scene === 'ungrouped' && this.activeSchemeId === 'scheme-3') {
        this.activeSchemeId = 'scheme-1';
      }
      if (this.scene === 'ungrouped') {
        this.compareModalVisible = false;
      }
    },
  },
  mounted() {
    window.addEventListener('keydown', this.handleWindowKeydown);
  },
  beforeDestroy() {
    if (this.copiedTimer) clearTimeout(this.copiedTimer);
    window.removeEventListener('keydown', this.handleWindowKeydown);
  },
  methods: {
    handleWindowKeydown(event) {
      if (event.key === 'Escape' && this.compareModalVisible) {
        this.closeCompareModal();
      }
    },
    openCompareModal() {
      this.compareModalVisible = true;
    },
    closeCompareModal() {
      this.compareModalVisible = false;
    },
    switchSchemeFromCompare(schemeId) {
      const target = this.schemeTabs.find(item => item.id === schemeId);
      if (!target) return;
      this.selectScheme(schemeId);
      this.compareModalVisible = false;
      if (this.$message) {
        this.$message.success(`已切换至${target.tabName}（${target.sourceLabel}）`);
      }
    },
    selectScheme(schemeId) {
      if (!schemeId || this.activeSchemeId === schemeId) return;
      this.activeSchemeId = schemeId;
      this.focusKey = 'all';
      this.docType = 'all';
      this.feeEditing = false;
      this.feeError = '';
      this.feeErrorField = '';
    },
    openFeeEditor() {
      this.feeDraft = {
        actualCost: this.settlement.actualCost.toFixed(2),
        standardPay: this.settlement.standardPay.toFixed(2),
      };
      this.feeError = '';
      this.feeErrorField = '';
      this.feeEditing = true;
      this.$nextTick(() => {
        const input = this.$refs.actualCostInput;
        if (input && typeof input.focus === 'function') {
          input.focus();
          if (typeof input.select === 'function') input.select();
        }
      });
    },
    onFeeDraftInput() {
      if (!this.feeError) return;
      const result = validateFeeEdit(this.feeDraft);
      if (result.valid) {
        this.feeError = '';
        this.feeErrorField = '';
      } else {
        this.feeError = result.message;
        this.feeErrorField = result.field;
      }
    },
    updateActualCostDraft(val) {
      this.feeDraft = { ...this.feeDraft, actualCost: val };
      this.onFeeDraftInput();
    },
    cancelFeeEdit() {
      this.feeEditing = false;
      this.feeError = '';
      this.feeErrorField = '';
    },
    saveFeeEdit() {
      const result = validateFeeEdit(this.feeDraft);
      if (!result.valid) {
        this.feeError = result.message;
        this.feeErrorField = result.field;
        return;
      }
      const matchesBase =
        result.actualCost === this.settlement.baseActualCost &&
        result.standardPay === this.settlement.baseStandardPay;
      if (matchesBase) {
        this.$delete(this.feeOverridesByScheme, this.activeSchemeId);
      } else {
        this.$set(this.feeOverridesByScheme, this.activeSchemeId, {
          actualCost: result.actualCost,
          standardPay: result.standardPay,
        });
      }
      this.feeEditing = false;
      this.feeError = '';
      this.feeErrorField = '';
      if (this.$message) {
        this.$message.success('已保存费用并重新测算结余');
      }
    },
    confirmResetFee() {
      if (!this.settlement.isModified) return;
      const doReset = () => {
        this.$delete(this.feeOverridesByScheme, this.activeSchemeId);
        this.feeEditing = false;
        this.feeError = '';
        this.feeErrorField = '';
        if (this.$message) {
          this.$message.success('已重置为原始费用');
        }
      };
      if (this.$confirm) {
        this.$confirm('确定将费用恢复为原始数据吗？手动修改的数值将被清除。', '重置费用', {
          confirmButtonText: '确认重置',
          cancelButtonText: '取消',
          type: 'warning',
        })
          .then(doReset)
          .catch(() => {});
      } else {
        doReset();
      }
    },
    toggleFocus(key) {
      if (this.focusKey === key) {
        this.focusKey = 'all';
      } else {
        this.focusKey = key;
      }
      this.docType = 'all';
    },
    resetFocus() {
      this.focusKey = 'all';
      this.docType = 'all';
    },
    isGroupCollapsed(section, key) {
      return !!this.collapsedCodeGroups[`${section}:${key}`];
    },
    toggleCodeGroup(section, key) {
      const id = `${section}:${key}`;
      this.$set(this.collapsedCodeGroups, id, !this.collapsedCodeGroups[id]);
    },
    isExpanded(id) {
      return !!this.expandedIds[id];
    },
    toggleExpand(id) {
      this.$set(this.expandedIds, id, !this.expandedIds[id]);
    },
    copyField(value, fieldLabel, copyId) {
      const text = String(value || '').trim();
      if (!text) return;
      const label = fieldLabel || '内容';
      const key = copyId || `${label}:${text}`;
      const onSuccess = () => {
        this.copiedKey = key;
        if (this.copiedTimer) clearTimeout(this.copiedTimer);
        this.copiedTimer = setTimeout(() => {
          if (this.copiedKey === key) this.copiedKey = '';
        }, 1600);
        if (this.$message) {
          this.$message.success(`已复制${label}：${text}`);
        }
      };
      const onFail = () => {
        if (this.$message) {
          this.$message.error('复制失败，请手动复制');
        }
      };
      const fallbackCopy = () => {
        try {
          const ta = document.createElement('textarea');
          ta.value = text;
          ta.setAttribute('readonly', '');
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          const ok = document.execCommand('copy');
          document.body.removeChild(ta);
          if (ok) onSuccess();
          else onFail();
        } catch {
          onFail();
        }
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(onSuccess, fallbackCopy);
      } else {
        fallbackCopy();
      }
    },
    highlightText(text) {
      return escapeHtml(text);
    },
  },
};
