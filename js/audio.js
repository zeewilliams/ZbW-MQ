// ═══════════════════════════════════════════════════════════
// MathQuest — Audio: WebAudio chimes + speech synthesis
// ═══════════════════════════════════════════════════════════
let ctx = null;
function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = 'sine', vol = 0.18) {
  const c = ac();
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, c.currentTime + start);
  g.gain.linearRampToValueAtTime(vol, c.currentTime + start + 0.02);
  g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + start + dur);
  o.connect(g).connect(c.destination);
  o.start(c.currentTime + start);
  o.stop(c.currentTime + start + dur + 0.05);
}

export const sfx = {
  tap()     { try { tone(660, 0, 0.08, 'triangle', 0.1); } catch(e){} },
  correct() { try { tone(523, 0, 0.15); tone(659, 0.12, 0.15); tone(784, 0.24, 0.3); } catch(e){} },
  wrong()   { try { tone(330, 0, 0.2, 'sine', 0.08); } catch(e){} },
  star()    { try { [784, 988, 1175, 1568].forEach((f, i) => tone(f, i * 0.12, 0.25)); } catch(e){} },
  pop()     { try { tone(880 + Math.random() * 400, 0, 0.1, 'triangle', 0.12); } catch(e){} },
  whoosh()  { try { tone(200, 0, 0.4, 'sawtooth', 0.05); tone(400, 0.1, 0.3, 'sawtooth', 0.05); } catch(e){} },
};

// ── speech ──
let voiceOn = true;
export function setVoice(on) { voiceOn = on; }
export function speak(text, force = false) {
  if (!voiceOn && !force) return;
  if (!('speechSynthesis' in window)) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/[🦜🐢🐊]/gu, ''));
    u.rate = 0.92; u.pitch = 1.15;
    const vs = speechSynthesis.getVoices();
    const v = vs.find(v => /en[-_]US/i.test(v.lang) && /female|samantha|karen|zira/i.test(v.name))
          || vs.find(v => /en/i.test(v.lang));
    if (v) u.voice = v;
    speechSynthesis.speak(u);
  } catch (e) {}
}
// warm voices list (Safari loads async)
if ('speechSynthesis' in window) speechSynthesis.getVoices();
