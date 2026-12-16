/**
 * Question & target distractor generator for Math Target (1-second quick shot).
 */

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function generateQuestion(mode) {
  const actualMode =
    mode === 'mix'
      ? ['add', 'sub', 'mul', 'div'][randInt(0, 3)]
      : mode;

  if (actualMode === 'add') {
    const a = randInt(1, 9);
    const b = randInt(1, 9);
    return { prompt: `${a} + ${b}`, answer: a + b, mode: 'add' };
  }

  if (actualMode === 'sub') {
    const a = randInt(1, 17); // 18未満
    const b = randInt(1, a);  // 18未満かつ答え >= 0
    return { prompt: `${a} − ${b}`, answer: a - b, mode: 'sub' };
  }

  if (actualMode === 'mul') {
    const a = randInt(1, 9);
    const b = randInt(1, 9);
    return { prompt: `${a} × ${b}`, answer: a * b, mode: 'mul' };
  }

  // div: 九九から転用した割り算
  const divisor = randInt(1, 9);
  const quotient = randInt(1, 9);
  const dividend = divisor * quotient;
  return { prompt: `${dividend} ÷ ${divisor}`, answer: quotient, mode: 'div' };
}

export function generateTargets(answer, count, mode) {
  const minVal = mode === 'div' ? 1 : 0;
  const maxVal =
    mode === 'add'
      ? 18
      : mode === 'sub'
        ? 17
        : mode === 'div'
          ? 9
          : 81;

  const set = new Set([answer]);
  const nearOffsets = [-1, 1, -2, 2, -3, 3, -10, 10, -4, 4, -5, 5];

  for (const offset of shuffle(nearOffsets)) {
    if (set.size >= count) break;
    const candidate = answer + offset;
    if (candidate >= minVal && candidate <= maxVal) {
      set.add(candidate);
    }
  }

  let guard = 0;
  while (set.size < count && guard < 100) {
    set.add(randInt(minVal, maxVal));
    guard++;
  }

  return shuffle(Array.from(set));
}
