// Une bobine par chapitre. La grille est stable pour conserver les sauvegardes.
const locations=[
 ['Le dernier train','Le renard a sauté du train avec les films de ce soir ! Une empreinte sur le toit mène à une bague gravée.','Dans la boîte du Cid, un billet pour deux. Destination inconnue.'],
 ['La terrasse rouge','Au café, les clients ont tous le même nom. Le serveur a caché une bobine sous une tasse.','Un plan du fleuve apparaît sous le marc de café. Un point rouge clignote sur un bateau.'],
 ['Le bal des ombres','Sur le pont, une voix murmure derrière la tenture. Le renard a laissé son écharpe au vestiaire.','Un fil rouge s’accroche au bastingage et file vers les bains.'],
 ['Les eaux fumantes','Une jeune fille attend un bateau qui ne part jamais. Sur le carrelage, une énigme tracée dans la buée.','La vapeur se dissipe. Le reflet d’une enseigne de cinéma vacille dans l’eau.'],
 ['Le cinéma fantôme','Dans la salle vide, un sonnet tourne en boucle. Une lettre anonyme attend au rang 7.','Le billet porte la marque d’une petite dent. Une souris file vers le pont.'],
 ['Le pont des bêtes','La souris exige du fromage. Un corbeau lui en a promis, et un renard a tout mangé. La bande se cache dans les arches.','Dans sa fuite, le renard a perdu une pièce. Pile, le château. Face, le quai.'],
 ['Le quai des paris','Le passeur propose un pari. Si tu gagnes, il te conduit au pied de la colline, là où dort la prochaine bobine.','Tu traverses le fleuve. La pièce tourne encore quand le funiculaire s’ébranle.'],
 ['Le funiculaire','Le ciel s’ouvre sur les toits. Un poète en manteau noir a vu passer le voleur.','Dans un éclair, tu reconnais une silhouette sur le balcon du palais.'],
 ['Les dorures du palais','Un roi a fait venir toute la ville pour te ralentir. Le renard, lui, s’est glissé dans la foule.','Dans la doublure du manteau royal, un miroir de poche. Le reflet ne te ressemble pas.'],
 ['Le palais des miroirs','Dans chaque miroir un autre théâtre, et dans chaque théâtre un autre renard. Retrouve la sortie.','Plus qu’un reflet. Il indique l’opéra. Les trois coups retentissent.'],
 ['L’opéra mécanique','Le machiniste refuse de lever le rideau tant que son décor ne respecte pas les règles.','Les projecteurs révèlent une porte dérobée qui donne sur un cloître.'],
 ['Les jardins secrets','Le renard aurait-il choisi son destin ? Une abbesse te confie une clef en échange d’une réponse.','Une silhouette à losanges te fait signe depuis la fenêtre d’une roulotte.'],
 ['Les tréteaux','La troupe repart dès la fin du spectacle. Le directeur a cousu la bobine dans un costume.','Un masque tombe. Le renard te tend la dernière invitation, direction l’observatoire.'],
 ['Le duel de minuit','Au sommet, deux écrivains se disputent la dernière place. Pour sauver la séance, réconcilie les siècles.','Le renard ne voulait pas manquer la première. Il avait deux billets mais personne pour l’accompagner.']
];
const pins=[[82,82],[19,90],[45,82],[20,70],[80,67],[57,54],[28,55],[12,42],[33,35],[74,42],[84,24],[50,19],[23,21],[14,7]];
const kinds={
 cascade:['Les lanternes',4,'Libère les étoiles dans la verrière.'],
 duel:['Le duel des échos',0,'Bats le renard en reliant les œuvres.'],
 maze:['Sur les toits',0,'Trace le mot de passe dans le dédale.'],
 rush:['Course de minuit',2,'Saute les cheminées et ouvre la sortie.'],
 train:['L’aiguillage',3,'Envoie les voyageurs sur les bons quais.'],
 cafe:['Service secret',6,'Retiens les commandes de la troupe.'],
 pairs:['Double fond',5,'Retourne les cartes et rassemble les duos.'],
 vault:['La chambre forte',2,'Trouve les lettres des codes secrets.'],
 film:['La pellicule brisée',1,'Restaure les scènes perdues.'],
 boss:['Le faussaire',4,'Démasque le faux et défends ta version.']
};
const leads=[3,1,5,4,0,3,5,3,7,6,8,4,7,4];
const shortKeys=['Chimène','Camille','Néron','Ériphile','Alceste','Cierge','Pari','Jugement','Mécénat','Burlesque','Boileau','Jansénius','Arlecchino','Fontenelle'];
const distribution=films.map(()=>[]);
for(const f of films.slice(0,8))distribution[f.id]=extracts.filter(x=>x.t===f.id).slice(0,3);
const bonusTexts=extracts.filter(x=>!distribution[x.t].includes(x));
bonusTexts.forEach((x,i)=>distribution[8+i%6].push(x));
const locks=films.map((f,t)=>{
 const lead=f.cards[leads[t]],remaining=f.cards.filter(c=>c!==lead),circle=['train','pairs','vault','cafe'];
 const boards=Array.from({length:3},(_,i)=>({kind:circle[(t+i)%4],items:remaining.filter((_,k)=>k%3===i)}));
 const first={kind:t%2?'rush':'maze',items:[lead]};
 const path=[first,boards[0],{kind:'film',items:distribution[t]},boards[1],boards[2]];
 if(t%3===1)path.unshift(path.splice(3,1)[0]);
 if(t%3===2)path.unshift(path.splice(2,1)[0]);
 return [...path,{kind:'boss',items:[]}].map((x,i)=>({...x,i,t,id:t*6+i}));
}).flat();
// Conserver les identifiants 0–83 pour les sauvegardes des trois premières éditions.
for(const f of films)for(const kind of ['cascade','duel'])locks.push({kind,t:f.id,items:[],id:locks.length,i:kind==='cascade'?6:7});
const stages=t=>[...locks.slice(t*6,+t*6+3),locks[84+2*t],...locks.slice(t*6+3,t*6+6),locks[85+2*t]];
const journey=films.flatMap(f=>stages(f.id));
for(const [i,l] of journey.entries())l.step=i;
const chapterOpen=t=>!t||stages(t-1).every(l=>rating(l.id))&&chapterOpen(t-1);
const tier=t=>t<2?0:t<6?1:t<10?2:3;
const tierNames=['Apprentie','Détective','Virtuose','Légende'];
const medalCount=()=>journey.filter(l=>rating(l.id)).length;
const rating=n=>db.night?.[n]||0;
const starsTotal=()=>Object.values(db.night||{}).reduce((sum,n)=>sum+n,0);
const completed=t=>stages(t).filter(l=>rating(l.id)).length;
const reels=()=>films.filter(f=>rating(f.id*6+5)).length;
const playable=l=>!!rating(l.id)||!!db.runs?.[l.id]||journey.slice(0,l.step).every(x=>rating(x.id));
function restoreNight(v,out){
 out.night={};restoreLights(v,out);out.rhythm=v.rhythm===true;
 if(Number.isInteger(v.duoBest)&&v.duoBest>=0&&v.duoBest<=5)out.duoBest=v.duoBest;
 if(Array.isArray(v.duoSeen))out.duoSeen=Array.from(new Set(v.duoSeen.filter(k=>typeof k==='string'&&cards.some(c=>c.id===k))));
 for(const l of locks)if([1,2,3].includes(v.night?.[l.id]))out.night[l.id]=v.night[l.id];
 if(Number.isInteger(v.target)&&locks[v.target])out.target=v.target;
 for(const [k,d] of Object.entries(v.draft||{}))if(/^(plea|pont)\d+$/.test(k)&&typeof d==='string')out.draft[k]=d;
}
const nightSrc=name=>window.media?media[name]:'art/'+name+'.webp';
const token=(n,cls='')=>`<img class="piece ${cls}" draggable="false" alt="" src="${nightSrc('i'+n)}">`;
const stars=n=>`<span class="starrow" aria-label="${n} étoiles sur 3">${'★'.repeat(n)}<i>${'★'.repeat(3-n)}</i></span>`;
function nextLock(){
 const l=locks[db.target];return l&&db.runs?.[l.id]&&!rating(l.id)?l:journey.find(x=>!rating(x.id))
}
function nightHome(){
 const l=nextLock(),first=!starsTotal()&&!db.runs?.[0],t=l?.t??0;
 return `<section class="nightHero">
 <div class="nightCopy"><div class="over">✦ &nbsp; Budapest &nbsp; · &nbsp; Minuit</div>
 <h1>Le casse des<br><em>14 bobines</em></h1>
 <p>${first?'Un renard a volé les films du cinéma. Rattrape-le avant la première !':l?'Niveau '+(l.step+1)+' · '+tierNames[tier(t)]+'<br>'+kinds[l.kind][0]:'Les 112 niveaux sont terminés. Place à la première !'}</p>
 <div>${btn(l?'mission:'+l.id:'root:nightEnd',first?'Jouer':l?'Continuer':'Lancer le film','cta','play')+btn('root:atlas','La carte','glass','flag')}</div></div>
 <div class="scores">${token(1)} ${reels()}/14 <span>✦</span> ${starsTotal()}</div></section>`+seasonStrip(l);
}
function quickArcade(){
 return `<div class="nightLinks"><button data-a="root:lobby">${token(3)}<span><b>Arcade</b><small>Partie libre</small></span></button><button data-a="revenge">${token(4)}<span><b>La revanche</b><small>${reviewPool().length||'Aucun'} oubli${reviewPool().length>1?'s':''} à réparer</small></span></button></div>`;
}
function reviewPool(){return allItems.filter(c=>seen(c)&&(!level(c)||due(c)||db.memo[c.id].missed&&!db.memo[c.id].returned))}
function nightBind(){
 const rootEl=document.documentElement;
 if(!rootEl.style.getPropertyValue('--fox')){
  for(const name of ['fox','city'])rootEl.style.setProperty('--'+name,'url("'+nightSrc(name)+'")')
 }
 if(page==='mission'&&db.runs?.[args[0]]?.live)startLoop()
}
const chapterButton=t=>btn('root:heist:'+t,'Quartier','soft','flag');
function nightTitle(title,sub){return `<div class="nightTitle"><div class="over">${sub}</div><h1>${title}</h1></div>`}
pages.atlas=()=>{
 const next=nextLock()?.t??13;
 return nightTitle('La piste du renard',medalCount()+' / 112 niveaux · '+starsTotal()+' étoiles')+progressRoute(next)+
 `<div class="cityMap">
 <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pins.map(p=>p.join(',')).join(' ')}" fill="none" stroke="#29180c" stroke-width="1"/><polyline points="${pins.map(p=>p.join(',')).join(' ')}" fill="none" stroke="#ffe2a2" stroke-width=".58" stroke-dasharray="1 1"/></svg>
 ${pins.map(([x,y],i)=>`<button data-a="root:heist:${i}" style="top:${y}%;left:${x}%" class="pinPt ${i===next?'here':''} ${completed(i)===8?'cleared':chapterOpen(i)?'':'shade'}"><b>${completed(i)===8?token(1):i+1}</b><small>${films[i].title}</small></button>`).join('')}</div>
 ${btn('root:heist:'+next,'Voir le quartier en cours','cta','go')}`
};
pages.lobby=()=>nightTitle('Arcade','Choisis ton terrain de jeu')+`${duoButton()}<div class="cabinet">${Object.entries(kinds).map(([k,[name,p,s]])=>`<button data-a="freeGame:${k}">${token(p)}<span><b>${name}</b><small>${s}</small></span></button>`).join('')}</div><p>Essaie un jeu sur une piste encore inédite. Les parties libres font travailler la mémoire et rapportent des points. Les bobines se gagnent dans la poursuite.</p>`+group(btn('root:atlas','La carte','cta','flag'),btn('root:games','Autres jeux','glass','film'));
pages.heist=t=>{
 const f=films[t],list=stages(t);
 return `<article class="district"><div class="case">${img(t)}<div>${nightTitle(locations[t][0],'Quartier '+(+t+1)+' · '+f.title)}<span>${tierNames[tier(+t)]} · ${completed(t)} / 8 niveaux</span></div></div>
 <p>${locations[t][completed(t)===8?2:1]}</p>${progressRoute(+t)}</article>
 ${practiceList(+t,list)}<div class="trail">${list.map(l=>{
 let [name,i,s]=kinds[l.kind];
 return `<button data-a="mission:${l.id}" ${playable(l)?'':'disabled'} class="stop ${rating(l.id)?'clear':playable(l)?'next':''}">${token(i)}<span><b>${l.step+1} · ${name}</b><small>${s}</small></span>${rating(l.id)?stars(rating(l.id)):ic(playable(l)?'play':'keyhole')}</button>`
 }).join('')}</div>`+group(btn('root:atlas','Toute la carte','glass','flag'),btn('go:topic:'+t,'Consulter les indices','glass','book'))
};
icons.keyhole='M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3M12 14v3';
const priorRoot=actions.root;
actions.root=(p,t)=>{if(!['heist','atlas','lobby','nightEnd','duet'].includes(p))return priorRoot(p);hist=[['home',[],0]];page=p;args=t==null?[]:[+t];render()};
const engine={},sim=()=>db.runs[args[0]],levelNow=()=>sim().custom||locks[args[0]],here=()=>levelNow().items[sim().at];
function routeGame(id,custom){
 const l=custom||locks[id];if(!custom&&!playable(l))return toast('Termine d’abord la mission précédente.');
 db.runs||={};if(!custom)db.target=+id;
 if(!db.runs[id]||custom){
  db.runs[id]={at:0,miss:0,help:0,custom,earned:0,weak:[],start:festival().xp,live:false};
 }
 hist=[['home',[],0],custom?['lobby',[],0]:['heist',[l.t],0]];page='mission';args=[id];sim().live=false;save();render()
}
actions.mission=n=>routeGame(+n);
actions.freeGame=kind=>{
 const list=shuffle(locks.filter(l=>l.kind===kind)).sort((a,b)=>Number((db.tried||[]).includes(a.id))-Number((db.tried||[]).includes(b.id))||rating(a.id)-rating(b.id));
 const l=list[0];db.tried=[...(db.tried||[]).filter(n=>n!==l.id),l.id].slice(-30);
 if(list.every(x=>db.tried.includes(x.id)))db.tried=db.tried.filter(n=>locks[n].kind!==kind||n===l.id);
 routeGame('extra',{...l,items:shuffle(l.items)})
};
actions.revenge=()=>{
 const list=shuffle(reviewPool());
 if(!list.length){toast('Pas d’oubli en attente. Choisis une partie libre !');return actions.root('lobby')}
 // Les extraits changent de défi de montage. Les duos évitent les réponses identiques.
 const text=list.filter(c=>c.ch!==undefined);
 const facts=list.filter(c=>c.ch===undefined);
 if(text.length&&(!facts.length||db.retryStyle!=='film')){
  db.retryStyle='film';db.retryMode=((db.retryMode??0)+1)%3;
  return routeGame('extra',{t:text[0].t,kind:'film',items:text.slice(0,3),revenge:true})
 }
 const unique=facts.filter((c,i)=>facts.findIndex(x=>x.a===c.a)===i);
 const kind=unique.length<2?'vault':db.retryFacts==='pairs'?'vault':'pairs';db.retryStyle=db.retryFacts=kind;
 routeGame('extra',{t:unique[0].t,kind,items:unique.slice(0,4),revenge:true})
};
function note(c,grade,know=false){
 const r=sim();
 if(grade===0&&!r.weak.includes(c.id))r.weak.push(c.id);
 record(c,grade,!know)
}
function trouble(message,c){
 const r=sim();r.miss++;r.tip=message;
 if(c&&!r.weak.includes(c.id))note(c,0);
 punch('bad')
}
function assist(text){const r=sim();r.help++;r.tip=text;updateNight()}
function updateNight(y=scrollY){save();render(y)}
function markWin(){
 const r=sim(),l=levelNow();if(r.finished)return;
 r.finished=true;r.live=false;
 const faults=r.miss+r.help+(r.extra||0);const n=faults>2?1:faults?2:3;
 r.stars=n;
 if(!r.custom){
  db.night||={};db.night[l.id]=Math.max(n,rating(l.id));db.target=journey.find(x=>!rating(x.id))?.id??0;
 }
 r.gain=festival().xp-r.start;
 const data={...r,level:l};delete db.runs[args[0]];db.trophy=data;
 page='loot';args=[];save();render();punch('win')
}
pages.loot=()=>{
 const r=db.trophy,l=r.level,t=l.t,bob=!r.custom&&l.kind==='boss',last=!r.custom&&l.kind==='duel',next=nextLock();
 return `<div class="haul">${token(bob?1:last?0:2)}${stars(r.stars)}
 <h1>${bob?'Bobine retrouvée !':last?'Quartier illuminé !':r.custom?'Partie réussie !':'Passage ouvert !'}</h1>
 <p>${last?locations[t][2]:kinds[l.kind][0]+' · '+(r.help+r.miss+(r.extra||0)===0?'Sans la moindre aide.':r.miss+' erreur(s) · '+r.help+' indice(s)')}</p>
 <strong>+${Math.max(0,r.gain)} XP</strong>${rewardText(r,l)}
 ${group(r.custom?btn(r.custom.revenge?'revenge':r.custom.practice?'root:heist:'+l.t:'freeGame:'+l.kind,r.custom.practice?'Au quartier':'Autre partie','cta','play'):next?btn(last?'root:heist:'+next.t:'mission:'+next.id,last?'Quartier suivant':kinds[next.kind][0],'cta','go'):btn('root:nightEnd','La première','cta','play'),btn(r.custom?'root:lobby':'root:atlas',r.custom?'Arcade':'Carte','glass','flag'))}</div>
 ${r.weak.length?`<div class="stolen"><b>Le carnet du renard</b>${r.weak.map(id=>`<p>${byID[id].a} · ${byID[id].why}</p>`).join('')}${btn('revenge','La revanche','soft','undo')}</div>`:''}
 ${bob?block('go:essay:'+forgeries[t][3],'pen','Le défi du jury',subjects[forgeries[t][3]].q):''}
 ${l.items.length?disclosure('Les indices de la mission',l.items.map(c=>`<p><b>${c.a}</b> · ${c.why}</p>`).join('')):''}`
};
pages.nightEnd=()=>`<div class="curtain">${token(0)}<div class="over">Budapest · Salle 2712</div><h1>Deux places, s’il vous plaît.</h1><p>La lumière baisse. Sur l’écran, on aperçoit une petite silhouette au béret vert. Le renard a remis les quatorze bobines dans l’ordre et glissé un dernier carton dans le projecteur.</p><h2>« À celle qui a rallumé tout le cinéma. »</h2>${group(btn('root:atlas','Mon voyage','cta','flag'),btn('go:juke','Générique','glass','music'))}</div>`;
let fx;
function punch(kind){
 if(!db.rhythm)return;
 try{
  fx||=new AudioContext();if(fx.state==='suspended')fx.resume();
  const o=fx.createOscillator(),g=fx.createGain(),t=fx.currentTime;
  o.type=kind==='bad'?'triangle':'sine';
  o.frequency.setValueAtTime(kind==='bad'?190:490,t);o.frequency.exponentialRampToValueAtTime(kind==='bad'?76:kind==='win'?1580:850,t+.12);
  g.gain.setValueAtTime(.065,t);g.gain.exponentialRampToValueAtTime(.0001,t+.19);o.connect(g).connect(fx.destination);o.start();o.stop(t+.2)
 }catch{}
}
actions.rhythm=()=>{db.rhythm=!db.rhythm;punch('ok');save();$('#fx').textContent=db.rhythm?'Sons activés':'Activer les sons'};
pages.mission=()=>{
 const r=sim();if(!r)return pages.lobby();
 const l=levelNow(),k=l.kind,body=engine[k](r,l);
 return `<div class="nightGame"><div class="gameTop"><span>${token(kinds[k][1])} ${kinds[k][0]}</span><button data-a="rhythm" id="fx">${db.rhythm?'Sons activés':'Activer les sons'}</button></div>
 <div class="miniHUD">${r.custom?'Arcade':(k==='film'?'Archives':films[l.t].title)+' · N° '+(l.step+1)} <span>${tierNames[tier(l.t)]} · ${r.miss} raté${r.miss>1?'s':''} · ${r.help} indice${r.help>1?'s':''}</span></div>${body}${!r.guide&&!r.cleared&&!r.live&&l.items.length&&k!=='film'?btn('fieldGuide','Un coup de pouce','glass','book'):''}${r.guide?`<div class="stolen" id="guide"><b>Le carnet des indices</b>${l.items.map(c=>`<p><b>${c.a}</b> · ${c.why}</p>`).join('')}${btn('fieldGuide','Fermer le carnet','primary')}</div>`:''}</div>`
};
function gameTip(r){return `<div class="nTip" role="status">${esc(r.tip||'')}</div>`}
function intro(head,text){return `<div class="gameBrief"><h2>${head}</h2><p>${text}</p></div>`}
function answerCard(c,next='carry'){
 return `<div class="stolen answerCard"><div class="over">✦ ${films[c.t].title}</div><h2>${esc(c.a)}</h2><p>${esc(c.why)}</p>${btn(next,'Continuer','cta','go')}</div>`;
}
function progressItem(r,l){return `<div class="pips">${l.items.map((c,i)=>`<i class="${i<=r.at?'lit':''}"></i>`).join('')}</div>`}
function solved(c,free=false){
 const r=sim();note(c,r.guided||r.hinted||r.weak.includes(c.id)?1:2,free);r.cleared=true;r.guide=false;r.live=false;r.tip='';punch('ok');updateNight(0)
}
actions.fieldGuide=()=>{
 const r=sim();r.guide=!r.guide;
 if(r.guide){r.hinted=true;r.help++;r.guided=true}
 updateNight(r.guide?scrollY:0);if(r.guide)$('#guide')?.scrollIntoView({block:'center'})
};
actions.carry=()=>{
 const r=sim(),l=levelNow();
 if(!r.cleared)return;
 if(++r.at===l.items.length)return markWin();
 for(const k of ['cleared','guide','tip','hinted','layout','trial','bits','typed','peek','tray','answer','clues','mask','suggest','phase','found'])delete r[k];
 updateNight(0)
};
