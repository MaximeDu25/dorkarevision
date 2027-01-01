const allItems=[...cards,...extracts],byID=Object.fromEntries(allItems.map(c=>[c.id,c]));
function record(c,grade,recognition=false){
 let m=db.memo[c.id]||{lv:0,log:0,last:0,correct:0},now=Date.now();
 if(grade===0)m.lv=0;
 else if(grade===1)m.lv=Math.max(1,Math.min(m.lv,2));
 else if((!recognition||!m.lv)&&(now-m.last>120000||m.lv===0))m.lv=Math.min(4,m.lv+1);
 if(grade===2){m.correct++;if(!recognition)m.free=1;if(m.log&&m.lv&&m.missed)m.returned=1}
 if(grade===0){m.missed=1;m.returned=0}
 m.due=now+[1000*60*4,1000*60*25,1000*60*180,1000*60*60*16,1000*60*60*36][m.lv];m.last=now;m.log++;
 db.memo[c.id]=m;db.days[today()]=(db.days[today()]||0)+1;save()
}
function weight(c){return due(c)?-10+level(c):!seen(c)?0:3+level(c)}
function pick(list,n){
 const a=shuffle(list).sort((a,b)=>weight(a)-weight(b)),out=[];
 while(a.length&&out.length<n){const j=a.findIndex(c=>c.t!==out[out.length-1]?.t&&weight(c)<=weight(a[0])+2);out.push(...a.splice(j<0?0:j,1))}
 return out;
}
function item(c,mode){
 const x=c.ch!==undefined;
 let pool=x?(c.t===5?films[5].cards.map(k=>k.a):films.slice(0,8).map(f=>f.title)):pools[c.id]||films[c.t].cards.map(k=>k.a);
 let choices=shuffle([c.a,...shuffle(pool.filter(a=>a!==c.a)).slice(0,3)]);
 return {id:c.id,mode,choices,chosen:null,hint:false,rev:false}
}
function start(mode,t){
 if(db.active&&page!=='session'&&!confirm('Remplacer la séance en cours ? Tes réponses déjà validées restent enregistrées.'))return;
 const n=({3:4,5:7,12:14,25:25})[db.mins]||7;
 let pool=t!=null?films[t].cards:cards;
 if(mode==='x')pool=extracts.filter(c=>t==null||c.t==t);
 if(mode==='fav')pool=allItems.filter(c=>db.marks[c.id]);
 if(mode==='due')pool=allItems.filter(c=>due(c)||seen(c)&&level(c)===0);
 if(mode==='easy'){pool=cards.filter(c=>level(c)>0);if(pool.length<3)pool=[...new Set([...pool,...[cards[0],films[5].cards[0],films[2].cards[5]]])]}
 if(!pool.length)return toast('Aucun repère dans cette sélection pour le moment.');
 let a=pick(pool,mode==='easy'?3:mode==='x'?4:n);
 if(mode==='smart'||mode==='diagnostic'){
  if(mode==='diagnostic')a=shuffle(films).map(f=>shuffle(f.cards)[0]);
  else a.splice(a.length-1,1,pick(extracts,1)[0]);
 }
 let queue=a.map((c,i)=>item(c,c.ch!==undefined?'x':mode==='oral'?'oral':mode==='fake'?'fake':mode==='detail'||mode==='smart'&&level(c)>=2?'detail':mode==='flash'||mode==='due'||level(c)>=1||mode==='smart'&&i%3===2?'flash':'qcm'));
 if(mode==='sprint')queue=pick(pool.filter(c=>!seen(c)),3).map(c=>item(c,'qcm'));
 if(mode==='sprint'&&!queue.length)queue=pick(pool,3).map(c=>item(c,'flash'));
 if(mode==='premiere')queue=[...pick(cards,4).map((c,i)=>item(c,i===3?'detail':'flash')),item(pick(extracts,1)[0],'x')];
 if(mode==='fake')queue.forEach(k=>{k.claim=Math.random()<.48?byID[k.id].a:k.choices.find(x=>x!==byID[k.id].a)});
 db.active={queue,i:0,mode,results:[],retries:0,initial:festival().xp};save();go('session')
}
actions.start=start;
pages.choose=()=>heading('Séance sur mesure','Comment tu te sens ?','Tu peux commencer petit et t’arrêter quand tu veux.')+
block('start:easy','heart','J’ai besoin de reprendre confiance','Trois repères familiers, sans pression.')+
block('start:smart','ticket','Je me laisse guider',`Environ ${db.mins} minutes · rappels et extrait mystère`)+
block('start:diagnostic','layers','Je veux savoir où j’en suis','Un repère par thème. Un point de départ, pas une note.')+
block('start:due','undo','Je reprends mes hésitations','Revoir les oublis et les rappels arrivés à échéance.')+
block('start:detail','book','Je veux savoir expliquer','Un repère à développer avec une preuve du cours.')+
block('start:flash','lamp','J’ai envie d’un défi','Retrouve les réponses sans propositions.')+
section('Durée des séances libres')+group(...[3,5,12,25].map(v=>btn('mins:'+v,v+' min',db.mins===v?'primary':'soft')));
const nowItem=()=>db.active.queue[db.active.i];
function explain(c,full=true){
 const f=films[c.t];
 return (c.ch!==undefined?`<div class="over">${f.author} · ${f.title}</div><h3>${c.ref}</h3><p><b>${c.who}</b></p><p>${c.why}</p>${disclosure('Traduction proposée · Magyarul',`<p lang="hu">${c.hu}</p>`)}${full?btn('go:read:'+c.t+':'+c.ch+':'+c.pos,'Retrouver le passage','link','book'):''}`:`<h3>${c.a}</h3><p>${c.why}</p>${disclosure('Aide du chapitre · Magyarul',`<p lang="hu">${f.hu}</p>`)}`)+
 `<small class="source">${f.src}</small>`;
}
const tagNames={premiere:'Grande première',sprint:'Trois plans',detail:'En profondeur',x:'Archives',smart:'Séance privée',fake:'Corrige le projectionniste',easy:'En douceur',flash:'Rappel libre',oral:'Radio 2712',theme:'Gros plan',fav:'Favoris',diagnostic:'Tour d’horizon',due:'Reprise',qcm:'Quiz'};
pages.session=()=>{
 const s=db.active;if(!s)return pages.finished();
 let k=nowItem(),c=byID[k.id],x=k.mode==='x',fake=k.mode==='fake',choice=['qcm','fake'].includes(k.mode),poss=fake?['Exact','À corriger']:k.choices;
 const good=fake?(k.claim===c.a?0:1):poss.indexOf(c.a);
 const hint=x?films[c.t].author+' · '+films[c.t].date:`${c.a.slice(0,Math.max(1,Math.round(c.a.length*.27)))}…`;
 return `<div class="step"><b>${tagNames[s.mode]}</b><span>${s.i+1} / ${s.queue.length}</span></div>${bar(s.i+1,s.queue.length)}${scoreRibbon(s)}
 <div class="paper quiz"><div class="step"><div class="over">${x?'Bobine sans étiquette':films[c.t].title}</div><div>${ib('speak:question:'+k.id,'sound','Écouter ou arrêter')+mark(c.id)}</div></div>
 ${x?`<blockquote>${esc(c.q)}</blockquote><h3>Quelle œuvre reconnais-tu ?</h3><p>Donne l’auteur, situe le passage, traduis-le puis montre l’effet d’un mot ou d’une figure.</p>`:`<h2>${c.q}</h2>${k.mode==='detail'?'<p>Développe en deux ou trois phrases. Quelle précision ou quel exemple peux-tu donner pour justifier ta réponse ?</p>':''}${fake?`<blockquote>Je dirais « ${k.claim} ». Tu valides ?</blockquote>`:''}`}
 ${choice?`<div class="choice">${poss.map((a,i)=>`<button data-a="answer:${i}" ${k.rev?'disabled':''} class="${!k.rev?'':i===good?'right':i===k.chosen?'wrong':''}"><i>${String.fromCharCode(65+i)}</i><span>${a}</span>${k.rev&&i===good?ic('check'):''}</button>`).join('')}</div>`:`<textarea id="attempt" rows="3" placeholder="Réponds à voix haute ou écris ici…" aria-label="Ta réponse">${esc(k.text)}</textarea>`}
 ${!k.rev?group(!choice?btn('reveal',k.mode==='oral'?'Vérifier et écouter':'Voir la réponse','primary','check'):'',k.hint?`<small>Indice · ${hint}</small>`:btn('hint','Un indice','link','lamp'),choice?btn('reveal','Je sèche','link'):''):`<div id="correction" class="reveal"><div class="over">${choice?k.chosen===good?'Bien vu !':k.chosen===null?'À retenir':'On reprend ensemble':'Compare avec tes mots'}</div>${explain(c)}
 ${group(btn('speak:ans:'+c.id,'Écouter','link','sound'),btn('go:topic:'+c.t,'Revoir la fiche','link','book'))}
 ${choice?btn('grade:'+(k.chosen===good?(k.hint?1:2):0),s.i+1===s.queue.length?'Voir mon bilan':'Continuer','primary','go'):`<b>Qu’as-tu retrouvé sans aide ?</b>${group(btn('grade:0','À revoir'),btn('grade:1','En partie'),btn('grade:2','Tout retrouvé','primary'))}`}</div>`}
 </div><div class="end">${btn('root:home','Pause et sauvegarde','link','pause')+btn('finish','Terminer ici','link')}</div>`;
};
function redraw(){save();render(scrollY)}
actions.answer=i=>{if(nowItem().rev)return;nowItem().chosen=+i;actions.reveal()};
actions.reveal=()=>{let k=nowItem();k.rev=true;redraw();$('#correction')?.scrollIntoView({block:'nearest'});if(k.mode==='oral')actions.speak('ans',k.id)};
actions.hint=()=>{nowItem().hint=true;redraw()};
actions.grade=g=>{
 const s=db.active,k=nowItem(),c=byID[k.id];if(!k.rev)return;
 g=k.hint&&+g===2?1:+g;
 s.results.push([k.id,g]);
 if(g===0&&!k.repeat&&s.retries<2&&!['diagnostic','sprint','premiere'].includes(s.mode)){s.retries++;s.queue.splice(s.i+4,0,{...item(c,c.ch===undefined?'flash':'x'),repeat:true})}
 s.i++;record(c,g,['qcm','fake'].includes(k.mode));if(s.i>=s.queue.length)finish();save();render();
 if(db.active?.mode==='oral')actions.speak('question',nowItem().id);
};
function finish(){const s=db.active;if(!s)return;if(s.mode==='premiere'&&s.i>=s.queue.length)db.done.premiere=1;
 db.gain=Math.max(0,festival().xp-(s.initial??festival().xp));db.summary=s.results;db.active=null;if(s.results.length)db.times++;save()}
