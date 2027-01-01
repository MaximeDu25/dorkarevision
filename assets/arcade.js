const boards=[
 ['Les amours impossibles',0,[['Chimène','Elle réclame justice contre celui qu’elle aime.'],['Camille','Elle maudit Rome après la mort de Curiace.'],['Junie','Elle doit jouer la froideur sous surveillance.'],['Ériphile','Elle aime Achille qui la retient captive.']]],
 ['Qui veut la couronne ?',2,[['Agrippine','Elle veut conserver son influence sur son fils.'],['Burrhus','Il encourage la modération.'],['Narcisse','Il trahit le prince auquel il sert de confident.'],['Néron','Il commande l’enlèvement de Junie.']]],
 ['Le dîner des flatteurs',5,[['Le Renard','Il transforme le chant du Corbeau en fromage.'],['La Mouche','Elle s’attribue le travail des chevaux.'],['Le Rat ermite','Il refuse d’aider les siens depuis son fromage.'],['Le Singe','Il prend le Pirée pour un ami.']]],
 ['Les masques du salon',4,[['Alceste','Il rêve de se retirer du monde.'],['Oronte','Il tient à faire admirer son sonnet.'],['Philinte','Il défend les accommodements de la politesse.'],['Célimène','Ses billets retournent ses prétendants contre elle.']]],
 ['Le bureau du metteur en scène',10,[['Unité de temps','Faire tenir l’action en une journée environ.'],['Vraisemblance','Rendre les événements crédibles.'],['Bienséance','Éviter ce qui choque les convenances.'],['Unité d’action','Subordonner les épisodes au même fil dramatique.']]],
 ['Le bal des idées',13,[['Pascal','Le pari et la grandeur de l’homme.'],['D’Aubigné','La résurrection dans Jugement.'],['Perrault','La défense des Modernes dans Le Siècle de Louis le Grand.'],['Boileau','Le recul de la postérité dans le camp des Anciens.']]]
];
function arcadeEntry(){return `<div class="tiles">${block('go:casting','layers','Casting express','Rends leurs rôles aux comédiens. Six tableaux.')+block('go:finale','star','Le grand soir','Trois scènes à sauver avant la première.')}</div>`}
pages.casting=()=>heading('Les coulisses','Casting express','Les fiches de rôle se sont mélangées. Forme quatre paires en aussi peu d’essais que possible.')+
 boards.map(([name,t],i)=>block('cast:'+i,'layers',name,db.done['pair'+i]?'✓ Record · '+db.best['pair'+i]+' essais':films[t].title+' · 18 XP')).join('');
