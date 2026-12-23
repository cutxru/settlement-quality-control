import JSZip from 'jszip';

export async function readQualityPlanArchive(file) {
  if (!file || !/\.zip$/i.test(file.name)) throw new Error('请选择一个 ZIP 压缩包');
  if (file.size > 25 * 1024 * 1024) throw new Error('ZIP 文件不能超过 25 MB');
  let zip;
  try {
    zip = await JSZip.loadAsync(await file.arrayBuffer());
  } catch {
    throw new Error('无法读取 ZIP 压缩包，请确认文件未损坏且未加密');
  }

  const entries = Object.values(zip.files).filter(entry =>
    !entry.dir && !entry.name.startsWith('__MACOSX/') && /\.json$/i.test(entry.name)
  );
  if (entries.length > 1000) throw new Error('每个压缩包最多支持 1000 个 JSON 文件');
  const caseFiles = [];
  const settlementFiles = [];
  for (const entry of entries) {
    let records;
    try {
      const value = JSON.parse((await entry.async('string')).replace(/^\uFEFF/, ''));
      records = Array.isArray(value) ? value : value?.records ?? [value];
      if (!Array.isArray(records) || !records.length || records.some(row =>
        !row || typeof row !== 'object' || Array.isArray(row) || !String(row.caseNo ?? '').trim()
      )) throw new Error();
    } catch {
      throw new Error(entry.name + ' 无法导入，请检查 JSON 格式和就诊号');
    }
    const cases = [];
    const settlements = [];
    for (const row of records) {
      if ('listNo' in row || 'fields' in row && row.fields && 'listNo' in row.fields) settlements.push(row);
      else cases.push(row);
    }
    for (const [rows, files] of [[cases, caseFiles], [settlements, settlementFiles]]) {
      if (!rows.length) continue;
      const content = JSON.stringify(rows);
      files.push({name:entry.name, size:new TextEncoder().encode(content).length, text:async()=>content});
    }
  }
  if (!caseFiles.length) throw new Error('压缩包内未找到 JSON 病例，请检查后重新上传');
  return {caseFiles, settlementFiles};
}
