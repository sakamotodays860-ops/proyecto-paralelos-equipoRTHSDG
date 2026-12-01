import assert from 'node:assert/strict';
import test from 'node:test';
import { STUDY_LESSON_IDS } from '../src/data/study/StudyGuide.js';
import proposal from '../src/data/education/Banco_60_Preguntas_Conducir_Yacuiba_PROPUESTA.json' with { type: 'json' };
import {
  THEORY_EXAM_SIZE, THEORY_PASSING_CORRECT, THEORY_POINTS_PER_QUESTION,
  THEORY_QUESTION_BANK, THEORY_QUESTION_ARCHIVE, PROPOSED_THEORY_QUESTION_REVIEW, THEORY_BANK_TARGET, createTheoryExam, getEligibleTheoryQuestions,
  scoreTheoryExam, validateTheoryQuestionBank
} from '../src/data/education/TheoryQuestionBank.js';

function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

test('the integrated bank has 60 distinct eligible questions and retains the full legacy archive', () => {
  const result = validateTheoryQuestionBank(THEORY_QUESTION_BANK, STUDY_LESSON_IDS);
  assert.deepEqual(result.errors, []);
  assert.equal(THEORY_BANK_TARGET, 60);
  assert.equal(result.total, 60);
  assert.equal(result.eligible, 60);
  assert.equal(getEligibleTheoryQuestions().length, 60);
  assert.equal(THEORY_QUESTION_ARCHIVE.length, 27);
  assert.equal(new Set(THEORY_QUESTION_BANK.map(({ id }) => id)).size, THEORY_QUESTION_BANK.length);
  for (let index = 1; index <= 27; index += 1) assert.ok(THEORY_QUESTION_ARCHIVE.some(({ id }) => id === `TEO-${String(index).padStart(3, '0')}`));
  assert.ok(THEORY_QUESTION_BANK.filter(({ source }) => source.id === 'archivoguia-57p').every(({ page }) => page >= 1 && page <= 57));
  assert.ok(THEORY_QUESTION_BANK.filter(({ provenance }) => provenance.type === 'OFFICIAL').every(({ page, article, sourceSection, source }) => page === null && (article || sourceSection) && source.agency && source.publicationDate && source.url));
  assert.ok(THEORY_QUESTION_BANK.every(({ lessonId, studyChapterId }) => STUDY_LESSON_IDS.includes(lessonId) && studyChapterId));
  assert.ok(THEORY_QUESTION_BANK.every(({ options }) => options.length === 4 && new Set(options.map(({ id }) => id)).size === 4));
});

