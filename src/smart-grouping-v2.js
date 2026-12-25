import './smart-grouping-v2.css';
import template from './smart-grouping-v2.html?raw';
import {
  PATIENT_FILTER_CHIPS,
  createInitialPatients,
  computeSchemeSettlement,
  formatMoney,
  getPatientHeadlineBalance,
  filterPatients,
  filterEvidence,
  createCustomScheme,
} from './smart-grouping-v2-data.js';

export default {
  template,
  data() {
    const patients = createInitialPatients();
    const first = patients[0];
    return {
      patients,
      filterChips: PATIENT_FILTER_CHIPS,
      keyword: '',
      activeFilter: 'all',
      activePatientId: first.id,
      activeSchemeId: first.defaultSchemeId || first.schemes[0].id,
      codeFilter: first.defaultCodeFilter || '',
      evidenceTab: 'medical',
      regrouping: false,
      originEvidence: null,
      newSchemeOpen: false,
      newSchemeDraft: {
        code: '',
        title: '',
        rw: '2.85',
        rate: '12800',
        ccLevel: '并发症等级 CC',
      },
    };
  },
  computed: {
    filteredPatients() {
      return filterPatients(this.patients, this.keyword, this.activeFilter);
    },
    activePatient() {
      return this.patients.find(p => p.id === this.activePatientId) || this.filteredPatients[0] || this.patients[0];
    },
    activeScheme() {
      const p = this.activePatient;
      if (!p || !p.schemes.length) return null;
      return p.schemes.find(s => s.id === this.activeSchemeId) || p.schemes[0];
    },
    settlement() {
      if (!this.activePatient || !this.activeScheme) {
        return computeSchemeSettlement(0, 0, 0.8);
      }
      return computeSchemeSettlement(
        this.activePatient.totalCost,
        this.activeScheme.payStandard,
        this.activePatient.reimbursementRate,
      );
    },
    clinicalRows() {
      if (!this.activeScheme) return [];
      const diag = (this.activeScheme.diagnoses || []).map(d => ({ ...d, kind: 'diag' }));
      const proc = (this.activeScheme.procedures || []).map(p => ({ ...p, kind: 'proc' }));
      return [...diag, ...proc];
    },
    medicalEvidenceList() {
      return filterEvidence(this.activePatient, 'medical', this.codeFilter);
    },
    knowledgeEvidenceList() {
      return filterEvidence(this.activePatient, 'knowledge', this.codeFilter);
    },
    activeEvidenceList() {
      return this.evidenceTab === 'knowledge'
        ? this.knowledgeEvidenceList
        : this.medicalEvidenceList;
    },
  },
  mounted() {
    document.body.classList.add('sg-detail-active');
    window.addEventListener('keydown', this.handleKeydown);
  },
  beforeDestroy() {
    document.body.classList.remove('sg-detail-active');
    window.removeEventListener('keydown', this.handleKeydown);
  },
  methods: {
    formatMoney,
    patientBalance(patient) {
      return getPatientHeadlineBalance(patient);
    },
    statusToneClass(status) {
      if (status === '已确认') return 'is-confirmed';
      if (status === '有风险') return 'is-risk';
      return 'is-pending';
    },
    ccToneClass(cc) {
      if (cc === 'MCC') return 'is-mcc';
      if (cc === 'CC') return 'is-cc';
      if (cc === '异常' || cc === '待补录') return 'is-warn';
      return 'is-neutral';
    },
    alertIcon(type) {
      if (type === 'error') return '✕';
      if (type === 'warning') return '!';
      if (type === 'success') return '✓';
      return 'i';
    },
    selectPatient(patient) {
      this.activePatientId = patient.id;
      this.activeSchemeId = patient.defaultSchemeId || patient.schemes[0].id;
      this.codeFilter = patient.defaultCodeFilter || '';
      this.evidenceTab = 'medical';
      this.originEvidence = null;
    },
    selectScheme(scheme) {
      this.activeSchemeId = scheme.id;
    },
    resetPatientFilters() {
      this.keyword = '';
      this.activeFilter = 'all';
    },
    isClinicalRowActive(item) {
      if (!this.codeFilter) return false;
      const target = item.filterCode || item.code;
      return this.codeFilter === target || this.codeFilter === item.code;
    },
    selectClinicalRow(item) {
      const target = item.filterCode || item.code;
      if (this.codeFilter === target) {
        this.codeFilter = '';
        return;
      }
      this.codeFilter = target;
      const medMatches = filterEvidence(this.activePatient, 'medical', target).length;
      const kbMatches = filterEvidence(this.activePatient, 'knowledge', target).length;
      if (medMatches === 0 && kbMatches > 0) {
        this.evidenceTab = 'knowledge';
      } else {
        this.evidenceTab = 'medical';
      }
    },
    clearCodeFilter() {
      this.codeFilter = '';
    },
    openOriginModal(ev) {
      this.originEvidence = ev;
    },
    openNewSchemeDialog() {
      const isDip = this.activePatient?.payMode === 'DIP';
      this.newSchemeDraft = {
        code: isDip ? 'K80.0:51.23' : 'FM11',
        title: '',
        rw: isDip ? '1450' : '2.85',
        rate: isDip ? '10' : '12800',
        ccLevel: isDip ? '核心病种' : '并发症等级 CC',
      };
      this.newSchemeOpen = true;
    },
    submitNewScheme() {
      if (!this.newSchemeDraft.code.trim() || !this.newSchemeDraft.title.trim()) {
        this.$message.warning('请填写分组编码和分组名称');
        return;
      }
      const created = createCustomScheme(this.activePatient, this.newSchemeDraft);
      this.activePatient.schemes.push(created);
      this.activeSchemeId = created.id;
      this.newSchemeOpen = false;
      this.$message.success(`已新建并切换至 ${created.name}（${created.code}）`);
    },
    async confirmCurrentScheme() {
      const p = this.activePatient;
      const s = this.activeScheme;
      if (!p || !s) return;
      try {
        await this.$confirm(
          `确认将「${s.name} · ${s.code}」设为患者 ${p.name} 的最终入组方案吗？`,
          '确认当前方案',
          {
            confirmButtonText: '确认方案',
            cancelButtonText: '取消',
            type: 'info',
          },
        );
      } catch {
        return;
      }
      p.status = '已确认';
      p.confirmedSchemeId = s.id;
      p.defaultSchemeId = s.id;
      this.$message.success(`已确认 ${p.name} 的 ${s.name}（${s.code}）`);
    },
    regroupPatient() {
      if (this.regrouping || !this.activePatient) return;
      this.regrouping = true;
      const patientName = this.activePatient.name;
      setTimeout(() => {
        this.regrouping = false;
        this.$message.success(`已完成 ${patientName} 的智能重新分组校验`);
      }, 450);
    },
    exportSettlement() {
      const p = this.activePatient;
      const s = this.activeScheme;
      if (!p || !s) return;
      const st = this.settlement;
      const rows = [
        ['患者姓名', '住院号', '科室', '付费模式', '当前方案', '分组编码', '分组名称', '支付标准', '实际总费用', '预计盈亏', '统筹基金支付', '个人自付'],
        [p.name, p.admissionNo, p.department, p.payMode, s.name, s.code, s.title, st.payStandard.toFixed(2), st.totalCost.toFixed(2), st.balance.toFixed(2), st.fundPay.toFixed(2), st.selfPay.toFixed(2)],
      ];
      const csv = '\uFEFF' + rows.map(r => r.map(x => `"${String(x).replaceAll('"', '""')}"`).join(',')).join('\r\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${p.name}_${s.code}_结算清单.csv`;
      a.click();
      URL.revokeObjectURL(url);
      this.$message.success(`已导出 ${p.name} 结算清单`);
    },
    handleKeydown(event) {
      if (event.key === 'Escape') {
        if (this.originEvidence) this.originEvidence = null;
        if (this.newSchemeOpen) this.newSchemeOpen = false;
      }
    },
  },
};
