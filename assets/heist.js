// Déplacements, courses et ateliers. Chaque jeu garde son propre état dans la mission.
const range=n=>Array.from({length:n},(_,i)=>i);
const scramble=n=>{let a=shuffle(range(n));if(a.every((v,i)=>v===i)&&n>1)a.push(a.shift());return a};
const clean=s=>normalize(s).toUpperCase();
const keyLetters=(word,pos,shown=false)=>`<div class="slots">${[...word.toUpperCase()].map((a,i)=>`<i class="${i<pos?'found':i===pos?'active':''}">${shown||i<pos?a:'·'}</i>`).join('')}</div>`;
function mazeWord(){return shortKeys[levelNow().t]}
const floors=[
 [2,8,10,13,16,19,21,26,28],
 [1,3,7,10,14,19,22,25,28,33],
 [7,8,10,13,17,21,22,24,26,34]
];
const near=(a,b)=>Math.abs(a%6-b%6)+Math.abs(Math.floor(a/6)-Math.floor(b/6))===1;
function seedMaze(r,l){
 const goal=clean(shortKeys[l.t]),walls=floors[l.t%floors.length],free=shuffle(range(36).filter(i=>i>0&&!walls.includes(i)));
 const places={};let cursor=0;
 for(const letter of new Set(goal)){
  const order=[cursor];
  for(const p of order)for(const n of free.concat(range(36)))if(near(p,n)&&!walls.includes(n)&&!order.includes(n))order.push(n);
  const close=order.filter(x=>free.includes(x)).slice(0,6);cursor=shuffle(close)[0];places[cursor]=letter;free.splice(free.indexOf(cursor),1)
 }
 for(const letter of shuffle([...'AEIOTSRNCDLPUM'].filter(c=>!goal.includes(c))).slice(0,3+tier(l.t)))places[free.pop()]=letter;
 const lantern=free.find(x=>{
 const open=new Set([0]);for(const p of open)for(const n of range(36))if(near(p,n)&&n!==x&&!walls.includes(n))open.add(n);
 return open.size+walls.length===35
 });
 r.layout={pos:0,walk:0,walls,places,at:0,lantern,star:free.find(n=>n!==lantern)};save()
}
engine.maze=(r,l)=>{
 if(r.cleared)return answerCard(here());
 if(!r.layout)seedMaze(r,l);
 const m=r.layout,word=mazeWord(),goal=clean(word),hint=r.hinted&&goal[m.at];
 return intro(here().q,'Déplace le renard d’une case à la fois. Marche sur les lettres du nom dans l’ordre. Évite la lanterne rouge !')+
 keyLetters(word,m.at)+`<div class="maze">${range(36).map(i=>{
 const wall=m.walls.includes(i),active=m.pos===i,letter=m.places[i],hot=m.lantern===i;
 return `<button class="${wall?'wall':active?'foxCell':hot?'hazard':near(m.pos,i)?'adjacent':''} ${letter&&letter===hint?'lightUp':''}" data-a="walk:${i}" aria-label="${active?'Renard':wall?'Mur':hot?'Lanterne':letter||'Case libre'}" ${wall?'disabled':''}>${active?token(0):hot?token(4):letter|| (i===m.star?'<span>✦</span>':'')}</button>`
 }).join('')}</div>
 <div class="gameKeys">${btn('illuminate','Une lettre','glass','lamp')}${btn('stepFox:-1','←','pad')}${btn('stepFox:-6','↑','pad')}${btn('stepFox:6','↓','pad')}${btn('stepFox:1','→','pad')}</div>`+gameTip(r)+`<small>Les cheminées bloquent le passage. Une lettre peut servir plusieurs fois. L’étoile offre un indice gratuit.</small>`;
};
actions.illuminate=()=>{
 const r=sim(),m=r.layout;if(r.hinted)return;
 r.hinted=true;const hint='Prochaine lettre · '+mazeWord()[m.at].toUpperCase();
 if(m.bonus){m.bonus=false;r.tip=hint;updateNight()}else assist(hint)
};
actions.stepFox=d=>actions.walk(sim().layout.pos+(+d));
actions.walk=n=>{
 const r=sim(),m=r.layout,i=+n;if(r.cleared||i<0||i>35||m.walls.includes(i))return;
 if(!near(m.pos,i)){r.tip='Avance sur une case voisine ou utilise les flèches.';return updateNight()}
 const target=clean(mazeWord());r.tip='';
 if(i===m.lantern){trouble('Repéré ! La lanterne s’éteint. Ton mot reste intact.');m.lantern=-1;return updateNight()}
 m.pos=i;m.walk++;
 if(m.star===i){m.star=-1;m.bonus=true;r.tip='Indice gratuit gagné !';punch('ok')}
 if(m.places[i]){
  if(m.places[i]===target[m.at]){
   m.at++;r.hinted=false;if(target[m.at]===target[m.at-1])r.tip="Lettre double ! Sors de cette case puis reviens.";punch('ok');
   if(m.at===target.length){r.hinted=r.help>0;return solved(here(),true)}
  }else if(target.slice(0,m.at).indexOf(m.places[i])<0){
   r.tip='Lettre traversée. Continue ton chemin.'
  }
 }
 updateNight()
};
let finger;
document.addEventListener('touchstart',e=>{finger=e.target.closest('.maze')?e.touches[0]:null},{passive:true});
document.addEventListener('touchend',e=>{
 if(!finger||page!=='mission'||!sim()||sim().cleared||levelNow().kind!=='maze')return;
 const x=e.changedTouches[0].clientX-finger.clientX,y=e.changedTouches[0].clientY-finger.clientY;finger=null;
 if(Math.max(Math.abs(x),Math.abs(y))<20)return;
 e.preventDefault();actions.stepFox(Math.abs(x)>Math.abs(y)?Math.sign(x):6*Math.sign(y))
},{passive:false});
document.addEventListener('keydown',e=>{
 if(page!=='mission'||!sim()||sim().cleared||e.target.matches('input,textarea,select'))return;
 const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-6,ArrowDown:6}[e.key],k=levelNow().kind;
 if(k==='maze'&&d){e.preventDefault();actions.stepFox(d)}
 if(k==='rush'&&sim().live&&(e.code==='Space'||d===-6)){e.preventDefault();actions.jump()}

 if(k==='vault'&&/^[a-z]$/i.test(e.key)&&!e.ctrlKey&&!e.metaKey)actions.dial(e.key.toUpperCase())
});
engine.pairs=(r,l)=>{
 if(!r.layout){const n=l.items.length;r.layout={a:shuffle(range(n)),b:scramble(n),face:[],won:[],preview:l.t<6};save()}
 const m=r.layout;
 if(m.won.length===l.items.length)return `<div class="stolen"><h2>Double fond ouvert</h2>${l.items.map(c=>`<p><b>${c.a}</b> · ${c.why}</p>`).join('')}${btn('takePrize','Récupérer la clé','cta','go')}</div>`;
 return intro('Double fond',m.preview?'Mémorise les cachettes. Une devinette à gauche, sa réponse à droite.':'Retourne une carte de chaque côté pour réunir les paires.')+
 `<div class="memory">${['a','b'].map((side,j)=>`<div>${m[side].map((x,i)=>{
 const won=m.won.includes(x),open=m.preview||won||m.face[j]===x;
 return `<button data-a="flip:${j}:${x}" ${won||m.preview?'disabled':''} class="${won?'secured':open?'facing':'reverse'}">${open?esc(j?l.items[x].a:l.items[x].q):token(j?2:5)+String.fromCharCode((j?65:49)+i)}</button>`
 }).join('')}</div>`).join('')}</div>`+group(m.preview?btn('hideCards','Retourner les cartes','cta','layers'):btn('peekCards','Coup d’œil','glass','lamp'))+gameTip(r)
};
actions.hideCards=()=>{sim().layout.preview=false;updateNight(0)};
actions.peekCards=()=>{sim().layout.preview=true;sim().layout.face=[];assist('Regarde bien les emplacements.')};
actions.flip=(j,n)=>{
 const r=sim(),m=r.layout;if(m.preview||m.won.includes(+n))return;
 if(m.face[0]!=null&&m.face[1]!=null)m.face=[];
 m.face[j]=+n;r.tip='';
 const [a,b]=m.face;
 if(a!=null&&b!=null){
  const c=levelNow().items[a];
  if(a===b){m.won.push(a);m.face=[];note(c,r.help||r.weak.includes(c.id)?1:2);punch('ok');r.tip='Paire réunie · '+c.a}
  else trouble('Pas le bon duo. Essaie une nouvelle paire.',c)
 }
 updateNight(m.won.length===levelNow().items.length?0:scrollY)
};
actions.takePrize=()=>markWin();
engine.vault=(r,l)=>{
 const c=here();if(r.cleared)return answerCard(c);
 if(!r.layout){r.layout={opened:[],chars:shuffle([...new Set(clean(c.a)+'ETAOSILRUNBCDFGPMVQXYZJHKW'.slice(0,[10,14,20,26][tier(l.t)]))])};save()}
 const m=r.layout;
 return progressItem(r,l)+intro(c.q,'Fais sauter le verrou. Chaque touche révèle toutes les occurrences de la lettre, accents compris.')+
 `<div class="safe"><div class="dials">${c.a.split(' ').map(word=>`<span>${[...word].map(a=>!clean(a)?a:`<i>${[...clean(a)].every(k=>m.opened.includes(k))?a.toUpperCase():'·'}</i>`).join('')}</span>`).join(' ')}</div>
 <div class="keyboard">${m.chars.map(a=>`<button ${m.opened.includes(a)?'disabled':''} data-a="dial:${a}">${a}</button>`).join('')}</div></div>`+
 group(btn('hintVault','Révéler une lettre','glass','lamp'))+gameTip(r)
};
actions.hintVault=()=>{const r=sim();r.help++;r.hinted=true;actions.dial([...clean(here().a)].find(a=>!r.layout.opened.includes(a)))};
actions.dial=a=>{
 const r=sim(),m=r.layout,c=here(),goal=clean(c.a);if(r.cleared||m.opened.includes(a)||!m.chars.includes(a))return;
 m.opened.push(a);r.tip='';
 if(!goal.includes(a))trouble('Ce cran est vide. Essaie une autre lettre.',c);else punch('ok');
 if([...goal].every(letter=>m.opened.includes(letter)))return solved(c);
 updateNight()
};
engine.cafe=(r,l)=>{
 const foods=[6,7,8,5];
 if(!r.layout){r.layout={menu:shuffle(range(l.items.length)),tickets:scramble(l.items.length),tray:[],phase:0};save()}
 const m=r.layout;
 const recipe=i=>token(foods[m.menu.indexOf(i)]);
 if(m.phase===0)return intro('Service de minuit','Retiens le plat de chaque invité. Tu devras ensuite servir la table dans l’ordre des billets.')+
 `<div class="menuList">${m.menu.map(i=>`<div>${recipe(i)} <b>${l.items[i].a}</b></div>`).join('')}</div>`+btn('openCafe','Ouvrir le café','cta','cup');
 if(m.phase===2)return answerCard(l.items[m.tickets[m.tray.length-1]],'nextOrder');
 const c=l.items[m.tickets[m.tray.length]];
 return intro('Table '+(m.tray.length+1)+' sur '+m.menu.length,'Qui a laissé ce billet ? Pose sa commande sur le plateau.')+
 `<div class="receipt">${c.q}</div><div class="tray">${m.tickets.map((i,j)=>`<i>${m.tray.length>j?recipe(i):j+1}</i>`).join('')}</div>
 <div class="buffet">${m.menu.map((i,j)=>`<button data-a="serve:${i}" ${m.tray.includes(i)?'disabled':''} aria-label="${['Croissant','Café','Gâteau','Sac à emporter'][j]}">${recipe(i)}</button>`).join('')}</div>`+
 group(btn('menuAgain','Revoir la commande','glass','lamp'))+gameTip(r)
};
actions.openCafe=()=>{sim().layout.phase=1;updateNight(0)};
actions.menuAgain=()=>{const r=sim();r.help++;r.hinted=true;r.layout.phase=0;updateNight(0)};
actions.serve=i=>{
 const r=sim(),m=r.layout,j=m.tickets[m.tray.length],c=levelNow().items[j];
 if(+i!==j){trouble('Ce plat est pour « '+levelNow().items[i].a+' ». Cherche « '+c.a+' ».',c);return updateNight()}
 m.tray.push(j);m.phase=2;note(c,r.guided||r.hinted||r.weak.includes(c.id)?1:2);r.hinted=false;punch('ok');updateNight(0)
};
actions.nextOrder=()=>{const r=sim();if(r.layout.tray.length===levelNow().items.length)return markWin();r.layout.phase=1;r.tip='';updateNight(0)};