let casting;
actions.cast=i=>{
 casting={i:+i,left:shuffle([0,1,2,3]),right:shuffle([0,1,2,3]),chosen:[],solved:[],tries:0};
 if(page==='board')render();else go('board')
};
pages.board=()=>{
 const {i,left,right,chosen,solved,tries}=casting,[title,t,pairs]=boards[i],done=solved.length===4;
 const column=(ids,side)=>`<div>${ids.map(n=>`<button data-a="pair:${side}:${n}" aria-pressed="${chosen[side]===n}" class="${solved.includes(n)?'matched':chosen[side]===n?casting.wrong?'miss':'picked':''}" ${solved.includes(n)?'disabled':''}>${solved.includes(n)?'✓ ':''}${pairs[n][side]}</button>`).join('')}</div>`;
 return heading('Casting · '+solved.length+'/4 · '+tries+' essais',title,done?(tries===4?'Quatre essais, un sans-faute !':'Toute la troupe est prête.'):'Touche un nom et son rôle. Tu peux commencer des deux côtés.')+bar(solved.length,4)+
 (done?`<div class="paper">${pairs.map(([a,b])=>`<p><b>${a}</b> · ${b}</p>`).join('')}${group(btn('cast:'+((i+1)%boards.length),'Tableau suivant','primary','go'),btn('cast:'+i,'Rejouer','soft','undo'),btn('go:festival','Mon pass','soft','ticket'))}</div>`:`<div class="pairs">${column(left,0)+column(right,1)}</div><p role="status">${casting.wrong?'Ces deux-là ne vont pas ensemble. Repars de l’un des deux.':casting.tip||'Qui reconnais-tu ?'}</p>`)+btn('go:topic:'+t,'Consulter la fiche','link','book')
};
actions.pair=(s,v)=>{
 const c=casting,n=+v;if(c.solved.includes(n))return;
 if(c.wrong){c.chosen=[];c.wrong=false}
 c.chosen[s]=c.chosen[s]===n?null:n;c.tip='';
 const [a,b]=c.chosen;
 if(a!=null&&b!=null){
  c.tries++;if(a!==b)c.wrong=true;
  else{c.solved.push(n);c.chosen=[];c.tip='Bien vu ! '+boards[c.i][2][n].join(' · ');
   if(c.solved.length===4){
    const k='pair'+c.i;db.best||={};db.best[k]=Math.min(db.best[k]||Infinity,c.tries);db.done[k]=1;save()
   }
  }
 }
 render(c.solved.length===4?0:scrollY)
};
const acts=[
 [0,'La réplique envolée','Chimène veut que Rodrigue comprenne son amour. À côté du plateau, un souffleur insiste pour lui faire dire directement « Je t’aime ». Quel choix respecte le mieux la scène ?',
 'Lui faire nier qu’elle le hait.','Lui faire promettre le mariage immédiat.','Lui faire approuver la mort du comte.',
 'La litote laisse entendre un amour que le devoir interdit d’affirmer ouvertement. Une simple négation peut porter toute la tension de la scène.',0],
 [2,'Le témoin invisible','Ton Britannicus joue la scène comme s’il savait que Néron observait Junie. Tu dois corriger la mise en scène. Quelle consigne donner ?',
 'Laisse le public comprendre le piège et joue le doute.','Adresse toutes tes répliques à Néron.','Cache au public la menace de Néron.',
 'Le spectateur dispose d’une information qui manque à Britannicus. La froideur forcée de Junie devient douloureuse parce que son amant peut la croire sincère.',6],
 [4,'Le dernier mot','Alceste propose à Célimène de se retirer avec lui. La comédienne hésite. Comment rendre le dénouement fidèle à Molière ?',
 'Refuse la solitude tout en envisageant le mariage.','Accepte de fuir le salon immédiatement.','Épouse Oronte devant Alceste.',
 'Célimène distingue le mariage du renoncement au monde. L’intransigeance d’Alceste fait échouer le compromis. Son exigence de sincérité va de pair avec un désir d’exclusivité.',12]
];
pages.finale=()=>heading('La première','Le grand soir','Trois comédiens ont perdu le sens de leur scène. À toi de les diriger, puis de défendre ta mise en scène en français.')+
 acts.map((a,i)=>block('take:'+i,'film',(db.done['final'+i]?'✓ ':'')+a[1],films[a[0]].title)).join('')+
 (festival().wins[5]?block('go:festival','star','Le rideau se lève !','Retrouve les feux de Budapest dans ton pass.'):'');
let take;
actions.take=i=>{take={i:+i,order:shuffle([3,4,5]),removed:[]};if(page==='stage')render();else go('stage')};
pages.stage=()=>{
 const {i,order,removed,pick}=take,[t,title,intro,ok,b,c,why,subject]=acts[i];
 return `<div class="case">${img(t)}<div>${heading('Scène '+(i+1)+' · '+films[t].title,title)}</div></div><div class="paper"><h3>${intro}</h3>
 ${pick===3?`<div class="reveal"><p><b>${ok}</b></p><p>${why}</p><small>Reformule la raison à voix haute, puis essaie le sujet long.</small>
 ${group(btn(i===2?'go:finale':'take:'+(i+1),i===2?'Bilan':'Scène suivante','primary','go'),btn('go:essay:'+subject,'Défendre ma lecture','soft','pen'))}</div>`:
 `<div class="choice">${order.map(n=>`<button data-a="lastChoice:${n}" ${removed.includes(n)?'disabled class="wrong"':''}>${acts[i][n]}</button>`).join('')}</div>
 ${pick?'<p role="status">Coupez ! '+['Chimène doit aussi défendre son honneur.','Qui sait que Néron écoute ?','Célimène aime encore la vie du salon.'][i]+'</p>':''}`}</div>`
};
actions.lastChoice=n=>{if(take.pick===3)return;take.pick=+n;if(+n===3){db.done['final'+take.i]=1;save()}else take.removed.push(+n);render(scrollY)};
