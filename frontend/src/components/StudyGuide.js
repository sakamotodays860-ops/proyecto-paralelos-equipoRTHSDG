import { STUDY_CHAPTERS, studyChapterProgress, studySourceLabel } from '../data/study/DrivingManual.js';

const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));

function statusLabel(record) {
  if (record?.status === 'studied') return 'Estudiado';
  if (record?.status === 'viewed') return 'Consultado';
  return 'No iniciado';
}

// This reusable renderer intentionally displays media only after a verified asset is supplied.
// J.3.8 ships no traffic-sign images; missing assets produce no empty frame or invented sign.
function renderVerifiedMedia(items = []) {
  return items.filter((item) => item?.verified === true && item?.src && item?.alt && item?.source)
    .map((item) => `<figure class="manual-media" data-signal-illustration="${escapeHtml(item.id)}">
      <div class="manual-media__image"><img src="${escapeHtml(item.src)}" alt="${escapeHtml(item.alt)}" title="${escapeHtml(item.title)}" loading="lazy"></div>
      <figcaption><span class="manual-media__status">Ilustración educativa · significado contrastado; aplicación local pendiente</span>
      <h3>${escapeHtml(item.title)}</h3><p class="manual-media__category">${escapeHtml(item.category)}</p>
      <p><b>Significado:</b> ${escapeHtml(item.meaning)}</p><p><b>Qué hacer:</b> ${escapeHtml(item.response)}</p><p><b>Ejemplo:</b> ${escapeHtml(item.example)}</p>
      ${item.sourceHref ? `<a href="${escapeHtml(item.sourceHref)}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.source)}</a>` : `<span>${escapeHtml(item.source)}</span>`}</figcaption></figure>`).join('');
}

function renderChapter(chapter, progress) {
  const record = progress.studyLessons?.[chapter.id];
  const currentIndex = STUDY_CHAPTERS.findIndex(({ id }) => id === chapter.id);
  const sources = (chapter.sources ?? []).map((source) => source.href
    ? `<a class="manual-source-link" href="${escapeHtml(source.href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(source.label)} ↗</a>`
    : `<span class="manual-source-link">${escapeHtml(source.label)}</span>`).join('');
  const callout = chapter.caution
    ? `<aside class="manual-caution" role="note"><b>Alcance</b><p>${escapeHtml(chapter.caution)}</p></aside>` : '';
  return `<article class="manual-chapter" data-study-chapter-content="${escapeHtml(chapter.id)}">
    <header class="manual-chapter__header"><p class="edu-kicker">CAPÍTULO ${String(chapter.number).padStart(2, '0')} · ${escapeHtml(statusLabel(record))}</p><h2>${escapeHtml(chapter.title)}</h2><p class="manual-chapter__objective"><b>Objetivo de estudio</b> ${escapeHtml(chapter.objective)}</p></header>
    ${renderVerifiedMedia(chapter.media)}
    <div class="manual-chapter__text">${chapter.sections.map((section) => `<section><h3>${escapeHtml(section.title)}</h3><p>${escapeHtml(section.text)}</p></section>`).join('')}</div>
    ${callout}
    <footer class="manual-chapter__sources"><h3>Procedencia</h3><p>${escapeHtml(studySourceLabel(chapter.pdfPages))}</p>${sources ? `<div>${sources}</div>` : ''}</footer>
    <div class="manual-chapter__actions"><button type="button" class="edu-button edu-button--secondary" data-study-index>Volver al índice</button><div class="manual-chapter__step"><button type="button" class="edu-button edu-button--secondary" data-study-previous ${currentIndex <= 0 ? 'disabled' : ''}>Capítulo anterior</button><button type="button" class="edu-button edu-button--secondary" data-study-next ${currentIndex >= STUDY_CHAPTERS.length - 1 ? 'disabled' : ''}>Capítulo siguiente</button></div>${record?.status === 'studied' ? '<span class="manual-studied">Capítulo marcado como estudiado ✓</span>' : '<button type="button" class="edu-button edu-button--primary" data-study-mark>Marcar como estudiado</button>'}</div>
  </article>`;
}

function renderIndexMessage() {
  return `<section class="manual-reading__welcome"><p class="edu-kicker">LECTURA</p><h2>Elige un capítulo</h2><p>El índice permanece disponible mientras lees. Abrir un capítulo lo registra como consultado; el estado de estudiado requiere que lo marques explícitamente.</p><p class="manual-note">Este es un material educativo elaborado a partir del manual proporcionado. No es una publicación oficial ni reemplaza la señalización, la normativa vigente o las instrucciones de la autoridad.</p></section>`;
}

export function mountStudyGuide(root, progressInput, {
  onProgressChange = () => {},
  markViewed = (progress) => progress,
  markStudied = (progress) => progress,
  initialChapterId = null
} = {}) {
  const host = root.querySelector('[data-study-guide]');
  if (!host) return;
  let progress = progressInput;
  let activeChapterId = STUDY_CHAPTERS.some(({ id }) => id === initialChapterId) ? initialChapterId : null;

  const updateProgress = (next) => { progress = next; onProgressChange(next); };
  const render = () => {
    const summary = studyChapterProgress(progress.studyLessons);
    const activeChapter = STUDY_CHAPTERS.find(({ id }) => id === activeChapterId);
    host.innerHTML = `<div class="manual-layout">
      <nav class="manual-index" aria-label="Índice de capítulos">
        <div class="manual-index__heading"><h2>Índice de capítulos</h2><p>Progreso de consulta, no calificación</p></div>
        <div class="manual-progress" aria-label="Progreso de la guía"><div><span>Estudiados</span><b>${summary.studied}/${summary.total}</b></div><progress max="${summary.total}" value="${summary.studied}" aria-label="Capítulos marcados como estudiados"></progress><small>${summary.viewed} consultados · ${summary.total - summary.studied - summary.viewed} no iniciados</small></div>
        <ol>${STUDY_CHAPTERS.map((chapter) => {
          const current = activeChapterId === chapter.id;
          const record = progress.studyLessons?.[chapter.id];
          return `<li><button type="button" data-study-chapter="${escapeHtml(chapter.id)}" ${current ? 'aria-current="page"' : ''}><span class="manual-index__number">${String(chapter.number).padStart(2, '0')}</span><span class="manual-index__title">${escapeHtml(chapter.title)}</span><small>${escapeHtml(statusLabel(record))}</small></button></li>`;
        }).join('')}</ol>
      </nav>
      <section class="manual-reading" aria-live="polite" aria-label="Contenido del capítulo">${activeChapter ? renderChapter(activeChapter, progress) : renderIndexMessage()}</section>
    </div>`;
  };

  render();
  if (activeChapterId) {
    progress = markViewed(progress, activeChapterId);
    onProgressChange(progress);
    render();
  }
  host.addEventListener('click', (event) => {
    const chapterButton = event.target.closest('[data-study-chapter]');
    if (chapterButton && chapterButton.dataset.studyChapter) {
      activeChapterId = chapterButton.dataset.studyChapter;
      updateProgress(markViewed(progress, activeChapterId));
      render();
      return;
    }
    if (event.target.closest('[data-study-index]')) { activeChapterId = null; render(); return; }
    if (event.target.closest('[data-study-mark]') && activeChapterId) {
      updateProgress(markStudied(progress, activeChapterId));
      render();
      return;
    }
    const currentIndex = STUDY_CHAPTERS.findIndex(({ id }) => id === activeChapterId);
    if (event.target.closest('[data-study-previous]') && currentIndex > 0) {
      activeChapterId = STUDY_CHAPTERS[currentIndex - 1].id;
      updateProgress(markViewed(progress, activeChapterId));
      render();
    } else if (event.target.closest('[data-study-next]') && currentIndex < STUDY_CHAPTERS.length - 1) {
      activeChapterId = STUDY_CHAPTERS[currentIndex + 1].id;
      updateProgress(markViewed(progress, activeChapterId));
      render();
    }
  });
}
