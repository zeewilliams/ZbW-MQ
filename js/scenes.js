// ═══════════════════════════════════════════════════════════
// MathQuest — Scene Renderers
// renderScene(sceneEl, q, helpers) draws the visual for a question.
// Returns optional {onTapAnswer} hooks for tap-the-scene questions.
// ═══════════════════════════════════════════════════════════

export function renderScene(el, q, { onSceneAnswer, playTap }) {
  el.innerHTML = '';
  const s = q.scene;
  if (!s || s.kind === 'none') return;

  switch (s.kind) {

    case 'objects': {
      let counted = 0, removed = 0;
      const bubble = document.createElement('div');
      bubble.className = 'count-bubble';
      bubble.textContent = s.tapCount ? '0' : '';
      if (s.tapCount || s.takeAway) el.appendChild(bubble);

      for (let i = 0; i < s.count; i++) {
        const b = document.createElement('button');
        b.className = 'obj';
        b.textContent = s.emoji;
        b.setAttribute('aria-label', 'item ' + (i + 1));
        if (s.allGone) { b.classList.add('gone'); }
        else if (s.takeAway) {
          b.addEventListener('click', () => {
            if (b.classList.contains('gone') || removed >= s.takeAway) return;
            removed++; b.classList.add('gone'); playTap();
            bubble.textContent = `took ${removed}`;
          });
        } else if (s.tapCount) {
          b.addEventListener('click', () => {
            if (b.classList.contains('counted')) return;
            counted++; b.classList.add('counted'); playTap();
            bubble.textContent = counted;
          });
        }
        el.appendChild(b);
      }
      break;
    }

    case 'tenframe': {
      const wrap = document.createElement('div');
      wrap.className = 'tf-wrap';
      const grid = document.createElement('div');
      grid.className = 'tenframe';
      for (let i = 0; i < 10; i++) {
        const c = document.createElement('div');
        c.className = 'tf-cell' + (i < s.filled ? ' filled' : '');
        c.textContent = i < s.filled ? s.emoji : '';
        grid.appendChild(c);
      }
      wrap.appendChild(grid);
      el.appendChild(wrap);
      break;
    }

    case 'doubleframe': {
      const wrap = document.createElement('div');
      wrap.className = 'tf-wrap';
      for (let f = 0; f < 2; f++) {
        const grid = document.createElement('div');
        grid.className = 'tenframe';
        grid.style.marginBottom = '10px';
        for (let i = 0; i < 10; i++) {
          const idx = f * 10 + i;
          const c = document.createElement('div');
          c.className = 'tf-cell' + (idx < s.filled ? (f === 0 ? ' filled' : ' extra') : '');
          c.textContent = idx < s.filled ? s.emoji : '';
          grid.appendChild(c);
        }
        wrap.appendChild(grid);
      }
      el.appendChild(wrap);
      break;
    }

    case 'maketen': {
      // a in frame, b loose beside — visual make-a-ten
      const wrap = document.createElement('div');
      wrap.className = 'tf-wrap';
      const grid = document.createElement('div');
      grid.className = 'tenframe';
      for (let i = 0; i < 10; i++) {
        const c = document.createElement('div');
        c.className = 'tf-cell' + (i < s.a ? ' filled' : '');
        c.textContent = i < s.a ? s.emoji : '';
        grid.appendChild(c);
      }
      const loose = document.createElement('div');
      loose.className = 'tf-loose';
      for (let i = 0; i < s.b; i++) {
        const d = document.createElement('div');
        d.className = 'obj'; d.textContent = s.emoji;
        d.style.fontSize = 'clamp(26px,4.5vw,40px)';
        loose.appendChild(d);
      }
      wrap.appendChild(grid); wrap.appendChild(loose);
      el.appendChild(wrap);
      break;
    }

    case 'bundles': {
      const wrap = document.createElement('div');
      wrap.style.cssText = 'display:flex;gap:20px;align-items:center;flex-wrap:wrap;justify-content:center;';
      for (let t = 0; t < s.tens; t++) {
        const b = document.createElement('div');
        b.style.cssText = 'background:#fff;border:3px solid var(--leaf);border-radius:16px;padding:8px;display:grid;grid-template-columns:repeat(2,1fr);gap:2px;';
        for (let i = 0; i < 10; i++) {
          const d = document.createElement('span');
          d.textContent = s.emoji;
          d.style.fontSize = 'clamp(14px,2.4vw,22px)';
          b.appendChild(d);
        }
        const lab = document.createElement('div');
        lab.textContent = '10';
        lab.style.cssText = 'grid-column:1/-1;text-align:center;font-weight:700;color:var(--leaf);';
        b.appendChild(lab);
        wrap.appendChild(b);
      }
      if (s.ones > 0) {
        const loose = document.createElement('div');
        loose.style.cssText = 'display:flex;gap:4px;flex-wrap:wrap;max-width:30vw;';
        for (let i = 0; i < s.ones; i++) {
          const d = document.createElement('span');
          d.textContent = s.emoji;
          d.style.fontSize = 'clamp(22px,4vw,36px)';
          loose.appendChild(d);
        }
        wrap.appendChild(loose);
      }
      el.appendChild(wrap);
      break;
    }

    case 'twoGroups': {
      const w = document.createElement('div');
      w.className = 'two-groups';
      const g1 = groupBox(s.a, s.e1);
      const op = document.createElement('div');
      op.className = 'op-sign'; op.textContent = s.op;
      const g2 = groupBox(s.b, s.e2);
      w.append(g1, op, g2);
      el.appendChild(w);
      break;
    }

    case 'numberline': {
      const w = document.createElement('div');
      w.className = 'numberline';
      const max = Math.min(s.max, 20);
      for (let i = 0; i <= max; i++) {
        const spot = document.createElement('button');
        spot.className = 'nl-spot';
        spot.textContent = i;
        if (s.mark === i) {
          spot.classList.add('marked');
          const h = document.createElement('div');
          h.className = 'hopper'; h.textContent = '🦜';
          spot.appendChild(h);
        }
        if (s.tapTarget) {
          spot.addEventListener('click', () => onSceneAnswer(i, spot));
        } else {
          spot.disabled = true;
        }
        w.appendChild(spot);
      }
      el.appendChild(w);
      break;
    }

    case 'compare': {
      const mk = (n, e, key) => {
        const side = document.createElement('button');
        side.className = 'cmp-side';
        const items = document.createElement('div');
        items.className = 'cmp-items';
        for (let i = 0; i < n; i++) {
          const d = document.createElement('span');
          d.className = 'obj'; d.textContent = e;
          items.appendChild(d);
        }
        side.appendChild(items);
        side.addEventListener('click', () => onSceneAnswer(key, side));
        return side;
      };
      el.appendChild(mk(s.a, s.e1, 'a'));
      const croc = document.createElement('div');
      croc.className = 'cmp-croc'; croc.textContent = '🆚';
      el.appendChild(croc);
      el.appendChild(mk(s.b, s.e2, 'b'));
      break;
    }

    case 'compareNum': {
      const mk = (n, key) => {
        const side = document.createElement('button');
        side.className = 'cmp-side';
        const num = document.createElement('div');
        num.className = 'cmp-num'; num.textContent = n;
        side.appendChild(num);
        side.addEventListener('click', () => onSceneAnswer(key, side));
        return side;
      };
      el.appendChild(mk(s.a, 'a'));
      const croc = document.createElement('div');
      croc.className = 'cmp-croc'; croc.textContent = '🐊';
      el.appendChild(croc);
      el.appendChild(mk(s.b, 'b'));
      break;
    }

    case 'bond': {
      const w = document.createElement('div');
      w.className = 'bond';
      const whole = document.createElement('div');
      whole.className = 'bond-whole'; whole.textContent = s.whole;
      const arms = document.createElement('div');
      arms.className = 'bond-arms'; arms.textContent = '╱ ╲';
      const parts = document.createElement('div');
      parts.className = 'bond-parts';
      const p1 = document.createElement('div');
      p1.className = 'bond-part'; p1.textContent = s.part;
      const p2 = document.createElement('div');
      p2.className = 'bond-part mystery'; p2.textContent = '?';
      parts.append(p1, p2);
      w.append(whole, arms, parts);
      el.appendChild(w);
      break;
    }

    case 'pattern': {
      const w = document.createElement('div');
      w.className = 'pattern-row';
      s.seq.forEach(it => {
        const d = document.createElement('span');
        d.className = 'pat-item'; d.textContent = it;
        w.appendChild(d);
      });
      const blank = document.createElement('div');
      blank.className = 'pat-blank'; blank.textContent = '?';
      w.appendChild(blank);
      el.appendChild(w);
      break;
    }

    case 'clock': {
      el.appendChild(clockSVG(s.h, s.m));
      break;
    }

    case 'shape': {
      el.appendChild(shapeSVG(s.shape));
      break;
    }

    case 'lengths': {
      const mk = ([e, len], key) => {
        const side = document.createElement('button');
        side.className = 'cmp-side';
        const row = document.createElement('div');
        row.style.cssText = 'font-size:clamp(28px,5vw,44px);letter-spacing:-4px;white-space:nowrap;';
        row.textContent = e.repeat(len);
        side.appendChild(row);
        side.addEventListener('click', () => onSceneAnswer(key, side));
        return side;
      };
      const col = document.createElement('div');
      col.style.cssText = 'display:flex;flex-direction:column;gap:14px;align-items:center;';
      col.appendChild(mk(s.a, 'a'));
      col.appendChild(mk(s.b, 'b'));
      el.appendChild(col);
      break;
    }

    case 'ruler': {
      const w = document.createElement('div');
      w.style.cssText = 'display:flex;flex-direction:column;align-items:flex-start;gap:6px;';
      const fish = document.createElement('div');
      fish.style.cssText = 'font-size:clamp(30px,5.5vw,50px);letter-spacing:-6px;';
      fish.textContent = s.item.repeat(s.len);
      const shells = document.createElement('div');
      shells.style.cssText = 'font-size:clamp(30px,5.5vw,50px);letter-spacing:-6px;';
      shells.textContent = s.unit.repeat(s.len);
      w.append(fish, shells);
      el.appendChild(w);
      break;
    }

    case 'mirror': {
      const w = document.createElement('div');
      w.className = 'two-groups';
      const g1 = groupBox(s.n, s.emoji);
      const mid = document.createElement('div');
      mid.className = 'op-sign'; mid.textContent = '🪞';
      const g2 = groupBox(s.n, s.emoji);
      g2.style.opacity = '0.75';
      g2.style.transform = 'scaleX(-1)';
      w.append(g1, mid, g2);
      el.appendChild(w);
      break;
    }

    case 'bigtext': {
      const d = document.createElement('div');
      d.style.cssText = 'font-size:clamp(30px,6.5vw,56px);font-weight:700;text-align:center;white-space:pre-line;line-height:1.4;';
      d.textContent = s.text;
      el.appendChild(d);
      break;
    }
  }
}

