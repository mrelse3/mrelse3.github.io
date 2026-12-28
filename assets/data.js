/* Turns SETTINGS (settings.js) into the data every page uses. You don't need to edit this file. */
const GAMES = [
  { id: 'fractions',  icon: '🚚', subject: 'Math',     title: 'Fraction Food Truck',       blurb: 'Name unit fractions, then bigger ones, to fill each food order.' },
  { id: 'compare',    icon: '🦋', subject: 'Math',     title: 'Butterfly Fraction Garden', blurb: 'Cross-multiply to compare fractions and put them in order.' },
  { id: 'math',       icon: '🏈', subject: 'Math',     title: 'Math Fact Battle',          blurb: "Beat football teams or cute math monsters with this week's facts." },
  { id: 'factfamily', icon: '🏠', subject: 'Math',     title: 'Fact Family Face-Off',      blurb: 'Use one fact to find the whole family. Pod battle or solo practice.' },
  { id: 'unicorn',    icon: '🦄', subject: 'Math',     title: "Artemis's Unicorn Catch",   blurb: 'Catch the star with the right × or ÷ answer.' },
  { id: 'froghop',    icon: '🐸', subject: 'Math',     title: 'Frog Hop Division',         blurb: 'Hop back on the number line and share flies in equal groups.' },
  { id: 'quotes',     icon: '💬', subject: 'Writing',  title: 'Quote Quest',               blurb: 'Become a dialogue detective with quotation marks and commas.' },
  { id: 'mission',    icon: '🚀', subject: 'Reading',  title: 'Main Idea Mission Control', blurb: 'Read a passage, find the main idea, and launch the rocket.' },
  { id: 'history',    icon: '🧩', subject: 'History',  title: "Nolan's History Puzzle",    blurb: 'Pick a mission and match each event to the year it happened.' },
];
/* Games on the Spelling Games tab. Every one plays with the words on the live spelling list. */
const SPELL_GAMES = [
  { id: 'spelling',   icon: '🔤', subject: 'Spelling', title: 'Spelling Showdown',  blurb: 'Crack this week\'s words: scrambles, missing letters, and listening rounds.' },
  { id: 'shake',      icon: '🎲', subject: 'Spelling', title: 'Spelling Shake',     blurb: 'Shake the letters, then connect them to make words with this week\'s patterns.' },
  { id: 'wordhunt',   icon: '🔎', subject: 'Spelling', title: 'Word Hunt',          blurb: 'Find this week\'s spelling words hiding in the word search.' },
  { id: 'ladders',    icon: '🪜', subject: 'Spelling', title: 'Word Ladders',       blurb: 'Read the clue, change a letter or two, and climb to the next word.' },
  { id: 'morphology', icon: '🧱', subject: 'Spelling', title: 'Morphology Masters', blurb: 'Snap on prefixes and suffixes to build real words.' },
];
const DATA = (() => {
  const S = typeof SETTINGS !== 'undefined' ? SETTINGS : {};
  const SENT = S.sentences || {};
  const sentenceFor = w => { const k = Object.keys(SENT).find(k => k.trim().toLowerCase() === w.toLowerCase()); return k ? String(SENT[k]).trim() : ''; };
  const words = (s, type) => String(s || '').split(',').map(w => w.trim()).filter(Boolean).map(word => ({word, type, sentence: sentenceFor(word)}));
  const inGames = /\/games\//.test(location.pathname);
  const week = (S.week || []).map(r => ({subject: r[0] || '', focus: r[1] || '', note: r[2] || ''}));
  let pods = false, tab = '';
  try { pods = new URLSearchParams(location.search).get('pods') === '1'; } catch (e) {}
  tab = (location.hash || '').replace('#', '');
  return {
    className: S.className || 'Our Class', tagline: S.tagline || '', logoText: S.logoText || '', teacher: S.teacher || 'your teacher',
    email: S.email || '', schoolYear: S.schoolYear || '', lunchTime: S.lunchTime || '', recessTime: S.recessTime || '',
    goalTitle: S.goalTitle || '', goalDate: S.goalDate || '', goalMessage: S.goalMessage || '', reminder: S.reminder || '',
    spellingDate: S.spellingFor || '',
    week: inGames && S.mathFacts ? week.concat([{subject: "This Week's Facts", focus: S.mathFacts, note: ''}]) : week,
    spelling: words(S.listWords, 'List').concat(words(S.reviewWords, 'Review'), words(S.challengeWords, 'Challenge')),
    specials: Object.keys(S.specials || {}).map(day => ({day, specials: S.specials[day]})),
    games: GAMES, spellGames: SPELL_GAMES, appUrl: '', pods, tab
  };
})();

