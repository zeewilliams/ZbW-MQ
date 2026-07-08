// ═══════════════════════════════════════════════════════════
// MathQuest — Main App
// State + navigation + island map + lesson runner + results.
// ═══════════════════════════════════════════════════════════
import { UNITS, TOYS, FAMILY } from './data.js';
import { GEN } from './questions.js';
import { renderScene, shapeSVG } from './scenes.js';
import { sfx, speak, setVoice } from './audio.js';
import { initPlay, renderPlayHub, openToy, closeToy, clearToy } from './play.js';

// ── STATE ──────────────────────────────────────────────────
const KEY = 'mathquest_zee_v1';
let state = load();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return { stars: {}, beachLayout: [], voice: true };
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
}

const allLessons = UNITS.flatMap(u => u.lessons.map(l => ({ ...l, unit: u.id })));

function lessonIndex(id) { return allLessons.findIndex(l => l.id === id); }
function starsFor(id) { return state.stars[id] || 0; }
function isLessonDone(id) { return starsFor(id) > 0; }
function isLessonUnlocked(id) {
  const i = lessonIndex(id);
  if (i === 0) return true;
  return isLessonDone(allLessons[i - 1].id);
}
function isUnitComplete(uid) {
  const u = UNITS.find(u => u.id === uid);
  return u ? u.lessons.every(l => isLessonDone(l.id)) : false;
}
function completedLessonCount() {
  return allLessons.filter(l => isLessonDone(l.id)).length;
}
function totalStars() {
  return Object.values(state.stars).reduce((a, b) => a + b, 0);
}
function currentLessonId() {
  const next = allLessons.find(l => !isLessonDone(l.id));
  return next ? next.id : allLessons[allLessons.length - 1].id;
}

// state api for play module
initPlay({
  isUnitComplete,
  completedLessonCount,
  showScreen,
  get: (k, d) => state[k] !== undefined ? state[k] : d,
  set: (k, v) => { state[k] = v; save(); },
});

// ── NAVIGATION ─────────────────────────────────────────────
const screens = ['title', 'map', 'lesson', 'results', 'play', 'toy', 'parents'];
function showScreen(name) {
  screens.forEach(s => {
    document.getElementById('screen-' + s).classList.toggle('active', s === name);
  });
  if (name !== 'toy') closeToy();
  if ('speechSynthesis' in window) speechSynthesis.cancel();
}

document.getElementById('btn-start').addEventListener('click', () => {
  sfx.tap(); renderMap(); showScreen('map');
  speak(`Welcome back, ${FAMILY.kid}! Pick your next adventure!`);
});
document.getElementById('btn-play-mode').addEventListener('click', () => {
  sfx.tap(); renderPlayHub(document.getElementById('play-grid')); showScreen('play');
});
document.getElementById('btn-parents').addEventListener('click', () => {
  sfx.tap(); renderParents(); showScreen('parents');
});
document.querySelectorAll('[data-nav]').forEach(b =>
  b.addEventListener('click', () => { sfx.tap(); showScreen(b.dataset.nav); }));
document.getElementById('btn-toy-back').addEventListener('click', () => {
  sfx.tap(); renderPlayHub(document.getElementById('play-grid')); showScreen('play');
});
document.getElementById('btn-toy-clear').addEventListener('click', () => { sfx.tap(); clearToy(); });

// ── ISLAND MAP ─────────────────────────────────────────────
function renderMap() {
  const scroll = document.getElementById('map-scroll');
  scroll.innerHTML = '';
  document.getElementById('map-stars').textContent = `⭐ ${totalStars()}`;
  const currentId = currentLessonId();

  UNITS.forEach(unit => {
    const unitUnlocked = isLessonUnlocked(unit.lessons[0].id);
    const banner = document.createElement('div');
    banner.className = 'unit-banner' + (unitUnlocked ? '' : ' locked');
    const toy = TOYS.find(t => t.req === unit.id);
    banner.innerHTML = `
      <span class="u-emoji">${unit.emoji}</span>
      <div class="u-name">${unit.name}</div>
      <div class="u-sub">${unit.sub}</div>
      ${toy ? `<div class="u-toy">${isUnitComplete(unit.id) ? '🎁 Unlocked: ' + toy.name + '!' : '🎁 Finish to unlock: ' + toy.name}</div>` : ''}`;
    scroll.appendChild(banner);

    const path = document.createElement('div');
    path.className = 'lesson-path';
    unit.lessons.forEach((lesson, i) => {
      if (i > 0) {
        const dots = document.createElement('div');
        dots.className = 'path-dot'; dots.textContent = '• • •';
        path.appendChild(dots);
      }
      const unlocked = isLessonUnlocked(lesson.id);
      const stars = starsFor(lesson.id);
      const stone = document.createElement('button');
      stone.className = 'stone'
        + (unlocked ? '' : ' locked')
        + (lesson.id === currentId && unlocked ? ' current' : '');
      stone.innerHTML = `
        <div class="s-emoji">${unlocked ? lesson.emoji : '🔒'}</div>
        <div class="s-info">
          <div class="s-title">${lesson.title}</div>
          <div class="s-skill">${lesson.skill}</div>
        </div>
        <div class="s-stars">${stars > 0 ? '⭐'.repeat(stars) : ''}</div>
        ${lesson.id === currentId && unlocked ? '<div class="coco-here">🦜</div>' : ''}`;
      if (unlocked) {
        stone.addEventListener('click', () => { sfx.tap(); startLesson(lesson); });
      }
      path.appendChild(stone);
    });
    scroll.appendChild(path);
  });

  // auto-scroll to current
  requestAnimationFrame(() => {
    const cur = scroll.querySelector('.stone.current');
    if (cur) cur.scrollIntoView({ block: 'center' });
  });
}