function groupBox(n, e) {
  const g = document.createElement('div');
  g.className = 'group-box';
  for (let i = 0; i < n; i++) {
    const d = document.createElement('span');
    d.className = 'obj'; d.textContent = e;
    g.appendChild(d);
  }
  return g;
}

function clockSVG(h, m) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 200 200');
  svg.classList.add('clock-svg');
  svg.innerHTML = `
    <circle cx="100" cy="100" r="92" fill="#fff" stroke="#173A56" stroke-width="8"/>
    ${Array.from({length: 12}, (_, i) => {
      const a = (i + 1) * 30 * Math.PI / 180;
      const x = 100 + 72 * Math.sin(a), y = 100 - 72 * Math.cos(a);
      return `<text x="${x}" y="${y + 8}" text-anchor="middle" font-size="22" font-weight="700" fill="#173A56" font-family="inherit">${i + 1}</text>`;
    }).join('')}
    <circle cx="100" cy="100" r="6" fill="#FF6F59"/>`;
  const hourAngle = ((h % 12) + m / 60) * 30 * Math.PI / 180;
  const minAngle = m * 6 * Math.PI / 180;
  const hand = (angle, len, w, color) => {
    const l = document.createElementNS(ns, 'line');
    l.setAttribute('x1', 100); l.setAttribute('y1', 100);
    l.setAttribute('x2', 100 + len * Math.sin(angle));
    l.setAttribute('y2', 100 - len * Math.cos(angle));
    l.setAttribute('stroke', color); l.setAttribute('stroke-width', w);
    l.setAttribute('stroke-linecap', 'round');
    return l;
  };
  svg.appendChild(hand(hourAngle, 40, 12, '#173A56'));
  svg.appendChild(hand(minAngle, 62, 6, '#FF6F59'));
  return svg;
}

export function shapeSVG(kind) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 100 100');
  svg.classList.add('shape-svg');
  const fill = '#3EC1CF', stroke = '#173A56';
  const shapes = {
    circle:   `<circle cx="50" cy="50" r="38" fill="${fill}" stroke="${stroke}" stroke-width="5"/>`,
    square:   `<rect x="14" y="14" width="72" height="72" rx="6" fill="${fill}" stroke="${stroke}" stroke-width="5"/>`,
    rect:     `<rect x="8" y="26" width="84" height="48" rx="6" fill="${fill}" stroke="${stroke}" stroke-width="5"/>`,
    triangle: `<polygon points="50,12 90,84 10,84" fill="${fill}" stroke="${stroke}" stroke-width="5" stroke-linejoin="round"/>`,
    hex:      `<polygon points="50,8 88,30 88,70 50,92 12,70 12,30" fill="${fill}" stroke="${stroke}" stroke-width="5" stroke-linejoin="round"/>`,
  };
  svg.innerHTML = shapes[kind] || shapes.circle;
  return svg;
}
