import './smart-grouping.css';
import template from './smart-grouping.html?raw';

const samplePatients = [
  ['沈明辉', 'SIM4978068', '心血管内科'],
  ['郑志远', 'SIM9969980', '呼吸内科'],
  ['林启明', 'SIM1325468', '心血管内科'],
  ['许桂芳', 'SIM1645499', '心血管内科'],
  ['DRG示例患者', 'DRG001', '消化内科'],
].map(([name, admission, department]) => ({ id: admission, name, admission, department, sample: true }));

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

async function readPatient(file) {
  if (!/\.json$/i.test(file.name)) return {};
  try {
    const record = JSON.parse((await file.text()).replace(/^\uFEFF/, ''));
    const patient = record?.patient || record?.['患者信息'] || record;
    return {
      name: firstText(patient, ['name', 'patientName', '姓名', '患者姓名']),
      admission: firstText(patient, ['admission', 'admissionNo', 'caseNo', '住院号', '病案号']),
      department: firstText(patient, ['department', 'dept', '科室', '出院科室']),
    };
  } catch {
    return {};
  }
}

export default {
  template,
  data() {
    return { uploads: [], keyword: '', status: '', page: 1, pageSize: 10, current: null,
      busy: false, loading: true, fileUrl: '', fileText: '', previewError: '', previewLoading: false };
  },
  computed: {
    allRowsCount() {
      return this.uploads.length + samplePatients.length;
    },
    sampleCount() {
      return samplePatients.length;
    },
    pendingCount() {
      return this.uploads.length;
    },
    filtered() {
      const keyword = this.keyword.trim().toLowerCase();
      return [...this.uploads, ...samplePatients].filter(row =>
        (!this.status || (row.sample ? 'sample' : 'pending') === this.status) &&
        [row.name, row.admission, row.department, row.fileName].some(value =>
          String(value ?? '').toLowerCase().includes(keyword)));
    },
    pageRows() {
      const start = (this.page - 1) * this.pageSize;
      return this.filtered.slice(start, start + this.pageSize);
    },
    groupingUrl() {
      return import.meta.env.BASE_URL + 'grouping-preview/workbench.html?admission=' +
        encodeURIComponent(this.current.admission);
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
    keyword() { this.page = 1; },
    status() { this.page = 1; },
    current() { this.syncDetailClass(); },
  },
  async created() {
    window.addEventListener('message', this.handleFrameMessage);
    try {
      const records = await accessRecords('readonly', store => store.getAll());
      this.uploads = records.sort((left, right) => right.uploadedAt - left.uploadedAt);
    } catch {
      this.$message.error('暂时无法读取已上传病历');
    } finally {
      this.loading = false;
    }
  },
  beforeDestroy() {
    window.removeEventListener('message', this.handleFrameMessage);
    document.body.classList.remove('sg-detail-active');
    this.releasePreview();
  },
  methods: {
    syncDetailClass() {
      document.body.classList.toggle('sg-detail-active', !!(this.current && this.current.sample));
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
          saved++;
        } catch {
          failed++;
        }
      }
      this.busy = false;
      if (saved) {
        this.keyword = '';
        this.status = '';
        this.page = 1;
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
      if (row.sample) return;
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
