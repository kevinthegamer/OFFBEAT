import test from 'node:test';
import assert from 'node:assert/strict';
import { matches } from '../matcher.js';

test('matches canonical answers and explicit aliases', () => {
  const q = { answer: 'Jess Glynne', aliases: ['Glynne', 'Jess Glynne'] };
  assert.equal(matches('jess glynne', q), true);
  assert.equal(matches('Glynne', q), true);
  assert.equal(matches('Jess Glynn', q), false);
});

test('normalizes case, punctuation, accents, and articles', () => {
  assert.equal(matches('  THE   Café—Society! ', { answer: 'Cafe Society' }), true);
  assert.equal(matches('Tiramisu', { answer: 'Tiramisù' }), true);
  assert.equal(matches('A Man & A Plan', { answer: 'Man and Plan' }), true);
});

test('accepts a single adjacent transposition in a 5+ letter token', () => {
  assert.equal(matches('Jalaiah Harmno', { answer: 'Jalaiah Harmon' }), true);
  assert.equal(matches('Tralalreo Tralala', { answer: 'Tralalero Tralala' }), true);
  assert.equal(matches('Jalaiah Hxrmon', { answer: 'Jalaiah Harmon' }), false);
});

test('does not fuzz short words, insertions, deletions, or substitutions', () => {
  assert.equal(matches('Doi', { answer: 'Dio' }), false);
  assert.equal(matches('Megan Bonii', { answer: 'Megan Boni' }), false);
  assert.equal(matches('Megan Bdni', { answer: 'Megan Boni' }), false);
});

test('does not fuzz digits or match answers as substrings', () => {
  assert.equal(matches('101', { answer: '100' }), false);
  assert.equal(matches('one hundred', { answer: '100', aliases: ['One hundred'] }), true);
  assert.equal(matches('chill guy today', { answer: 'chill guy' }), false);
  assert.equal(matches('some random tralalero tralala answer', { answer: 'Tralalero Tralala' }), false);
});

test('supports accepted answer arrays and rejects empty input', () => {
  assert.equal(matches('Nyan Cat', { accepted_answers: ['Nyan Cat', 'Nyan'] }), true);
  assert.equal(matches(' ', { answer: 'Nyan Cat' }), false);
  assert.equal(matches('Nyan', null), false);
});
