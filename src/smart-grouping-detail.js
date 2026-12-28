import './smart-grouping-detail.css';
import template from './smart-grouping-detail.html?raw';
import {
  computeDetailSettlement,
  filterDetailEvidence,
  getSmartGroupingDetail,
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
  },
  data() {
    return {
      focusKey: 'all',
      docType: 'all',
      evidenceTab: 'medical',
      processDetailExpanded: false,
      expandedIds: {},
    };
  },
  computed: {
    detail() {
      return getSmartGroupingDetail(this.patient?.admission, this.patient);
    },
    settlement() {
      return computeDetailSettlement(this.detail);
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
      this.focusKey = 'all';
      this.docType = 'all';
      this.evidenceTab = 'medical';
      this.processDetailExpanded = false;
      this.expandedIds = {};
    },
  },
  methods: {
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
    isExpanded(id) {
      return !!this.expandedIds[id];
    },
    toggleExpand(id) {
      this.$set(this.expandedIds, id, !this.expandedIds[id]);
    },
    highlightText(text, highlight) {
      const safeText = escapeHtml(text);
      if (!highlight) return safeText;
      const safeHighlight = escapeHtml(highlight);
      if (!safeText.includes(safeHighlight)) return safeText;
      return safeText.replace(safeHighlight, `<mark class="sgd-mark">${safeHighlight}</mark>`);
    },
  },
};