/* ------------------------------------------------------------------
   LIVE SPELLING LIST
   Reads the Spelling tab of the Google Sheet (link in settings.js).
   If the Sheet can't be reached, the site uses the last list it saw,
   and if there isn't one, the words in settings.js.
   Pages wait for DATA.ready, which says whether the words changed.
   ------------------------------------------------------------------ */
DATA.spellingSource = 'settings';
DATA.ready = (() => {
  const link = String((typeof SETTINGS !== 'undefined' && SETTINGS.spellingSheet) || '').trim();
  if (!link) return Promise.resolve(false);

  // Accepts a "Publish to web" link or a normal share link.
  let url = '';
  const pub = link.match(/\/spreadsheets\/d\/e\/([\w-]+)/), own = link.match(/\/spreadsheets\/d\/([\w-]{20,})/), gid = link.match(/[?&#]gid=(\d+)/);
  if (pub) url = 'https://docs.google.com/spreadsheets/d/e/' + pub[1] + '/pub?' + (gid ? 'gid=' + gid[1] + '&' : '') + 'single=true&output=csv';
  else if (own) url = 'https://docs.google.com/spreadsheets/d/' + own[1] + '/gviz/tq?tqx=out:csv&sheet=Spelling';
  else return Promise.resolve(false);

  const csv = t => {
    const rows = []; let row = [], cell = '', q = false;
    for (let i = 0; i < t.length; i++) {
      const c = t[i];
      if (q) { if (c === '"') { if (t[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
      else if (c === '"') q = true;
      else if (c === ',') { row.push(cell); cell = ''; }
      else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
      else if (c !== '\r') cell += c;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return rows.map(r => r.map(x => x.trim()));
  };
  const mine = {};
  DATA.spelling.forEach(x => { if (x.sentence) mine[x.word.toLowerCase()] = x.sentence; });
  const parse = text => {
    if (/^\s*</.test(text)) return null;                       // a sign-in page, not a list
    const out = []; let date = '';
    csv(text).forEach((r, i) => {
      const word = r[0] || '', type = (r[1] || 'List').toLowerCase();
      if (!word || (i === 0 && /^word\b/i.test(word) && /type/.test(type))) return;
      if (type.startsWith('date')) { date = word; return; }    // optional row:  1/8 | Date
      if (!/^[a-z][a-z '’-]{0,24}$/i.test(word)) return;
      const k = word.toLowerCase();
      const more = (typeof SETTINGS !== 'undefined' && SETTINGS.sentences) || {};
      out.push({ word, type: type.startsWith('rev') ? 'Review' : type.startsWith('cha') ? 'Challenge' : 'List', sentence: r[2] || mine[k] || more[k] || '' });
    });
    return out.length ? { words: out, date } : null;
  };
  const key = 'elseClass_liveSpelling';
  const apply = d => {
    const same = JSON.stringify(d.words) === JSON.stringify(DATA.spelling);
    const sameList = d.words.map(x => x.word).join() === DATA.spelling.map(x => x.word).join();
    if (d.date) DATA.spellingDate = d.date;
    else if (!sameList) DATA.spellingDate = '';                // new words: don't show last week's date
    DATA.spelling = d.words;
    DATA.spellingSource = 'sheet';
    return !same;
  };
  const work = fetch(url + '&t=' + Date.now(), { credentials: 'omit' })
    .then(r => { if (!r.ok) throw new Error(r.status); return r.text(); })
    .then(t => {
      const d = parse(t);
      if (!d) throw new Error('no words');
      try { localStorage.setItem(key, JSON.stringify({ link, d })); } catch (e) {}
      return d;
    });
  const wait = new Promise((_, no) => setTimeout(() => no(new Error('slow')), 5000));
  return Promise.race([work, wait]).then(apply).catch(() => {
    try { const c = JSON.parse(localStorage.getItem(key)); if (c && c.link === link) return apply(c.d); } catch (e) {}
    return false;
  });
})();
