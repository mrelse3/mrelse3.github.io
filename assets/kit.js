/* Shared helpers for every page of the class website. */
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function shuffle(a){ a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i],a[j]] = [a[j],a[i]]; } return a; }
  const store = {
    get(k, d){ try{ const v = localStorage.getItem('elseClass_' + k); return v ? JSON.parse(v) : d; } catch(e){ return d; } },
    set(k, v){ try{ localStorage.setItem('elseClass_' + k, JSON.stringify(v)); } catch(e){} }
  };
  const hasServer = typeof google !== 'undefined' && google.script && google.script.run;
  /** Link to another page of the site, e.g. siteUrl('math') or siteUrl('spelling', 'pods=1'). */
  function siteUrl(game, extra){
    const base = (typeof DATA !== 'undefined' && DATA.appUrl) || '';
    return base + (game ? '?game=' + encodeURIComponent(game) : '') + (extra ? (game ? '&' : '?') + extra : '');
  }

  /* ---------- speech ---------- */
  let voice = null;
  const canSpeak = 'speechSynthesis' in window;
  function pickVoice(){
    const vs = speechSynthesis.getVoices();
    voice = vs.find(v => /en-US/i.test(v.lang) && /Google|Samantha|Aria|Jenny/i.test(v.name))
         || vs.find(v => /en-US/i.test(v.lang)) || vs.find(v => /^en/i.test(v.lang)) || null;
  }
  if(canSpeak){ pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
  function say(text, rate, onend){
    if(!canSpeak) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US'; u.rate = rate || 0.85; if(voice) u.voice = voice;
    if(onend) u.onend = onend;
    speechSynthesis.speak(u);
  }
  const spellOut = w => say(w.toUpperCase().split('').join(', '), 0.7);

  /* ---------- sound + confetti (made in code, no files) ---------- */
  const SOUND = { on: store.get('sound', true), toggle(){ this.on = !this.on; store.set('sound', this.on); return this.on; } };
  let actx = null;
  function beep(freqs, dur, type){
    if(!SOUND.on) return;
    try{
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      let t = actx.currentTime;
      freqs.forEach(f => {
        const o = actx.createOscillator(), g = actx.createGain();
        o.type = type || 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.16, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g); g.connect(actx.destination);
        o.start(t); o.stop(t + dur + 0.02);
        t += dur * 0.85;
      });
    } catch(e){}
  }
  const sndRight = () => beep([660, 880], 0.11);
  const sndWrong = () => beep([240, 180], 0.16, 'triangle');
  const sndWin = () => beep([523, 659, 784, 1047], 0.16);

  function confetti(){
    const box = document.createElement('div'); box.className = 'confetti';
    const cols = ['#f4b63f','#3d9a6c','#e2704f','#7b62b8','#2b5d8a'];
    for(let i = 0; i < 70; i++){
      const p = document.createElement('i');
      p.style.left = Math.random() * 100 + '%';
      p.style.background = cols[i % cols.length];
      p.style.animationDelay = Math.random() * .6 + 's';
      p.style.animationDuration = 1.6 + Math.random() * 1.3 + 's';
      box.appendChild(p);
    }
    document.body.appendChild(box);
    setTimeout(() => box.remove(), 3600);
  }
