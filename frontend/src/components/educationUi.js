const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export function eduButton(label, { screen, variant = 'secondary', disabled = false, type = 'button', id = '' } = {}) {
  return `<button class="edu-button edu-button--${variant}" type="${type}" ${screen ? `data-screen="${escapeHtml(screen)}"` : ''} ${id ? `id="${escapeHtml(id)}"` : ''} ${disabled ? 'disabled aria-disabled="true"' : ''}>${label}</button>`;
}
export function eduNavigation(items, active = '') {
  const links = items.map(({ label, screen }) => `<button data-screen="${escapeHtml(screen)}" ${screen === active ? 'class="edu-nav-active" aria-current="page"' : ''}>${escapeHtml(label)}</button>`).join('');
  return `<nav aria-label="Navegación principal">${links}</nav>`;
}
export function eduStatus(label, tone = 'neutral') {
  return `<span class="edu-status edu-status--${escapeHtml(tone)}"><span aria-hidden="true"></span>${escapeHtml(label)}</span>`;
}
export function eduIndicator(label, key) {
  return `<span class="edu-indicator" data-indicator="${escapeHtml(key)}" aria-label="${escapeHtml(label)} apagada">○</span>`;
}
export function eduSection(title, description = '', action = '') {
  return `<header class="edu-section-head"><div><h2>${escapeHtml(title)}</h2>${description ? `<p>${escapeHtml(description)}</p>` : ''}</div>${action}</header>`;
}
export function eduPanel(content, { className = '' } = {}) {
  return `<section class="edu-panel ${escapeHtml(className)}">${content}</section>`;
}
export function eduField(label, id, control) {
  return `<div class="edu-field"><label for="${escapeHtml(id)}">${escapeHtml(label)}</label>${control}</div>`;
}
export function eduEmpty(title, detail, action = '') {
  return `<div class="edu-empty"><span class="edu-empty-mark" aria-hidden="true">—</span><h3>${escapeHtml(title)}</h3><p>${escapeHtml(detail)}</p>${action}</div>`;
}
export function eduAlert(text, tone = 'info') {
  return `<p class="edu-alert edu-alert--${escapeHtml(tone)}" role="status">${escapeHtml(text)}</p>`;
}
export function eduProgress(label, value, max = 100) {
  const safeMax = Math.max(1, Number(max) || 1);
  const safe = Math.max(0, Math.min(safeMax, Number(value) || 0));
  return `<div class="edu-progress"><div><span>${escapeHtml(label)}</span><span>${safe}/${safeMax}</span></div><progress aria-label="${escapeHtml(label)}" value="${safe}" max="${safeMax}"></progress></div>`;
}
export function eduTooltip(label, detail) {
  return `<span class="edu-tooltip" tabindex="0" aria-label="${escapeHtml(label)}" title="${escapeHtml(detail)}">i</span>`;
}
export function eduDialog(id, title, content) {
  return `<dialog class="edu-dialog" id="${escapeHtml(id)}" aria-labelledby="${escapeHtml(id)}-title"><h2 id="${escapeHtml(id)}-title">${escapeHtml(title)}</h2>${content}<form method="dialog"><button class="edu-button edu-button--secondary">Cerrar</button></form></dialog>`;
}
export function eduLoading(label = 'Cargando') {
  return `<span class="edu-loading" role="status"><span aria-hidden="true"></span>${escapeHtml(label)}</span>`;
}
