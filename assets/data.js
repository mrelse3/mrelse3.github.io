/* Turns SETTINGS (settings.js) into the data every page uses. You don't need to edit this file. */
const GAMES = [
  { id: 'fractions',  icon: '🚚', subject: 'Math',     title: 'Fraction Food Truck',       blurb: 'Name unit fractions, then bigger ones, to fill each food order.' },
  { id: 'compare',    icon: '🦋', subject: 'Math',     title: 'Butterfly Fraction Garden', blurb: 'Cross-multiply to compare fractions and put them in order.' },
  { id: 'math',       icon: '🏈', subject: 'Math',     title: 'Math Fact Battle',          blurb: "Beat football teams or cute math monsters with this week's facts." },
  { id: 'factfamily', icon: '🏠', subject: 'Math',     title: 'Fact Family Face-Off',      blurb: 'Use one fact to find the whole family. Pod battle or solo practice.' },
  { id: 'unicorn',    icon: '🦄', subject: 'Math',     title: "Artemis's Unicorn Catch",   blurb: 'Catch the star with the right × or ÷ answer.' },
  { id: 'froghop',    icon: '🐸', subject: 'Math',     title: 'Frog Hop Division',         blurb: 'Hop back on the number line and share flies in equal groups.' },
  { id: 'spelling',   icon: '🔤', subject: 'Spelling', title: 'Spelling Showdown',         blurb: "Crack this week's spelling words: scrambles, missing letters, and more." },
  { id: 'quotes',     icon: '💬', subject: 'Writing',  title: 'Quote Quest',               blurb: 'Become a dialogue detective with quotation marks and commas.' },
  { id: 'mission',    icon: '🚀', subject: 'Reading',  title: 'Main Idea Mission Control', blurb: 'Read a passage, find the main idea, and launch the rocket.' },
  { id: 'history',    icon: '🧩', subject: 'History',  title: "Nolan's History Puzzle",    blurb: 'Pick a mission and match each event to the year it happened.' },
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
    games: GAMES, appUrl: '', pods, tab
  };
})();
