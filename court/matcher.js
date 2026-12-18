const ARTICLES = new Set(['a', 'an', 'the']);

function normalize(value) {
  if (typeof value !== 'string') return '';
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('en')
    .replace(/&/g, ' and ')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
    .split(/\s+/)
    .filter(token => token && !ARTICLES.has(token))
    .join(' ');
}

function hasDigits(value) { return /\p{N}/u.test(value); }

// True only for a single adjacent-character transposition. No insertions,
// deletions, substitutions, token reorderings, or edits to numeric answers.
function oneTransposition(a, b) {
  if (a.length !== b.length || a.length < 5 || a === b) return false;
  if (hasDigits(a) || hasDigits(b)) return false;
  let first = -1, second = -1;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) {
      if (first === -1) first = i;
      else if (second === -1) second = i;
      else return false;
    }
  }
  return second === first + 1 && a[first] === b[second] && a[second] === b[first];
}

function oneTokenTransposition(input, target) {
  const left = input.split(' '), right = target.split(' ');
  if (left.length !== right.length) return false;
  const changed = [];
  for (let i = 0; i < left.length; i++) {
    if (left[i] !== right[i]) changed.push(i);
  }
  if (changed.length !== 1) return false;
  const i = changed[0];
  return oneTransposition(left[i], right[i]);
}

function answerForms(question) {
  if (typeof question === 'string') return [question];
  if (!question || typeof question !== 'object') return [];
  const values = [question.answer, question.canonical, question.acceptedAnswer];
  for (const key of ['aliases', 'acceptedAnswers', 'accepted_answers']) {
    if (Array.isArray(question[key])) values.push(...question[key]);
  }
  return values.filter(value => typeof value === 'string' && value.trim());
}

export function matches(input, question) {
  const guess = normalize(input);
  if (!guess) return false;
  const targets = [...new Set(answerForms(question).map(normalize).filter(Boolean))];
  if (targets.includes(guess)) return true;
  return targets.some(target => oneTokenTransposition(guess, target));
}
