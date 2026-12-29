import './drg-enrollment.css';
import template from './drg-enrollment-v2.html?raw';
import { buildDetailHash } from './detail-tab-nav.js';
import {
  DEFAULT_PATIENT_HEADER,
  EMR_MENU_ITEMS,
  HOMEPAGE_DATA,
  EMR_DOCUMENTS,
  DRG_SCHEMES,
  MEDICATION_CHECK_ITEMS,
  SURGERY_CHECK_ITEMS,
  computeEnrollmentSettlement,
  countGroupItems,
} from './drg-enrollment-data.js';

export const OTHER_SCHEMES_DETAIL_ID = 'SIM20260718';

export default {
  name: 'DrgEnrollmentV2',
  template,
  data() {
    return {
      navCollapsed: false,
      activeDocId: 'homepage',
      highlightedCode: '',
      rightTab: 'preview',
      schemes: DRG_SCHEMES,
      activeSchemeId: DRG_SCHEMES[0].id,
      resultDetailsExpanded: false,
      processDetailsExpanded: false,
      clinicalTab: 'diagnosis',
      patientHeader: DEFAULT_PATIENT_HEADER,
      menuItems: EMR_MENU_ITEMS,
      homepage: HOMEPAGE_DATA,
      documents: EMR_DOCUMENTS,
      medicationChecks: MEDICATION_CHECK_ITEMS,
      surgeryChecks: SURGERY_CHECK_ITEMS,
      actualCostOverride: null,
      editingCost: false,
      costDraft: '',
      refreshingCost: false,
      collapsedGroups: {},
      expandedEvidence: {},
    };
  },
  computed: {
    activeMenuItem() {
      return this.menuItems.find(item => item.id === this.activeDocId) || null;
    },
    activeDocument() {
      return this.documents[this.activeDocId] || null;
    },
    activeScheme() {
      return this.schemes.find(s => s.id === this.activeSchemeId) || this.schemes[0];
    },
    settlement() {
      return computeEnrollmentSettlement(this.activeScheme, this.actualCostOverride);
    },
    isCostOverridden() {
      return this.actualCostOverride !== null
        && Number(this.actualCostOverride) !== Number(this.activeScheme.defaultActualCost);
    },
    diagnosisCount() {
      return countGroupItems(this.activeScheme.diagnosisGroups);
    },
    surgeryCount() {
      return countGroupItems(this.activeScheme.surgeryGroups);
    },
    otherSchemesHash() {
      return buildDetailHash('smartGrouping', OTHER_SCHEMES_DETAIL_ID);
    },
  },
  mounted() {
    document.body.classList.add('sg-detail-active');
  },
  beforeDestroy() {
    document.body.classList.remove('sg-detail-active');
    if (this._refreshCostTimer) {
      clearTimeout(this._refreshCostTimer);
      this._refreshCostTimer = null;
    }
  },
  methods: {
    selectDoc(docId) {
      this.activeDocId = docId;
      this.highlightedCode = '';
      this.$nextTick(() => {
        if (this.$refs.docPane) this.$refs.docPane.scrollTop = 0;
      });
    },
    locateInEmr(docId, code) {
      this.activeDocId = docId || 'homepage';
      this.highlightedCode = code || '';
      this.$nextTick(() => {
        if (this.$refs.docPane) this.$refs.docPane.scrollTop = 0;
      });
    },
    openOtherSchemes() {
      if (typeof window !== 'undefined') {
        window.location.hash = this.otherSchemesHash;
      }
    },
    startEditCost() {
      this.costDraft = String(this.settlement.actualCost.toFixed(2));
      this.editingCost = true;
      this.$nextTick(() => {
        if (this.$refs.costInput) {
          this.$refs.costInput.focus();
          this.$refs.costInput.select();
        }
      });
    },
    saveActualCost() {
      const parsed = Number(this.costDraft);
      if (!Number.isFinite(parsed) || parsed < 0) {
        if (this.$message) this.$message.warning('请输入大于或等于 0 的有效费用金额');
        return;
      }
      this.actualCostOverride = Number(parsed.toFixed(2));
      this.editingCost = false;
      if (this.$message) {
        this.$message.success(`已更新实际费用并重新测算（${this.settlement.settlementType}）`);
      }
    },
    cancelEditCost() {
      this.editingCost = false;
    },
    resetActualCost() {
      this.actualCostOverride = null;
      this.editingCost = false;
      if (this.$message) this.$message.success('已恢复原始实际费用');
    },
    refreshActualCost() {
      if (this.refreshingCost) return;
      this.refreshingCost = true;
      this._refreshCostTimer = setTimeout(() => {
        this._refreshCostTimer = null;
        this.actualCostOverride = null;
        this.editingCost = false;
        this.refreshingCost = false;
        if (this.$message) {
          this.$message.success(`已刷新最新实际费用（${this.settlement.actualCostText}）`);
        }
      }, 360);
    },
    toggleGroup(groupKey) {
      this.$set(this.collapsedGroups, groupKey, !this.collapsedGroups[groupKey]);
    },
    toggleEvidence(code) {
      this.$set(this.expandedEvidence, code, !this.expandedEvidence[code]);
    },
    async copyText(text, label) {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
        } else {
          const input = document.createElement('textarea');
          input.value = text;
          input.style.position = 'fixed';
          input.style.opacity = '0';
          document.body.appendChild(input);
          input.select();
          document.execCommand('copy');
          document.body.removeChild(input);
        }
        if (this.$message) this.$message.success(`已复制${label}：${text}`);
      } catch {
        if (this.$message) this.$message.warning('复制失败，请手动选中复制');
      }
    },
    handleBackToQc() {
      this.$emit('back');
    },
  },
};
