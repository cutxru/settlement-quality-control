import './smart-grouping.css';
import template from './smart-grouping.html?raw';
import SmartGroupingDetail from './smart-grouping-detail.js';
import {
  buildDetailHref,
  openDetailInNewTab,
  parseHashRoute,
  setDetailDocumentTitle,
} from './detail-tab-nav.js';

const settlementMethods = [
  '职工',
  '居民',
  '新农合',
  '贫困救助',
  '商保',
  '全公费',
  '全自费',
  '其他社会保险',
  '其他',
];

const groupingStatuses = ['未开始', '执行中', '已完成', '分组失败'];

const SCENE_ACTION_SOURCE_ID = 'SIM9969980';

const SCENE_ACTION_BY_ADMISSION = {
  SIM1325470: { scene: 'repeat' },
  SIM1645499: { scene: 'noPayment' },
  DRG001: { scene: 'ungrouped' },
};

const toPatientRow = ([name, admission, department, admissionTime, dischargeTime, settlementMethod, groupingScheme, groupingStatus, hasWorkbench, statusNote, uploadedAt, parseStartedAt, parseCompletedAt, groupCompletedAt]) => ({
  id: admission,
  name,
  admission,
  department,
  admissionTime,
  dischargeTime,
  settlementMethod,
  groupingScheme,
  groupingStatus,
  hasWorkbench,
  statusNote,
  uploadedAt,
  parseStartedAt,
  parseCompletedAt,
  groupCompletedAt,
  sample: true,
});

const detailOnlyPatients = [
  ['顾明远', 'SIM20260718', '心血管内科', '2026-07-10', '2026-07-18', '职工', '北京市 DRG 2.0', '已完成', true, '', '2026-07-18 14:20:05', '2026-07-18 14:20:14', '2026-07-18 14:21:03', '2026-07-18 14:21:18'],
].map(toPatientRow);

const samplePatients = [
  ['周明哲', 'SIM20260801', '呼吸内科', '2026-05-01', '2026-07-15', '职工', '北京市 DRG 2.0', '已完成', true, '', '2026-07-15 10:12:04', '2026-07-15 10:12:13', '2026-07-15 10:13:02', '2026-07-15 10:13:18'],
  ['孙雅琴', 'SIM20260802', '呼吸内科', '2026-05-01', '2026-07-15', '居民', '北京市 DRG 2.0', '已完成', true, '', '2026-07-15 09:42:11', '2026-07-15 09:42:19', '2026-07-15 09:43:15', '2026-07-15 09:43:31'],
  ['吴国强', 'SIM20260803', '呼吸内科', '2026-05-01', '2026-07-15', '职工', '北京市 DRG 2.0', '已完成', true, '', '2026-07-15 09:20:08', '2026-07-15 09:20:17', '2026-07-15 09:21:06', '2026-07-15 09:21:22'],
  ['林启明', 'SIM1325468', '心血管内科', '2026-05-01', '2026-05-10', '职工', '北京市 DRG 2.0', '已完成', true, '', '2026-05-10 11:30:12', '2026-05-10 11:30:20', '2026-05-10 11:31:05', '2026-05-10 11:31:19'],
  ['周丽华', 'SIM20260519', '神经内科', '2026-05-14', '2026-05-20', '贫困救助', '北京市 DRG 2.0', '执行中', false, '正在解析病历诊断、手术记录并匹配分组规则，请稍候查看结果。', '2026-05-20 14:22:18', '2026-05-20 14:22:26', '', ''],
  ['郑志远', 'SIM9969980', '呼吸内科', '2026-05-01', '2026-07-15', '居民', '北京市 DRG 2.0', '已完成', true, '', '2026-07-15 09:05:31', '2026-07-15 09:05:40', '2026-07-15 09:06:52', '2026-07-15 09:07:11'],
  ['陈建国', 'SIM20260518', '骨科', '2026-05-12', '2026-05-18', '全自费', '', '未开始', false, '该病历尚未提交智能分组，待触发分组任务后生成入组方案。', '2026-05-18 16:40:05', '', '', ''],
  ['王建平', 'SIM1325470', '心血管内科', '2026-05-01', '2026-05-10', '职工', '北京市 DRG 2.0', '已完成', true, '', '2026-05-10 11:30:12', '2026-05-10 11:30:20', '2026-05-10 11:31:05', '2026-05-10 11:31:19'],
  ['刘海涛', 'SIM20260515', '普外科', '2026-05-06', '2026-05-15', '全公费', '韶关市 DIP 2.0', '分组失败', false, '病历缺少主要诊断 ICD-10 编码，无法匹配有效入组目录，请核对病历后重试。', '2026-05-15 09:12:08', '2026-05-15 09:12:15', '2026-05-15 09:13:42', '2026-05-15 09:13:58'],
  ['许桂芳', 'SIM1645499', '心血管内科', '2026-05-01', '2026-05-11', '新农合', '韶关市 DIP 2.0', '已完成', true, '', '2026-05-11 08:48:20', '2026-05-11 08:48:29', '2026-05-11 08:49:16', '2026-05-11 08:49:33'],
  ['赵志明', 'DRG001', '消化内科', '2026-05-01', '2026-05-09', '商保', '北京市 DRG 2.0', '已完成', true, '', '2026-05-09 15:10:04', '2026-05-09 15:10:12', '2026-05-09 15:10:58', '2026-05-09 15:11:15'],
].map(toPatientRow);

