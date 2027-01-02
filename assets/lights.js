// Les deux passages de chaque quartier partagent un historique de rappel.
// Les niveaux 0 à 83 de la V3 gardent leur identifiant, leurs étoiles et leur partie.

const lightTier=[
 'Les premiers rappels donnent une initiale. Trois couleurs à relier.',
 'Les initiales disparaissent. Les extraits et une quatrième couleur entrent en jeu.',
 'Les étoiles ont parfois deux couches. Retrouve aussi les auteurs des passages.',
 'Cinq couleurs, deux cœurs et des rappels lointains. Gagne un bouclier avec ta série.'
];
function restoreLights(v,out){
 const a=v.lights||{};out.lights={weak:{},best:{},recent:[]};
 for(const c of allItems)if(a.weak?.[c.id]===1)out.lights.weak[c.id]=1;
 for(const f of films){
  let n=a.best?.[f.id];if(Number.isInteger(n)&&n>0&&n<10000)out.lights.best[f.id]=n
 }
 if(Array.isArray(a.recent))out.lights.recent=a.recent.filter(x=>typeof x==='string'&&allItems.some(c=>c.id===x)).slice(-32)
}
const lightState=()=>db.lights||={weak:{},recent:[],best:{}};
function seasonStrip(l){
 const t=l?.t??13,unlocked=medalCount();
 return `<div class="season"><button data-a="root:heist:${t}"><span><small>${unlocked} / 112 niveaux</small><b>${films[t].title} ${ic('next',16)}</b></span><i>${stages(t).map(k=>`<em class="${rating(k.id)?'done':k===l?'now':''}"></em>`).join('')}</i></button><button data-a="previewLights:${t}:cascade">${token(4)}<span><small>Partie libre</small><b>Les lanternes</b></span></button></div>`
}
function progressRoute(t){
 const d=tier(t),l=nextLock(),closed=!chapterOpen(t);
 return `<div class="playRank"><b>Palier ${d+1} / 4 · ${tierNames[d]}</b><span>${lightTier[d]}</span>
 ${closed&&l?`<p>Termine d’abord le niveau ${l.step+1}. Tes anciennes victoires restent acquises.</p>`+btn('mission:'+l.id,'Continuer le parcours','cta','play'):''}
 ${page==='heist'?group(btn('previewLights:'+t+':cascade','Lanternes libres','glass','lamp'),btn('previewLights:'+t+':duel','Duel libre','glass','play')):''}</div>`
}
function practiceList(t,list){
 return disclosure('Entraînement libre · les 8 niveaux',`<p>Pour réviser ce chapitre tout de suite, choisis une mission. Les points de mémoire comptent. Les étoiles et les bobines se gagnent dans le parcours.</p>`+list.map(l=>block('previewLights:'+t+':'+l.kind,'play',kinds[l.kind][0],kinds[l.kind][2])).join(''))
}
actions.previewLights=(n,mode)=>{
 const l=stages(+n).find(x=>x.kind===mode);
 if(!l)return;
 routeGame('extra',{...l,practice:true});hist=[['home',[],0],['heist',[+n],0]]
};
function rewardText(r,l){
 if(l.kind==='cascade')return `<p>${r.layout.moves} coups · Record du quartier en ${lightState().best[l.t]} coups${r.extra?' · Objectif de coups dépassé':''}</p>`;
 if(l.kind==='duel')return (finales[l.t]&&!r.custom?'<div class="tierWon">'+token([3,6,4,0][tier(l.t)])+' Insigne · '+tierNames[tier(l.t)]+'</div>':'')+`<div class="endingNote"><b>${bridges[l.t][0]}</b><p>${bridges[l.t][5]}</p><small>${r.layout.total} réponses retrouvées sans souffleur · Meilleure série ×${r.layout.max}</small></div>`;
 if(!r.custom&&l.step%8===2)return '<p>La verrière s’ouvre ! Tes réponses vont alimenter les lanternes.</p>';
 if(!r.custom&&l.kind==='boss')return '<p>Encore un duel pour allumer le quartier. Retrouve les réponses sans les choix.</p>';
 return ''
}
function ratingPool(list,exclude=[]){
 const a=lightState();
 const weight=c=>(a.weak[c.id]?-15:0)+(a.recent.includes(c.id)?6:0)+(level(c)||0)+(due(c)?-2:0);
 return shuffle(list).filter(c=>!exclude.includes(c.id)).sort((a,b)=>weight(a)-weight(b))
}
function lightPool(t,half){
 return stages(t).slice(0,half?3:8).flatMap(l=>l.items).filter(c=>c.ch===undefined)
}
function duelDeck(t){
 const [,left,right]=bridges[t],skip=[left,right],deck=[];
 function take(list,mode){
  const c=ratingPool(list,skip)[0];if(!c)return;
  skip.push(c.id);deck.push({id:c.id,mode})
 }
 take(films[t].cards,'echo');
 if(t>=2)take(films[t-1].cards,'echo');
 if(t>=4)take(distribution.slice(0,t+1).flat(),t>=6?'writer':'title');
 if(t>=6)take(films.slice(0,t-2).flatMap(f=>f.cards),'echo');
 if(t>=8)take(films[t].cards,'echo');
 if(t>=10)take(distribution.slice(0,t+1).flat(),'title');
 if(t>=12)take(films.slice(0,t-1).flatMap(f=>f.cards),'echo');
 return [...deck,{id:left,mode:'left'},{id:right,mode:'right'}]
}
function nextFuel(m,t){
 const local=lightPool(t,true),old=films.slice(0,t).flatMap(f=>f.cards);
 const pool=old.length&&m.asks%2?[...old]:local;
 const chosen=ratingPool(pool,[m.last])[0]||ratingPool(pool)[0]||films[t].cards[0];
 m.asks++;m.last=chosen.id;return {id:chosen.id,mode:m.asks%3?'echo':'base'}
}
const titleForm=s=>normalize(s.trim().replace(/^(?:(?:la|le|les|un|une|des|du)\s+|l[’'])/i,''));
function lightTask(m,t){
 const q=m.deck[0],c=byID[q.id],mode=q.mode,f=films[c.t];
 if(mode==='title'||mode==='writer'){
  return {c,label:'Archives · citation',quote:c.q,ask:mode==='title'?'De quelle œuvre vient ce passage ?':'Qui a écrit ce passage ?',answer:mode==='title'?f.title:f.author,alts:mode==='title'?[c.a,...(c.t===7?['Les Tragiques']:[])]:[['Corneille'],['Corneille'],['Racine'],['Racine'],['Molière'],['La Fontaine','Lafontaine'],['Pascal'],['Aubigné','d’Aubigné','Théodore Agrippa d’Aubigné']][c.t]}
 }
 const [prompt,...alts]=echoes[c.t][+q.id.split('-')[1]],bridge=mode==='left'||mode==='right';
 const ask=bridge?bridges[t][mode==='left'?3:4]:mode==='base'?c.q:prompt;
 return {c,label:bridge?bridges[t][0]+' · '+(mode==='left'?'1':'2')+'/2':t<6||mode==='base'?f.title:'Mémoire croisée',ask,answer:c.a,alts}
}
function validLight(task,value){
 const key=titleForm(value);
 return !!key&&[task.answer,...task.alts].some(a=>titleForm(a)===key||normalize(value)===normalize(a))
}
function lightPrompt(m,t,isDuel){
 const task=lightTask(m,t),{c,label,quote,ask,answer}=task;
 const base=answer.replace(/^(?:(?:la|le|les|un|une|des|du)\s+|l[’'])/i,'');
 const help=m.hint?base.slice(0,Math.max(1,Math.ceil(base.length*.45)))+'…':t<2?base[0]+'…':'';
 return `<section class="recall"><div class="over">${esc(label)}</div>
 ${quote?`<blockquote>« ${esc(quote)} »</blockquote>`:''}
 <h2>${esc(ask)}</h2>
 ${help?`<p class="initial">${m.hint?'Souffleur':'Première lettre'} · ${esc(help)}</p>`:''}
 <form id="lightForm"><input aria-label="Ta réponse" id="lightAnswer" placeholder="Ta réponse…" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="primary" type="submit">${ic('check')} Valider</button></form>
 <small>Les accents, les tirets et l’article initial sont facultatifs.</small>
 ${group(m.hint?'':btn('lightHint','Souffleur','soft','lamp'),btn('lightPass','Je sèche','link'))}
 <small>${isDuel?'Avec le souffleur, la question reviendra. Une erreur ou une passe coûte un cœur.':'Une réponse sans aide recharge davantage la verrière.'}</small></section>`
}
function lightResult(m,duel){
 const a=m.msg,c=byID[a.id];
 return `<div class="stolen answerCard"><div class="over">${a.heading}</div><h2>${esc(a.a)}</h2>
 ${a.input?`<small>Tu avais écrit « ${esc(a.input)} »</small>`:''}
 <p>${esc(c.why)}</p><b>${a.gain}</b>
 <div>${btn('lightNext',duel&&m.hp<=0?'Revoir mes erreurs':duel?'Continuer':'Retour aux lanternes','cta','go')}</div></div>`
}
function answerLight(value,pass=false){
 const r=sim(),l=levelNow(),m=r.layout,isDuel=l.kind==='duel';
 if(m.msg||!m.deck.length||m.failed)return;
 if(!pass&&!normalize(value))return toast('Écris un mot ou touche « Je sèche ».');
 const task=lightTask(m,l.t),c=task.c,a=lightState();
 const correct=!pass&&validLight(task,value),solo=correct&&!m.hint;
 const q=m.deck.shift();
 a.recent=[...a.recent.filter(i=>i!==c.id),c.id].slice(-32);
 let gain='';
 if(solo){delete a.weak[c.id];m.chain++;m.max=Math.max(m.max,m.chain);note(c,2,true);punch('ok')}
 else{
  a.weak[c.id]=1;m.chain=0;
  if(!correct){r.miss++;note(c,0);punch('bad')}
  else note(c,1)
 }
 if(isDuel){
  if(solo){
   gain='Un verrou ouvert !';
   if(m.chain%3===0&&!m.shield){m.shield=true;gain='Trois de suite ! Le bouclier absorbera une erreur.'}
  }else{
   if(!correct){
    if(m.shield){m.shield=false;gain='Bouclier utilisé. '}
    else{m.hp--;gain='Un cœur perdu. '}
   }
   if(!m.errors.includes(c.id))m.errors.push(c.id);
   if(q.mode==='echo')q.mode='base';else if(q.mode==='base')q.mode='echo';
   m.deck.splice(Math.min(2,m.deck.length),0,q);
   gain+=m.hp?'À retrouver sans indice.':'Reprends seulement le duel.'
  }
 }else{
  const energy=solo?(l.t<6?3:2):correct?1:0;
  m.fuel+=energy;
  if(solo){m.solved++;if(m.chain%2===0)m.rays++}
  gain=energy?'+'+energy+' coups'+(solo&&m.chain%2===0?' et un rayon !':''):'Pas de recharge. Essaie un autre indice.';
  if(!solo&&!m.retry.includes(q.id))m.retry.push(q.id);
 }
 m.msg={id:c.id,a:task.answer,input:!correct?value.slice(0,80):'',heading:solo?'Bravo · Série ×'+m.chain:correct?'Avec le souffleur':'À retenir',gain};
 m.hint=false;updateNight(0)
}
document.addEventListener('submit',e=>{if(e.target.id!=='lightForm')return;e.preventDefault();answerLight($('#lightAnswer').value)});
actions.lightPass=()=>answerLight('',true);
actions.lightHint=()=>{
 const r=sim(),m=r.layout;if(m.hint)return;
 const s=$('#lightAnswer').value;m.hint=true;r.help++;updateNight();$('#lightAnswer').value=s
};
actions.lightNext=()=>{
 const r=sim(),m=r.layout,l=levelNow();if(!m.msg)return;m.msg=null;
 if(l.kind==='duel'){
  if(!m.hp)m.failed=true;
  else if(!m.deck.length){
   if(finales[l.t])m.trial=true;else return markWin()
  }
 }else if(!remaining(m)&&m.solved>=m.required)return endCascade(r,l);
 updateNight(0)
};
function duelStart(t){
 const deck=duelDeck(t);
 return {total:deck.length,deck,hp:t>=10?2:3,max:0,chain:0,shield:false,errors:[],intro:true}
}
actions.lightStart=()=>{sim().layout.intro=false;updateNight(0)};
actions.lightRestart=()=>{
 const r=sim(),l=levelNow(),old=r.layout;
 if(!old.failed)return;
 const fresh=duelStart(l.t);
 // Une carte ratée revient même si d'autres fragilités ont la priorité.
 if(!fresh.deck.some(q=>q.id===old.deck[0].id))fresh.deck[0]=old.deck[0];
 Object.assign(r,{layout:fresh,miss:0,help:0,start:festival().xp,weak:[]});r.layout.intro=false;updateNight(0)
};
engine.duel=(r,l)=>{
 if(!r.layout){r.layout=duelStart(l.t);save()}
 const m=r.layout;
 if(m.trial)return finalTrial(r,l);
 if(m.intro)return `<div class="faceoff">${token(0)}<div class="over">${tierNames[tier(l.t)]} · ${m.total} verrous</div><h2>${bridges[l.t][0]}</h2><p>${l.t?'Le renard a mélangé les dossiers des quartiers traversés.':'Le renard veut savoir ce que tu as retenu du Cid.'} Retrouve chaque réponse sans souffleur. Termine en reliant deux situations.</p>
 <p>${finales[l.t]?'Finale de palier · Une comparaison à défendre après les verrous. ':''}${m.hp} cœurs · Trois succès consécutifs donnent un bouclier. À zéro, seul ce duel repart.</p>${btn('lightStart','Défier le renard','cta','play')}</div>`;
 if(m.failed)return intro('La revanche se prépare','Lis ces indices, puis reprends le duel. Les missions précédentes sont sauvées.')+
 `<div class="stolen">${m.errors.map(id=>`<p><b>${esc(byID[id].a)} · ${films[byID[id].t].author}</b><br>${esc(byID[id].why)}</p>`).join('')}
 ${btn('lightRestart','Rejouer le duel','cta','undo')}</div>`;
 const barTop=`<div class="lightHUD">${token(0)}<span>${m.total-m.deck.length} / ${m.total} verrous</span><strong aria-label="${m.hp} cœurs">${'♥'.repeat(m.hp)}</strong>${m.shield?' ◈ Bouclier':''}<b>×${m.chain}</b></div>`+bar(m.total-m.deck.length,m.total);
 return barTop+(m.msg?lightResult(m,true):lightPrompt(m,l.t,true))
};