test('proposal review preserves all 60 decisions, duplicates and pending content outside selection', () => {
  assert.equal(proposal.questions.length, 60);
  assert.ok(proposal.questions.every(({ eligible, verification }) => eligible === false && verification === 'REQUIERE_REVISION_EDITORIAL_Y_NORMATIVA'));
  assert.equal(PROPOSED_THEORY_QUESTION_REVIEW.filter(({ review }) => review.disposition === 'integrated').length, 40);
  assert.equal(PROPOSED_THEORY_QUESTION_REVIEW.filter(({ review }) => review.disposition === 'duplicate').length, 15);
  assert.equal(PROPOSED_THEORY_QUESTION_REVIEW.filter(({ review }) => review.disposition === 'pending').length, 5);
  assert.deepEqual(new Set(THEORY_QUESTION_BANK.map(({ provenance }) => provenance.type)), new Set(['A', 'B', 'C', 'OFFICIAL']));
  const excluded = [...THEORY_QUESTION_ARCHIVE.filter(({ verification }) => verification.status === 'pending'), ...PROPOSED_THEORY_QUESTION_REVIEW.filter(({ verification }) => verification.status === 'pending')];
  assert.equal(excluded.length, 9);
  assert.ok(excluded.every(({ examEligible }) => !examEligible));
  const official = THEORY_QUESTION_ARCHIVE.filter(({ provenance }) => provenance.type === 'OFFICIAL');
  assert.equal(official.length, 2);
  assert.ok(official.every(({ provenance }) => provenance.label === 'COMPLEMENTARIA — FUENTE OFICIAL'));
  const pendingLaw = official.find(({ id }) => id === 'TEO-026');
  const verifiedReport = official.find(({ id }) => id === 'TEO-027');
  assert.equal(pendingLaw.source.id, 'ley-165-att-2019');
  assert.equal(pendingLaw.page, null);
  assert.equal(pendingLaw.article, '190.I(g)');
  assert.equal(verifiedReport.source.id, 'obscd-dossier-seguridad-vial-2019-2024');
  assert.equal(verifiedReport.page, null);
  assert.ok(verifiedReport.sourceSection);
  assert.equal(verifiedReport.verification.status, 'verified');
  const inventedPage = validateTheoryQuestionBank([
    ...THEORY_QUESTION_BANK,
    { ...verifiedReport, id: 'TEO-FAKE-PAGE', prompt: 'Pregunta de control con página oficial inventada', page: 12 }
  ], STUDY_LESSON_IDS);
  assert.ok(inventedPage.errors.some((entry) => /fuente oficial requiere organismo, fecha, referencia de artículo\/sección y página nula/.test(entry)));
  assert.ok(THEORY_QUESTION_BANK.filter(({ normativeContext }) => normativeContext)
    .every(({ normativeReferences }) => normativeReferences.length > 0));
  assert.throws(() => createTheoryExam(THEORY_QUESTION_BANK, { size: 61 }), /disponibles: 60/);
});

test('exam selection has 20 unique questions and shuffles order and alternatives without changing keys', () => {
  const first = createTheoryExam(THEORY_QUESTION_BANK, { random: seededRandom(11) });
  const second = createTheoryExam(THEORY_QUESTION_BANK, { random: seededRandom(97) });
  assert.equal(first.length, THEORY_EXAM_SIZE);
  assert.equal(new Set(first.map(({ id }) => id)).size, THEORY_EXAM_SIZE);
  assert.notDeepEqual(first.map(({ id }) => id), second.map(({ id }) => id));
  for (const item of first) {
    assert.equal(item.options.length, 4);
    assert.ok(item.options.some(({ id }) => id === item.correctOptionId));
    assert.equal(item.verification.status, 'verified');
    assert.equal(item.examEligible, true);
  }
  const source = THEORY_QUESTION_BANK.find(({ id }) => id === first[0].id);
  assert.equal(first[0].correctOptionId, source.correctOptionId);
  assert.notDeepEqual(first[0].options.map(({ id }) => id), source.options.map(({ id }) => id));
});

test('scoring awards five points and uses 16/20 as the internal passing threshold', () => {
  const exam = createTheoryExam(THEORY_QUESTION_BANK, { random: seededRandom(12) });
  const sixteenCorrect = Object.fromEntries(exam.map((question, index) => [question.id, index < 16 ? question.correctOptionId : 'not-correct']));
  assert.deepEqual(scoreTheoryExam(sixteenCorrect, exam), { correct: 16, total: 20, score: 80, passed: true });
  assert.equal(THEORY_POINTS_PER_QUESTION, 5);
  assert.equal(THEORY_PASSING_CORRECT, 16);
  assert.equal(scoreTheoryExam({}, exam).passed, false);
});

test('normalization catches duplicate prompts and selection rejects a non-random generator', () => {
  const duplicate = { ...THEORY_QUESTION_BANK[0], id: 'TEO-DUP', prompt: `${THEORY_QUESTION_BANK[0].prompt} ¿verdad?` };
  const result = validateTheoryQuestionBank([...THEORY_QUESTION_BANK, duplicate], STUDY_LESSON_IDS);
  assert.ok(result.errors.some((entry) => /enunciado prácticamente idéntico/.test(entry)));
  assert.throws(() => createTheoryExam(THEORY_QUESTION_BANK, { random: () => 1 }), /\[0, 1\)/);
});