function normalizeSettlementMethod(raw) {
  const text = String(raw || '').trim();
  if (!text) return '';
  if (settlementMethods.includes(text)) return text;
  if (text.includes('职工')) return '职工';
  if (text.includes('居民')) return '居民';
  if (text.includes('农合') || text.includes('农村合作')) return '新农合';
  if (text.includes('贫困') || text.includes('救助')) return '贫困救助';
  if (text.includes('商保') || text.includes('商业')) return '商保';
  if (text.includes('公费')) return '全公费';
  if (text.includes('自费')) return '全自费';
  if (text.includes('其他社会保险') || text.includes('社会保险')) return '其他社会保险';
  return '其他';
}

function normalizeGroupingStatus(raw, fallback = '未开始') {
  const text = String(raw || '').trim();
  return groupingStatuses.includes(text) ? text : fallback;
}

function inDateRange(value, range) {
  if (!Array.isArray(range) || range.length !== 2 || (!range[0] && !range[1])) return true;
  const date = String(value || '').slice(0, 10);
  if (!date) return false;
  if (range[0] && date < range[0]) return false;
  if (range[1] && date > range[1]) return false;
  return true;
}

function openRecords() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('qc-smart-grouping-v1', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('records', { keyPath: 'id' });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function accessRecords(mode, operation) {
  const database = await openRecords();
  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction('records', mode);
      const request = operation(transaction.objectStore('records'));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onabort = () => reject(transaction.error);
      transaction.onerror = () => reject(transaction.error);
    });
  } finally {
    database.close();
  }
}

function firstText(record, keys) {
  return keys.map(key => record?.[key]).find(value =>
    (typeof value === 'string' || typeof value === 'number') && String(value).trim());
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

function formatDateTime(value) {
  if (value === null || value === undefined || value === '') return '';
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return '';
    if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(trimmed)) return trimmed;
    const numeric = Number(trimmed);
    const d = Number.isFinite(numeric) ? new Date(numeric) : new Date(trimmed.replace(' ', 'T'));
    if (Number.isNaN(d.getTime())) return '';
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
  }
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
}

