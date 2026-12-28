/* Shared helpers for the games on the Spelling Games tab. */
const SP = (() => {
  /* ----- the two modes. Review Mode is on the way: set REVIEW_READY to true once it is built. ----- */
  const REVIEW_READY = false;
  const modeBar = () => `<div class="modebar" role="group" aria-label="Game mode">
      <button class="on" aria-pressed="true">✏️ Spelling Practice<small>This week's words</small></button>
      <button ${REVIEW_READY ? '' : 'disabled'} aria-pressed="false">🔁 Review Mode<small>${REVIEW_READY ? 'Words from past weeks' : 'Coming soon!'}</small></button>
    </div>`;

  const clean = w => String(w).toLowerCase().replace(/[^a-z]/g, '');
  const pick = a => a[Math.floor(Math.random() * a.length)];

  /* ----- spelling patterns ----- */
  const PATTERNS = ['eigh','ough','augh','tion','sion','pre','dis','mis','tch','dge','igh','air','are','ear','eer','oar','ore','our','oor','ire','ure','scr','spr','str','spl','squ','thr','shr',
    'ing','est','ful','ness','less','able','ment','ch','sh','th','wh','ph','ck','ng','nk','kn','wr','gn','ee','ea','ai','ay','oa','oo','ou','ow','oi','oy','ew','au','aw','ie','ue','ar','er','ir','or','ur','un','re','ly'];
  const PREFIX_ONLY = ['pre','dis','mis','un','re'], SUFFIX_ONLY = ['ing','est','ful','ness','less','able','ment','ly'];
  const has = (w, p) => PREFIX_ONLY.includes(p) ? w.startsWith(p) && w.length > p.length + 2
    : SUFFIX_ONLY.includes(p) ? w.endsWith(p) && w.length > p.length + 2 : w.includes(p);
  /** The spelling patterns this week's list is about: the ones that show up in the most words. */
  function patterns(words, max){
    let left = words.map(clean).filter(Boolean);
    const need = Math.max(2, Math.ceil(left.length * .1)), out = [];
    while (out.length < (max || 4)) {
      let best = null, n = 0;
      PATTERNS.forEach(p => {
        if (out.includes(p)) return;
        const k = left.filter(w => has(w, p)).length;
        if (k > n) { n = k; best = p; }
      });
      if (!best || n < (out.length ? need : 1)) break;
      out.push(best);
      left = left.filter(w => !has(w, best));
    }
    return out;
  }
  const inPattern = (w, ps) => ps.some(p => has(w, p));

  /* ----- sentences ----- */
  const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  /** "Landee dug in the yard." + yard -> "Landee dug in the ____." (empty if the word is not in the sentence) */
  function blank(sentence, word){
    const re = new RegExp('(^|[^a-z])' + reEsc(word) + '(?![a-z])', 'gi');
    return sentence && re.test(sentence) ? sentence.replace(re, (m, a) => a + '____') : '';
  }

  /* ----- prefixes, suffixes, and the spelling rules for adding them ----- */
  const PRE = { un:'not, or the opposite', re:'again', pre:'before', dis:'not, or the opposite', mis:'wrongly' };
  const SUF = { s:'more than one, or happening now', ed:'already happened', ing:'happening right now', er:'a person who, or more', est:'the most',
    ful:'full of', less:'without', ly:'in that way', ness:'being that way', y:'having a lot of', able:'can be done', ment:'the result of', en:'to make it that way' };
  const vowelStart = s => /^[aeiouy]/.test(s);
  /** Spells base + suffix. Gives the best guess first, with the rule it used. */
  function attach(b, s){
    if (!s) return [{ w: b, rule: '' }];
    const plain = { w: b + s, rule: '' };
    if (s === 's') return /(s|x|z|ch|sh)$/.test(b) ? [{ w: b + 'es', rule: 'es' }] : /[^aeiou]y$/.test(b) ? [{ w: b.slice(0, -1) + 'ies', rule: 'ies' }] : [plain];
    if (/[^aeiou]y$/.test(b)) {
      if (s === 'y') return [];
      if (s === 'ing') return [plain];
      return [{ w: b.slice(0, -1) + 'i' + s, rule: 'yi' }, plain];
    }
    if (vowelStart(s)) {
      if (/ie$/.test(b) && s === 'ing') return [{ w: b.slice(0, -2) + 'ying', rule: 'ie' }];
      if (/(ee|oe|ye)$/.test(b) && s === 'ing') return [plain];
      if (/[cg]e$/.test(b) && s === 'able') return [plain, { w: b.slice(0, -1) + s, rule: 'e' }];
      if (/e$/.test(b)) return [{ w: b.slice(0, -1) + s, rule: 'e' }];
      if (/^[^aeiou]*[aeiou][^aeiouwxy]$/.test(b.replace(/^qu/, 'q'))) return [{ w: b + b.slice(-1) + s, rule: 'dbl' }];
      return /[^aeiou][aeiou][^aeiouwxy]$/.test(b) ? [plain, { w: b + b.slice(-1) + s, rule: 'dbl' }] : [plain];
    }
    if (s === 'ly' && /[^aeiou]le$/.test(b)) return [{ w: b.slice(0, -1) + 'y', rule: 'le' }];
    if (s === 'ly' && /ll$/.test(b)) return [{ w: b + 'y', rule: 'll' }];
    return [plain];
  }
  const RULES = {
    es: 'After s, x, z, ch, or sh, add -es.', ies: 'Change the y to i, then add -es.', yi: 'Change the y to i first.',
    ie: 'Change the ie to y, then add -ing.', e: 'Drop the silent e first.', dbl: 'Double the last letter first.',
    le: 'Drop the e and just add y.', ll: 'It already ends in ll, so just add y.'
  };
  // Real words that only LOOK like base + affix (corner is not "more corn").
  const FAKE = new Set(('early earnest flower shower corner number offer tower power layer party army every fairy tally belly copy listen fasten letter matter bitter litter dinner summer hammer manner mister master ' +
    'center modest honest forest interest harvest moment cable table stable only reply relief report repair repeat retail retreat retire request resent reserve resort result relate relax reform refuse regain reside recite recede recess record ' +
    'reduce refund remind remark resign resist resolve restrict resound release ready really react until unit union unite under uncle pretend present preserve prefer pressed press previous disease distress display dismay discount discord discourse ' +
    'disport district mister misty mission bully rally jelly silly pansy pastry pasty tiny pony hearty tarty ally bodily wicked naked sacred winger meter fated barely hardly nicety bustle seller cellar latter ladder bladder ' +
    'charter quarter porter stories storied shored shoring portly corny horny warden garden golden burden hyphen dearest restore restored recover recovered recovers recovering recount display displays displayed displaying remains remain relay relays regard regards ' +
    'reward rewards repose repress reprint dispose disposed dispatch disable miser misery booty duty pity needles story restores restoring discover discovers discovered discovering discovery discounts discounted discounting county payed leaded filly tier mistier likest liker').split(' '));
  ['reprint', 'recount', 'hearty', 'hardly', 'barely', 'stories', 'porter', 'corny', 'golden', 'seller', 'disable'].forEach(w => FAKE.delete(w));
  /** Every real word made from base with these affixes: [{p, s, w, rule}] */
  function family(base){
    const out = [], seen = new Set([base]);
    ['', ...Object.keys(PRE)].forEach(p => ['', ...Object.keys(SUF)].forEach(s => {
      const d = build(base, p, s);
      if (d && !seen.has(d.w)) { seen.add(d.w); out.push(d); }
    }));
    return out;
  }
  /** The real word for prefix + base + suffix, or null. */
  function build(base, p, s){
    if (!p && !s) return null;
    for (const a of attach(base, s)) {
      const w = p + a.w;
      if (WORDS.all.has(w) && !FAKE.has(w)) {
        // a word with a prefix only counts when the word without it is real too
        if (p && !WORDS.all.has(a.w)) continue;
        return { p, s, w, rule: a.rule };
      }
    }
    return null;
  }
  /** misplaced -> {base:'place', p:'mis', s:'ed'}; teacher -> {base:'teach', p:'', s:'er'}; story -> no affixes */
  function split(word){
    const w = clean(word);
    let best = null;
    ['', ...Object.keys(PRE)].forEach(p => {
      if (!w.startsWith(p)) return;
      const rest = w.slice(p.length);
      ['', ...Object.keys(SUF)].forEach(s => {
        if (!p && !s) return;
        const tries = !s ? [rest] : [rest.slice(0, -s.length), rest.slice(0, -s.length) + 'e', rest.replace(/ies$/, 'y'), rest.slice(0, -s.length).replace(/i$/, 'y'), rest.slice(0, -s.length).replace(/(.)\1$/, '$1'), rest.replace(/es$/, '')];
        tries.forEach(b => {
          if (b.length < 3 || !WORDS.common.has(b)) return;
          if (!s ? p + b !== w : !attach(b, s).some(a => p + a.w === w)) return;
          if (FAKE.has(w)) return;
          if (!best || b.length < best.base.length) best = { base: b, p, s };
        });
      });
    });
    return best || { base: w, p: '', s: '' };
  }

  const noWords = '<div class="card muted">No spelling words posted yet. Check back soon!</div>';
  const listFor = () => DATA.spellingDate ? 'Spelling list for ' + esc(DATA.spellingDate) : "This week's spelling words";
  const head = (icon, title, sub) => `<div class="game-head"><div class="gic">${icon}</div><div><h1>${title}</h1><p>${sub}</p></div></div>`;
  return { modeBar, clean, pick, patterns, has, inPattern, blank, PRE, SUF, RULES, attach, build, family, split, noWords, listFor, head };
})();
