'use strict';
const $=q=>document.querySelector(q),esc=x=>String(x??'').replace(/[<>&"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icons={
 home:'M3 10 12 3l9 7v11h-7v-7h-4v7H3z',book:'M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1v15',
 play:'M7 4v16l13-8Z',pause:'M8 5v14M16 5v14',film:'M3 4h18v16H3zM7 4v16M17 4v16M3 9h4m10 0h4M3 15h4m10 0h4M7 12h10',
 pen:'m4 16 12-12q2-2 4 0t0 4L8 20l-5 1ZM14 6l4 4M4 16l4 4',stats:'M4 20v-6h3v6ZM11 20V9h3v11ZM18 20V4h3v16Z',
 music:'M9 17V5l11-2v12M9 8l11-2M9 17a3.5 2.8 0 1 1-7 0 3.5 2.8 0 1 1 7 0M20 15a3.5 2.8 0 1 1-7 0 3.5 2.8 0 1 1 7 0',
 heart:'M12 21C9 18 2 14 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6-7 10-10 13Z',
 back:'m10 5-7 7 7 7M3 12h18',go:'m14 5 7 7-7 7M21 12H3',next:'m9 5 7 7-7 7',close:'M5 5l14 14M19 5 5 19',
 check:'m4 12 5 5L20 6',clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
 mic:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0ZM5 11v1a7 7 0 0 0 14 0v-1M12 19v3M8 22h8',
 star:'m12 2 3 6.5 7 1-5 5 1.2 7-6.2-3.4-6.2 3.4 1.2-7-5-5 7-1Z',
 ticket:'M3 5h18v4a3 3 0 1 0 0 6v4H3v-4a3 3 0 0 0 0-6ZM15 5v2m0 4v2m0 4v2',
 lamp:'M9 18h6m-5 3h4M9 15c0-2-4-3-4-7a7 7 0 0 1 14 0c0 4-4 5-4 7Z',
 sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
 cup:'M4 8h13v6a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6ZM17 9h2a3 3 0 0 1 0 6h-2M7 2v3m5-3v3',
 layers:'M2 7l10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',flag:'M5 22V3h14l-3 5 3 5H5',save:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
 mail:'M3 5h18v14H3ZM3 6l9 7 9-7',undo:'M3 4v6h6M3 10a9 9 0 1 1 1 8',settings:'M4 5h16M4 12h16M4 19h16M9 3v4m7 3v4M7 17v4'};
const ic=(k,n=20)=>`<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="${k==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[k]}"/></svg>`;
const logo=`<svg width="42" height="42" viewBox="0 0 48 48" fill="none" aria-hidden="true"><g stroke="#ffb663" stroke-width="2.3"><path d="M3 31a21 21 0 0 1 42 0M4 35h40M10 40h28M20 45h8"/><path d="M8 31h32a16 16 0 0 0-32 0Z" fill="#fa8a4c" stroke="none"/><path d="M24 31 10 20m14 11L17 14m7 17V13m0 18 7-17m-7 17 14-11" stroke="#113936" stroke-width="1.5"/></g></svg>`;
const btn=(a,t,c='soft',icon='')=>`<button class="${c}" data-a="${a}">${icon?ic(icon):''}${t}</button>`;
const ib=(a,k,title,c='round')=>`<button class="${c}" title="${esc(title)}" aria-label="${esc(title)}" data-a="${a}">${ic(k)}</button>`;
const img=i=>`<img class="cover" src="${window.media?media[i]:'art/'+i+'.webp'}" alt="">`;
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('œ','oe').replace(/[^a-z0-9]/g,'');
const tabs=[['home','Accueil','home'],['library','Cinémathèque','book'],['games','Jeux','film'],['studio','Examen','pen'],['stats','Progrès','stats']];
const key='orangerie-v1',today=()=>new Date().toLocaleDateString('sv-SE');
const empty=()=>({version:1,memo:{},marks:{},draft:{},days:{},done:{},read:{},times:0,mins:5,scale:1,active:null,practice:null,letters:[],notebook:{},last:'',mood:0});
let db=empty(),storageOK=true;
try{Object.assign(db,JSON.parse(localStorage.getItem(key))||{})}catch{storageOK=false}
let page='home',args=[],hist=[],messageTimer,actions={},pages={},speechActive=false;
function toast(m){$('#toast').textContent=m;$('#toast').className='show';clearTimeout(messageTimer);messageTimer=setTimeout(()=>$('#toast').className='',3100)}
function save(){try{localStorage.setItem(key,JSON.stringify(db));storageOK=true}catch{storageOK=false;toast('Mémoire indisponible. Exporte ta progression dans les réglages.')}}
function go(p,...params){hist.push([page,args,scrollY]);page=p;args=params;render()}
function root(p){hist=[];page=p;args=[];render()}
function back(){let last=hist.pop();if(!last)return root('home');[page,args]=last;render(last[2])}
window.androidBack=()=>{if(page==='home')return false;back();return true};
function bar(x,y){return `<div class="bar"><i style="width:${Math.min(100,x*100/Math.max(1,y))}%"></i></div>`}
function heading(ey,t,sub=''){return `<div class="title"><div class="over">${ey}</div><h1>${t}</h1>${sub?`<p>${sub}</p>`:''}</div>`}
function section(t,extra=''){return `<div class="section"><h2>${t}</h2>${extra}</div>`}
const block=(a,k,t,sub)=>`<button data-a="${a}" class="row"><i>${ic(k,23)}</i><span><b>${t}</b><small>${sub}</small></span>${ic('next',17)}</button>`;
const group=(...x)=>`<div class="actions">${x.join('')}</div>`;
const disclosure=(name,s,open=false)=>`<details ${open?'open':''}><summary>${name}</summary><div>${s}</div></details>`;
const pills=(arr,on,act)=>`<div class="pills">${arr.map((t,i)=>btn(act+':'+i,t,i==on?'sel':'')).join('')}</div>`;
function nav(){
 const active=tabs.some(x=>x[0]===page)?page:hist[0]?.[0]||'home';
 let links=tabs.map(([id,n,k])=>btn('root:'+id,n,active===id?'on':'',k)).join('');
 $('#head').innerHTML=`<div class="wrap top"><button class="logo" data-a="root:home">${logo}<span>L’Orangerie <small>2712</small></span></button><nav>${links}</nav><div class="icons">${ib('music','music','Musique du cinéma','round '+(!$('#sound').paused?'playing':''))}${ib('go:letters','heart','Cabine de projection') }${ib('go:options','settings','Réglages et sauvegarde')}</div></div>`;
 $('#foot').innerHTML=`<nav>${links}</nav>`;
}
function render(y=0){
 exitLoop();stopVoice();resetRecordPlayer();setScenery();nav();document.documentElement.style.fontSize=16*db.scale+'px';
 document.body.classList.toggle('midnight',['mission','atlas','heist','loot','nightEnd','lobby','duet'].includes(page));
 const sub=!tabs.some(x=>x[0]===page);
 $('#main').className='wrap '+(sub&&!['topic','read'].includes(page)?'narrow':'');
 $('#main').innerHTML=(sub?`<div class="back">${btn('back','Retour','link','back')}<span id="timer"></span></div>`:'')+pages[page](...args)+(!storageOK?'<p role="alert">Sauvegarde locale indisponible.</p>':'');
 window.scrollTo(0,y);nightBind();tick();bindVinyl();if(page==='read') bindReader();
}
function run(a){const [f,...p]=a.split(':');const before=festival();actions[f](...p);if(['grade','complete','handin','place','clue','pair','guess','lastChoice'].includes(f))announce(before)}
document.addEventListener('click',e=>{let b=e.target.closest('button[data-a]');if(b&&!b.disabled)run(b.dataset.a)});
Object.assign(actions,{root,go,back,mins:v=>{db.mins=+v;save();render(scrollY)},mark:k=>{db.marks[k]?delete db.marks[k]:db.marks[k]=true;save();render(scrollY)},scale:v=>{db.scale=[.94,1,1.14,1.26][+v];save();render(scrollY)}});
const printShortcut=()=>block('paper','save','Mon PDF','Tout le cours, un chapitre ou mes révisions');
const poster=f=>`<button class="poster" data-a="go:topic:${f.id}"><div>${img(f.id)}<span class="year">${f.date}</span></div><b>${f.title}</b><small>${f.author}</small></button>`;
const posters=fs=>`<div class="posters">${fs.map(poster).join('')}</div>`;
const mark=id=>ib('mark:'+id,'star',db.marks[id]?'Retirer des favoris':'Ajouter aux favoris','round '+(db.marks[id]?'fav':''));
const seen=c=>!!db.memo[c.id],level=c=>db.memo[c.id]?.lv||0;
const due=c=>seen(c)&&db.memo[c.id].due<=Date.now();
const progress=f=>f.cards.filter(seen).length;
pages.home=()=>{
 let n=cards.filter(due).length,active=db.active, hour=new Date().getHours();
 return nightHome()+printShortcut()+passStrip()+quickArcade()+section('Séances libres')+`<section class="hero"><div class="scene"><div class="over">Cinéma 2712</div>
 <h1>${hour<18?'Bonjour':'Bonsoir'} <em>!</em></h1>
 <p>${active?'Ta séance t’attend là où tu l’as laissée.':n?`${n} repère${n>1?'s':''} à revoir. Avançons à ton rythme.`:'Une petite séance de littérature française ?'}</p>
 ${active?group(btn('go:session','Reprendre la séance','cta','play'),btn('go:choose','Autre séance','glass')):`<div class="length">${[3,5,12,25].map(v=>btn('mins:'+v,v+' min',db.mins===v?'sel':'')).join('')}</div>${btn('start:smart','Lancer ma séance','cta','play')}`}</div><span class="stamp">THÉÂTRE &nbsp; ✦ &nbsp; POÉSIE</span></section>
 ${db.practice?block('go:mock','clock',db.practice.finished?'Relire ma copie':'Reprendre la simulation','Ta copie est enregistrée sur cet appareil.'):''}
 ${section('À l’affiche',btn('root:library','Tout voir '+ic('go',18),'link'))}
 ${posters(films.slice(0,8))}
 ${section('Au programme')}
 <div class="tiles">${block('start:x','search','Extrait mystère','Identifie la scène et défends ta lecture.')+block('go:game:0','film','Qui a tué Britannicus ?','Une enquête en quatre indices.')+block('go:choose','ticket','À mon rythme','Choisis selon ton énergie.')+block('go:radio','sound','Radio 2712','Écoute, réponds, vérifie.')+block('go:essay:0','pen','Le défi de la page blanche','Construis une réponse pas à pas.')+block('go:letters','mail','Cabine de projection','Une pause entre deux séances.')}</div>`;
};
pages.library=()=>heading('Les collections','Cinémathèque','Huit lectures, six dossiers et tous tes repères de cours.')+
printShortcut()+`<label class="search">${ic('search')}<input type="search" id="find" placeholder="Une œuvre, un personnage, une notion…" aria-label="Chercher dans les fiches"></label><div id="results"></div><div id="shelf">${section('Lectures obligatoires')+posters(films.slice(0,8))+section('Les cours')+posters(films.slice(8))}</div>`;
document.addEventListener('input',e=>{if(e.target.id!=='find')return;let q=normalize(e.target.value);$('#shelf').hidden=!!q;$('#results').innerHTML=!q?'':cards.filter(c=>normalize([films[c.t].title,c.a,c.why,c.q].join(' ')).includes(q)).map(c=>block('go:topic:'+c.t+':'+c.id,'book',c.a,films[c.t].title+' · '+c.q)).join('')||'<p>Aucun repère trouvé. Essaie un autre mot.</p>'});
const fact=c=>`<div class="fact"><div>${mark(c.id)}${btn('speak:card:'+c.id,'Écouter','link','sound')}</div><p>${c.why}</p><small>Sans regarder, explique ce point.</small><b>${c.q}</b></div>`;
pages.topic=(t,focus)=>{
 const f=films[t],num=progress(f);
 return `<article class="topic"><aside>${img(t)}${bar(num,f.cards.length)}<small>${num} / ${f.cards.length} repères étudiés</small></aside><div>
 ${heading(f.author+' &nbsp;·&nbsp; '+f.date,f.title)}
 <p class="lead">${f.pitch}</p>${group(btn('start:theme:'+t,'Me tester','primary','play'),btn('paper:'+t,'PDF','soft','save'),books[t]?btn('go:read:'+t,'Lire le texte','soft','book'):'',btn('speak:pitch:'+t,'Écouter','soft','sound'))}
 ${disclosure('Magyarul · En hongrois',`<p lang="hu">${f.hu}</p>`)}
 ${section(t==5?'Les neuf fables':'Repères essentiels')}
 ${f.cards.map((c,i)=>disclosure(`<span>${level(c)>0?'✓ ':''}${c.a}</span>`,fact(c)+(t==5?btn('go:read:5:'+i,'Lire la fable','link','book'):''),focus===c.id||!focus&&!i)).join('')}
 <p class="source">Source · ${f.src}</p>
 ${section('À toi de jouer')}
 ${f.story.length?block('order:'+t,'film','Salle de montage','Remets les événements en ordre.'):''}
 ${books[t]?block('start:x:'+t,'search','Extraits de ce texte','Situer, traduire et interpréter.'):''}
 ${subjects.filter(s=>s.pair.some(c=>c.t==t)).map(s=>block('go:essay:'+s.id.slice(1),'pen',s.q,'Réponse développée')).join('')}
 </div></article>`};
const readerKey=t=>'lecture'+t;
pages.read=(t,ch,anchor)=>{
 ch=Number(ch??db.read[t]??0);const list=books[t],[title,body]=list[ch],f=films[t];db.read[t]=ch;db.last=t;save();
 let controls=`<div class="controls">${ch?ib('turn:'+(ch-1),'back','Précédent'):'<span></span>'}<select id="chapter" aria-label="Partie du texte">${list.map(([name],i)=>`<option value="${i}" ${i===ch?'selected':''}>${name}</option>`).join('')}</select>${ch<list.length-1?ib('turn:'+(ch+1),'go','Suivant'):'<span></span>'}</div>`;
 return `<div class="paper reader">${heading(f.author,f.title)}${controls}
 ${group(btn('speak:book:'+t+':'+ch,'Écouter / arrêter','link','sound'),btn('go:topic:'+t,'Fiche','link','book'),btn('go:options','Taille du texte','link','settings'))}
 <div class="verse ${t==6?'prose':''}">${body.split('\\n').map((l,i)=>`<div class="${i==anchor?'lit':l===l.toUpperCase()&&l.length>2?'actor':''}">${esc(l.replaceAll('_',' '))||'<br>'}</div>`).join('')}</div>
 ${ch<list.length-1?btn('turn:'+(ch+1),'Suite · '+list[ch+1][0],'primary','go'):btn('go:topic:'+t,'Retour à la fiche','primary','book')}
 <p class="source">${t<5?'Théâtre Classique · édition numérique, CC BY-NC-SA · texte dramatique sans notes.':t==5?'Wikisource · Bernardin-Béchet, 1874.':t==6?'Wikisource · Desprez, 1670. Le chapitre VII commence par un avis éditorial.':'Samizdat · graphie ancienne, transcription automatique susceptible de comporter des erreurs.'}</p></div>`;
};
function bindReader(){let el=$('#chapter');el.onchange=()=>actions.turn(el.value);requestAnimationFrame(()=>$('.lit,details[open] .lit')?.scrollIntoView({block:'center'}))}
actions.turn=c=>{args=[args[0],c];render()};
document.addEventListener('click',e=>{if(e.target.closest('[data-a^="go:topic:"]')&&page==='topic'&&args[1])requestAnimationFrame(()=>$('details[open]')?.scrollIntoView({block:'center'}))});
