// ═══════════════════════════════════════════════════════════
// MathQuest — Kindergarten Curriculum Data (Era I)
// Each lesson maps to a question-generator type + config.
// Question types are implemented in questions.js
// ═══════════════════════════════════════════════════════════

export const FAMILY = { kid: 'Zee', sister: 'Nova', mom: 'Jasmine', dad: 'Zephaniah' };

export const EMOJIS = {
  gems: ['💎','🔶','🔷','🟢','🟣'],
  sea: ['🐟','🐠','🦀','🐚','⭐','🐢','🐙'],
  fruit: ['🥥','🍌','🍓','🍍','🥭'],
  birds: ['🦜','🐦','🦩'],
};

export const UNITS = [
  {
    id: 'U1', emoji: '🏝️', name: 'Numbers Are Alive',
    sub: 'Meet the numbers 0 to 10',
    toy: 'beach',
    lessons: [
      { id: 'U1-L1', emoji: '🐚', title: "Coco's Treasures", skill: 'Count 1–3',
        type: 'count', cfg: { min: 1, max: 3 }, n: 8 },
      { id: 'U1-L2', emoji: '✋', title: 'A Whole Hand', skill: 'Count 4–5 · quick eyes',
        type: 'count', cfg: { min: 3, max: 5, flash: true }, n: 8 },
      { id: 'U1-L3', emoji: '🐠', title: 'Lagoon Friends', skill: 'Count 6–8 · ten-frame',
        type: 'tenframeRead', cfg: { min: 5, max: 8 }, n: 8 },
      { id: 'U1-L4', emoji: '🌟', title: 'The Magic Ten', skill: 'Count 9–10',
        type: 'tenframeRead', cfg: { min: 8, max: 10 }, n: 8 },
      { id: 'U1-L5', emoji: '🫧', title: 'The Empty Cove', skill: 'Zero!',
        type: 'zero', cfg: {}, n: 6 },
      { id: 'U1-L6', emoji: '🗺️', title: 'The Number Path', skill: 'Number line 0–10',
        type: 'numberline', cfg: { max: 10 }, n: 8 },
      { id: 'U1-L7', emoji: '🔍', title: 'Find the Number', skill: 'Know numerals 0–10',
        type: 'numeralMatch', cfg: { min: 0, max: 10 }, n: 8 },
      { id: 'U1-L8', emoji: '🏆', title: 'The Island Count', skill: 'Everything 0–10!',
        type: 'mix', cfg: { types: ['count','tenframeRead','numberline','numeralMatch'], cfgs: [{min:1,max:5},{min:5,max:10},{max:10},{min:0,max:10}] }, n: 10 },
    ],
  },
  {
    id: 'U2', emoji: '🐊', name: 'Comparing & Ordering',
    sub: 'More, fewer, and the hungry croc',
    toy: 'gems',
    lessons: [
      { id: 'U2-L1', emoji: '🍌', title: 'Snack Debate', skill: 'More or fewer',
        type: 'compareGroups', cfg: { max: 8 }, n: 8 },
      { id: 'U2-L2', emoji: '🐊', title: 'Feed the Croc', skill: 'Greater & less',
        type: 'compareNums', cfg: { max: 10 }, n: 8 },
      { id: 'U2-L3', emoji: '🏁', title: 'Line Them Up', skill: 'Order 3 numbers',
        type: 'order', cfg: { max: 10 }, n: 6 },
      { id: 'U2-L4', emoji: '🐾', title: 'One Hop Magic', skill: 'One more · one less',
        type: 'oneMore', cfg: { max: 10 }, n: 10 },
    ],
  },
  {
    id: 'U3', emoji: '💠', name: 'Numbers Grow',
    sub: 'Teen numbers — ten and some more',
    toy: null,
    lessons: [
      { id: 'U3-L1', emoji: '📦', title: 'The Second Room', skill: 'Count 11–15',
        type: 'teenFrame', cfg: { min: 11, max: 15 }, n: 8 },
      { id: 'U3-L2', emoji: '🎉', title: 'All the Way to 20', skill: 'Count 16–20',
        type: 'teenFrame', cfg: { min: 15, max: 20 }, n: 8 },
      { id: 'U3-L3', emoji: '🥥', title: 'Crack the Coconut', skill: 'Tens and ones',
        type: 'tensOnes', cfg: { min: 11, max: 19 }, n: 8 },
      { id: 'U3-L4', emoji: '🐢', title: 'Giant Steps', skill: 'Count by 10s',
        type: 'skip', cfg: { step: 10, max: 100 }, n: 8 },
    ],
  },
  {
    id: 'U4', emoji: '➕', name: 'Building with Addition',
    sub: 'Putting groups together',
    toy: 'rocket',
    lessons: [
      { id: 'U4-L1', emoji: '🤝', title: 'Joining Stories', skill: 'What is adding?',
        type: 'addGroups', cfg: { maxSum: 6 }, n: 8 },
      { id: 'U4-L2', emoji: '🦘', title: 'Count On!', skill: 'Start big, hop on',
        type: 'addLine', cfg: { maxSum: 10 }, n: 8 },
      { id: 'U4-L3', emoji: '👨‍👩‍👦', title: 'Number Families', skill: 'Number bonds',
        type: 'bond', cfg: { min: 4, max: 10 }, n: 8 },
      { id: 'U4-L4', emoji: '🔟', title: 'Make a Ten', skill: 'The power move',
        type: 'makeTen', cfg: {}, n: 8 },
      { id: 'U4-L5', emoji: '🪞', title: 'Mirror Numbers', skill: 'Doubles',
        type: 'doubles', cfg: { max: 10 }, n: 8 },
      { id: 'U4-L6', emoji: '🔄', title: 'The Flip Rule', skill: 'Flip it — same answer!',
        type: 'flip', cfg: { maxSum: 10 }, n: 6 },
      { id: 'U4-L7', emoji: '🧰', title: 'Strategy Toolkit', skill: 'Add within 20',
        type: 'addGroups', cfg: { maxSum: 20, minA: 5 }, n: 10 },
    ],
  },
  {
    id: 'U5', emoji: '➖', name: 'Taking Away',
    sub: 'Subtraction stories',
    toy: null,
    lessons: [
      { id: 'U5-L1', emoji: '🍓', title: 'Coco Eats Berries', skill: 'Take away',
        type: 'takeAway', cfg: { max: 10 }, n: 8 },
      { id: 'U5-L2', emoji: '⬅️', title: 'Hop Back', skill: 'Count back 1, 2, 3',
        type: 'subLine', cfg: { max: 10 }, n: 8 },
      { id: 'U5-L3', emoji: '🔮', title: "Subtraction's Secret", skill: 'Think addition',
        type: 'thinkAdd', cfg: { max: 15 }, n: 8 },
    ],
  },
  {
    id: 'U6', emoji: '🌋', name: 'Numbers to 50',
    sub: 'The island grows bigger',
    toy: null,
    lessons: [
      { id: 'U6-L1', emoji: '2️⃣', title: 'The Twenties', skill: 'Numbers 21–30',
        type: 'tensOnes', cfg: { min: 21, max: 30 }, n: 8 },
      { id: 'U6-L2', emoji: '🗻', title: 'New Lands', skill: 'Numbers to 50 · compare',
        type: 'bigCompare', cfg: { max: 50 }, n: 8 },
      { id: 'U6-L3', emoji: '🖐️', title: 'High Fives', skill: 'Count by 5s',
        type: 'skip', cfg: { step: 5, max: 50 }, n: 8 },
    ],
  },
  {
    id: 'U7', emoji: '🔺', name: 'Patterns & Shapes',
    sub: 'Math is everywhere',
    toy: 'shapes',
    lessons: [
      { id: 'U7-L1', emoji: '🟦', title: 'Flat Shapes', skill: 'Circle, square, triangle…',
        type: 'shapes2d', cfg: {}, n: 8 },
      { id: 'U7-L2', emoji: '⚽', title: 'Solid Friends', skill: '3D shapes',
        type: 'shapes3d', cfg: {}, n: 6 },
      { id: 'U7-L3', emoji: '🌈', title: 'Hidden Rhythms', skill: 'Patterns',
        type: 'pattern', cfg: {}, n: 8 },
      { id: 'U7-L4', emoji: '📏', title: 'How Long?', skill: 'Measuring',
        type: 'measure', cfg: {}, n: 6 },
      { id: 'U7-L5', emoji: '🕐', title: 'The Island Clock', skill: 'Telling time',
        type: 'clock', cfg: {}, n: 8 },
    ],
  },
  {
    id: 'U8', emoji: '👑', name: 'The Great Adventure',
    sub: 'Everything you know — together!',
    toy: 'party',
    lessons: [
      { id: 'U8-L1', emoji: '🌪️', title: 'The Great Count', skill: 'Count · compare · order',
        type: 'mix', cfg: { types: ['tenframeRead','compareNums','order','tensOnes'], cfgs: [{min:6,max:10},{max:10},{max:10},{min:11,max:19}] }, n: 10 },
      { id: 'U8-L2', emoji: '⛈️', title: 'Storm Challenge', skill: 'Add · subtract · patterns',
        type: 'mix', cfg: { types: ['addGroups','takeAway','pattern','shapes2d'], cfgs: [{maxSum:12},{max:10},{},{}] }, n: 10 },
      { id: 'U8-L3', emoji: '🏅', title: 'Island Scholar!', skill: 'Celebration!',
        type: 'celebrate', cfg: {}, n: 0 },
    ],
  },
];

