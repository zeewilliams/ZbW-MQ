// ═══════════════════════════════════════════════════════════
// MathQuest — Play World
// Unlockable toys, LittleBigPlanet-spirit: creative, silly, free.
// Unlocks are driven by curriculum progress (unit completion).
// ═══════════════════════════════════════════════════════════
import { TOYS, STICKERS, UNITS } from './data.js';
import { sfx, speak } from './audio.js';

let S = null; // shared state accessor, injected by app.js
export function initPlay(stateApi) { S = stateApi; }

export function unlockedToys() {
  return TOYS.filter(t => S.isUnitComplete(t.req));
}

export function earnedStickers() {
  // one sticker per completed lesson, in order
  const done = S.completedLessonCount();
  return STICKERS.slice(0, Math.max(3, done)); // always at least 3 starters
}

// ── Play hub rendering ──
export function renderPlayHub(grid) {
  grid.innerHTML = '';
  TOYS.forEach(toy => {
    const unlocked = S.isUnitComplete(toy.req);
    const card = document.createElement('button');
    card.className = 'toy-card' + (unlocked ? '' : ' locked');
    card.innerHTML = `
      <div class="t-emoji">${unlocked ? toy.emoji : '🔒'}</div>
      <div class="t-name">${toy.name}</div>
      <div class="t-req">${unlocked ? toy.desc : toy.reqLabel + ' to unlock'}</div>`;
    if (unlocked) {
      card.addEventListener('click', () => { sfx.tap(); openToy(toy.id); });
    } else {
      card.addEventListener('click', () => {
        sfx.tap();
        speak(`Finish ${unitName(toy.req)} to unlock ${toy.name}!`);
      });
    }
    grid.appendChild(card);
  });
}

function unitName(id) {
  const u = UNITS.find(u => u.id === id);
  return u ? u.name : id;
}

// ── Toy runner ──
let currentToy = null;
let cleanup = null;

export function openToy(id) {
  const toy = TOYS.find(t => t.id === id);
  if (!toy) return;
  currentToy = id;
  document.getElementById('toy-title').textContent = `${toy.emoji} ${toy.name}`;
  S.showScreen('toy');
  const stage = document.getElementById('toy-stage');
  const tray = document.getElementById('toy-tray');
  if (cleanup) { cleanup(); cleanup = null; }
  stage.innerHTML = ''; tray.innerHTML = '';
  RUN[id](stage, tray);
}

export function closeToy() {
  if (cleanup) { cleanup(); cleanup = null; }
  currentToy = null;
}

export function clearToy() {
  if (!currentToy) return;
  if (currentToy === 'beach') {
    S.set('beachLayout', []);
  }
  openToy(currentToy);
}

