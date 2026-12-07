'use strict';
const $ = s => document.querySelector(s);
const main = $('#main'), dialog = $('#dialog');
const esc = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const paths = {
 compass:'<circle cx="12" cy="12" r="9"/><path d="m16 7-2 7-7 3 3-7Z"/>',home:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 book:'<path d="M12 6c-3-3-7-3-10-2v15c4-1 7 0 10 2 3-2 6-3 10-2V4c-4-1-7-1-10 2v15"/>',stats:'<path d="M4 20h17M6 16v-5m6 5V4m6 12V8"/>',moon:'<path d="M20 14A8 8 0 0 1 10 4 9 9 0 1 0 20 14Z"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',fire:'<path d="M13 2c1 6 6 7 6 13a7 7 0 0 1-14 0c0-3 2-6 4-8 0 3 1 4 2 4 2-3 2-6 2-9Z"/>',bolt:'<path d="m14 2-10 12h7l-1 8 10-13h-7Z"/>',cards:'<rect x="7" y="6" width="13" height="15" rx="2" transform="rotate(8 13 13)"/><path d="M4 17 3 5q0-2 2-2l10-1m-4 9 5 1"/>',quiz:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 6-7"/>',spell:'<path d="m4 15 11-11 5 5L9 20l-6 1zm9-9 5 5"/>',gap:'<path d="M3 5h18M3 11h6m8 0h4M3 17h13m-5-4h4"/>',flag:'<path d="M5 22V3m0 1c5-4 8 4 15 0v10c-7 3-10-5-15-1"/>',play:'<path d="m7 4 13 8-13 8z"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',next:'<path d="m9 5 7 7-7 7"/>',medal:'<circle cx="12" cy="9" r="6"/><path d="m8 14-2 7 6-3 6 3-2-7"/>',stack:'<path d="m2 8 10-5 10 5-10 5zm0 5 10 5 10-5M2 17l10 5 10-5"/>',star:'<path d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/>',volume:'<path d="M3 9h4l5-5v16l-5-5H3zm13-1a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>'};
const icon = name => '<svg aria-hidden="true" class="ic" viewBox="0 0 24 24">'+(paths[name]||paths.compass)+'</svg>';
const blank = ()=>({xp:0,correct:0,total:0,sessions:0,days:{},cards:{}});
let state;
try{state=JSON.parse(localStorage.getItem('english-quest-v1'))}catch{}
if(!state || !state.school || !state.basic) state={school:blank(),basic:blank(),mode:'school',theme:'light',custom:[]};
let page='home', noticeTimer;
function notify(msg){$('#notice').textContent=msg;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('#notice').textContent='',4500)}
function save(){try{localStorage.setItem('english-quest-v1',JSON.stringify(state))}catch{notify('Brak miejsca na zapis. Postęp jest dostępny w tej karcie.')} chromeUI()}
const sets=()=>[...window.EQ_SETS,...state.custom].filter(s=>s.mode===state.mode);
const stats=()=>state[state.mode];
window.EQ={get mode(){return state.mode},get sets(){return sets()},get stats(){return stats()},save,home:()=>go('home'),esc,icon,main};
const modeName=()=>state.mode==='school'?'Angielski szkolny':'Angielski od podstaw';
const menus=[['home','home','Pulpit'],['library','book','Moje zestawy'],['stats','stats','Statystyki']];
const modes=[['cards','Fiszki','Odkrywaj słownictwo','purple'],['quiz','Quiz','Wybierz odpowiedź','green'],['spell','Pisownia','Przypomnij sobie zapis','peach'],['gap','Luki w zdaniach','Uzupełnij zdanie','blue']];
const brand='<span class="emblem">'+icon('compass')+'</span>English Quest';
function dayKey(d=new Date()){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function streak(){let d=new Date(),n=0;if(!stats().days[dayKey(d)]?.total)d.setDate(d.getDate()-1);while(stats().days[dayKey(d)]?.total){n++;d.setDate(d.getDate()-1)}return n}
function chromeUI(){
 const xp=stats().xp, dark=state.theme==='dark';document.documentElement.dataset.theme=state.theme;
 $('#side').innerHTML='<div class="brand">'+brand+'</div><div class="side-label">Nawigacja</div><nav>'+menus.map(([id,i,n])=>'<button data-go="'+id+'" class="nav '+(page===id?'active':'')+'" '+(page===id?'aria-current="page"':'')+'>'+icon(i)+n+'</button>').join('')+'</nav><div class="bottom"><div class="lvl"><span class="badge">'+icon('medal')+'</span><small>Twój poziom</small><b>Poziom '+(1+Math.floor(xp/100))+'</b><div class="track"><i style="width:'+xp%100+'%"></i></div><small>'+xp%100+' / 100 XP</small></div><button class="theme" data-theme-toggle>'+icon(dark?'sun':'moon')+(dark?'Jasny motyw':'Ciemny motyw')+'</button></div>';
 $('#top').innerHTML='<span class="crumb">Moja nauka　/　<b>'+esc(menus.find(m=>m[0]===page)?.[2]||'Ćwiczenie')+'</b></span><span class="brand mobilebrand">'+brand+'</span><div class="chips"><span class="chip fire" title="Kolejne dni nauki">'+icon('fire')+streak()+(streak()===1?' dzień':' dni')+'</span><span class="chip">'+icon('bolt')+xp+' XP</span><button class="mobiletheme" data-theme-toggle aria-label="Zmień motyw">'+icon(dark?'sun':'moon')+'</button></div>';
}
const picker=()=>'<select class="mode-select" aria-label="Tryb nauki" id="mode"><option value="school" '+(state.mode==='school'?'selected':'')+'>Angielski szkolny</option><option value="basic" '+(state.mode==='basic'?'selected':'')+'>Angielski od podstaw</option></select>';
const intro=(k,h,p)=>'<div class="intro"><div><span class="eyebrow">'+icon('compass')+k+'</span><h1>'+h+'</h1><p>'+p+'</p></div>'+picker()+'</div>';
function week(){
 const today=new Date(), mon=new Date(today);mon.setDate(today.getDate()-(today.getDay()+6)%7);
 return '<div class="week">'+['Pn','Wt','Śr','Cz','Pt','Sb','Nd'].map((name,i)=>{const d=new Date(mon);d.setDate(mon.getDate()+i);const done=stats().days[dayKey(d)]?.total;return '<div class="day '+(done?'done ':'')+(dayKey(d)===dayKey(today)?' today':'')+'" title="'+dayKey(d)+'"><b>'+name+'</b><i>'+(done?'✓':d.getDate())+'</i></div>'}).join('')+'</div>';
}
function countLabel(n,forms){return n+' '+forms[new Intl.PluralRules('pl').select(n)]}
const wordCount=n=>countLabel(n,{one:'hasło',few:'hasła',many:'haseł'});
function setline(s,i){return '<button class="deckline" data-set="'+esc(s.id)+'"><span class="badge '+(i%2?'green':'purple')+'">'+icon('book')+'</span><span><b>'+esc(s.name)+'</b><small>'+wordCount(s.words.length)+'</small></span>'+icon('next')+'</button>'}
function home(){
 const due=window.EQLearn.due(),today=stats().days[dayKey()]||{};
 main.innerHTML=intro('Twoje centrum nauki','Pulpit nauki','Wybierz ćwiczenie lub rozpocznij dzisiejszą sesję.')+
 '<section class="hero"><canvas id="land" aria-hidden="true"></canvas><div class="hero-copy"><span class="hero-k">'+icon('flag')+' Misja dnia</span><h2>Codzienna wyprawa</h2><p>'+icon('clock')+' 10–15 minut <span aria-hidden="true"> · </span> '+(state.mode==='school'?'Life Vision · Unit 2':'Podstawy · A0–A1')+'</p><button class="hero-action" data-start="daily">'+icon('play')+(stats().daily?.date===dayKey()?'Wznów sesję':today.daily?'Ćwicz dalej':'Rozpocznij sesję')+'</button></div></section>'+
 '<div class="sechead"><h2>Strefa ćwiczeń</h2><small>4 formy nauki</small></div><div class="cards">'+modes.map(([id,n,d,c])=>'<button class="practice" data-start="'+id+'"><span class="badge '+c+'">'+icon(id)+'</span><h3>'+n+'</h3><p>'+d+'</p></button>').join('')+'</div>'+
 '<div class="sechead"><h2>Twoja nauka</h2></div><div class="lower"><section class="panel"><div class="panelhead"><h2>Zestawy słownictwa</h2><button class="textbtn" data-go="library">Zobacz wszystkie</button></div>'+sets().slice(0,2).map(setline).join('')+'</section><section class="panel"><div class="panelhead"><h2>Ten tydzień</h2>'+icon('stats')+'</div>'+week()+'<small class="muted">Dzisiaj do powtórki <b>'+due+'</b></small></section></div>';
 drawLand();
}
function library(){const school=state.mode==='school';main.innerHTML=intro('Biblioteka','Moje zestawy',school?'Life Vision Intermediate B1 · Unit 2 · strona 33':'Słownictwo na początek · poziom A0–A1')+'<div class="sechead"><h2>'+countLabel(sets().length,{one:'zestaw',few:'zestawy',many:'zestawów'})+'</h2><button class="primary" data-add>＋ Dodaj zestaw</button></div><div class="deckgrid">'+sets().map((s,i)=>'<button class="deck" data-set="'+esc(s.id)+'"><span class="badge '+['purple','green','peach','blue'][i%4]+'">'+icon('stack')+'</span><h3>'+esc(s.name)+'</h3><small>'+wordCount(s.words.length)+'</small></button>').join('')+'</div>'}
function progress(){const s=stats();main.innerHTML=intro('Twoje wyniki','Statystyki','Postępy w trybie „'+modeName()+'”.')+'<div class="metrics">'+[[s.xp+' XP','Doświadczenie'],[Math.floor(s.xp/100)+1,'Poziom'],[(s.total?Math.round(s.correct*100/s.total):0)+'%','Poprawne odpowiedzi'],[s.sessions,'Ukończone sesje'],[Object.keys(s.cards).length,'Przećwiczone hasła'],[window.EQLearn.due(),'Do powtórki']].map(([v,n])=>'<div class="panel"><strong>'+v+'</strong><span class="metric-title">'+n+'</span></div>').join('')+'</div><div class="sechead"><h2>Aktywność w tym tygodniu</h2></div><div class="panel">'+week()+'</div><div class="sechead"><h2>Osiągnięcia</h2></div><div class="deckgrid">'+[[s.total>0,'Pierwszy krok','Udziel pierwszej odpowiedzi.'],[s.correct>=10,'Dobra passa','Zdobądź 10 poprawnych odpowiedzi.'],[s.xp>=100,'Wyższy poziom','Zbierz 100 XP.'],[Object.values(s.days).some(d=>d.daily),'Codzienna wyprawa','Ukończ misję dnia.']].map(([ok,n,d])=>'<div class="deck"><span class="badge '+(ok?'peach':'purple')+'">'+icon('medal')+'</span><h3>'+n+'</h3><small>'+d+'</small><b>'+(ok?'Zdobyte':'Do zdobycia')+'</b></div>').join('')+'</div>'}
function go(next){window.EQLearn?.stop();page=next;chromeUI();({home,library,stats:progress}[page]||home)();window.scrollTo(0,0)}
function showDialog(html){dialog.innerHTML='<div class="row"><h2>'+html.title+'</h2><button class="secondary" data-close aria-label="Zamknij">×</button></div>'+html.body;dialog.showModal()}
function showSet(id){const s=sets().find(x=>x.id===id);if(!s)return;showDialog({title:esc(s.name),body:'<p class="help">'+wordCount(s.words.length)+' · '+modeName()+'</p><div class="actions">'+modes.map(([k,n])=>'<button class="secondary" data-start="'+k+'" data-focus="'+esc(id)+'">'+n+'</button>').join('')+'</div><div id="voice-status" role="status"></div><ul class="wordlist">'+s.words.map((x,i)=>'<li class="row"><span><b lang="en">'+esc(x.en)+'</b><small>'+esc(x.pl)+'</small></span><button class="textbtn" data-say="'+i+'" data-id="'+esc(id)+'" aria-label="Posłuchaj: '+esc(x.en)+'">'+icon('volume')+'</button></li>').join('')+'</ul>'})}
function addSet(){showDialog({title:'Nowy zestaw',body:'<form id="newset"><p class="help">Tryb zapisu: '+modeName()+'.</p><label class="field">Nazwa zestawu<input required maxlength="80" name="title" placeholder="Np. Moje hobby"></label><label class="field">Słówka i zwroty<textarea required name="lines" rows="6" maxlength="80000" placeholder="paint | malować | I like to ___ pictures."></textarea></label><p class="help">Każde hasło wpisz w osobnej linii: angielski | polski. Możesz dopisać po kolejnej kresce zdanie z jedną luką ___ oraz po następnej jego odpowiedź.</p><p id="formerr" role="alert"></p><div class="actions"><button class="primary">Zapisz zestaw</button></div></form>'})}
document.addEventListener('submit',e=>{if(e.target.id!=='newset')return;e.preventDefault();const f=new FormData(e.target),name=f.get('title').trim(),lines=f.get('lines').trim().split(/\r?\n/).filter(x=>x.trim()),words=[];let error='';
 for(const [i,line] of lines.entries()){const parts=line.split('|').map(x=>x.trim());const [en,pl,example='',answer]=parts;if(!en||!pl||parts.length>4||(example&&(example.match(/___/g)||[]).length!==1)||(answer&&!example)){error='Sprawdź format w linii '+(i+1)+'.';break} words.push({en,pl,example,...(answer?{answer}:{})})}
 if(!name||!words.length||error){$('#formerr').textContent=error||'Wpisz nazwę i przynajmniej jedno hasło.';return}state.custom.push({id:'custom-'+crypto.randomUUID(),mode:state.mode,name,words});save();dialog.close();go('library');notify('Zapisano zestaw na tym urządzeniu.')});
document.addEventListener('change',e=>{if(e.target.id==='mode'){state.mode=e.target.value;save();go(page)}});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.go)go(d.go);else if('themeToggle'in d){state.theme=state.theme==='dark'?'light':'dark';save()}else if('close'in d)dialog.close();else if('add'in d)addSet();else if(d.set)showSet(d.set);else if('say'in d){window.EQLearn.speak(sets().find(s=>s.id===d.id).words[Number(d.say)].en)}else if(d.start){if(dialog.open)dialog.close();page='study';chromeUI();window.EQLearn.start(d.start,d.focus);window.scrollTo(0,0)}});
function drawLand(){
 const el=$('#land');if(!el)return;const w=720,h=200;el.width=w;el.height=h;const c=el.getContext('2d');const grad=c.createLinearGradient(0,0,w,h);grad.addColorStop(0,'#50378d');grad.addColorStop(.58,'#7855b4');grad.addColorStop(1,'#b592db');c.fillStyle=grad;c.fillRect(0,0,w,h);
 function poly(pts,color){c.fillStyle=color;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()}
 let seed=812;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
 for(let i=0;i<60;i++){let x=Math.floor(rand()*w),y=Math.floor(rand()*130);c.fillStyle='rgba(255,244,225,.55)';c.fillRect(x,y,1,1);if(i%12===0){c.fillRect(x-2,y,5,1);c.fillRect(x,y-2,1,5)}}
 c.fillStyle='#ffdc98';c.beginPath();c.ellipse(615,61,23*el.clientHeight*w/(h*el.clientWidth),23,0,0,Math.PI*2);c.fill();
 function ridge(points,col){const arr=[];for(let i=1;i<points.length;i++){const [x0,y0]=points[i-1],[x1,y1]=points[i];for(let x=x0;x<x1;x+=4)arr.push([x,Math.round((y0+(y1-y0)*(x-x0)/(x1-x0))/3)*3],[x+4,Math.round((y0+(y1-y0)*(x-x0)/(x1-x0))/3)*3])}poly([...arr,[w,h],[points[0][0],h]],col)}
 ridge([[120,199],[299,142],[350,155],[430,104],[468,118],[522,78],[550,100],[588,74],[640,105],[687,58],[720,73]],'#9b78c5');
 ridge([[230,200],[360,149],[405,161],[468,90],[496,111],[572,44],[661,139],[705,114],[720,121]],'#7552a7');
 poly([[572,44],[567,64],[592,99],[583,96],[599,119],[614,121],[633,147],[661,139]],'#563980');
 poly([[547,67],[572,44],[594,68],[581,63],[575,67],[567,58],[560,66],[557,63]],'#ead9ed');
 ridge([[240,200],[371,176],[426,184],[493,139],[535,152],[589,117],[620,122],[671,87],[720,117]],'#513b80');
 ridge([[345,200],[433,187],[492,164],[543,180],[590,156],[636,164],[697,124],[720,127]],'#3c305f');
 function pine(x,y,s,color){c.fillStyle=color;c.fillRect(x-s/10,y-s*.45,s/5,s*.52);for(let i=0;i<3;i++){let z=i*.21;poly([[x,y-s*(1-z)],[x-s*(.18+i*.06),y-s*(.55-z)],[x+s*(.18+i*.06),y-s*(.55-z)]],color)}}
 for(let i=0;i<55;i++){let x=380+rand()*340;let y=200-(x-380)*.13+rand()*12;pine(x,y,9+rand()*17,'#352b55')}
 for(const [x,y,s] of [[698,167,51],[714,149,66],[663,192,43],[571,203,32],[434,202,25]])pine(x,y,s,'#2d254d');
 c.strokeStyle='#ffdfa8';c.lineWidth=1.6;c.setLineDash([3,5]);c.beginPath();c.moveTo(420,198);c.bezierCurveTo(470,165,550,177,518,158);c.bezierCurveTo(482,145,566,135,565,123);c.bezierCurveTo(561,108,532,116,555,91);c.lineTo(572,48);c.stroke();c.setLineDash([]);
 c.fillStyle='#39244f';c.fillRect(571,24,2,21);poly([[573,24],[590,27],[584,31],[589,34],[573,32]],'#ffd477');
 const shade=c.createLinearGradient(0,0,w*.66,0);shade.addColorStop(0,'rgba(76,49,133,.85)');shade.addColorStop(.6,'rgba(76,49,133,.60)');shade.addColorStop(1,'rgba(76,49,133,0)');c.fillStyle=shade;c.fillRect(0,0,w,h);
}
go('home');
if('serviceWorker'in navigator){navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{document.documentElement.dataset.offlineReady='true'}).catch(()=>notify('Zapis offline wymaga HTTPS lub localhost.'))}