export const TOYS = [
  { id: 'beach',  emoji: '🏖️', name: 'Beach Builder',  req: 'U1', reqLabel: 'Finish Unit 1',
    desc: 'Decorate your own beach with stickers you earn!' },
  { id: 'gems',   emoji: '💎', name: 'Gem Popper',     req: 'U2', reqLabel: 'Finish Unit 2',
    desc: 'Pop the gems — pop pop pop!' },
  { id: 'rocket', emoji: '🚀', name: 'Rocket Count',   req: 'U4', reqLabel: 'Finish Unit 4',
    desc: 'Charge up and blast off to 10!' },
  { id: 'shapes', emoji: '🎨', name: 'Shape Studio',   req: 'U7', reqLabel: 'Finish Unit 7',
    desc: 'Stamp shapes and make art!' },
  { id: 'party',  emoji: '🎆', name: 'Island Party',   req: 'U8', reqLabel: 'Finish everything!',
    desc: 'The whole island celebrates YOU!' },
];

// one earnable sticker per lesson, in lesson order
export const STICKERS = [
  '🐚','🦀','🐠','⭐','🫧','🗺️','🌺','🏆',
  '🍌','🐊','🏁','🐾',
  '💠','🎊','🥥','🐢',
  '🤝','🦘','💛','🔟','🪞','🦋','🧰',
  '🍓','⛵','🔮',
  '🌋','🗻','🖐️',
  '🔺','⚽','🌈','📏','🕐',
  '🌪️','⛈️','👑',
];