// ── LESSON RUNNER ──────────────────────────────────────────
let L = null; // active lesson session

function startLesson(lesson) {
  if (lesson.type === 'celebrate') { runCelebration(lesson); return; }
  L = {
    lesson,
    qIndex: 0,
    correct: 0,
    firstTry: true,
    question: null,
  };
  showScreen('lesson');
  nextQuestion();
}

function nextQuestion() {
  const { lesson } = L;
  if (L.qIndex >= lesson.n) { finishLesson(); return; }
  L.firstTry = true;
  L.question = GEN[lesson.type](lesson.cfg);
  L.qIndex++;
  document.getElementById('lesson-progress').style.width =
    ((L.qIndex - 1) / lesson.n * 100) + '%';
  renderQuestion();
}

function renderQuestion() {
  const q = L.question;
  const promptEl = document.getElementById('lesson-prompt');
  promptEl.textContent = q.speak;
  speak(q.speak);

  const sceneEl = document.getElementById('lesson-scene');
  renderScene(sceneEl, q, {
    playTap: () => sfx.tap(),
    onSceneAnswer: (val, el) => handleAnswer(val, el),
  });

  const choicesEl = document.getElementById('lesson-choices');
  choicesEl.innerHTML = '';

  // scene-tap questions have no choice buttons
  if (q.compareAnswer || q.lineAnswer !== undefined) return;

  q.choices.forEach(c => {
    const b = document.createElement('button');
    b.className = 'choice';
    if (q.shapeChoices) {
      b.appendChild(shapeSVG(c.shape));
      b.dataset.val = c.label;
    } else if (q.emojiChoices) {
      b.textContent = c.emoji;
      b.dataset.val = c.label;
      b.style.fontSize = 'clamp(40px,8vw,64px)';
    } else if (q.textChoices) {
      b.textContent = c;
      b.dataset.val = c;
      b.style.fontSize = 'clamp(20px,3.6vw,30px)';
    } else {
      b.textContent = c;
      b.dataset.val = c;
    }
    b.addEventListener('click', () => handleAnswer(b.dataset.val, b));
    choicesEl.appendChild(b);
  });
}

function handleAnswer(val, el) {
  const q = L.question;
  let correct;
  if (q.compareAnswer) correct = val === q.compareAnswer;
  else if (q.lineAnswer !== undefined) correct = Number(val) === q.lineAnswer;
  else correct = String(val) === String(q.answer);

  if (correct) {
    if (L.firstTry) L.correct++;
    sfx.correct();
    if (el) el.classList.add('right');
    burst('⭐');
    const praise = pick(['Yes!', 'You got it!', 'Amazing!', 'Great thinking!', 'Squawk-tastic!', 'That\u2019s it!']);
    speak(praise);
    document.getElementById('coco-face').textContent = '🦜';
    disableChoices();
    setTimeout(nextQuestion, 1100);
  } else {
    L.firstTry = false;
    sfx.wrong();
    if (el) { el.classList.add('wrong'); setTimeout(() => el.classList.add('dim'), 400); }
    speak(pick(['Almost! Try again!', 'Keep exploring!', 'Look again — you can do it!']));
  }
}

function disableChoices() {
  document.querySelectorAll('#lesson-choices .choice, #lesson-scene button')
    .forEach(b => b.style.pointerEvents = 'none');
}

document.getElementById('btn-quit-lesson').addEventListener('click', () => {
  sfx.tap(); renderMap(); showScreen('map');
});
document.getElementById('btn-speak').addEventListener('click', () => {
  if (L && L.question) speak(L.question.speak, true);
});

