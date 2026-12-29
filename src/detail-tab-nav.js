export const BASE_APP_TITLE = '医保结算清单 · 质控管理';

export function buildDetailHash(page, detailId, extraParams = {}) {
  const safePage = String(page || '').trim();
  const safeId = detailId === null || detailId === undefined ? '' : String(detailId).trim();
  if (!safePage) return '';
  if (!safeId) return `#${safePage}`;

  const params = new URLSearchParams();
  params.set('detail', safeId);
  for (const [key, value] of Object.entries(extraParams || {})) {
    if (value !== undefined && value !== null && String(value).trim() !== '') {
      params.set(key, String(value).trim());
    }
  }
  return `#${safePage}?${params.toString()}`;
}

export function buildDetailHref(page, detailId, extraParams = {}, currentUrl = '') {
  const hash = buildDetailHash(page, detailId, extraParams);
  if (!hash) return '#';
  const base =
    currentUrl ||
    (typeof window !== 'undefined' && window.location && window.location.href
      ? window.location.href
      : '');
  if (!base) return hash;
  const hashIndex = base.indexOf('#');
  const cleanBase = hashIndex >= 0 ? base.slice(0, hashIndex) : base;
  return `${cleanBase}${hash}`;
}

export function parseHashRoute(rawHash = '') {
  const cleaned = String(rawHash || '').replace(/^#/, '');
  if (!cleaned) {
    return { page: '', detailId: '', params: {} };
  }
  const qIndex = cleaned.indexOf('?');
  const page = (qIndex >= 0 ? cleaned.slice(0, qIndex) : cleaned).trim();
  const queryStr = qIndex >= 0 ? cleaned.slice(qIndex + 1) : '';
  const search = new URLSearchParams(queryStr);
  const params = {};
  for (const [k, v] of search.entries()) {
    params[k] = v;
  }
  return {
    page,
    detailId: (search.get('detail') || '').trim(),
    params,
  };
}

export function isStandaloneDetailHash(rawHash = '') {
  return Boolean(parseHashRoute(rawHash).detailId);
}

export function setDetailDocumentTitle(detailTitle = '') {
  if (typeof document === 'undefined') return;
  const trimmed = String(detailTitle || '').trim();
  document.title = trimmed || BASE_APP_TITLE;
}

export function openDetailInNewTab(href) {
  if (typeof document === 'undefined' || !href) return false;
  const link = document.createElement('a');
  link.href = href;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return true;
}
