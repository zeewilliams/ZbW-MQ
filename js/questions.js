// ═══════════════════════════════════════════════════════════
// MathQuest — Question Generators
// Each generator returns a normalized question object:
// { speak, scene:{kind,...}, choices:[], answer, praise? }
// ═══════════════════════════════════════════════════════════
import { EMOJIS } from './data.js';

const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const shuffle = arr => arr.slice().sort(() => Math.random() - 0.5);

function numChoices(answer, lo, hi, count = 3) {
  const set = new Set([answer]);
  let guard = 0;
  while (set.size < count && guard++ < 60) {
    let d = answer + pick([-3,-2,-1,1,2,3]);
    if (d >= lo && d <= hi) set.add(d);
  }
  // fill from range if still short
  for (let v = lo; v <= hi && set.size < count; v++) set.add(v);
  return shuffle([...set]);
}

const ITEM = () => pick([...EMOJIS.sea, ...EMOJIS.fruit, ...EMOJIS.gems]);

// ── generators ─────────────────────────────────────────────
export const GEN = {

  count(cfg) {
    const n = ri(cfg.min, cfg.max);
    const e = ITEM();
    return {
      speak: cfg.flash && n >= 4
        ? `Quick eyes! How many ${nameOf(e)} do you see?`
        : `Tap each ${nameOf(e,1)} to count. How many are there?`,
      scene: { kind: 'objects', emoji: e, count: n, tapCount: !cfg.flash },
      choices: numChoices(n, Math.max(0, cfg.min - 2), cfg.max + 2),
      answer: n,
    };
  },

  tenframeRead(cfg) {
    const n = ri(cfg.min, cfg.max);
    return {
      speak: `Look at the frame. How many are inside?`,
      scene: { kind: 'tenframe', filled: n, emoji: ITEM() },
      choices: numChoices(n, Math.max(0, cfg.min - 2), Math.min(10, cfg.max + 2)),
      answer: n,
    };
  },

  zero() {
    const kind = pick(['ate', 'frame', 'countdown']);
    if (kind === 'ate') {
      const n = ri(2, 5);
      return {
        speak: `Coco had ${n} berries. He ate them ALL! How many are left?`,
        scene: { kind: 'objects', emoji: '🍓', count: n, allGone: true },
        choices: shuffle([0, 1, n]),
        answer: 0,
      };
    }
    if (kind === 'frame') {
      return {
        speak: `This frame is completely empty. What number is that?`,
        scene: { kind: 'tenframe', filled: 0, emoji: '🐟' },
        choices: shuffle([0, 1, 10]),
        answer: 0,
      };
    }
    return {
      speak: `Count down with me: 3… 2… 1… what comes next?`,
      scene: { kind: 'bigtext', text: '3 → 2 → 1 → ?' },
      choices: shuffle([0, 4, 1]),
      answer: 0,
    };
  },

  numberline(cfg) {
    const mode = pick(['find', 'after', 'before', 'between']);
    if (mode === 'find') {
      const n = ri(1, cfg.max);
      return {
        speak: `Hop to the number ${n} on the path!`,
        scene: { kind: 'numberline', max: cfg.max, tapTarget: true },
        choices: [], answer: n, lineAnswer: n,
      };
    }
    if (mode === 'after') {
      const n = ri(0, cfg.max - 1);
      return {
        speak: `What number comes right AFTER ${n}?`,
        scene: { kind: 'numberline', max: cfg.max, mark: n },
        choices: numChoices(n + 1, 0, cfg.max),
        answer: n + 1,
      };
    }
    if (mode === 'before') {
      const n = ri(1, cfg.max);
      return {
        speak: `What number comes just BEFORE ${n}?`,
        scene: { kind: 'numberline', max: cfg.max, mark: n },
        choices: numChoices(n - 1, 0, cfg.max),
        answer: n - 1,
      };
    }
    const a = ri(0, cfg.max - 2);
    return {
      speak: `Which number is missing? ${a}, ${a + 1}, ?, ${a + 3}`,
      scene: { kind: 'bigtext', text: `${a} → ${a + 1} → ? → ${a + 3}` },
      choices: numChoices(a + 2, 0, cfg.max),
      answer: a + 2,
    };
  },

  numeralMatch(cfg) {
    const n = ri(cfg.min, cfg.max);
    if (Math.random() < 0.5) {
      return {
        speak: `Find the number ${n}!`,
        scene: { kind: 'bigtext', text: '🔍' },
        choices: numChoices(n, cfg.min, cfg.max),
        answer: n, speakChoices: false,
      };
    }
    return {
      speak: `How many dots? Find the matching number.`,
      scene: { kind: 'tenframe', filled: Math.min(10, n), emoji: '🔵' },
      choices: numChoices(Math.min(10, n), cfg.min, cfg.max),
      answer: Math.min(10, n),
    };
  },

  compareGroups(cfg) {
    let a = ri(1, cfg.max), b = ri(1, cfg.max);
    while (a === b) b = ri(1, cfg.max);
    const more = Math.random() < 0.6;
    const e1 = pick(EMOJIS.fruit), e2 = pick(EMOJIS.sea);
    return {
      speak: more ? `Which side has MORE? Tap it!` : `Which side has FEWER? Tap it!`,
      scene: { kind: 'compare', a, b, e1, e2, pickBig: more },
      choices: [], answer: more ? Math.max(a, b) : Math.min(a, b),
      compareAnswer: more ? (a > b ? 'a' : 'b') : (a < b ? 'a' : 'b'),
    };
  },

  compareNums(cfg) {
    let a = ri(0, cfg.max), b = ri(0, cfg.max);
    while (a === b) b = ri(0, cfg.max);
    return {
      speak: `The croc eats the BIGGER number! Which one does he eat?`,
      scene: { kind: 'compareNum', a, b },
      choices: [], answer: Math.max(a, b),
      compareAnswer: a > b ? 'a' : 'b',
    };
  },

  order(cfg) {
    const nums = new Set();
    while (nums.size < 3) nums.add(ri(0, cfg.max));
    const arr = [...nums];
    const sorted = arr.slice().sort((x, y) => x - y);
    const mode = pick(['least', 'greatest']);
    return {
      speak: mode === 'least'
        ? `Which of these numbers is the SMALLEST?`
        : `Which of these numbers is the BIGGEST?`,
      scene: { kind: 'bigtext', text: shuffle(arr).join('   ') },
      choices: shuffle(arr),
      answer: mode === 'least' ? sorted[0] : sorted[2],
    };
  },

  oneMore(cfg) {
    const more = Math.random() < 0.5;
    const n = more ? ri(0, cfg.max - 1) : ri(1, cfg.max);
    return {
      speak: more ? `What is ONE MORE than ${n}?` : `What is ONE LESS than ${n}?`,
      scene: { kind: 'numberline', max: cfg.max, mark: n, hopDir: more ? 1 : -1 },
      choices: numChoices(more ? n + 1 : n - 1, 0, cfg.max),
      answer: more ? n + 1 : n - 1,
    };
  },

  teenFrame(cfg) {
    const n = ri(cfg.min, cfg.max);
    return {
      speak: `One full frame is ten… and some extras! How many altogether?`,
      scene: { kind: 'doubleframe', filled: n, emoji: ITEM() },
      choices: numChoices(n, cfg.min - 2, cfg.max + 2),
      answer: n,
    };
  },

  tensOnes(cfg) {
    const n = ri(cfg.min, cfg.max);
    const tens = Math.floor(n / 10), ones = n % 10;
    const mode = pick(['read', 'ones', 'build']);
    if (mode === 'read') {
      return {
        speak: `${tens} ${tens === 1 ? 'bundle' : 'bundles'} of ten and ${ones} extra. What number is that?`,
        scene: { kind: 'bundles', tens, ones, emoji: '🥥' },
        choices: numChoices(n, cfg.min, cfg.max),
        answer: n,
      };
    }
    if (mode === 'ones') {
      return {
        speak: `${n} is ${tens === 1 ? 'one ten' : tens + ' tens'} and how many ones?`,
        scene: { kind: 'bigtext', text: `${n} = ${tens === 1 ? '10' : tens * 10} + ?` },
        choices: numChoices(ones, 0, 9),
        answer: ones,
      };
    }
    return {
      speak: `Which number has ${tens} ${tens === 1 ? 'ten' : 'tens'} and ${ones} ones?`,
      scene: { kind: 'bundles', tens, ones, emoji: '💎' },
      choices: numChoices(n, cfg.min, cfg.max),
      answer: n,
    };
  },

  skip(cfg) {
    const steps = Math.floor(cfg.max / cfg.step);
    const at = ri(2, steps);
    const seq = [];
    for (let i = Math.max(1, at - 3); i < at; i++) seq.push(i * cfg.step);
    const answer = at * cfg.step;
    // build distractors on the same step grid
    const pool = [];
    for (let i = 1; i <= steps; i++) if (i !== at) pool.push(i * cfg.step);
    const near = pool.sort((a, b) => Math.abs(a - answer) - Math.abs(b - answer)).slice(0, 4);
    const choices = shuffle([answer, ...shuffle(near).slice(0, 2)]);
    return {
      speak: `Count by ${cfg.step}s! ${seq.join('… ')}… what comes next?`,
      scene: { kind: 'bigtext', text: seq.join(' → ') + ' → ?' },
      choices,
      answer,
    };
  },

  addGroups(cfg) {
    const minA = cfg.minA || 1;
    let a = ri(minA, Math.min(9, cfg.maxSum - 1));
    let b = ri(1, Math.min(9, cfg.maxSum - a));
    const e1 = pick(EMOJIS.gems), e2 = pick(EMOJIS.fruit);
    return {
      speak: `${a} plus ${b} — put them together! How many altogether?`,
      scene: { kind: 'twoGroups', a, b, e1, e2, op: '+' },
      choices: numChoices(a + b, 1, cfg.maxSum + 2),
      answer: a + b,
    };
  },

  addLine(cfg) {
    const a = ri(4, cfg.maxSum - 1);
    const b = ri(1, Math.min(3, cfg.maxSum - a));
    return {
      speak: `Start at ${a} and hop on ${b} more. Where do you land?`,
      scene: { kind: 'numberline', max: cfg.maxSum, mark: a, hops: b },
      choices: numChoices(a + b, 0, cfg.maxSum),
      answer: a + b,
    };
  },

  bond(cfg) {
    const whole = ri(cfg.min, cfg.max);
    const part = ri(0, whole);
    return {
      speak: `The whole is ${whole}. One part is ${part}. What is the missing part?`,
      scene: { kind: 'bond', whole, part },
      choices: numChoices(whole - part, 0, cfg.max),
      answer: whole - part,
    };
  },

  makeTen(cfg) {
    const a = ri(6, 9);
    const b = ri(10 - a + 1, Math.min(9, 15 - a > 9 ? 9 : 15 - a + 3));
    const need = 10 - a;
    const step = pick(['need', 'solve']);
    if (step === 'need') {
      return {
        speak: `The frame has ${a}. How many more to make TEN?`,
        scene: { kind: 'tenframe', filled: a, emoji: '💎', showEmpty: true },
        choices: numChoices(need, 1, 5),
        answer: need,
      };
    }
    return {
      speak: `${a} plus ${b}. Fill the frame to ten first… then how many altogether?`,
      scene: { kind: 'maketen', a, b, emoji: '💎' },
      choices: numChoices(a + b, 10, 19),
      answer: a + b,
    };
  },

  doubles(cfg) {
    const n = ri(1, Math.min(10, cfg.max));
    const answer = 2 * n;
    // distractors: nearby even numbers (doubles land on evens)
    const pool = [];
    for (let k = 1; k <= 10; k++) if (k !== n) pool.push(2 * k);
    const near = pool.sort((a, b) => Math.abs(a - answer) - Math.abs(b - answer)).slice(0, 4);
    return {
      speak: `Mirror magic! What is ${n} plus ${n}?`,
      scene: { kind: 'mirror', n, emoji: pick(EMOJIS.gems) },
      choices: shuffle([answer, ...shuffle(near).slice(0, 2)]),
      answer,
    };
  },

  flip(cfg) {
    let a = ri(1, 8), b = ri(1, Math.min(8, cfg.maxSum - a));
    while (a === b) b = ri(1, Math.min(8, cfg.maxSum - a));
    return {
      speak: `You know ${a} plus ${b} equals ${a + b}. So what is ${b} plus ${a}?`,
      scene: { kind: 'bigtext', text: `${a} + ${b} = ${a + b}\n${b} + ${a} = ?` },
      choices: numChoices(a + b, 2, cfg.maxSum + 2),
      answer: a + b,
    };
  },

  takeAway(cfg) {
    const a = ri(3, cfg.max);
    const b = ri(1, a - 1);
    return {
      speak: `There are ${a}. Tap ${b} to take them away… then how many are left?`,
      scene: { kind: 'objects', emoji: pick(['🍓','🐟','💎','🥥']), count: a, takeAway: b },
      choices: numChoices(a - b, 0, cfg.max),
      answer: a - b,
    };
  },

  subLine(cfg) {
    const a = ri(4, cfg.max);
    const b = ri(1, 3);
    return {
      speak: `Start at ${a} and hop BACK ${b}. Where do you land?`,
      scene: { kind: 'numberline', max: cfg.max, mark: a, hops: -b },
      choices: numChoices(a - b, 0, cfg.max),
      answer: a - b,
    };
  },

  thinkAdd(cfg) {
    const whole = ri(8, cfg.max);
    const part = ri(3, whole - 2);
    return {
      speak: `${whole} minus ${part}. Think addition: ${part} plus WHAT makes ${whole}?`,
      scene: { kind: 'bigtext', text: `${whole} − ${part} = ?\n${part} + ? = ${whole}` },
      choices: numChoices(whole - part, 0, cfg.max),
      answer: whole - part,
    };
  },

  bigCompare(cfg) {
    let a = ri(10, cfg.max), b = ri(10, cfg.max);
    while (a === b) b = ri(10, cfg.max);
    return {
      speak: `Look at the tens first! Which number is bigger?`,
      scene: { kind: 'compareNum', a, b },
      choices: [], answer: Math.max(a, b),
      compareAnswer: a > b ? 'a' : 'b',
    };
  },

  shapes2d() {
    const shapes = [
      { name: 'circle',    sides: 0, svg: 'circle' },
      { name: 'square',    sides: 4, svg: 'square' },
      { name: 'triangle',  sides: 3, svg: 'triangle' },
      { name: 'rectangle', sides: 4, svg: 'rect' },
      { name: 'hexagon',   sides: 6, svg: 'hex' },
    ];
    const target = pick(shapes);
    const mode = pick(['find', 'sides']);
    if (mode === 'find') {
      const others = shuffle(shapes.filter(s => s.name !== target.name)).slice(0, 2);
      return {
        speak: `Find the ${target.name}!`,
        scene: { kind: 'none' },
        choices: shuffle([target, ...others]).map(s => ({ shape: s.svg, label: s.name })),
        answer: target.name, shapeChoices: true,
      };
    }
    const t2 = pick(shapes.filter(s => s.sides > 0));
    return {
      speak: `How many sides does a ${t2.name} have?`,
      scene: { kind: 'shape', shape: t2.svg },
      choices: numChoices(t2.sides, 0, 8),
      answer: t2.sides,
    };
  },

  shapes3d() {
    const solids = [
      { name: 'sphere',   emoji: '⚽', hint: 'round like a ball' },
      { name: 'cube',     emoji: '🎲', hint: 'like a dice' },
      { name: 'cone',     emoji: '🍦', hint: 'like an ice cream cone' },
      { name: 'cylinder', emoji: '🥫', hint: 'like a can' },
    ];
    const t = pick(solids);
    const others = shuffle(solids.filter(s => s.name !== t.name)).slice(0, 2);
    return {
      speak: `Which one is the ${t.name}? It is ${t.hint}!`,
      scene: { kind: 'none' },
      choices: shuffle([t, ...others]).map(s => ({ emoji: s.emoji, label: s.name })),
      answer: t.name, emojiChoices: true,
    };
  },

  pattern() {
    const pools = [['🔴','🔵'], ['⭐','🌙'], ['🐟','🐚'], ['🟡','🟢','🟣'], ['🌴','🌺']];
    const core = pick(pools);
    const style = core.length === 3 ? 'abc' : pick(['ab', 'aab']);
    let unit;
    if (style === 'ab') unit = [core[0], core[1]];
    else if (style === 'aab') unit = [core[0], core[0], core[1]];
    else unit = core;
    const seq = [];
    while (seq.length < 7) seq.push(...unit);
    const showN = ri(5, 6);
    const answer = seq[showN];
    const distract = shuffle([...new Set(core.filter(c => c !== answer).concat(pick(pools)))])
      .filter(c => c !== answer).slice(0, 2);
    return {
      speak: `Look at the pattern. What comes next?`,
      scene: { kind: 'pattern', seq: seq.slice(0, showN) },
      choices: shuffle([answer, ...distract]),
      answer, emojiPlain: true,
    };
  },

  measure() {
    const mode = pick(['longer', 'units']);
    if (mode === 'longer') {
      const items = [['🐛', 3], ['🐍', 6], ['🪱', 4], ['🦎', 5]];
      const [i1, i2] = shuffle(items).slice(0, 2);
      const wantLong = Math.random() < 0.5;
      return {
        speak: wantLong ? `Which one is LONGER?` : `Which one is SHORTER?`,
        scene: { kind: 'lengths', a: i1, b: i2 },
        choices: [], answer: wantLong
          ? (i1[1] > i2[1] ? 'a' : 'b')
          : (i1[1] < i2[1] ? 'a' : 'b'),
        compareAnswer: wantLong ? (i1[1] > i2[1] ? 'a' : 'b') : (i1[1] < i2[1] ? 'a' : 'b'),
      };
    }
    const len = ri(3, 7);
    return {
      speak: `The fish is measured in shells. How many shells long is it?`,
      scene: { kind: 'ruler', len, item: '🐟', unit: '🐚' },
      choices: numChoices(len, 2, 9),
      answer: len,
    };
  },

  clock() {
    const h = ri(1, 12);
    const half = Math.random() < 0.4;
    const label = half ? `${h}:30` : `${h} o'clock`;
    const wrong1 = half ? `${h === 12 ? 1 : h + 1}:30` : `${h === 12 ? 1 : h + 1} o'clock`;
    const wrong2 = half ? `${h} o'clock` : `${h}:30`;
    return {
      speak: `What time does the island clock show?`,
      scene: { kind: 'clock', h, m: half ? 30 : 0 },
      choices: shuffle([label, wrong1, wrong2]),
      answer: label, textChoices: true,
    };
  },

  mix(cfg) {
    const i = ri(0, cfg.types.length - 1);
    return GEN[cfg.types[i]](cfg.cfgs[i]);
  },
};

function nameOf(emoji, singular) {
  const names = {
    '🐟':'fish','🐠':'fish','🦀':'crabs','🐚':'shells','⭐':'stars','🐢':'turtles','🐙':'octopuses',
    '🥥':'coconuts','🍌':'bananas','🍓':'berries','🍍':'pineapples','🥭':'mangoes',
    '💎':'gems','🔶':'gems','🔷':'gems','🟢':'gems','🟣':'gems','🔵':'dots',
  };
  let n = names[emoji] || 'treasures';
  if (singular && n.endsWith('s') && n !== 'fish') n = n.slice(0, -1);
  return n;
}
