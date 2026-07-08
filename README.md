# ⭐ MathQuest — Zee's Island Adventure

A math adventure PWA for kindergarten. **Era I: The Island of Beginnings** — 37 lessons across 8 units, from counting 1–3 all the way to telling time, plus an unlockable Play World with toys earned by finishing units.

Built for Zee. 🦜

---

## 🚀 Publish on GitHub Pages (5 minutes)

1. **Create a new repository** on GitHub (e.g. `mathquest`). Public repo = free Pages hosting.

2. **Upload these files** — either drag-and-drop the whole folder contents on github.com ("Add file → Upload files"), or from a terminal:

   ```bash
   cd mathquest-app
   git init
   git add .
   git commit -m "MathQuest v1"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/mathquest.git
   git push -u origin main
   ```

3. **Enable Pages:** Repo → **Settings → Pages** → Source: **Deploy from a branch** → Branch: **main**, folder **/ (root)** → Save.

4. Wait ~1 minute. Your app is live at:
   `https://YOUR_USERNAME.github.io/mathquest/`

5. **Install on the iPad:** Open the link in **Safari** → tap the **Share** button → **Add to Home Screen**. It launches fullscreen like a native app and works offline after the first load.

> All paths in the app are relative, so it works from any repo name or subfolder with zero configuration. No build step, no dependencies.

---

## 🎮 What's inside

### Learning path (the main event)
- **8 units / 37 lessons** following the MathQuest kindergarten curriculum:
  - U1 Numbers Are Alive (0–10) · U2 Comparing & Ordering · U3 Teen Numbers · U4 Addition · U5 Subtraction · U6 Numbers to 50 · U7 Patterns & Shapes & Time · U8 The Great Adventure
- Lessons unlock **in order** — mastery before progression
- **Stars:** 3⭐ = 95%+ first-try correct · 2⭐ = 80%+ · 1⭐ = 60%+ · below that, a warm "let's try again" (never a failure message)
- Coco the parrot **reads every question aloud** (tap 🔊 to repeat) — no reading required
- Interactive scenes: tap-to-count objects, ten-frames, number lines with hopping, the greater-than crocodile, number bonds, make-a-ten frames, patterns, an analog clock, and more

### 🏖️ Play World (the LittleBigPlanet part)
Toys unlock by finishing units — learning is the key that opens play:

| Toy | Unlocks after |
|---|---|
| 🏖️ Beach Builder — sticker sandbox (stickers earned per lesson, layout saves) | Unit 1 |
| 💎 Gem Popper | Unit 2 |
| 🚀 Rocket Count — hold to charge 1–10, blast off | Unit 4 |
| 🎨 Shape Studio — stamp shapes & colors | Unit 7 |
| 🎆 Island Party — the grand finale | Everything! |

### 👨‍👩‍👧 Parent Corner
Gated behind a multiplication question. Shows per-unit progress bars, star totals, a weekly at-home tip (with Jasmine softball / Zephaniah football flavor), voice toggle, and progress reset.

---

## 🧰 Tech notes

- **Zero build:** plain HTML/CSS/ES modules. Edit any file, refresh, done.
- **Offline-first:** service worker precaches everything; works on airplanes.
- **Progress storage:** `localStorage` on the device (key `mathquest_zee_v1`). Clearing Safari website data erases progress — the Parent Corner reset is the intended way.
- **Sound:** WebAudio chimes + the built-in Speech Synthesis voice. On iPad the first tap enables audio (browser rule).
- **Personalization:** family names live in one place — `js/data.js` → `FAMILY`. Curriculum, toys, and stickers are all data-driven in the same file.

## 🔧 Customizing

- **Change names:** edit `FAMILY` in `js/data.js`
- **Add/edit lessons:** each lesson in `js/data.js` is `{ id, emoji, title, skill, type, cfg, n }` — `type` maps to a generator in `js/questions.js`
- **Add a new toy:** add to `TOYS` in `data.js` + an implementation in `js/play.js` `RUN`
- **Cache busting after edits:** bump `CACHE = 'mathquest-v2'` in `sw.js` so installed iPads pick up changes

---

*MathQuest v1.0 — "Understanding before speed. Confidence before competition. Play before drills."*