// ═══════════ TOY IMPLEMENTATIONS ═══════════
const RUN = {

  // ── 1. Beach Builder — sticker sandbox, layout persists ──
  beach(stage, tray) {
    speak('Welcome to your beach! Pick a sticker, then tap anywhere to place it. Drag stickers to move them!');
    let selected = earnedStickers()[0];
    const layout = S.get('beachLayout', []);

    const label = document.createElement('div');
    label.className = 'tray-label';
    label.textContent = 'Stickers:';
    tray.appendChild(label);

    earnedStickers().forEach((st, i) => {
      const b = document.createElement('button');
      b.className = 'tray-item' + (i === 0 ? ' sel' : '');
      b.textContent = st;
      b.addEventListener('click', () => {
        selected = st; sfx.tap();
        tray.querySelectorAll('.tray-item').forEach(t => t.classList.remove('sel'));
        b.classList.add('sel');
      });
      tray.appendChild(b);
    });

    function addSticker(emoji, xPct, yPct, save = true) {
      const el = document.createElement('div');
      el.className = 'sticker';
      el.textContent = emoji;
      el.style.left = xPct + '%';
      el.style.top = yPct + '%';
      stage.appendChild(el);
      const rec = { e: emoji, x: xPct, y: yPct };
      if (save) { layout.push(rec); S.set('beachLayout', layout); }

      // drag to move
      let dragging = false;
      const move = ev => {
        if (!dragging) return;
        const r = stage.getBoundingClientRect();
        const t = ev.touches ? ev.touches[0] : ev;
        rec.x = Math.min(98, Math.max(2, (t.clientX - r.left) / r.width * 100));
        rec.y = Math.min(96, Math.max(4, (t.clientY - r.top) / r.height * 100));
        el.style.left = rec.x + '%';
        el.style.top = rec.y + '%';
      };
      const up = () => { if (dragging) { dragging = false; S.set('beachLayout', layout); } };
      el.addEventListener('pointerdown', e => { dragging = true; e.stopPropagation(); el.setPointerCapture(e.pointerId); });
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerup', up);
      return el;
    }

    layout.forEach(r => addSticker(r.e, r.x, r.y, false));

    const place = e => {
      const r = stage.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width * 100;
      const y = (e.clientY - r.top) / r.height * 100;
      sfx.pop();
      addSticker(selected, x, y);
    };
    stage.addEventListener('pointerdown', place);
    cleanup = () => stage.removeEventListener('pointerdown', place);
  },

  // ── 2. Gem Popper ──
  gems(stage) {
    speak('Pop the gems! How many can you pop?');
    let popped = 0;
    const counter = document.createElement('div');
    counter.className = 'count-bubble';
    counter.style.cssText += 'top:14px;right:14px;z-index:5;';
    counter.textContent = '0';
    stage.appendChild(counter);

    let alive = true;
    function spawn() {
      if (!alive) return;
      const g = document.createElement('button');
      g.className = 'pop-gem';
      g.textContent = ['💎','🔶','🔷','🟣','🟢','⭐'][Math.floor(Math.random() * 6)];
      g.style.left = (8 + Math.random() * 84) + '%';
      g.style.top = (10 + Math.random() * 78) + '%';
      g.addEventListener('click', () => {
        popped++; counter.textContent = popped;
        sfx.pop();
        g.style.transform = 'translate(-50%,-50%) scale(2)';
        g.style.opacity = '0';
        g.style.transition = 'all .25s';
        setTimeout(() => g.remove(), 250);
        if (popped % 10 === 0) { sfx.star(); speak(popped + '!'); }
      }, { once: true });
      stage.appendChild(g);
      setTimeout(() => { if (g.parentNode) g.remove(); }, 4000);
      setTimeout(spawn, 500 + Math.random() * 700);
    }
    spawn(); spawn();
    cleanup = () => { alive = false; };
  },

  // ── 3. Rocket Count ──
  rocket(stage) {
    speak('Hold the rocket to charge it up. Count with me, then let go to blast off!');
    stage.style.background = 'linear-gradient(180deg,#0B2545 0%,#173A56 60%,#F6CE79 100%)';
    const rocket = document.createElement('div');
    rocket.style.cssText = 'position:absolute;left:50%;bottom:10%;transform:translateX(-50%);font-size:90px;transition:bottom .1s;';
    rocket.textContent = '🚀';
    const num = document.createElement('div');
    num.style.cssText = 'position:absolute;top:8%;left:50%;transform:translateX(-50%);font-size:80px;font-weight:700;color:#fff;text-shadow:0 4px 0 rgba(0,0,0,.3);';
    num.textContent = '';
    stage.append(rocket, num);

    let charge = 0, timer = null;
    const down = () => {
      charge = 0;
      timer = setInterval(() => {
        charge = Math.min(10, charge + 1);
        num.textContent = charge;
        speak(String(charge));
        sfx.tap();
        rocket.style.transform = `translateX(-50%) scale(${1 + charge * 0.04}) rotate(${(Math.random()-0.5)*6}deg)`;
        if (charge === 10) launch();
      }, 600);
    };
    const launch = () => {
      clearInterval(timer); timer = null;
      sfx.whoosh(); sfx.star();
      speak('Blast off!');
      rocket.style.transition = 'bottom 1.2s ease-in';
      rocket.style.bottom = '110%';
      confettiBurst(stage);
      setTimeout(() => {
        rocket.style.transition = 'none';
        rocket.style.bottom = '10%';
        rocket.style.transform = 'translateX(-50%)';
        num.textContent = '';
      }, 1600);
    };
    const up = () => { if (timer && charge > 0) launch(); };
    stage.addEventListener('pointerdown', down);
    stage.addEventListener('pointerup', up);
    cleanup = () => {
      clearInterval(timer);
      stage.removeEventListener('pointerdown', down);
      stage.removeEventListener('pointerup', up);
      stage.style.background = '';
    };
  },

  // ── 4. Shape Studio ──
  shapes(stage, tray) {
    speak('Pick a shape and a color, then tap to stamp! Make something amazing!');
    const shapes = ['●','■','▲','◆','★','⬢'];
    const colors = ['#FF6F59','#3EC1CF','#2FA05A','#FFC53D','#7C5CBF','#173A56'];
    let shape = shapes[0], color = colors[0];

    const l1 = document.createElement('div');
    l1.className = 'tray-label'; l1.textContent = 'Shape:';
    tray.appendChild(l1);
    shapes.forEach((s, i) => {
      const b = document.createElement('button');
      b.className = 'tray-item' + (i === 0 ? ' sel shape-sel' : ' shape-sel');
      b.textContent = s;
      b.addEventListener('click', () => {
        shape = s; sfx.tap();
        tray.querySelectorAll('.shape-sel').forEach(t => t.classList.remove('sel'));
        b.classList.add('sel');
      });
      tray.appendChild(b);
    });
    const l2 = document.createElement('div');
    l2.className = 'tray-label'; l2.textContent = 'Color:';
    tray.appendChild(l2);
    colors.forEach((c, i) => {
      const b = document.createElement('button');
      b.className = 'tray-item' + (i === 0 ? ' sel color-sel' : ' color-sel');
      b.textContent = '●';
      b.style.color = c;
      b.addEventListener('click', () => {
        color = c; sfx.tap();
        tray.querySelectorAll('.color-sel').forEach(t => t.classList.remove('sel'));
        b.classList.add('sel');
      });
      tray.appendChild(b);
    });

    const stamp = e => {
      const r = stage.getBoundingClientRect();
      const el = document.createElement('div');
      el.className = 'sticker';
      el.textContent = shape;
      el.style.color = color;
      el.style.fontSize = (36 + Math.random() * 30) + 'px';
      el.style.left = ((e.clientX - r.left) / r.width * 100) + '%';
      el.style.top = ((e.clientY - r.top) / r.height * 100) + '%';
      el.style.transform += ` rotate(${(Math.random()-0.5)*40}deg)`;
      stage.appendChild(el);
      sfx.pop();
    };
    stage.addEventListener('pointerdown', stamp);
    cleanup = () => stage.removeEventListener('pointerdown', stamp);
  },

  // ── 5. Island Party ──
  party(stage) {
    speak('You did it, Zee! The WHOLE island is celebrating YOU! Tap anywhere for fireworks!');
    stage.style.background = 'linear-gradient(180deg,#0B2545 0%,#173A56 70%,#F6CE79 100%)';
    const crowd = document.createElement('div');
    crowd.style.cssText = 'position:absolute;bottom:4%;width:100%;text-align:center;font-size:46px;letter-spacing:6px;';
    crowd.textContent = '🦜🐢🐒🦀🐠🦩🐙';
    const banner = document.createElement('div');
    banner.style.cssText = 'position:absolute;top:8%;width:100%;text-align:center;font-size:clamp(26px,5vw,44px);font-weight:700;color:#FFC53D;text-shadow:0 3px 0 rgba(0,0,0,.4);';
    banner.textContent = '👑 ZEE THE ISLAND SCHOLAR 👑';
    stage.append(crowd, banner);

    const boom = e => {
      sfx.star();
      confettiBurst(stage, e.clientX, e.clientY);
    };
    stage.addEventListener('pointerdown', boom);
    confettiBurst(stage);
    cleanup = () => {
      stage.removeEventListener('pointerdown', boom);
      stage.style.background = '';
    };
  },
};

function confettiBurst(stage, cx, cy) {
  const r = stage.getBoundingClientRect();
  const x = cx !== undefined ? cx - r.left : r.width / 2;
  const y = cy !== undefined ? cy - r.top : r.height / 3;
  const bits = ['🎉','⭐','✨','🎊','💫'];
  for (let i = 0; i < 14; i++) {
    const b = document.createElement('div');
    b.style.cssText = `position:absolute;left:${x}px;top:${y}px;font-size:${18 + Math.random()*20}px;pointer-events:none;transition:all 1s ease-out;`;
    b.textContent = bits[Math.floor(Math.random() * bits.length)];
    stage.appendChild(b);
    requestAnimationFrame(() => {
      b.style.left = (x + (Math.random() - 0.5) * 400) + 'px';
      b.style.top = (y + (Math.random() - 0.3) * 350) + 'px';
      b.style.opacity = '0';
      b.style.transform = `rotate(${(Math.random()-0.5)*360}deg)`;
    });
    setTimeout(() => b.remove(), 1100);
  }
}
