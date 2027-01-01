// Les repères correspondent aux deux enregistrements Suno de cette édition.
const tracks=[
 {title:'Le soufflet de Séville',file:'seville',theme:0,genre:'Twist yé-yé',side:1,
 lines:[
 [0,'Séville · Le Cid'],[4,'À Séville, le comte a levé la main'],[11,'Sur Don Diègue, et voilà le destin'],[17,'Rodrigue défend l’honneur de son père'],[20,'Mais le comte est le père de sa chère'],[24,'Chimène, Chimène, que demandes-tu ?'],[30,'Justice au roi pour mon père perdu !'],[38,'Chimène, Chimène, l’aimes-tu toujours ?'],[44,'La litote en dit moins pour dire tout l’amour'],[51,'Corneille, seize cent trente-sept'],[57,'Le Cid triomphe, la querelle s’invite à la fête'],[63,'Le vrai peut-il sembler invraisemblable ?'],[67,'Un jour pour tout ça, c’est incroyable !'],[70,'Chimène, Chimène, que demandes-tu ?'],[77,'Justice au roi pour mon père perdu !'],[80,'Et la bienséance dans tout ça ?'],[82,'ON VA CHIER PARTOUT !'],[86,'Ça, c’est pas du Corneille, c’est de nous !']],
 quiz:[
 [3,10.6,'Sur qui le comte a-t-il levé la main ?','Don Diègue','Don Sanche','Rodrigue','Le soufflet offense le père de Rodrigue. Le fils hérite du devoir de vengeance.'],
 [23.8,29.3,'Que demande Chimène au roi ?','Justice','Le pardon','Un mariage','Elle aime Rodrigue mais doit publiquement demander justice pour la mort de son père.'],
 [37,43,'Quel procédé dit moins pour faire entendre davantage ?','La litote','L’hyperbole','L’anaphore','La négation atténuée de la haine permet de suggérer tout l’amour de Chimène.'],
 [49.3,52.1,'En quelle année le public découvre-t-il la pièce ?','1637','1640','1669','1637 pour Le Cid, 1640 pour Horace et 1669 pour Britannicus.']
 ]},
 {title:'Néron derrière le rideau',file:'rome',theme:2,genre:'Cabaret swing',side:2,
 lines:[
 [0,'Rome · Britannicus'],[9,'Racine, seize cent soixante-neuf'],[13,'Sur le trône, un monstre tout neuf'],[17,'Agrippine a fait couronner son fils'],[20,'Et le pouvoir entre ses doigts glisse'],[23,'Junie sait que Néron écoute'],[25,'Britannicus ne se doute de rien'],[27,'Elle parle froidement, il doute'],[29,'Le public sait ce qu’il craint'],[34,'Qui conseille la mesure ? Burrhus !'],[36,'Qui nourrit la démesure ? Narcisse !'],[38,'Qui boit le poison ? Britannicus !'],[41,'Qui prend le pouvoir ? Néron, son rival !'],[46,'♪'],[53,'Junie court chez les Vestales'],[57,'La foule se retourne, Narcisse tombe'],[61,'Le rideau descend sur la salle'],[65,'Un silence de tombe'],[69,'Et le chœur au fond de la salle ?'],[71,'ON VA CHIER PARTOUT !'],[76,'Pardon, monsieur Racine !']],
 quiz:[
 [12,16.3,'Qui a favorisé l’arrivée de Néron au pouvoir ?','Agrippine','Junie','Albine','Sa mère l’a porté au pouvoir. Il cherche maintenant à se libérer de son influence.'],
 [23.1,24.8,'Qui ignore que l’entretien est surveillé ?','Britannicus','Junie','Néron','Le spectateur connaît la contrainte imposée à Junie. Britannicus prend sa froideur au sérieux.'],
 [30,35,'Qui conseille la mesure à Néron ?','Burrhus','Narcisse','Pallas','Burrhus cherche à modérer le prince. Narcisse encourage ses passions et son ambition.'],
 [47,52.5,'Auprès de qui Junie trouve-t-elle refuge ?','Les Vestales','Les prétoriens','Les sénateurs','Junie se place sous la protection de Vesta. Le peuple tue Narcisse quand il tente de l’arrêter.']
 ]}
];
let vinyl=null,needle=0,turn=null;
function pauseVinyl(){if(vinyl)vinyl.pause()}
function resetRecordPlayer(){
 cancelAnimationFrame(needle);
 if(vinyl){vinyl.pause();vinyl.removeAttribute('src');vinyl.load();vinyl=null}
}
function deck(i,challenge=false){
 const t=tracks[i];
 return `<div class="deck"><div class="sleeve">${img(t.theme)}<i class="record"></i></div><div><div class="over">Face ${i?'B':'A'} · ${t.genre}</div><h2>${t.title}</h2><p>${films[t.theme].author} · ${films[t.theme].title} · 1 min 30</p></div></div>
 <audio id="vinyl" aria-label="Lecture de la chanson" preload="metadata" ${challenge?'':'controls'}></audio>`;
}
pages.juke=()=>{
 const f=festival();
 return heading('Le juke-box','Une chanson, une scène','Écoute le morceau ou devine la suite quand le disque s’arrête. Les deux fins contiennent une blague un peu crue, hors du texte original.')+
 tracks.map((t,i)=>{
  const available=f.discs[i],score=db.best?.['disc'+i];
  return `<div class="paper jukebox"><div class="deck"><div class="sleeve">${img(t.theme)}<i class="record"></i></div><div><div class="over">${t.genre} · 1 min 30</div><h2>${t.title}</h2><p>${available?(score!=null?'Record · '+score+'/4 '+(score===4?'✦ Disque d’or':''):'Vinyle débloqué'):(i?'Termine le premier défi musical, un sujet long ou neuf cartes.':'Travaille trois cartes différentes pour ouvrir la pochette.')}</p></div></div>
 ${available?group(btn('go:listen:'+i,'Écouter','soft','play'),btn('blind:'+i,'Blind test','primary','music')):group(btn(i&&f.discs[0]?'blind:0':'start:sprint',i&&f.discs[0]?'Défi du premier disque':'Trois cartes','primary','ticket'),btn('go:topic:'+t.theme,'Fiche','link','book'))}</div>`
 }).join('')+btn('go:festival','Mon pass','soft','ticket');
};
pages.listen=i=>{
 if(!festival().discs[i])return pages.juke();
 return `<article class="paper jukebox">${deck(i)}<div id="subtitle" class="subtitle">${tracks[i].lines[0][1]}</div>
 ${group(btn('blind:'+i,'Jouer avec ce titre','primary','music'),btn('go:topic:'+tracks[i].theme,'Revoir la fiche','link','book'))}
 ${disclosure('Paroles · touche une ligne pour la rejouer',tracks[i].lines.map(([sec,line])=>btn('seekLine:'+sec,line,'lyric')).join(''))}
 <small>La chanson résume l’intrigue librement. Pour citer la pièce, va dans la Cinémathèque.</small></article>`
};
function bindVinyl(){
 const el=$('#vinyl');if(!el)return;
 vinyl=el;
 const t=tracks[page==='blind'?turn.i:args[0]];
 el.src=window.media?media[t.file]:t.file+'.mp3';
 el.volume=.72;
 const update=()=>{
  if(el!==vinyl)return;
  if(page==='listen'){
   const at=t.lines.filter(([sec])=>sec<=el.currentTime).length-1;
   $('#subtitle').textContent=t.lines[Math.max(0,at)][1];
   document.querySelectorAll('.lyric').forEach((l,j)=>l.classList.toggle('on',j===at));
  }else if(page==='blind'){
   const [start,end]=t.quiz[turn.step];
   const cut=turn.pick==null?end:Math.min(89,end+6);
   $('#needle').value=Math.min(1,Math.max(0,(el.currentTime-start)/(cut-start)));
   if(el.currentTime>=cut){el.pause();return}
  }
 };
 el.onplay=()=>{
  if(el!==vinyl)return;music.pause();stopVoice();nav();
  $('.deck').classList.add('spin');
  if($('#cue'))$('#cue').textContent='Pause';
  function move(){if(vinyl!==el||el.paused)return;update();needle=requestAnimationFrame(move)}
  move()
 };
 el.ontimeupdate=update;
 el.onpause=()=>{if(vinyl!==el)return;$('.deck')?.classList.remove('spin');if($('#cue'))$('#cue').textContent=turn?.pick==null?'Réécouter':'Écouter la réponse'};
 el.onerror=()=>{if(el===vinyl)toast('Lecture indisponible. Le quiz reste jouable avec les mots.')};
}
function playLine(t){
 if(!vinyl)return;
 vinyl.currentTime=t;vinyl.play().catch(e=>{if(e.name!=='AbortError')toast('Touche le bouton de lecture pour écouter.')})
}
actions.seekLine=s=>playLine(+s);
actions.blind=i=>{
 if(!festival().discs[i])return;
 turn={i:+i,step:0,pick:null,order:shuffle([3,4,5]),score:0};
 if(page==='blind')render();else go('blind');
 actions.cue()
};
actions.cue=()=>{
 if(!vinyl.paused)return vinyl.pause();
 const q=tracks[turn.i].quiz[turn.step];playLine(turn.pick==null?q[0]:q[1]-.1)
};
pages.blind=()=>{
 if(!turn)return pages.juke();
 const {i,step,pick,score,order}=turn,t=tracks[i],q=t.quiz[step];
 if(!q)return heading('Face '+(i?'B':'A')+' · '+score+'/4',score===4?'Disque d’or !':'Bien joué !','Ton meilleur score est de '+db.best['disc'+i]+'/4. Retrouve la chanson complète au juke-box.')+
 group(btn('go:juke','Mes disques','primary','music'),btn('blind:'+i,'Rejouer','soft','undo'))+block('go:essay:'+(i?7:0),'pen','Passe à l’écrit','Reprends une idée du refrain avec un exemple précis.')+passStrip();
 return `<div class="step"><b>Blind test · ${step+1}/4</b><span>${score} ✦</span></div><div class="paper jukebox">${deck(i,true)}
 <div class="cue"><button id="cue" data-a="cue" class="soft">${pick==null?'Écouter':'Écouter la réponse'}</button><progress id="needle" max="1" value="0"></progress></div><h3>${q[2]}</h3>
 <div class="choice">${order.map((n,j)=>`<button data-a="guess:${n}" ${pick==null?'':'disabled'} class="${pick==null?'':n===3?'right':n===pick?'wrong':''}"><i>${'ABC'[j]}</i>${q[n]}</button>`).join('')}</div>
 ${pick==null?'':`<div class="reveal"><b>${pick===3?'Dans le mille !':'À retenir'} · ${q[3]}</b><p>${q[6]}</p>${btn('nextCue',step===3?'Mon score':'Suite','primary','go')}</div>`}</div>`
};
actions.guess=n=>{
 if(turn.pick!=null)return;
 turn.pick=+n;if(+n===3)turn.score++;
 if(turn.step===3){
  let k='disc'+turn.i;db.best||={};db.best[k]=Math.max(db.best[k]||0,turn.score);db.done[k]=1;
  if(turn.score===4)db.done['gold'+turn.i]=1;save()
 }
 render(scrollY);actions.cue();$('.reveal').scrollIntoView({block:'nearest'});
};
actions.nextCue=()=>{turn.step++;turn.pick=null;turn.order=shuffle([3,4,5]);render();if(turn.step<4)actions.cue()};
