// Quatre fins de palier. Le comptage aide à développer, seul le lecteur évalue le sens.
const finales={
 1:['La voix des vaincues','Chimène et Camille réagissent-elles de la même façon quand le vainqueur a tué un être aimé ?',18,'Dans Le Cid…, alors que dans Horace…','La première sollicite le roi et laisse ouverte la possibilité d’un avenir avec Rodrigue. La seconde affronte son frère en maudissant Rome. Le langage peut demander réparation ou rendre impossible toute réconciliation.'],
 5:['Se taire pour survivre','Compare la parole de Junie devant Britannicus et celle du Renard dans La Cour du Lion. Comment la surveillance du souverain change-t-elle ce qu’on peut dire ?',32,'Repère le danger, situe chaque réplique puis compare les effets sur le public.','Junie évoque les murs pour faire entendre une menace sans nommer Néron. Le Renard invoque un rhume pour ne porter aucun jugement. L’une avertit celui qu’elle aime, l’autre se protège. Le lecteur saisit le calcul comique là où le spectateur tragique éprouve la peur.'],
 9:['Rendre visible l’invisible','Comment Pascal et d’Aubigné font-ils voir ce qui échappe à l’expérience ordinaire ? Appuie-toi sur une image de chaque texte et discute la place du lecteur.',45,'Une analogie familière, une vision extraordinaire, une différence à défendre.','Le roseau rend sensible la disproportion entre la faiblesse du corps et la pensée. La terre qui enfante les morts donne à voir un événement que personne ne peut observer. Pascal guide un raisonnement, d’Aubigné entraîne le lecteur dans une vision. Pourtant, l’image du réveil donne aussi à la résurrection un point de départ familier.'],
 13:['La dernière projection','Respecter les modèles anciens empêche-t-il d’inventer ? Confronte un argument des Modernes à la pratique de Racine et discute le rôle du public.',65,'Formule ta thèse, situe deux preuves, envisage une objection puis conclus.','Les Modernes invoquent les acquis des générations pour contester la supériorité automatique des Anciens. Pourtant, Racine renouvelle Iphigénie en puisant dans une autre source antique. Ériphile permet d’éviter à la fois le sacrifice d’une innocente et la biche miraculeuse. Le public contemporain infléchit ainsi la sélection du modèle. La tradition peut donc nourrir une invention dont la valeur ne dépend plus de sa seule nouveauté.']
};
function finalTrial(r,l){
 const [title,q,min,tips,example]=finales[l.t],id='pont'+l.t,s=db.draft[id]||'';
 const criteria=['J’ai répondu à la question.','J’ai situé les deux exemples.','J’ai expliqué la différence.','J’ai nuancé mon argument.'].slice(0,tier(l.t)>=2?4:3);
 const m=r.layout;
 if(!m.compare)return intro(title,q)+`<div class="stolen"><div class="over">Finale du palier ${tier(l.t)+1} / 4</div><p>${tips}</p>
 ${field(id,'Mon raisonnement…',5)}<small id="wc${id}">${countWords(s)} mots · brouillon local</small>
 <p>À l’écrit, développe en ${min} mots au moins. À l’oral, prends le temps de construire ta réponse avant de comparer.</p>${group(btn('compareBridge:write','Relire mon texte','primary','pen'),btn('compareBridge:oral','J’ai répondu à voix haute','soft','mic'))}</div>`;
 return intro('Le jury du cinéma',q)+`<div class="stolen">
 ${m.compare==='write'?`<p class="preserve">${esc(s)}</p>`:''}
 <div class="over">Une lecture possible</div><p>${example}</p>
 <small>Autoévaluation · D’autres réponses argumentées sont possibles.</small>
 <div class="proofCheck">${criteria.map((s,i)=>btn('bridgeCheck:'+i,(m.checks.includes(i)?'✓ ':'○ ')+s,m.checks.includes(i)?'primary':'soft')).join('')}</div>
 ${group(btn('bridgeRetry','Retravailler','soft','undo'),btn('bridgeWin','Finir le palier','cta','flag'))}</div>`
}
actions.compareBridge=k=>{
 const t=levelNow().t,m=sim().layout,n=finales[t][2],s=db.draft['pont'+t]||'';
 if(k==='write'&&countWords(s)<n)return toast('Développe encore un peu · '+countWords(s)+' / '+n+' mots.');
 m.compare=k;m.checks=[];updateNight(0)
};
actions.bridgeRetry=()=>{sim().layout.compare='';updateNight(0)};
actions.bridgeCheck=n=>{const m=sim().layout;m.checks=m.checks.includes(+n)?m.checks.filter(i=>i!==+n):[...m.checks,+n];updateNight()};
actions.bridgeWin=()=>{
 const m=sim().layout;if(m.checks.length<(levelNow().t>=6?4:3))return toast('Complète les critères. Tu peux reprendre ta réponse.');
 markWin()
};
function lightsStats(){
 const n=medalCount(),levels=Object.keys(finales).map(Number);
 return `<div class="paper badgeShelf"><div class="over">${n} / 112 niveaux · ${starsTotal()} / 336 étoiles</div>${bar(n,112)}
 <div>${levels.map((t,i)=>`<button data-a="root:heist:${t}" class="${rating(85+2*t)?'unlocked':''}">${token([3,6,4,0][i])}<small>${tierNames[i]}</small>${rating(85+2*t)?'★':ic('keyhole',14)}</button>`).join('')}</div></div>`
}
