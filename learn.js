/* The study session stores word keys so the daily queue survives a reload. */
(() => {
  'use strict';
  const labels = {cards: 'Fiszki', quiz: 'Quiz wyboru', spell: 'Pisownia', gap: 'Luki w zdaniach', daily: 'Codzienna sesja'};
  const intervals = [0, 1, 3, 7, 14, 30, 60];
  const api = () => window.EQ;
  const esc = value => api().esc(String(value));
  let session, pool, byKey, timer, lastTick, lastInput, lastSave, utterance, speechAttempt = 0;
  function localDate() {
    const now = new Date();
    return [now.getFullYear(), String(now.getMonth()+1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
  }
  function today() {
    const days = api().stats.days;
    return days[localDate()] ||= {total:0, correct:0, xp:0, sessions:0, seconds:0, daily:0};
  }
  function words() {
    return api().sets.flatMap(set => set.words.map(word => ({
      ...word, setId:set.id, setName:set.name, key: JSON.stringify([set.id, word.en,word.pl])
    })));
  }
  function shuffle(items) {
    const copy = items.slice();
    for (let i=copy.length-1; i>0; i--) {
      const j = Math.floor(Math.random()*(i+1));
      [copy[i],copy[j]] = [copy[j],copy[i]];
    }
    return copy;
  }
  function rank(items) {
    const records = api().stats.cards, now = Date.now();
    const priority = word => !records[word.key] ? 1 : records[word.key].due <= now ? 0 : 2;
    return shuffle(items).sort((a,b) => priority(a)-priority(b) ||
      ((records[a.key]?.due || 0) - (records[b.key]?.due || 0)));
  }
  function due() {
    const records = api().stats.cards, now = Date.now();
    return words().filter(word => records[word.key]?.due <= now).length;
  }
  function updateCard(word, correct) {
    const cards = api().stats.cards, old = cards[word.key], now = Date.now();
    if (correct && old && old.stage > 0 && old.due > now) return;
    const stage = correct ? Math.min((old?.stage || 0)+1, intervals.length-1) : 0;
    const date = new Date(now);
    if (stage) { date.setDate(date.getDate()+intervals[stage]); date.setHours(0,0,0,0); }
    else date.setMinutes(date.getMinutes()+5);
    cards[word.key] = {stage, due:date.getTime()};
  }
  function norm(value) {
    return String(value).normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").replace(/[.!?]+$/g,'').trim().replace(/\s+/g,' ');
  }
  function variants(term) {
    const stripped = term.replace(/[()]/g,'');
    return [stripped,term.replace(/\s*\([^)]*\)/g,''),term].map(norm);
  }
  function validGap(word) { return typeof word.example === 'string' && word.example.split('___').length === 2; }
  function correctText(word, kind, value) {
    const expected = kind === 'gap' ? word.answer || word.en : word.en;
    return variants(expected).includes(norm(value));
  }
  function speechStatus(message) {
    const el = document.getElementById('voice-status') || document.getElementById('notice');
    if (el) el.textContent = message;
  }
  const synthesis = window.speechSynthesis;
  synthesis?.getVoices();
  async function speak(value) {
    const attempt = ++speechAttempt;
    if (!synthesis || !window.SpeechSynthesisUtterance) {
      speechStatus('Ta przeglądarka nie obsługuje odczytywania słówek.'); return;
    }
    synthesis.cancel();
    if (!synthesis.getVoices().length) {
      speechStatus('Ładowanie głosów…');
      await new Promise(resolve => {
        const done = () => {clearTimeout(timeout); synthesis.removeEventListener('voiceschanged',done); resolve();};
        const timeout = setTimeout(done,900);
        synthesis.addEventListener('voiceschanged',done);
      });
    }
    if (attempt !== speechAttempt) return;
    const british = synthesis.getVoices().filter(v => /^en[-_]GB(?:[-_]|$)/i.test(v.lang));
    const voice = british.find(v => v.localService) || (navigator.onLine && british[0]);
    if (!voice) {
      speechStatus('Aby usłyszeć wymowę, pobierz angielski głos (Wielka Brytania) w ustawieniach syntezy mowy telefonu.'); return;
    }
    utterance = new SpeechSynthesisUtterance(value.replace(/[()]/g,''));
    utterance.lang = 'en-GB'; utterance.voice = voice; utterance.rate = 0.88;
    utterance.onerror = e => {
      if (attempt === speechAttempt && !['interrupted','canceled'].includes(e.error)) speechStatus('Odtwarzanie nie powiodło się. Sprawdź głos brytyjski w ustawieniach telefonu.');
    };
    speechStatus('Wymowa brytyjska'); synthesis.speak(utterance);
  }
  function current() { return session.queue[session.index]; }
  function touch() { lastInput = Date.now(); }
  function clockLabel(ms) {
    const s = Math.floor(ms/1000); return Math.floor(s/60) + ':' + String(s%60).padStart(2,'0');
  }
  function tick() {
    const now = Date.now();
    const elapsed = Math.max(0, Math.min(now - lastTick, 6000, lastInput+90000-lastTick));
    lastTick = now;
    if (!session || document.hidden || !elapsed) return;
    session.ms += elapsed;
    const day = today(); day.seconds = (day.seconds || 0) + elapsed/1000;
    const clock = document.getElementById('study-clock');
    if (clock) clock.textContent = clockLabel(session.ms) + ' / 10 min';
    const progress = document.getElementById('daily-progress');
    if (progress) progress.value = session.ms;
    const finish = document.getElementById('daily-finish');
    if (finish && session.ms >= 600000) finish.hidden = false;
    if (session.kind === 'daily' && session.ms >= 900000) { finishSession(); return; }
    if (now - lastSave >= 5000) {api().save(); lastSave = now;}
  }
  function visibility() { lastTick = Date.now(); if (!document.hidden) touch(); }
  function stop() {
    clearInterval(timer); timer = null;
    document.removeEventListener('visibilitychange',visibility);
    document.removeEventListener('pointerdown',touch); document.removeEventListener('keydown',touch);
    window.removeEventListener('pagehide',onHide);
    if (session) api().save();
    session = null; speechAttempt++; synthesis?.cancel();
  }
  function dailyBlock() {
    const selected = rank(pool).slice(0,5);
    return [...selected.map(w => ({key:w.key,type:'cards'})), ...shuffle(selected).map((w,i) => {
      const types = ['quiz','spell', validGap(w)?'gap':'quiz'];
      return {key:w.key,type:types[(i+session.round)%types.length]};
    })];
  }
  function start(kind, setId) {
    if (!(kind in labels)) return;
    stop();
    const all = words();
    byKey = new Map(all.map(w=>[w.key,w]));
    pool = all.filter(w=>(!setId || setId===w.setId) && (kind!=='gap' || validGap(w)));
    if (!pool.length) {
      api().main.innerHTML = '<section class="study panel"><h1>Brak słówek do ćwiczenia</h1><p>Do ćwiczeń z lukami dodaj w zestawie zdanie z miejscem na odpowiedź (___).</p><button class="primary" id="study-home">Wróć do nauki</button></section>';
      document.getElementById('study-home').onclick = () => api().home(); return;
    }
    const saved = api().stats.daily;
    if (kind==='daily' && saved?.date===localDate() && saved.queue?.[saved.index] && saved.queue.every(q=>byKey.has(q.key))) {
      session = saved;
    } else {
      session = {kind, setId, date:localDate(), direction:'en', queue:[], index:0, xp:0, total:0, correct:0, round:0, ms:0};
      session.queue = kind==='daily' ? dailyBlock() : rank(pool).slice(0,10).map(w=>({key:w.key,type:kind}));
      if (kind==='daily') api().stats.daily = session;
    }
    lastTick = lastInput = lastSave = Date.now();
    timer = setInterval(tick, 1000);
    document.addEventListener('visibilitychange',visibility);
    document.addEventListener('pointerdown',touch); document.addEventListener('keydown',touch);
    window.addEventListener('pagehide',onHide);
    api().save(); render(); api().main.focus();
  }
  function options(word) {
    const sameMeaning = w => norm(w.en)===norm(word.en) || norm(w.pl)===norm(word.pl);
    const distractors = [...new Set(shuffle([...byKey.values()].filter(w=>!sameMeaning(w))).map(w=>w.pl))].slice(0,3);
    return shuffle([word.pl,...distractors]);
  }
  function render() {
    const item = current(), w = byKey.get(item.key), daily = session.kind==='daily';
    const reverse = session.direction==='pl', finished = item.result !== undefined;
    const quote = value => '<strong>'+esc(value)+'</strong>';
    let task, controls, instruction;
    if (item.type==='cards') {
      instruction = reverse ? 'Przypomnij sobie angielski odpowiednik.' : 'Przypomnij sobie polskie znaczenie.';
      task = '<div class="study-word" lang="'+(reverse?'pl':'en-GB')+'">'+esc(reverse?w.pl:w.en)+'</div>';
      if (item.flipped) task += '<div class="study-translation" lang="'+(reverse?'en-GB':'pl')+'">'+esc(reverse?w.en:w.pl)+'</div>';
      controls = item.flipped ? '<div class="study-actions"><button class="secondary" data-act="miss">Jeszcze ćwiczę</button><button class="primary" data-act="know">Pamiętam</button></div>' :
        '<button class="primary" data-act="flip">Pokaż odpowiedź</button>';
    } else if (item.type==='quiz') {
      instruction = 'Wybierz polskie znaczenie.';
      task = '<div class="study-word" lang="en-GB">'+esc(w.en)+'</div>';
      item.options ||= options(w);
      controls = '<div class="study-choices">'+item.options.map((o,i)=>'<button class="choice" data-index="'+i+'">'+esc(o)+'</button>').join('')+'</div>';
    } else {
      instruction = item.type==='gap' ? 'Wpisz brakujące słowo lub zwrot po angielsku.' : 'Napisz po angielsku.';
      task = item.type==='gap' ? '<div class="study-sentence" lang="en-GB">'+esc(w.example).replace('___','<span class="study-blank">___</span>')+'</div><p>Podpowiedź: '+esc(w.pl)+'</p>' :
        '<div class="study-word">'+esc(w.pl)+'</div>';
      controls = '<form id="study-form"><label for="study-input">Twoja odpowiedź</label><input id="study-input" type="text" lang="en-GB" placeholder="Wpisz odpowiedź…" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="300" required value="'+esc(item.draft||'')+'"><div class="study-actions"><button class="primary" type="submit">Sprawdź</button><button class="secondary" type="button" data-act="miss">Nie wiem</button></div></form>';
    }
    if (finished) {
      const target = item.type==='gap' ? w.answer || w.en : item.type==='quiz' || (item.type==='cards' && !reverse) ? w.pl : w.en;
      controls = '<div role="status" class="study-feedback '+(item.result?'right':'retry')+'"><b>'+(item.result?'Dobra odpowiedź!':'Wrócimy do tego słówka.')+'</b>'+
        (!item.result && item.given ? '<div>Twoja odpowiedź: '+esc(item.given)+'</div>':'')+'<div>'+quote(target)+'</div></div><button class="primary" data-act="next">'+
        (!daily && session.index+1===session.queue.length?'Zobacz wynik':'Dalej')+'</button>';
    }
    const audio = (item.type==='cards' && (!reverse || item.flipped)) || item.type==='quiz' || finished;
    api().main.innerHTML = '<section class="study"><div class="study-heading"><div><p class="study-meta">'+esc(w.setName)+'</p><h1>'+labels[session.kind]+'</h1></div><button class="secondary" data-act="exit">'+(daily?'Zapisz i wróć':'Wróć do panelu')+'</button></div>'+
      '<div class="panel study-panel"><div class="study-row"><b>'+labels[item.type]+'</b><span>'+(daily?'<span id="study-clock">'+clockLabel(session.ms)+' / 10 min</span>':(session.index+1)+' z '+session.queue.length)+'</span></div>'+
      '<progress '+(daily?'id="daily-progress"':'')+' aria-label="Postęp sesji" max="'+(daily?600000:session.queue.length)+'" value="'+(daily?session.ms:session.index)+'"></progress>'+
      (item.type==='cards' && !finished ? '<button class="study-direction secondary" data-act="direction">Kierunek: '+(reverse?'PL → EN':'EN → PL')+'</button>':'')+
      '<p class="study-instruction">'+instruction+'</p>'+task+
      (audio?'<button class="study-audio secondary" data-act="speak">♪ Posłuchaj · UK</button>':'')+
      '<div id="voice-status" role="status"></div><div class="study-controls">'+controls+'</div></div>'+
      (daily?'<button id="daily-finish" class="secondary" data-act="finish" '+(session.ms<600000?'hidden':'')+'>Zakończ dzisiejszą sesję</button>':'')+'</section>';
    const section = api().main.querySelector('.study');
    section.onclick = event => {
      const button = event.target.closest('button');
      if (!button) return;
      if (button.hasAttribute('data-index')) {
        const value = item.options[Number(button.dataset.index)]; grade(value===w.pl,value); return;
      }
      switch(button.dataset.act) {
        case 'exit': stop(); api().home(); break;
        case 'speak': speak(w.en); break;
        case 'direction': session.direction = reverse?'en':'pl'; item.flipped=false; api().save(); render(); break;
        case 'flip': item.flipped=true; api().save(); render(); break;
        case 'know': grade(true); break;
        case 'miss': grade(false); break;
        case 'next': next(); break;
        case 'finish': finishSession(); break;
      }
    };
    const form = section.querySelector('form');
    if (form) {
      const field = form.querySelector('input');
      field.oninput = () => {item.draft = field.value;};
      form.onsubmit = event => {
        event.preventDefault();
        if (field.value.trim()) grade(correctText(w,item.type,field.value),field.value);
      };
    }
    if (finished) section.querySelector('[data-act=next]').focus({preventScroll:true});
  }
  function grade(correct, given='') {
    const item = current();
    if (item.result !== undefined) return;
    item.result = correct; item.given = given;
    updateCard(byKey.get(item.key),correct);
    const points = correct ? 10 : 2;
    for (const record of [session, api().stats, today()]) {
      record.total++; record.correct += Number(correct); record.xp += points;
    }
    api().save(); render();
  }
  function onHide() {tick(); api().save();}
  function next() {
    if (current().result === undefined) return;
    if (++session.index >= session.queue.length) {
      if (session.kind!=='daily') {finishSession(); return;}
      session.round++; session.index = 0; session.queue = dailyBlock();
    }
    api().save(); render();
  }
  function finishSession() {
    const {correct,total,xp,ms,kind} = session;
    const day = today();
    day.sessions++; api().stats.sessions++;
    if (kind==='daily') {day.daily = 1; delete api().stats.daily;}
    stop(); api().save();
    api().main.innerHTML = '<section class="study panel study-done"><span class="study-star" aria-hidden="true">✦</span><h1>Sesja ukończona!</h1>'+
      '<p>'+labels[kind]+' · '+clockLabel(ms)+' min</p><div class="study-result"><b>+'+xp+' XP</b><span>Poprawne odpowiedzi: '+correct+' z '+total+'</span></div>'+
      '<button class="primary" id="study-home">Wróć do panelu</button></section>';
    const home = document.getElementById('study-home'); home.onclick = () => api().home(); home.focus();
  }
  window.EQLearn = {start, stop, due, speak};
})();