actions.finish=()=>{if(confirm('Clore cette séance avec les réponses déjà validées ?')){finish();render()}};
pages.finished=()=>{
 let r=db.summary||[],weak=[...new Map(r)].filter(e=>e[1]!==2);
 return heading('Fin de séance',r.length?'Bravo !':'À très vite',r.length?`${r.length} réponses travaillées, dont ${r.filter(e=>e[1]===2).length} sans indice. Tu peux être fière d’avoir pris ce temps.`:'Une petite pause est parfois la meilleure idée.')+
 (r.length?showWinnings():'')+group(btn('root:home','Retour au cinéma','primary','home'),btn('root:stats','Mes progrès','soft','stats'))+
 (weak.length?section('À reprendre tranquillement')+weak.map(([id])=>{let c=byID[id];return disclosure(c.a,`<p>${esc(c.q)}</p>`+explain(c))}).join(''):'');
};
pages.games=()=>heading('Les ateliers','Salle de jeux','Choisis une enquête, entraîne ta mémoire ou passe au café.')+
 quickArcade()+duoButton()+passStrip()+arcadeEntry()+`<div class="gamegrid">${games.map(([t,h,tag],i)=>`<button class="game" data-a="go:game:${i}">${img(t)}<span><small>${db.done['g'+i]?'✓ ':''}${tag}</small><b>${h}</b>Quatre décisions ${ic('go',16)}</span></button>`).join('')}</div>`+
 section('Changement de décor')+`<div class="tiles">${block('go:cafe','cup','Le café des Fables','Neuf tables à servir de mémoire.')+block('go:mount','film','Salle de montage','Retrouve le fil de chaque pièce.')+block('start:fake','heart','Corrige le projectionniste','Le projectionniste improvise ses réponses.')+block('start:x','search','Les archives','Retrouve le titre, la scène et son sens.')+block('go:radio','music','Radio 2712','À toi de prendre la parole.')+block('start:qcm','layers','Quiz surprise','Des propositions et un indice.')}</div>`;