// ── RESULTS ────────────────────────────────────────────────
function finishLesson() {
  document.getElementById('lesson-progress').style.width = '100%';
  const { lesson, correct } = L;
  const pct = correct / lesson.n;
  let stars = 0;
  if (pct >= 0.95) stars = 3;
  else if (pct >= 0.8) stars = 2;
  else if (pct >= 0.6) stars = 1;

  const prev = starsFor(lesson.id);
  const unitBefore = {};
  UNITS.forEach(u => unitBefore[u.id] = isUnitComplete(u.id));

  if (stars > prev) { state.stars[lesson.id] = stars; save(); }

  // detect newly unlocked toy
  let newToy = null;
  UNITS.forEach(u => {
    if (!unitBefore[u.id] && isUnitComplete(u.id)) {
      const t = TOYS.find(t => t.req === u.id);
      if (t) newToy = t;
    }
  });

  const titleEl = document.getElementById('results-title');
  const msgEl = document.getElementById('results-msg');
  const starsEl = document.getElementById('results-stars');
  const unlockEl = document.getElementById('results-unlock');
  const nextBtn = document.getElementById('btn-results-next');

  starsEl.innerHTML = [1,2,3].map(i =>
    `<span class="${i <= stars ? '' : 'dimstar'}">⭐</span>`).join('');

  if (stars >= 2) {
    titleEl.textContent = pick(['Incredible!', 'You did it!', 'Superstar!']);
    msgEl.textContent = `${correct} out of ${lesson.n} on the first try. ${FAMILY.mom} and ${FAMILY.dad} would be so proud!`;
    sfx.star(); confettiRain();
    speak(`${titleEl.textContent} ${stars} stars!`);
  } else if (stars === 1) {
    titleEl.textContent = 'Great exploring!';
    msgEl.textContent = `You're getting it! Play again to earn more stars.`;
    speak('Great exploring! Play again to earn more stars!');
  } else {
    titleEl.textContent = 'Keep going!';
    msgEl.textContent = `This one is tricky — and tricky things make your brain grow. Let's try it again together!`;
    speak('Tricky things make your brain grow! Let\u2019s try again together!');
  }

  unlockEl.innerHTML = '';
  if (newToy) {
    unlockEl.innerHTML = `🎁 NEW TOY UNLOCKED: ${newToy.emoji} ${newToy.name}!`;
    speak(`You unlocked a new toy: ${newToy.name}! Find it in the Play World!`);
    sfx.star();
  } else if (stars > 0 && prev === 0) {
    unlockEl.innerHTML = `🎨 New sticker earned for Beach Builder!`;
  }

  nextBtn.textContent = stars > 0 ? 'Continue' : 'Back to map';
  document.getElementById('results-coco').textContent = stars >= 2 ? '🦜' : '🦜';
  showScreen('results');

  document.getElementById('btn-results-again').onclick = () => {
    sfx.tap(); startLesson(lesson);
  };
  nextBtn.onclick = () => {
    sfx.tap(); renderMap(); showScreen('map');
  };
}

// ── CELEBRATION LESSON (U8-L3) ─────────────────────────────
function runCelebration(lesson) {
  state.stars[lesson.id] = 3; save();
  const titleEl = document.getElementById('results-title');
  titleEl.textContent = '👑 ISLAND SCHOLAR! 👑';
  document.getElementById('results-stars').innerHTML = '🏅';
  document.getElementById('results-msg').textContent =
    `${FAMILY.kid}, you finished the WHOLE Island of Beginnings! Old Turtle waited 100 years for a scholar like you. ${FAMILY.sister} is going to think you're SO smart. The Crystal Caves await...`;
  document.getElementById('results-unlock').innerHTML = '🎁 ISLAND PARTY UNLOCKED in Play World!';
  document.getElementById('btn-results-next').textContent = '🎆 Go celebrate!';
  document.getElementById('btn-results-again').style.display = 'none';
  showScreen('results');
  sfx.star(); confettiRain(); confettiRain();
  speak(`Congratulations ${FAMILY.kid}! You are the Island Scholar! The whole island is celebrating you!`);
  document.getElementById('btn-results-next').onclick = () => {
    document.getElementById('btn-results-again').style.display = '';
    sfx.tap(); openToy('party');
  };
}

// ── PARENT CORNER ──────────────────────────────────────────
function renderParents() {
  const body = document.getElementById('parent-body');
  const a = 3 + Math.floor(Math.random() * 6);
  const b = 4 + Math.floor(Math.random() * 6);
  body.innerHTML = `
    <div class="parent-card">
      <h3>Grown-ups only 🔐</h3>
      <p>What is ${a} × ${b}?</p>
      <div class="pgate-row">
        <input type="number" id="pgate-in" inputmode="numeric">
        <button class="btn-chip" id="pgate-go">Enter</button>
      </div>
    </div>`;
  document.getElementById('pgate-go').addEventListener('click', () => {
    if (Number(document.getElementById('pgate-in').value) === a * b) renderParentDash(body);
    else { sfx.wrong(); document.getElementById('pgate-in').value = ''; }
  });
}