async function readPatient(file) {
  if (!/\.json$/i.test(file.name)) return { groupingStatus: '未开始' };
  try {
    const record = JSON.parse((await file.text()).replace(/^\uFEFF/, ''));
    const patient = record?.patient || record?.['患者信息'] || record;
    return {
      name: firstText(patient, ['name', 'patientName', '姓名', '患者姓名']),
      admission: firstText(patient, ['admission', 'admissionNo', 'caseNo', '住院号', '病案号']),
      department: firstText(patient, ['department', 'dept', '科室', '出院科室']),
      admissionTime: firstText(patient, ['admissionTime', 'admissionDate', '入院时间', '入院日期']),
      dischargeTime: firstText(patient, ['dischargeTime', 'dischargeDate', '出院时间', '出院日期']),
      settlementMethod: normalizeSettlementMethod(
        firstText(patient, ['settlementMethod', 'medicalPaymentType', 'insuranceType', '医疗结算方式', '医疗付费方式', '医保类型']),
      ),
      groupingScheme: firstText(patient, ['groupingScheme', 'scheme', '分组方案']),
      groupingStatus: normalizeGroupingStatus(firstText(patient, ['groupingStatus', 'status', '分组状态']), '未开始'),
      parseStartedAt: firstText(patient, ['parseStartedAt', 'parseStartTime', '开始解析时间', '开始解析']),
      parseCompletedAt: firstText(patient, ['parseCompletedAt', 'parseEndTime', '解析完成时间', '解析完成']),
      groupCompletedAt: firstText(patient, ['groupCompletedAt', 'groupEndTime', '分组完成时间', '分组完成']),
    };
  } catch {
    return { groupingStatus: '未开始' };
  }
}