pages.cafe=()=>heading('Jean de La Fontaine','Le café des Fables','Choisis une table. Raconte la fable à partir de sa chute et retrouve la cible de la satire.')+
 group(btn('start:theme:5','Quiz des fables','primary','play'),btn('start:x:5','Extraits mystères','soft','search'))+
 `<div class="tables">${films[5].cards.map((c,i)=>`<article class="paper"><div class="over">${ic('cup')} Table 0${i+1}</div><h3>${['Un prêt avant l’hiver','Le fromage du jour','Une odeur suspecte','Brique ou cire ?','Service très agité','Le festin interrompu','Le fromage de Hollande','Coquille surprise','Un ami au Pirée'][i]}</h3><p>${c.q}</p>${disclosure('Découvrir la table',explain(c,false)+btn('go:read:5:'+i,'Lire la fable','link','book'))}</article>`).join('')}</div>`;
pages.mount=()=>heading('Les cinq actes','Salle de montage','Retrouve la chronologie de chaque pièce.')+films.slice(0,5).map(f=>block('order:'+f.id,'film',f.title,db.done['o'+f.id]?'Montage réussi · Rejouer':'Monter les cinq actes')).join('');
actions.order=t=>{let seq=shuffle([0,1,2,3,4]);if(seq.join('')==='01234')seq.reverse();db.order={t,seq,i:0};save();go('sort')};
pages.sort=()=>{
 const {t,seq,i,err}=db.order,f=films[t];
 return heading('Salle de montage · '+i+'/5',f.title,i===5?'Film remonté ! Raconte maintenant la pièce sans regarder.':'Touche la prochaine scène dans l’ordre du récit.')+
 bar(i,5)+`<div class="paper">${f.story.slice(0,i).map((s,j)=>`<p><b>${j+1}.</b> ${s}</p>`).join('')}${seq.filter(n=>n>=i).map(n=>btn('place:'+n,f.story[n],'cut '+(n===err?'wrong':''))).join('')}${err!=null?'<p>Cette scène arrive plus tard. Quelle étape manque avant elle ?</p>':''}${i===5?group(btn('go:topic:'+t,'Fiche','soft','book'),btn('go:mount','Autre montage','primary','film')):''}</div>`;
};
actions.place=n=>{let s=db.order;if(+n===s.i){s.err=null;if(++s.i===5)db.done['o'+s.t]=1}else s.err=+n;redraw()};
pages.game=i=>{
 const [t,title,type,intro,steps,topic]=games[i];let state=db['game'+i]||{at:0,score:0},q=steps[state.at];
 if(!q)return heading('Dossier classé',title,`${state.score} sur 4 au premier essai. Raconte ce qui a changé entre le début et la fin.`)+block('go:essay:'+topic,'pen',subjects[topic].q,'Passe à la réponse longue')+group(btn('restart:'+i,'Rejouer','soft','undo'),btn('root:games','Autres jeux','primary'));
 if(!state.seq){state.seq=shuffle([1,2,3]);db['game'+i]=state;save()}
 return `<div class="case">${img(t)}<div>${heading(type,title,intro)}</div></div>${bar(state.at+1,4)}<div class="paper"><div class="over">Indice 0${state.at+1} / 04</div><h2>${q[0]}</h2><div class="choice">${state.seq.map((n,j)=>`<button data-a="solve:${i}:${n}" ${state.pick?'disabled':''} class="${!state.pick?'':n===1?'right':n===state.pick?'wrong':''}"><i>${j+1}</i>${q[n]}</button>`).join('')}</div>${state.pick?`<div class="reveal"><b>${state.pick===1?'Exactement.':'Reprenons cet indice.'}</b><p>${q[4]}</p>${btn('clue:'+i,'Suite','primary','go')}</div>`:''}</div>`;
};
actions.solve=(i,n)=>{let g=db['game'+i];if(g.pick)return;g.pick=+n;if(+n===1)g.score++;redraw();$('.reveal').scrollIntoView({block:'nearest'})};
actions.clue=i=>{let g=db['game'+i];g.pick=null;g.seq=null;if(++g.at===4)db.done['g'+i]=1;save();render()};
actions.restart=i=>{delete db['game'+i];save();render()};
pages.radio=()=>heading('Lecture vocale','Radio 2712','Lance un épisode ou choisis les questions. Prends ton temps pour répondre, puis découvre la correction à voix haute.')+
block('go:juke','music','Le juke-box','Deux vinyles et huit paroles à retrouver.')+group(btn('start:oral','Questions à écouter','primary','mic'),btn('stop','Arrêter','soft','pause'))+
`<p class="source">Sur Android, la lecture utilise une voix française de la tablette. Sans voix installée, tous les textes restent lisibles.</p>`+
films.map(f=>block('speak:episode:'+f.id,'sound',f.title,f.tag+' · introduction et trois repères')).join('');
