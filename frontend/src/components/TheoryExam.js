import {
  THEORY_BANK_TARGET, THEORY_EXAM_SIZE, THEORY_PASSING_CORRECT, THEORY_POINTS_PER_QUESTION,
  THEORY_QUESTION_BANK, createTheoryExam, getEligibleTheoryQuestions, scoreTheoryExam
} from '../data/education/TheoryQuestionBank.js';
import { STUDY_CHAPTERS } from '../data/study/DrivingManual.js';

const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const chapterTitle = (id) => STUDY_CHAPTERS.find((chapter) => chapter.id === id)?.title || 'Glosario y repaso';
const formattedDate = (at) => new Intl.DateTimeFormat('es-BO', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/La_Paz' }).format(new Date(at));
const attemptId = () => globalThis.crypto?.randomUUID?.() || `teo-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

export function mountTheoryExam(root, progressInput, { onProgressChange = () => {}, onStudyChapter = () => {} } = {}) {
  const host = root.querySelector('[data-theory-exam-root]');
  if (!host) return;
  let progress = progressInput;
  let mode = 'intro';
  let questions = [];
  let answers = {};
  let current = 0;
  let result = null;
  let selectedAttempt = null;
  let storageMessage = '';
  const eligibleCount = getEligibleTheoryQuestions().length;

  const renderHeader = (kicker, title, lead = '') => `<p class="edu-kicker">${escapeHtml(kicker)}</p><h1>${escapeHtml(title)}</h1>${lead ? `<p class="edu-lead">${escapeHtml(lead)}</p>` : ''}`;
  const renderAttemptReview = (attempt) => `<div class="theory-review-list">${attempt.questions.map((question, index) => {
    const selected = attempt.answers?.[question.id] || '';
    const isCorrect = selected === question.correctOptionId;
    const selectedText = question.options.find((option) => option.id === selected)?.text || 'Sin responder';
    const correctText = question.options.find((option) => option.id === question.correctOptionId)?.text || 'Respuesta no disponible';
    const provenance = question.provenance?.label || (question.provenance?.type ? `Fuente documental · ${question.provenance.type}` : 'Fuente del material de estudio');
    const sourceAgency = question.source?.agency ? ` · ${question.source.agency}` : '';
    return `<article class="theory-review-card" data-review-question="${escapeHtml(question.id)}"><p class="edu-kicker">PREGUNTA ${index + 1} · ${isCorrect ? 'CORRECTA' : 'REVISAR'}</p><h2>${escapeHtml(question.prompt)}</h2><p><b>Tu respuesta:</b> ${escapeHtml(selectedText)}</p><p><b>Respuesta correcta:</b> ${escapeHtml(correctText)}</p><p>${escapeHtml(question.explanation)}</p><p class="theory-review-meta"><b>Categoría:</b> ${escapeHtml(question.category)} · <b>Capítulo:</b> ${escapeHtml(chapterTitle(question.studyChapterId))}<br><b>Procedencia:</b> ${escapeHtml(provenance)}<br><b>Fuente:</b> ${escapeHtml(question.source?.title || 'Manual de educación vial')}${escapeHtml(sourceAgency)} · pág. ${question.page ?? 's/n'}</p><button type="button" class="edu-button edu-button--secondary" data-study-topic="${escapeHtml(question.studyChapterId || '')}">ESTUDIAR ESTE TEMA</button></article>`;
  }).join('')}</div>`;

  const render = () => {
    if (mode === 'intro') {
      host.innerHTML = `${renderHeader('EVALUACIÓN DE CONOCIMIENTOS', 'Examen teórico de conducción', 'Evaluación educativa basada en el material de estudio disponible. No es un examen oficial ni certifica habilitación para conducir.')}<section class="edu-panel theory-exam-card"><h2>Información del intento</h2><dl><div><dt>Preguntas</dt><dd>${THEORY_EXAM_SIZE} por intento · selección aleatoria sin repetición</dd></div><div><dt>Alternativas</dt><dd>Cuatro por pregunta</dd></div><div><dt>Puntuación</dt><dd>${THEORY_POINTS_PER_QUESTION} puntos por acierto · máximo 100</dd></div><div><dt>Aprobación educativa</dt><dd>${THEORY_PASSING_CORRECT} aciertos · 80 puntos</dd></div><div><dt>Banco utilizable</dt><dd>${eligibleCount} de ${THEORY_BANK_TARGET} preguntas elegibles</dd></div></dl><p>Los errores y las respuestas vacías no reciben puntos; no hay penalización adicional. Las preguntas pendientes de verificación se excluyen.</p><p class="theory-disclaimer">El puntaje es interno y educativo. No representa una calificación ni certificación de la Policía Boliviana.</p><button type="button" class="edu-button edu-button--primary" data-theory-start ${eligibleCount < THEORY_EXAM_SIZE ? 'disabled aria-disabled="true"' : ''}>COMENZAR EXAMEN</button>${eligibleCount < THEORY_EXAM_SIZE ? '<p role="status">El examen requiere por lo menos 20 preguntas verificadas y elegibles.</p>' : ''}</section><section class="edu-panel theory-history"><h2>Intentos anteriores</h2>${progress.theoryExamHistory.length ? `<ol>${[...progress.theoryExamHistory].reverse().map((attempt) => `<li><button type="button" data-history-review="${escapeHtml(attempt.id)}"><b>${attempt.passed ? 'APROBADO' : 'REPROBADO'} · ${attempt.score}/100</b><span>${escapeHtml(formattedDate(attempt.at))} · ${escapeHtml(attempt.id)}</span></button></li>`).join('')}</ol>` : '<p>Aún no hay intentos guardados.</p>'}</section>`;
      return;
    }
    if (mode === 'exam') {
      const question = questions[current];
      host.innerHTML = `${renderHeader('EXAMEN EN CURSO', 'Pregunta', `Pregunta ${current + 1} de ${questions.length} · ${Object.keys(answers).length} respondidas`)}<progress class="theory-progress" max="${questions.length}" value="${current + 1}" aria-label="Progreso del examen"></progress><section class="edu-panel theory-question" data-question-id="${escapeHtml(question.id)}"><p class="edu-kicker">${escapeHtml(question.category)}</p><h2>${escapeHtml(question.prompt)}</h2><fieldset><legend>Selecciona una alternativa</legend>${question.options.map((option, index) => `<label class="theory-option"><input type="radio" name="theory-answer" value="${escapeHtml(option.id)}" data-option-id="${escapeHtml(option.id)}" ${answers[question.id] === option.id ? 'checked' : ''}><span><b>${String.fromCharCode(65 + index)}.</b> ${escapeHtml(option.text)}</span></label>`).join('')}</fieldset><nav class="theory-exam-controls" aria-label="Navegación del examen"><button class="edu-button edu-button--secondary" type="button" data-theory-previous ${current === 0 ? 'disabled' : ''}>ANTERIOR</button><button class="edu-button edu-button--secondary" type="button" data-theory-next ${current === questions.length - 1 ? 'disabled' : ''}>SIGUIENTE</button><button class="edu-button edu-button--primary" type="button" data-theory-finish>FINALIZAR</button></nav></section>`;
      return;
    }
    if (mode === 'result') {
      const unanswered = questions.length - Object.keys(answers).length;
      const incorrect = questions.length - result.correct - unanswered;
      host.innerHTML = `${renderHeader('RESULTADO DEL INTENTO', result.passed ? 'APROBADO' : 'REPROBADO', result.passed ? 'Alcanzaste el criterio educativo interno.' : 'No alcanzaste el criterio educativo interno; puedes revisar las respuestas y volver a intentarlo.')}<section class="edu-panel theory-result" data-theory-result><p class="theory-score">${result.score}<small>/100</small></p><dl><div><dt>Correctas</dt><dd>${result.correct}</dd></div><div><dt>Incorrectas</dt><dd>${incorrect}</dd></div><div><dt>Sin responder</dt><dd>${unanswered}</dd></div><div><dt>Fecha</dt><dd>${escapeHtml(formattedDate(selectedAttempt.at))}</dd></div><div><dt>ID del intento</dt><dd>${escapeHtml(selectedAttempt.id)}</dd></div></dl><p>El examen usa 20 preguntas, 5 puntos por respuesta correcta y 80 puntos para aprobar. Criterio educativo interno, no oficial.</p>${storageMessage ? `<p role="status">${escapeHtml(storageMessage)}</p>` : ''}<div class="theory-exam-controls"><button class="edu-button edu-button--primary" type="button" data-theory-review>REVISAR RESPUESTAS</button><button class="edu-button edu-button--secondary" type="button" data-theory-new>OTRO INTENTO</button><button class="edu-button edu-button--secondary" type="button" data-theory-history>HISTORIAL</button></div></section>`;
      return;
    }
    if (mode === 'review') {
      host.innerHTML = `${renderHeader('REVISIÓN', 'Respuestas del intento', `${selectedAttempt.correct}/20 correctas · ${selectedAttempt.score}/100 · ${selectedAttempt.passed ? 'APROBADO' : 'REPROBADO'}`)}<div class="theory-exam-controls"><button type="button" class="edu-button edu-button--secondary" data-theory-result-back>VOLVER AL RESULTADO</button><button type="button" class="edu-button edu-button--secondary" data-theory-history>HISTORIAL</button></div>${renderAttemptReview(selectedAttempt)}`;
      return;
    }
    if (mode === 'history') {
      host.innerHTML = `${renderHeader('EVALUACIÓN DE CONOCIMIENTOS', 'Historial de intentos', 'Los intentos se guardan en el progreso educativo local del navegador.')}<section class="edu-panel theory-history"><ol>${[...progress.theoryExamHistory].reverse().map((attempt) => `<li><button type="button" data-history-review="${escapeHtml(attempt.id)}"><b>${attempt.passed ? 'APROBADO' : 'REPROBADO'} · ${attempt.score}/100</b><span>${escapeHtml(formattedDate(attempt.at))} · ${escapeHtml(attempt.id)} · ${attempt.correct}/20 correctas</span></button></li>`).join('') || '<li>Aún no hay intentos guardados.</li>'}</ol><button class="edu-button edu-button--secondary" type="button" data-theory-home>VOLVER</button></section>`;
    }
  };

  const saveResult = () => {
    result = scoreTheoryExam(answers, questions);
    const at = Date.now();
    selectedAttempt = { id: attemptId(), at, questions, answers: { ...answers }, ...result, bankVersion: 'j3.10-1' };
    const updated = onProgressChange({ type: 'record-theory-exam', attempt: selectedAttempt, progress });
    if (updated) progress = updated;
    storageMessage = updated ? '' : 'No se pudo guardar el intento en el almacenamiento local. Exporta o conserva esta pantalla antes de cerrar.';
    mode = 'result'; render();
  };

  render();
  host.addEventListener('change', (event) => {
    const input = event.target.closest('input[name="theory-answer"]');
    if (!input || mode !== 'exam') return;
    answers[questions[current].id] = input.value;
    const question = questions[current];
    const count = Object.keys(answers).length;
    host.querySelector('.edu-lead').textContent = `Pregunta ${current + 1} de ${questions.length} · ${count} respondidas`;
  });
  host.addEventListener('click', (event) => {
    if (event.target.closest('[data-theory-start]')) {
      questions = createTheoryExam(THEORY_QUESTION_BANK); answers = {}; current = 0; result = null; selectedAttempt = null; mode = 'exam'; render(); return;
    }
    if (event.target.closest('[data-theory-previous]') && current > 0) { current -= 1; render(); return; }
    if (event.target.closest('[data-theory-next]') && current < questions.length - 1) { current += 1; render(); return; }
    if (event.target.closest('[data-theory-finish]')) { saveResult(); return; }
    if (event.target.closest('[data-theory-review]')) { mode = 'review'; render(); return; }
    if (event.target.closest('[data-theory-result-back]')) { mode = 'result'; render(); return; }
    if (event.target.closest('[data-theory-new]')) { mode = 'intro'; render(); return; }
    if (event.target.closest('[data-theory-history]')) { mode = 'history'; render(); return; }
    if (event.target.closest('[data-theory-home]')) { mode = 'intro'; render(); return; }
    const historyButton = event.target.closest('[data-history-review]');
    if (historyButton) {
      selectedAttempt = progress.theoryExamHistory.find(({ id }) => id === historyButton.dataset.historyReview) || null;
      if (selectedAttempt) { mode = 'review'; render(); }
      return;
    }
    const studyButton = event.target.closest('[data-study-topic]');
    if (studyButton) onStudyChapter(studyButton.dataset.studyTopic);
  });
}
