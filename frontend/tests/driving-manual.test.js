import assert from 'node:assert/strict';
import test from 'node:test';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { STUDY_CHAPTERS, STUDY_CHAPTER_IDS, studyChapterProgress, studySourceLabel } from '../src/data/study/DrivingManual.js';
import { PENDING_SIGNAL_MEDIA, VERIFIED_SIGNAL_ILLUSTRATIONS, isPublishableSignalIllustration } from '../src/data/study/VerifiedSignalIllustrations.js';

test('manual has ten substantive, ordered chapters with PDF page provenance', () => {
  assert.equal(STUDY_CHAPTERS.length, 10);
  assert.equal(new Set(STUDY_CHAPTER_IDS).size, 10);
  for (const [index, chapter] of STUDY_CHAPTERS.entries()) {
    assert.equal(chapter.number, index + 1);
    assert.ok(chapter.id.startsWith('manual-'));
    assert.ok(chapter.sections.length >= 3);
    assert.ok(chapter.sections.every(({ title, text }) => title.length > 2 && text.length > 100));
    assert.ok(chapter.pdfPages.length > 0 && chapter.pdfPages.every((page) => page >= 3 && page <= 14));
  }
  assert.match(studySourceLabel([3, 4]), /páginas 3, 4/);
});

test('manual progress counts only explicit viewed and studied records', () => {
  assert.deepEqual(studyChapterProgress({ 'manual-fundamentos': { status: 'viewed' }, 'manual-maniobras': { status: 'studied' } }),
    { total: 10, studied: 1, viewed: 1, percent: 10 });
  assert.equal(studyChapterProgress({}).percent, 0);
});

test('chapter eight publishes only original, attributed educational signal illustrations', () => {
  const chapter = STUDY_CHAPTERS.find(({ id }) => id === 'manual-senalizacion');
  assert.equal(chapter.media.length, 5);
  for (const media of chapter.media) {
    assert.equal(isPublishableSignalIllustration(media), true);
    assert.equal(media.verified, true);
    for (const key of ['src', 'title', 'category', 'alt', 'meaning', 'response', 'example', 'source', 'sourceHref']) {
      assert.ok(media[key]?.length > 5, `${media.id} includes ${key}`);
    }
    const asset = resolve('public', media.src.replace(/^\//, ''));
    assert.equal(existsSync(asset), true, `${media.src} exists`);
    assert.match(readFileSync(asset, 'utf8'), /<svg[\s>]/);
  }
  assert.equal(chapter.media.some(({ id }) => id === 'airport'), false);
  assert.deepEqual(PENDING_SIGNAL_MEDIA.map(({ id }) => id), ['airport', 'traffic-agent-gestures']);
  assert.match(chapter.caution, /licencia o autorización/i);
  assert.match(chapter.caution, /no capturas documentales ni prueba de señalización instalada en Yacuiba/i);
  assert.equal(STUDY_CHAPTERS.length, 10);
});