// Jeux en temps réel. Le temps simulé s’arrête si l’application est masquée.
let animation=0,lastTick=0;
function exitLoop(){cancelAnimationFrame(animation);animation=0;lastTick=0}
function startLoop(){
 exitLoop();
 const frame=ms=>{
  if(page!=='mission'||!sim()?.live)return;
  const dt=lastTick?Math.min(.045,(ms-lastTick)/1000):0;lastTick=ms;
  if(levelNow().kind==='train')trainTick(dt);else rushTick(dt);
  if(page==='mission'&&sim()?.live)animation=requestAnimationFrame(frame)
 };
 animation=requestAnimationFrame(frame)
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&page==='mission'&&sim()?.live)actions.freeze()});
actions.freeze=()=>{sim().live=false;updateNight()};
actions.wake=()=>{sim().guide=false;sim().live=true;sim().tip='';updateNight()};
actions.calm=()=>{const r=sim();r.live=false;r.calm=!r.calm;updateNight()};
function throttle(r){return `<div class="gameKeys">${r.calm?'':r.live?btn('freeze','Pause','glass','pause'):btn('wake',r.layout.distance?'Reprendre':'Démarrer','cta','play')}${btn('calm',r.calm?'Temps réel':'Sans chrono','glass','clock')}</div>`}
engine.train=(r,l)=>{
 if(!r.layout){
  const n=l.items.length;
  r.layout={tracks:scramble(n),toggles:Array(n).fill(0),distance:0};save()
 }
 const m=r.layout,n=l.items.length;
 if(m.arrived)return `<div class="stolen"><h2>Tout le monde à quai !</h2>${l.items.map(c=>`<p><b>${c.a}</b> · ${c.why}</p>`).join('')}${btn('takePrize','Récupérer la clé','cta','go')}</div>`;
 const paths=pathsFor(m.toggles),order=paths.map(p=>p[n]);
 let junctions='';
 for(let i=0;i<n;i++)for(let y=i%2;y<n-1;y+=2){
  const on=!!(m.toggles[i]&(1<<y));
  junctions+=`<button class="junction ${on?'bent':''}" style="top:${100*(y+1)/n}%;left:${(i+.5)*100/n}%" data-a="change:${i}:${y}" aria-label="Jonction ${i+1}, voies ${y+1} et ${y+2}" aria-pressed="${on}" ${r.live?'disabled':''}>${on?'×':'='}</button>`;
 }
 return intro('Un convoi, '+n+' destinations','Touche les aiguillages pour croiser deux voies (×) ou les laisser droites (=). Chaque numéro doit arriver à sa réponse.')+
 `<div class="manifest">${l.items.map((c,i)=>`<div><b style="background:${paint[i]}">${i+1}</b> ${c.q}</div>`).join('')}</div>
 <div class="yard"><div class="rails">
 <svg viewBox="0 0 ${n*100} ${n*100}" preserveAspectRatio="none">${paths.map((path,i)=>`<polyline points="${path.map((y,j)=>j*100+','+(y*100+50)).join(' ')}" fill="none" stroke="${paint[i]}" stroke-width="6" stroke-linejoin="round" />`).join('')}</svg>
 ${junctions}${l.items.map((_,i)=>`<i class="car" style="top:${(i+.5)*100/n}%;background:${paint[i]}">${i+1}</i>`).join('')}</div>
 <div class="quays">${m.tracks.map((a,j)=>`<span class="${m.report?(order[a]===j?'good':'lost'):''}"><b style="background:${l.t>=6&&!m.report?'#c6d6c9':paint[order.indexOf(j)]}">${l.t>=6&&!m.report?'?':order.indexOf(j)+1}</b>${l.items[a].a}</span>`).join('')}</div></div>`+
 gameTip(r)+group(r.live?btn('freeze','Pause','glass','pause'):btn('wake',m.distance?'Reprendre':'Départ','cta','play'),r.live?'':btn('trackHelp','Un aiguillage','glass','lamp'),btn('dispatch','Arrivée directe','glass'))
};
const paint=['#ffc86a','#9de1bf','#f8a6aa','#98cfff'];
function pathsFor(toggles){
 return range(toggles.length).map(start=>{
  const path=[start];let y=start;
  for(const col of toggles){
   if(col&(1<<y))y++;else if(y&&col&(1<<(y-1)))y--;
   path.push(y)
  }return path
 })
}
function routing(m){
 const n=m.tracks.length,queue=range(n),out=Array(n).fill(0);
 for(let i=0;i<n;i++)for(let y=i%2;y<n-1;y+=2){
  if(m.tracks.indexOf(queue[y])>m.tracks.indexOf(queue[y+1])){
   [queue[y],queue[y+1]]=[queue[y+1],queue[y]];out[i]|=1<<y
  }
 }
 return out
}
actions.change=(col,y)=>{
 const r=sim(),m=r.layout;if(r.live)return;
 m.toggles[col]^=1<<y;m.distance=0;m.report=false;r.tip='';punch('ok');updateNight()
};
actions.trackHelp=()=>{
 const r=sim(),m=r.layout,src=routing(m),i=src.findIndex((v,k)=>m.toggles[k]!==v);
 if(pathsFor(m.toggles).every((p,j)=>m.tracks[p[p.length-1]]===j)){r.tip='Les voies sont prêtes ! Lance le départ.';return updateNight()}
 const x=src[i]^m.toggles[i];actions.change(i,Math.log2(x&-x));assist('Une jonction de la colonne '+(i+1)+' est en place.')
};
function trainTick(dt){
 const m=sim().layout,n=m.tracks.length;
 m.distance+=dt/3;if(m.distance>=1)return actions.dispatch();
 const x=m.distance*n,j=Math.floor(x),paths=pathsFor(m.toggles);
 document.querySelectorAll('.car').forEach((el,i)=>{
 const path=paths[i],y=path[j]+(x-j)*(path[j+1]-path[j]);
 el.style.left=m.distance*100+'%';el.style.top=(y+.5)*100/n+'%'
 })
}
actions.dispatch=()=>{
 const r=sim(),m=r.layout,items=levelNow().items;
 r.live=false;m.distance=0;m.report=true;
 const failed=pathsFor(m.toggles).map((p,i)=>m.tracks[p[p.length-1]]===i?-1:i).filter(i=>i>=0);
 if(!failed.length){
  for(const c of items)note(c,r.help||r.weak.includes(c.id)?1:2);
  m.arrived=true;punch('ok');return updateNight(0)
 }
 const j=failed[0],c=items[j];trouble('Le train '+(j+1)+' doit rejoindre « '+c.a+' ». Les numéros à droite montrent les arrivées prévues.',c);updateNight()
};
engine.rush=(r,l)=>{
 if(r.cleared)return answerCard(here());
 if(!r.layout){const len=shortKeys[l.t].length;r.layout={distance:0,y:0,dy:0,hurdles:range(3+tier(l.t)).map((_,i)=>({x:100+i*86,passed:false})),coins:0,len};save()}
 const m=r.layout;
 if(m.distance>=rushFinish(m)||r.calm){
  return intro(here().q,'Tape le mot de passe pour passer la grille. Les sauts réussis révèlent des lettres.')+keyLetters(shortKeys[l.t],Math.min(m.len,m.coins))+
  `<form id="gate"><input id="passcode" placeholder="Mot de passe" autocomplete="off" aria-label="Mot de passe"><button type="submit" class="cta">Ouvrir</button></form>`+group(btn('rushHelp','Une lettre','glass','lamp'))+gameTip(r)
 }
 return intro('Fuis par les toits','Touche la ville pour sauter au-dessus des cheminées. Chaque saut réussi te donne une lettre à la grille.')+
 `<button class="skyline" data-a="jump" aria-label="Sauter"><i class="runner" style="bottom:${m.y+14}%">${token(0)}</i>${m.hurdles.map(h=>`<span class="chimney" style="left:${h.x-m.distance}%"></span>`).join('')}<b>✦ ${m.coins} / ${m.hurdles.length}</b></button>`+bar(m.distance,rushFinish(m))+throttle(r)+gameTip(r)
};
actions.jump=()=>{const r=sim(),m=r.layout;if(!r.live)actions.wake();if(m.y<=0){m.dy=114;punch('ok')}};
const rushFinish=m=>m.hurdles[m.hurdles.length-1].x+38;
function rushTick(dt){
 const r=sim(),m=r.layout;m.distance+=dt*(33+3*tier(levelNow().t));m.dy-=225*dt;m.y=Math.max(0,m.y+m.dy*dt);
 $('.runner').style.bottom=(14+m.y)+'%';
 document.querySelectorAll('.chimney').forEach((el,i)=>{
  const h=m.hurdles[i],x=h.x-m.distance;el.style.left=x+'%';
  if(x<=21&&x>=10&&m.y<13)h.fail=true;
  if(!h.passed&&x<10){h.passed=true;
   if(!h.fail){m.coins++;punch('ok');$('.skyline b').textContent='✦ '+m.coins+' / '+m.hurdles.length}
   else{$('.nTip').textContent='Saute juste avant la prochaine cheminée.'}
  }
 });
 $('.nightGame .bar i').style.width=m.distance*100/rushFinish(m)+'%';
 if(m.distance>=rushFinish(m)){r.live=false;updateNight(0)}
}
actions.rushHelp=()=>{const r=sim();r.hinted=true;r.layout.coins++;assist('Recopie le mot quand tu l’as trouvé.')};
function gateSubmit(value){
 const r=sim(),l=levelNow(),c=here();
 if(!clean(value))return toast('Écris ta réponse avant de valider.');
 if(l.kind==='rush'){
  if([clean(c.a),clean(shortKeys[l.t])].includes(clean(value)))return solved(c,true);
  trouble('La grille résiste. Demande une lettre si besoin.',c);r.layout.coins++;updateNight()
 }else filmSubmit(value)
}
document.addEventListener('submit',e=>{if(e.target.id==='gate'){e.preventDefault();gateSubmit($('#passcode').value)}});