function renderParentDash(body) {
  const total = totalStars();
  const done = completedLessonCount();
  let html = `
    <div class="parent-card">
      <h3>📊 ${FAMILY.kid}'s Progress</h3>
      <p><b>${done}</b> of ${allLessons.length} lessons completed · <b>${total}</b> stars earned</p>
      <p style="color:var(--deepsea)">Stars: 3⭐ = 95%+ first-try · 2⭐ = 80%+ · 1⭐ = 60%+. Below 60% invites a friendly replay — never a failure message.</p>
    </div>
    <div class="parent-card"><h3>🗺️ Units</h3>`;
  UNITS.forEach(u => {
    const doneL = u.lessons.filter(l => isLessonDone(l.id)).length;
    const pct = Math.round(doneL / u.lessons.length * 100);
    const starsU = u.lessons.reduce((s, l) => s + starsFor(l.id), 0);
    html += `
      <div class="unit-progress">
        <div class="up-name">${u.emoji} ${u.name}</div>
        <div class="up-bar"><div class="up-fill" style="width:${pct}%"></div></div>
        <div class="up-detail">${doneL}/${u.lessons.length} lessons · ${starsU} stars${isUnitComplete(u.id) ? ' · ✅ complete' : ''}</div>
      </div>`;
  });
  html += `</div>
    <div class="parent-card">
      <h3>💡 This week at home</h3>
      <p>${homeTip()}</p>
    </div>
    <div class="parent-card">
      <h3>⚙️ Settings</h3>
      <p><label><input type="checkbox" id="voice-toggle" ${state.voice ? 'checked' : ''}> Coco reads questions aloud</label></p>
      <p style="margin-top:14px"><button class="btn-chip btn-danger" id="btn-reset">Reset all progress</button></p>
    </div>`;
  body.innerHTML = html;
  document.getElementById('voice-toggle').addEventListener('change', e => {
    state.voice = e.target.checked; setVoice(state.voice); save();
  });
  document.getElementById('btn-reset').addEventListener('click', () => {
    if (confirm(`Erase all of ${FAMILY.kid}'s progress? This cannot be undone.`)) {
      state = { stars: {}, beachLayout: [], voice: true };
      save(); renderParents();
    }
  });
}

function homeTip() {
  const next = allLessons.find(l => !isLessonDone(l.id));
  if (!next) return `${FAMILY.kid} has completed Era I! Celebrate big — a certificate moment. Keep skills warm with car-ride counting games while Era II is on the way.`;
  const tips = {
    U1: `${FAMILY.kid} is learning to count. Count everything together — stairs, snacks, toys. ${FAMILY.mom}'s softball tip: count warm-up throws out loud!`,
    U2: `${FAMILY.kid} is comparing quantities. At dinner ask: "Who has more peas? How do you know?" Guessing then checking is the whole game.`,
    U3: `Teen numbers are about "ten and some more." Bundle 10 crayons with a rubber band, add extras, and ask what number it makes.`,
    U4: `Addition time! ${FAMILY.dad}'s football tip: "3 points plus 7 points — what's the score?" Real-game math sticks best.`,
    U5: `Subtraction stories: "We had 8 crackers, we ate 3 — how many left?" Let ${FAMILY.kid} physically remove them.`,
    U6: `Numbers to 50. Count by 10s climbing stairs and by 5s giving high-fives.`,
    U7: `Shape hunt! Find circles, squares, and triangles around the house. Ask "how do you know it's a triangle?"`,
    U8: `The final challenge! Ask ${FAMILY.kid} to teach YOU something — explaining is the deepest kind of learning.`,
  };
  return tips[next.unit] || tips.U1;
}

// ── helpers ────────────────────────────────────────────────
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

function burst(emoji) {
  const layer = document.getElementById('feedback-layer');
  const d = document.createElement('div');
  d.className = 'fb-burst'; d.textContent = emoji;
  layer.appendChild(d);
  setTimeout(() => d.remove(), 850);
}

function confettiRain() {
  const layer = document.getElementById('confetti-layer');
  const bits = ['🎉','⭐','✨','🎊','💛','💙'];
  for (let i = 0; i < 24; i++) {
    const c = document.createElement('div');
    c.className = 'confetto';
    c.textContent = bits[Math.floor(Math.random() * bits.length)];
    c.style.left = Math.random() * 100 + 'vw';
    c.style.animationDuration = (2 + Math.random() * 2.5) + 's';
    c.style.animationDelay = (Math.random() * 0.8) + 's';
    layer.appendChild(c);
    setTimeout(() => c.remove(), 5500);
  }
}

// ── boot ───────────────────────────────────────────────────
setVoice(state.voice !== false);
