import './smart-grouping-v2.css';
import template from './smart-grouping-v2.html?raw';
import {
  PATIENT_FILTER_CHIPS,
  createInitialPatients,
  computeSchemeSettlement,
  formatMoney,
  getPatientHeadlineBalance,
  filterPatients,
  getGroupingStatusCounts,
  filterEvidence,
  getEvidenceSubTitle,
  getEvidenceText,
  groupEvidenceByCategory,
  getEvidenceSummary,
  getGroupingAnalysisSteps,
  getClinicalItemSupport,
  getRelationAnalysis,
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
      activeFilter: '已完成',
      activePatientId: first.id,
      activeSchemeId: first.defaultSchemeId || first.schemes[0].id,
      codeFilter: first.defaultCodeFilter || '',
      clinicalTab: 'diagnosis',
      analysisOpen: false,
      evidenceTab: 'medical',
      evidenceDocTypeFilter: 'all',
      originEvidence: null,
      uploadOpen: false,
      uploadFiles: [],
      uploadDragover: false,
      uploadError: '',
      uploading: false,
    };
  },
  computed: {
    filterCounts() {
      return getGroupingStatusCounts(this.patients, this.keyword);
    },
    filteredPatients() {
      return filterPatients(this.patients, this.keyword, this.activeFilter);
    },
    activePatient() {
      return this.filteredPatients.find(p => p.id === this.activePatientId) || this.filteredPatients[0] || this.patients[0];
    },
    activeScheme() {
      const p = this.activePatient;
      if (!p || !p.schemes.length) return null;
      return p.schemes.find(s => s.id === this.activeSchemeId) || p.schemes[0];
    },
    schemeTypeBadge() {
      const status = String(this.activeScheme?.groupStatus || '');
      const parts = status.split('·').map(s => s.trim()).filter(Boolean);
      return parts[1] || parts[0] || '核心病组';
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
    diagnosisList() {
      return this.activeScheme?.diagnoses || [];
    },
    primaryDiagnoses() {
      return this.diagnosisList.filter(d => d.role === '主要诊断');
    },
    otherDiagnoses() {
      return this.diagnosisList.filter(d => d.role !== '主要诊断');
    },
    procedureList() {
      return this.activeScheme?.procedures || [];
    },
    primaryProcedures() {
      return this.procedureList.filter(p => p.role === '主要手术' || p.role === '主要操作');
    },
    otherProcedures() {
      return this.procedureList.filter(p => p.role !== '主要手术' && p.role !== '主要操作');
    },
    analysisSteps() {
      return getGroupingAnalysisSteps(this.activePatient, this.activeScheme);
    },
    relationInfo() {
      return getRelationAnalysis(this.activePatient, this.activeScheme);
    },
    medicalEvidenceList() {
      return filterEvidence(this.activePatient, 'medical', this.codeFilter);
    },
    knowledgeEvidenceList() {
      return filterEvidence(this.activePatient, 'knowledge', this.codeFilter);
    },
    evidenceDocGroups() {
      return groupEvidenceByCategory(this.medicalEvidenceList, 'all');
    },
    visibleEvidenceDocGroups() {
      return groupEvidenceByCategory(this.medicalEvidenceList, this.evidenceDocTypeFilter);
    },
    evidenceSummary() {
      return getEvidenceSummary(
        this.activePatient,
        this.activeScheme,
        this.medicalEvidenceList,
        this.codeFilter,
      );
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
    evidenceSubTitle: getEvidenceSubTitle,
    evidencePlainText: getEvidenceText,
    itemSupport(item) {
      return getClinicalItemSupport(this.activePatient, item);
    },
    patientBalance(patient) {
      return getPatientHeadlineBalance(patient);
    },
    selectPatient(patient) {
      this.activePatientId = patient.id;
      this.activeSchemeId = patient.defaultSchemeId || patient.schemes[0].id;
      this.codeFilter = patient.defaultCodeFilter || '';
      this.clinicalTab = 'diagnosis';
      this.analysisOpen = false;
      this.evidenceTab = 'medical';
      this.evidenceDocTypeFilter = 'all';
      this.originEvidence = null;
    },
    selectScheme(scheme) {
      this.activeSchemeId = scheme.id;
      this.analysisOpen = false;
    },
    selectFilter(key) {
      this.activeFilter = key;
      const list = filterPatients(this.patients, this.keyword, key);
      if (list.length && !list.some(p => p.id === this.activePatientId)) {
        this.selectPatient(list[0]);
      }
    },
    resetPatientFilters() {
      this.keyword = '';
      this.activeFilter = '已完成';
    },
    isClinicalRowActive(item) {
      if (!this.codeFilter || !item) return false;
      const target = item.filterCode || item.code;
      return this.codeFilter === target || this.codeFilter === item.code;
    },
    selectClinicalRow(item) {
      if (!item) return;
      const target = item.filterCode || item.code;
      this.evidenceDocTypeFilter = 'all';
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
      this.evidenceDocTypeFilter = 'all';
    },
    copyText(text, label) {
      if (!text) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => {
          this.$message.success(`已复制${label}：${text}`);
        }).catch(() => {
          this.$message.success(`已复制${label}：${text}`);
        });
      } else {
        this.$message.success(`已复制${label}：${text}`);
      }
    },
    openOriginModal(ev) {
      this.originEvidence = ev;
    },
    openUploadDialog() {
      this.uploadFiles = [];
      this.uploadError = '';
      this.uploadDragover = false;
      this.uploading = false;
      this.uploadOpen = true;
    },
    closeUploadDialog() {
      if (this.uploading) return;
      this.uploadOpen = false;
      this.uploadError = '';
      this.uploadDragover = false;
    },
    appendUploadFiles(fileList) {
      const files = Array.from(fileList || []);
      if (!files.length) return;
      const allowedExt = /\.(pdf|docx?|xlsx?|csv|json|txt|xml)$/i;
      const maxBytes = 20 * 1024 * 1024;
      const errors = [];
      const next = [...this.uploadFiles];
      for (const file of files) {
        if (!allowedExt.test(file.name)) {
          errors.push(`不支持的文件格式：${file.name}`);
          continue;
        }
        if (file.size > maxBytes) {
          errors.push(`文件超过 20MB 限制：${file.name}`);
          continue;
        }
        const exists = next.some(f => f.name === file.name && f.size === file.size);
        if (!exists) next.push(file);
      }
      this.uploadFiles = next;
      this.uploadError = errors.join('；');
    },
    handleUploadChange(event) {
      this.appendUploadFiles(event.target?.files);
      if (event.target) event.target.value = '';
    },
    handleUploadDrop(event) {
      this.uploadDragover = false;
      this.appendUploadFiles(event.dataTransfer?.files);
    },
    removeUploadFile(idx) {
      this.uploadFiles.splice(idx, 1);
      if (!this.uploadFiles.length) this.uploadError = '';
    },
    formatFileSize(bytes) {
      const size = Number(bytes) || 0;
      if (size < 1024) return `${size} B`;
      if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
      return `${(size / (1024 * 1024)).toFixed(2)} MB`;
    },
    submitUpload() {
      if (this.uploading) return;
      if (!this.uploadFiles.length) {
        this.uploadError = '请先选择需要上传的病历文件';
        return;
      }
      this.uploading = true;
      this.uploadError = '';
      const count = this.uploadFiles.length;
      setTimeout(() => {
        this.uploading = false;
        this.uploadOpen = false;
        this.uploadFiles = [];
        this.$message.success(`已成功上传 ${count} 个病历文件`);
      }, 600);
    },
    handleKeydown(event) {
      if (event.key === 'Escape') {
        if (this.originEvidence) this.originEvidence = null;
        if (this.uploadOpen && !this.uploading) this.closeUploadDialog();
      }
    },
  },
};
