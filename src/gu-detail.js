import './gu-detail.css';
import template from './gu-detail.html?raw';
import {
  GU_CASE_INFO,
  GU_ITEMS,
  GU_SCHEMES,
  computeSchemeSettlement,
  computeCostBreakdown,
  getSchemeComparison,
  formatMoney,
} from './gu-detail-data.js';

export default {
  name: 'GuDetail',
  template,
  props: {
    patient: {
      type: Object,
      default: null,
    },
  },
  data() {
    return {
      info: GU_CASE_INFO,
      items: GU_ITEMS,
      schemeCodes: ['FM13', 'FM15'],
      activeScheme: 'FM13',
      activeTab: 'basis',
      tabs: [
        { key: 'basis', label: '入组依据' },
        { key: 'path', label: '入组路径' },
        { key: 'settlement', label: '结算明细' },
      ],
      caseDialogVisible: false,
      compareDialogVisible: false,
      excerptDialogVisible: false,
      activeExcerpt: null,
    };
  },
  computed: {
    scheme() {
      return GU_SCHEMES[this.activeScheme] || GU_SCHEMES.FM13;
    },
    settlement() {
      return computeSchemeSettlement(this.activeScheme);
    },
    costBreakdown() {
      return computeCostBreakdown();
    },
    comparison() {
      return getSchemeComparison();
    },
  },
  methods: {
    money(value) {
      return formatMoney(value);
    },
    openExcerpt(item) {
      this.activeExcerpt = item;
      this.excerptDialogVisible = true;
    },
    selectSchemeFromCompare(code) {
      this.activeScheme = code;
      this.compareDialogVisible = false;
    },
  },
};