export default {
  components: { SmartGroupingDetail },
  template,
  data() {
    return {
      uploads: [],
      activeTab: 'completed',
      keyword: '',
      department: '',
      settlementMethod: '',
      admissionRange: null,
      dischargeRange: null,
      settlementMethods,
      groupingStatuses,
      page: 1,
      pageSize: 10,
      current: null,
      detailScene: '',
      busy: false,
      loading: true,
      fileUrl: '',
      fileText: '',
      previewError: '',
      previewLoading: false,
      timeDialogVisible: false,
      timeDialogRow: null,
    };
  },
  computed: {
    departments() {
      const seen = new Set();
      return [...this.uploads, ...samplePatients]
        .map(row => String(row.department || '').trim())
        .filter(dept => dept && !seen.has(dept) && seen.add(dept));
    },
    hasActiveFilters() {
      return !!(
        this.keyword.trim() ||
        this.department ||
        this.settlementMethod ||
        (Array.isArray(this.admissionRange) && this.admissionRange.length === 2) ||
        (Array.isArray(this.dischargeRange) && this.dischargeRange.length === 2)
      );
    },
    baseFiltered() {
      const keyword = this.keyword.trim().toLowerCase();
      return [...this.uploads, ...samplePatients].filter(row => (
        (!this.department || row.department === this.department) &&
        (!this.settlementMethod || row.settlementMethod === this.settlementMethod) &&
        inDateRange(row.admissionTime, this.admissionRange) &&
        inDateRange(row.dischargeTime, this.dischargeRange) &&
        (!keyword || [row.name, row.admission].some(value => String(value ?? '').toLowerCase().includes(keyword)))
      ));
    },
    statusTabs() {
      const counts = { completed: 0, inProgress: 0, failed: 0 };
      for (const row of this.baseFiltered) {
        counts[this.tabKeyForRow(row)]++;
      }
      return [
        { key: 'completed', label: '已完成', count: counts.completed },
        { key: 'inProgress', label: '进行中', count: counts.inProgress },
        { key: 'failed', label: '已失败', count: counts.failed },
      ];
    },
    filtered() {
      return this.baseFiltered.filter(row => this.tabKeyForRow(row) === this.activeTab);
    },
    pageRows() {
      const start = (this.page - 1) * this.pageSize;
      return this.filtered.slice(start, start + this.pageSize);
    },
    showActionColumn() {
      return this.activeTab === 'completed' || this.activeTab === 'failed' || this.filtered.some(row => !row.sample);
    },
    actionColumnWidth() {
      if (this.activeTab === 'failed' && this.filtered.some(row => !row.sample)) return 132;
      if (this.activeTab === 'completed') return 108;
      return this.activeTab === 'failed' ? 104 : 96;
    },
    timeDialogSteps() {
      const row = this.timeDialogRow;
      if (!row) return [];
      const defs = [
        { key: 'uploadedAt', label: '上传时间' },
        { key: 'parseStartedAt', label: '开始解析' },
        { key: 'parseCompletedAt', label: '解析完成' },
        { key: 'groupCompletedAt', label: '分组完成' },
      ];
      return defs.map(def => {
        const formatted = formatDateTime(row[def.key]);
        return {
          key: def.key,
          label: def.label,
          time: formatted || '—',
          done: !!formatted,
        };
      });
    },
    emptyText() {
      if (this.hasActiveFilters) return '暂无符合条件的患者';
      if (this.activeTab === 'completed') return '暂无已完成分组的患者';
      if (this.activeTab === 'inProgress') return '暂无进行中的患者';
      return '暂无分组失败的患者';
    },
    isGuDetail() {
      return !!(this.current && this.current.admission === 'SIM20260718');
    },
    groupingUrl() {
      const params = new URLSearchParams({ admission: this.current.admission });
      if (this.current.settlementMethod) params.set('settlement', this.current.settlementMethod);
      return import.meta.env.BASE_URL + 'grouping-preview/workbench.html?' + params.toString();
    },
    fileKind() {
      const name = this.current?.fileName || '';
      if (/\.(png|jpe?g)$/i.test(name)) return 'image';
      if (/\.pdf$/i.test(name)) return 'pdf';
      if (/\.(txt|json)$/i.test(name)) return 'text';
      return 'download';
    },
  },
  watch: {
    activeTab() { this.page = 1; },
    keyword() { this.page = 1; },
    department() { this.page = 1; },
    settlementMethod() { this.page = 1; },
    admissionRange() { this.page = 1; },
    dischargeRange() { this.page = 1; },
    current() { this.syncDetailClass(); },
  },
  async created() {
    window.addEventListener('message', this.handleFrameMessage);
    window.addEventListener('hashchange', this.syncFromHash);
    this.syncFromHash();
    try {
      const records = await accessRecords('readonly', store => store.getAll());
      this.uploads = records.sort((left, right) => right.uploadedAt - left.uploadedAt);
      this.syncFromHash();
    } catch {
      this.$message.error('暂时无法读取已上传病历');
    } finally {
      this.loading = false;
    }
  },
  beforeDestroy() {
    window.removeEventListener('message', this.handleFrameMessage);
    window.removeEventListener('hashchange', this.syncFromHash);
    document.body.classList.remove('sg-detail-active');
    setDetailDocumentTitle('');
    this.releasePreview();
  },
  methods: {
    rowStatus(row) {
      if (!row) return '未开始';
      return normalizeGroupingStatus(row.groupingStatus, row.sample ? '已完成' : '未开始');
    },
    tabKeyForRow(row) {
      const status = this.rowStatus(row);
      if (status === '已完成') return 'completed';
      if (status === '分组失败') return 'failed';
      return 'inProgress';
    },
    selectTab(key) {
      if (this.activeTab === key) return;
      this.activeTab = key;
    },
    canViewDetail(row) {
      return this.rowStatus(row) === '已完成';
    },
    rowActionMeta(row) {
      if (!row || !this.canViewDetail(row)) return null;
      const mapped = SCENE_ACTION_BY_ADMISSION[row.admission];
      if (mapped) {
        return {
          label: '详情',
          href: buildDetailHref('smartGrouping', SCENE_ACTION_SOURCE_ID, { scene: mapped.scene }),
        };
      }
      return {
        label: '详情',
        href: this.detailHref(row),
      };
    },
    rowClassName({ row }) {
      return this.canViewDetail(row) ? 'sg-row-clickable' : 'sg-row-static';
    },
    detailHref(row, scene = '') {
      if (!row) return '#smartGrouping';
      return buildDetailHref('smartGrouping', row.admission || row.id, scene ? { scene } : {});
    },
    syncFromHash() {
      const route = parseHashRoute(window.location.hash);
      if (route.page && route.page !== 'smartGrouping') return;
      if (!route.detailId) {
        if (this.current) {
          this.releasePreview();
          this.current = null;
          this.detailScene = '';
          setDetailDocumentTitle('');
        }
        return;
      }
      const target = [...this.uploads, ...samplePatients, ...detailOnlyPatients].find(
        row => String(row.admission || '') === route.detailId || String(row.id || '') === route.detailId,
      );
      if (target) {
        this.detailScene = route.params?.scene || '';
        if (!this.current || this.current.id !== target.id) {
          this.open(target);
        }
        setDetailDocumentTitle(`${target.name || '患者'} · 智能分组详情`);
      }
    },
    handleRowClick(row, column, event) {
      const action = this.rowActionMeta(row);
      if (!action) return;
      if (event && event.target && event.target.closest('a, button')) return;
      const selection = window.getSelection ? String(window.getSelection()) : '';
      if (selection) return;
      openDetailInNewTab(action.href);
    },
    openTimeDialog(row) {
      this.timeDialogRow = row;
      this.timeDialogVisible = true;
    },
    statusTagType(status) {
      if (status === '已完成') return 'success';
      if (status === '执行中') return '';
      if (status === '分组失败') return 'danger';
      return 'info';
    },
    resetFilters() {
      this.keyword = '';
      this.department = '';
      this.settlementMethod = '';
      this.admissionRange = null;
      this.dischargeRange = null;
      this.page = 1;
    },
    statusIcon(status) {
      if (status === '执行中') return 'el-icon-loading';
      if (status === '分组失败') return 'el-icon-warning-outline';
      return 'el-icon-time';
    },
    syncDetailClass() {
      document.body.classList.toggle('sg-detail-active', !!(this.current && this.current.hasWorkbench));
    },
    handleFrameMessage(event) {
      if (event.origin !== window.location.origin) return;
      if (event.data && event.data.type === 'sg-back') this.back();
    },
    async upload(event) {
      const files = Array.from(event.target.files || []);
      event.target.value = '';
      if (!files.length || this.busy) return;
      this.busy = true;
      let saved = 0;
      let failed = 0;
      let firstSavedRow = null;
      for (const file of files) {
        try {
          if (!file.size || !/\.(pdf|docx?|txt|json|png|jpe?g)$/i.test(file.name)) {
            failed++;
            continue;
          }
          const patient = await readPatient(file);
          const row = { ...patient, id: globalThis.crypto.randomUUID(), file, fileName: file.name, uploadedAt: Date.now() };
          await accessRecords('readwrite', store => store.add(row));
          this.uploads.unshift(row);
          if (!firstSavedRow) firstSavedRow = row;
          saved++;
        } catch {
          failed++;
        }
      }
      this.busy = false;
      if (saved) {
        this.resetFilters();
        if (firstSavedRow) this.activeTab = this.tabKeyForRow(firstSavedRow);
      }
      if (failed) this.$message.warning('已上传 ' + saved + ' 份，失败 ' + failed + ' 份。请检查文件格式和浏览器存储空间。');
      else this.$message.success('已上传 ' + saved + ' 份病历');
    },
    async removeUpload(row) {
      try {
        await this.$confirm('确认删除已上传的病历「' + (row.fileName || row.name || '未命名') + '」吗？', '删除病历', {
          confirmButtonText: '删除',
          cancelButtonText: '取消',
          type: 'warning',
        });
      } catch {
        return;
      }
      try {
        await accessRecords('readwrite', store => store.delete(row.id));
        this.uploads = this.uploads.filter(item => item.id !== row.id);
        if (this.current && this.current.id === row.id) this.back();
        if (this.page > 1 && !this.pageRows.length) this.page--;
        this.$message.success('已删除');
      } catch {
        this.$message.error('删除失败，请重试');
      }
    },
    async open(row) {
      this.releasePreview();
      this.current = row;
      if (row.sample || !row.file) return;
      this.fileUrl = URL.createObjectURL(row.file);
      if (this.fileKind !== 'text') return;
      this.previewLoading = true;
      try {
        const text = await row.file.slice(0, 262144).text();
        if (this.current === row) this.fileText = text + (row.file.size > 262144 ? '\n\n其余内容可下载查看。' : '');
      } catch {
        if (this.current === row) this.previewError = '暂时无法预览，可下载原文件查看。';
      } finally {
        if (this.current === row) this.previewLoading = false;
      }
    },
    back() {
      this.releasePreview();
      this.current = null;
      this.detailScene = '';
      setDetailDocumentTitle('');
      if (parseHashRoute(window.location.hash).detailId) {
        window.location.hash = 'smartGrouping';
      }
    },
    releasePreview() {
      if (this.fileUrl) URL.revokeObjectURL(this.fileUrl);
      this.fileUrl = '';
      this.fileText = '';
      this.previewError = '';
      this.previewLoading = false;
    },
  },
};
