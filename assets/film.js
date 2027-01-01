// Une pièce fausse dans chaque dossier. Les formulations sont indépendantes des citations.
const forgeries=[
 ['Chimène aime Rodrigue mais demande au roi de venger son frère après le duel.','frère','père',0,'Le comte meurt sous les coups de Rodrigue. Chimène réclame justice pour son père, comme Rodrigue a défendu le sien.'],
 ['Après sa victoire sur les Curiaces, Horace tue Sabine qui vient de maudire Rome.','Sabine','Camille',3,'Camille est la sœur du vainqueur et la fiancée de Curiace. Sabine est l’épouse d’Horace.'],
 ['Néron écoute en secret la conversation entre Junie et Britannicus. Burrhus encourage ensuite les instincts tyranniques du prince.','Burrhus','Narcisse',6,'Burrhus conseille la mesure. Narcisse attise la jalousie du prince.'],
 ['À Aulis, Calchas révèle que la victime recherchée est Clytemnestre, celle que le destin désigne comme une autre Iphigénie.','Clytemnestre','Ériphile',9,'Le dénouement déplace le sacrifice vers la fille d’Hélène et de Thésée dans la version de Racine.'],
 ['Au salon de Célimène, Philinte condamne les politesses de convention et exige de chacun une sincérité absolue.','Philinte','Alceste',12,'Philinte défend au contraire les accommodements qui permettent de vivre en société.'],
 ['À la cour du Lion, le Renard évite de donner son avis sur les odeurs en prétextant un vertige.','vertige','rhume',16,'Le rhume lui donne une raison de ne rien sentir, entre franchise dangereuse et flatterie excessive.'],
 ['Le pari de Pascal oppose une mise finie à un gain possible limité.','limité','infini',17,'Le pari raisonne sur une décision dans l’incertitude. Il ne prouve pas directement l’existence de Dieu.'],
 ['Dans Les Tragiques, le livre ultime qui met en scène la résurrection des corps porte le titre Vengeances.','Vengeances','Jugement',19,'Vengeances précède Jugement, septième et dernier livre.'],
 ['En 1635, la jeune Académie française reçoit la protection de Mazarin.','Mazarin','Richelieu',21,'Richelieu soutient cette institution sous Louis XIII.'],
 ['Le registre qui traite un sujet noble dans un style volontairement bas est le registre épique.','épique','burlesque',22,'Le décalage entre le sujet et le style est l’un des ressorts du burlesque.'],
 ['La règle qui limite la durée de l’action à une journée environ est celle de l’unité de lieu.','lieu','temps',24,'L’unité de lieu organise l’espace. L’unité de temps contraint la durée de l’action.'],
 ['Dans le schéma du cours, les jansénistes associent la grâce suffisante à une puissance irrésistible.','suffisante','efficace',25,'Le cours oppose ici la grâce efficace à la grâce suffisante qui appelle la coopération de la volonté.'],
 ['Dans la troupe italienne, le personnage du valet de Bergame au costume à losanges se nomme Pantalone.','Pantalone','Arlecchino',27,'Pantalone est le vieillard vénitien. Arlecchino peut aussi se nommer Arlequin en français.'],
 ['En 1687, Boileau lit à l’Académie Le Siècle de Louis le Grand pour soutenir les Modernes.','Boileau','Perrault',29,'Charles Perrault est le défenseur des Modernes dans cet épisode. Boileau appartient au camp des Anciens.']
];
function splitText(q){
 const words=q.trim().split(/\s+/),n=Math.min(5,Math.max(3,Math.floor(words.length/3)));
 return range(n).map(i=>words.slice(Math.floor(i*words.length/n),Math.floor((i+1)*words.length/n)).join(' '))
}
function gate(placeholder,action='Valider'){
 return `<form id="gate"><input id="passcode" autocomplete="off" placeholder="${placeholder}" aria-label="${placeholder}"><button type="submit" class="cta">${action}</button></form>`
}
function rememberFilm(r,l,c){
 const mode=(l.t+r.at+(l.revenge?db.retryMode:0))%3,parts=splitText(c.q),words=c.q.split(/\s+/),index=words.reduce((best,w,i)=>clean(w).length>clean(words[best]).length?i:best,0);
 const goal=mode===1?films[c.t].title:words[index].replace(/^[^A-Za-zÀ-ÿŒœ]+|[^A-Za-zÀ-ÿŒœ]+$/g,'');
 r.layout={mode,parts,words,index,order:scramble(parts.length),goal,turns:0,placed:[]};save()
}
function tipFilm(r,m,c){
 const hint=clean(m.goal);
 const prefix=hint.slice(0,Math.min(hint.length,2*m.turns));
 return `<div class="gameKeys">${btn('clueFilm','Un indice','glass','lamp')}${btn('hearFilm','Écouter','glass','sound')}</div>`+gameTip(r)+
 (m.turns?`<div class="lightbox">${m.turns*2>=hint.length?esc(m.goal):prefix+'…'} · ${m.mode===1?films[c.t].author:c.a}</div>`:'')
}
engine.film=(r,l)=>{
 const c=here();if(!r.layout)rememberFilm(r,l,c);
 const m=r.layout;
 if(r.cleared)return `<div class="stolen answerCard"><div class="over">${c.a} · ${c.ref}</div><blockquote>${esc(c.q)}</blockquote>
 <p>Dis qui parle ou ce qui se passe. Traduis, puis choisis un mot dont tu peux expliquer l’effet.</p>
 ${disclosure('Vérifier mon interprétation',`<p>${c.who}</p><p>${c.why}</p><p lang="hu">${c.hu}</p>`)}
 ${group(btn('carry',r.at===l.items.length-1?'Recoller la pellicule':'Plan suivant','cta','go'),btn('go:read:'+c.t+':'+c.ch+':'+c.pos,'Voir le passage','link'))}</div>`;
 const top=progressItem(r,l);
 if(m.mode===0)return top+intro('La bande coupée','Recouds la réplique dans son ordre d’origine. Touche les fragments un à un.')+
 `<div class="filmstrip">${m.placed.map(j=>esc(m.parts[j])).join(' ')||'✂  ·  ·  ·'}</div>
 <div class="cuts">${m.order.map(i=>m.placed.includes(i)?'':btn('splice:'+i,esc(m.parts[i]),'snippet')).join('')}</div>`+
 group(btn('spliceHint','Prochain fragment','glass','lamp'),btn('hearFilm','Écouter','glass','sound'))+gameTip(r);
 const hidden=m.words.map((w,i)=>i===m.index?'▰▰▰':w).join(' ');
 return top+intro(m.mode===1?'Bobine anonyme':'Le mot effacé',m.mode===1?'Retrouve le titre de l’œuvre. Pour La Fontaine, le nom du recueil suffit.':'Un mot a brûlé. Retrouve-le pour sauver ce plan.')+
 `<div class="filmstrip">${esc(m.mode===1?c.q:hidden)}</div>`+
 gate(m.mode===1?'Titre de l’œuvre':'Mot effacé')+tipFilm(r,m,c)
};
actions.hearFilm=()=>{const r=sim();if(!speechActive){r.hinted=true;r.help++;save()}actions.speak('question',here().id)};
actions.spliceHint=()=>{const r=sim();r.hinted=true;assist('Cherche « '+r.layout.parts[r.layout.placed.length]+' ».')};
actions.splice=i=>{
 const r=sim(),m=r.layout;if(r.cleared)return;
 const j=m.placed.length;
 if(m.parts[i]!==m.parts[j]){trouble('Ce morceau vient plus tard. Le suivant commence par « '+m.parts[j].split(' ')[0]+' ».',here());return updateNight()}
 const a=m.order.indexOf(+i),b=m.order.indexOf(j);
 [m.order[a],m.order[b]]=[m.order[b],m.order[a]];
 m.placed.push(j);r.tip='';punch('ok');
 if(m.placed.length===m.parts.length)return solved(here());
 updateNight()
};
actions.clueFilm=()=>{const r=sim();r.layout.turns++;r.hinted=true;assist('Les premières lettres apparaissent sous les boutons.')};
function filmSubmit(value){
 const r=sim(),l=levelNow(),val=clean(value);
 if(l.kind==='boss'){
  const [,wrong,right]=forgeries[l.t],accepted=[right,...(l.t===12?['Arlequin']:l.t===13?['Charles Perrault']:[])].map(clean);
  if(!accepted.includes(val)){r.peeks=(r.peeks||0)+1;trouble('Le faux est bien « '+wrong+' ». Cherche le terme qui le remplace.');return updateNight()}
  r.phase=2;r.tip='';punch('ok');return updateNight(0)
 }
 const c=here(),m=r.layout;
 let keys=[m.goal];
 if(m.mode===1)keys.push(c.a,...[['Cid'],[],[],[],['Misanthrope'],['Fables','Fables de La Fontaine'],['Pensées'],['Les Tragiques','Tragiques']][c.t]);
 if(keys.some(w=>clean(w)===val))return solved(c,true);
 m.turns++;trouble('La pellicule est encore brouillée. Un indice vient d’apparaître.',c);updateNight()
}
engine.boss=(r,l)=>{
 const [line,wrong,right,subject,why]=forgeries[l.t],s=subjects[subject];
 if(!r.phase)return intro('Un mot de trop','Le faussaire a glissé une erreur dans le scénario. Touche le mot qui rend la phrase fausse.')+
 `<div class="manuscript">${line.split(' ').map((word,i)=>btn('strike:'+i,word,r.suspect===i?'suspect':'')).join(' ')}</div>`+group(btn('magnify','Loupe','glass','search'))+gameTip(r);
 if(r.phase===1)return intro('Refais la prise','Remplace le mot rayé. Les accents et les majuscules sont facultatifs.')+
 `<div class="manuscript">${line.replace(wrong,'<s>'+wrong+'</s>')}</div>`+gate('Correction','Réparer')+
 group(btn('bossKey','Une lettre','glass','lamp'))+gameTip(r)+(r.peeks?`<div class="lightbox">${right.slice(0,r.peeks)}${'·'.repeat(Math.max(0,right.length-r.peeks))}</div>`:'');
 if(r.phase===2)return intro('La plaidoirie',s.q)+`<div class="stolen"><b>${line.replace(wrong,right)}</b><p>${why}</p>
 <p>Défends ta lecture en français. Donne une idée, un exemple et son effet. Tu peux aussi plaider à voix haute.</p>
 ${field('plea'+l.t,'Mon argument et ma preuve…',4)}
 ${disclosure('Deux pistes pour construire ma réponse',s.pair.map(c=>`<p>${c.q}</p>`).join(''))}
 ${group(btn('pledge','J’ai plaidé à l’oral','soft','mic'),btn('pledge:written','Comparer mon texte','primary','pen'))}</div>`;
 return intro('Verdict du jury','Compare ta version aux pistes du cours. Formule à voix haute ce que tu avais oublié.')+
 `<div class="stolen">${r.written?`<p class="preserve">${esc(db.draft['plea'+l.t])}</p>`:''}${model(s)}
 <div class="proofCheck">${['J’ai répondu au sujet.','J’ai situé un exemple.','J’ai expliqué son effet.'].map((test,i)=>btn('proof:'+i,(r.proof.includes(i)?'✓ ':'○ ')+test,r.proof.includes(i)?'primary':'soft')).join('')}</div>
 ${group(btn('appeal','Reprendre','soft','undo'),btn('verdict','Sauver la bobine','cta','film'))}</div>`
};
actions.magnify=()=>{const r=sim(),[s,x]=forgeries[levelNow().t];assist('Le mot commence par '+x[0]+' et se trouve dans la '+(s.indexOf(x)<s.length/2?'première':'seconde')+' moitié.')};
actions.strike=i=>{
 const r=sim(),[s,x]=forgeries[levelNow().t];if(clean(s.split(' ')[i])!==clean(x)){r.suspect=+i;trouble('Ce mot est juste. Vérifie les noms et les notions.');return updateNight()}
 r.phase=1;r.tip='';punch('ok');updateNight(0)
};
actions.bossKey=()=>{const r=sim();r.peeks=(r.peeks||0)+1;assist('Regarde les lettres révélées.')};
actions.pledge=mode=>{
 const r=sim();r.written=mode==='written';
 if(r.written&&countWords(db.draft['plea'+levelNow().t])<5)return toast('Développe ton argument ou choisis la réponse orale.');
 r.phase=3;r.proof=[];updateNight(0)
};
actions.appeal=()=>{sim().phase=2;updateNight(0)};
actions.proof=i=>{const r=sim();r.proof=r.proof.includes(i)?r.proof.filter(k=>k!==i):[...r.proof,i];updateNight()};
actions.verdict=()=>{if(sim().proof.length!==3)return toast('Reprends les points manquants, puis valide les trois critères.');markWin()};
