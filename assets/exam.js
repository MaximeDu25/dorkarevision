const mocks=[
['Épreuve mixte',90,'10 min de repères, 20 min d’extrait, 2 × 25 min de rédaction, 10 min de relecture.',['10-4','11-3','13-3','12-4','x15','s0','s19']],
['Deux questions longues',90,'10 min de plans, deux réponses de 35 min, 10 min de relecture.',['s26','s29']],
['Oral avec passage',20,'Prépare le texte pendant 5 min. Parle 7 min de l’extrait, puis 8 min du cours.',['x4','s23']],
['Oral surprise',15,'5 min pour l’extrait, 5 min pour développer et 5 min de relances.',['x35','s14']],
['Écrit court',45,'5 min de définitions, 15 min de commentaire, 20 min de rédaction et 5 min de relecture.',['9-3','8-6','x44','s17']],
['Textes croisés',60,'Deux analyses de 15 min et deux développements de 15 min.',['x12','x21','s11','s24']]
];
const getSubject=id=>subjects[+id.slice(1)];
function model(s){
 return `<p><b>Réponse possible.</b> ${s.thesis}</p>`+
 s.pair.map((c,i)=>`<div class="proof"><div class="over">${i?'Deuxième':'Première'} preuve · ${films[c.t].title}</div><h3>${c.a}</h3><p>${c.why}</p><small>${films[c.t].src}</small></div>`).join('')+
 `<p><b>Interprétation et nuance.</b> ${s.link}</p><div class="callout"><b>Relance du jury</b><p>${s.follow}</p></div>`;
}
const grid=[['Connaissances exactes',6,'Les noms, notions et faits sont justes.'],['Réponse au sujet',4,'Je défends une idée qui répond au verbe de la consigne.'],['Preuves',4,'Deux exemples situés et interprétés.'],['Organisation',3,'Je relie mes arguments et je conclus.'],['Français',3,'Phrases claires, vocabulaire littéraire et accords relus.']];
function rubric(id){
 let a=db.notebook[id]||[];
 return `<div class="rating"><h3>Mon autoévaluation</h3><p>Barème indicatif. Compare toi-même ta réponse aux pistes proposées. D’autres lectures argumentées sont possibles.</p>${grid.map(([t,max,d],i)=>`<label><span><b>${t}</b><small>${d}</small></span><select data-rubric="${id}" data-i="${i}" aria-label="${t}"><option value="">—</option>${Array.from({length:max+1},(_,v)=>`<option value="${v}" ${a[i]===v?'selected':''}>${v} / ${max}</option>`).join('')}</select></label>`).join('')}<h3 id="total${id}">${score(a)}</h3></div>`;
}
function score(a){return a.filter(v=>Number.isInteger(v)).length===5?`Mon estimation · ${a.reduce((p,v)=>p+v,0)} / 20`:'Complète les cinq critères.'}
document.addEventListener('change',e=>{
 const {rubric:id,i}=e.target.dataset;
 if(id){const a=db.notebook[id]||=[];a[i]=e.target.value===''?null:+e.target.value;$('#total'+id).textContent=score(a);save()}
 if(e.target.id==='filter'){filter=e.target.value;render(scrollY)}
});
let filter='all';
function subjectList(){return subjects.map((s,i)=>[s,i]).filter(([s])=>filter==='all'||s.pair.some(c=>c.t==filter)).map(([s,i])=>block('go:essay:'+i,db.done[s.id]?'check':'pen',s.q,(db.done[s.id]?'Travaillé · ':db.draft[s.id]?'Brouillon · ':'')+[...new Set(s.pair.map(c=>films[c.t].title))].join(' × '))).join('')}
pages.studio=()=>heading('La grande première','Préparer l’examen','Le format du 5 janvier reste à confirmer. Teste les deux formats et garde du temps pour les passages à expliquer.')+
 (db.practice?block('go:mock','clock',db.practice.finished?'Retrouver ma copie corrigée':'Reprendre ma simulation',mocks[db.practice.i][0]):'')+
 `<div class="tiles">${block('go:simulations','clock','Examens blancs','6 parcours · de 15 à 90 min')+block('start:x','search','Reconnaître un passage','50 extraits avec traduction et analyse')+block('go:essay:'+Math.floor(Math.random()*subjects.length),'mic','Un sujet au hasard','Réponds en français, à voix haute.')+block('go:method','lamp','En cas de blocage','Méthode et formulations utiles')}</div>`+
 section('Les 32 sujets longs')+
 `<select id="filter" aria-label="Filtrer les sujets"><option value="all">Tous les thèmes</option>${films.map(f=>`<option value="${f.id}" ${filter==f.id?'selected':''}>${f.title}</option>`).join('')}</select>`+subjectList();
pages.method=()=>heading('Boîte à outils','Si les mots te manquent')+
 `<div class="paper prose"><h2>Un passage inconnu</h2><p>Repère le genre et deux indices avant de nommer l’œuvre. Identifie la voix et le destinataire. Que vient-il de se passer ? Que change cette parole ?</p>
 <p>Pour traduire, trouve d’abord le sujet, le verbe, les négations et les pronoms. Rétablis l’ordre de la phrase. Reformule le sens, puis vérifie la nuance dans la langue demandée. La version hongroise proposée est une aide.</p>
 <p>Relève un détail précis. Nomme le procédé, explique son effet et rattache-le au conflit ou au courant.</p>
 <h2>Une question longue</h2><p>Souligne le verbe de la question. Pour « comparer », choisis un critère commun et fais dialoguer les deux textes. Pour « discuter », examine aussi une limite. Pour « montrer », annonce ce que tu vas établir.</p>
 <p>Au brouillon, dessine trois colonnes. Une idée, une preuve, un effet. Remplis deux lignes. Rédige une phrase qui répond directement au sujet, développe tes lignes et finis en revenant à la question.</p>
 <h3>Amorces en français</h3><p>« Ce passage se situe au moment où… »<br>« Le personnage s’adresse à…, mais le spectateur sait que… »<br>« Le contraste entre… et… fait ressortir… »<br>« On retrouve cette tension dans…, avec une différence… »<br>« Cette lecture doit toutefois être nuancée, car… »<br>« Ce qui est en jeu, c’est donc… »</p>
 <h3>Un peu de vocabulaire</h3>${[['bienséance','illendőség'],['vraisemblance','valószerűség'],['dénouement','végkifejlet'],['aveu','vallomás'],['honneur','becsület'],['devoir','kötelesség'],['grâce divine','isteni kegyelem'],['libre arbitre','szabad akarat'],['passion','szenvedély'],['enjeu','tét'],['flatterie','hízelgés'],['raison d’État','államérdek'],['hymen','házasság'],['amant, amante','szerelmes, udvarló'],['ressentiment','sérelem, neheztelés'],['châtiment','büntetés'],['feindre','színlelni'],['mettre en évidence','kiemelni, rámutatni']].map(([a,b])=>`<div class="gloss"><b>${a}</b><span lang="hu">${b}</span></div>`).join('')}</div>`;
function field(id,placeholder,rows=3){
 return `<textarea aria-label="${esc(placeholder)}" data-note="${id}" rows="${rows}" placeholder="${esc(placeholder)}">${esc(db.draft[id])}</textarea>`;
}
function countWords(s){return (s||'').trim().match(/\S+/g)?.length||0}
document.addEventListener('input',e=>{
 const id=e.target.dataset.note;
 if(e.target.id==='attempt'&&db.active){nowItem().text=e.target.value;save()}
 if(id){db.draft[id]=e.target.value;let w=$('#wc'+id);if(w)w.textContent=countWords(e.target.value)+' mots · brouillon local';save()}
});
pages.essay=(i,phase='0')=>{
 const s=subjects[i],id=s.id,mode=+phase;
 return `<div class="over">Sujet ${+i+1} sur 32</div><h2>${s.q}</h2>${group(btn('speak:essay:'+i,'Écouter','link','sound'),btn('go:method','Méthode et vocabulaire','link','lamp'))}
 ${pills(['1. Plan','2. Réponse','3. Corrigé'],mode,'phase')}
 <div class="paper">${mode===0?`<h3>Le menu de ta réponse</h3><p>Quelques mots suffisent. Ferme les yeux et essaie de retrouver deux scènes.</p>
 ${['Mon idée principale','Premier exemple et son effet','Deuxième exemple et son effet','Ma nuance ou ma conclusion'].map((l,j)=>`<label class="stack">${l}${field(id+'p'+j,['Je pense que…','Dans cette scène…','En comparaison…','Cependant…'][j],2)}</label>`).join('')}
 ${disclosure('Besoin d’un indice ?',s.pair.map(c=>`<p>${films[c.t].title} · ${c.q}</p>`).join(''))}
 ${btn('phase:1','Passer à la réponse','primary','go')}`:mode===1?`<h3>À toi de défendre ton idée</h3><p>Écris ta réponse ou entraîne-toi à voix haute. Le micro du clavier peut servir pour la dictée si ta tablette le permet.</p>
 ${disclosure('Voir mon plan',[0,1,2,3].map(j=>`<p>${esc(db.draft[id+'p'+j]||'—')}</p>`).join(''))}
 ${field(id,'Ta réponse en français…',10)}<small id="wc${id}">${countWords(db.draft[id])} mots · brouillon local</small>
 ${disclosure('Relance pour l’oral',`<p>${s.follow}</p>`+btn('speak:follow:'+i,'Écouter','link','sound'))}
 ${btn('phase:2','Comparer ma réponse','primary','check')}`:`<h3>Une piste de correction</h3>${disclosure('Relire ma réponse',`<p class="preserve">${esc(db.draft[id]||'Réponse orale')}</p>`,!!db.draft[id])}
 ${model(s)}${rubric(id)}${field(id+'fix','La chose à retenir pour demain…',2)}${btn('complete:'+id,'Terminer ce sujet','primary','check')}`}</div>`;
};
actions.phase=v=>{args=[args[0],v];render()};
actions.complete=id=>{if((db.notebook[id]||[]).filter(Number.isInteger).length<5){toast('Évalue les cinq critères pour valider ton sujet.');return}db.done[id]=1;save();filter='all';root('studio');toast('Sujet travaillé. Ton brouillon est conservé.')};
pages.simulations=()=>heading('Temps limité','Examens blancs','Formats d’entraînement imaginés à partir des lectures obligatoires. Les durées incluent la relecture. Une seule simulation en cours à la fois. La dernière copie rendue de chaque format reste disponible.')+
 (db.practice?block('go:mock','undo',db.practice.finished?'Dernière copie':'Reprendre',mocks[db.practice.i][0]):'')+
 mocks.map(([name,time,desc],i)=>`<div class="paper"><div class="over">${time} min ${db.done['m'+i]?' · Déjà tenté':''}</div><h2>${name}</h2><p>${desc}</p>${group(btn('mockStart:'+i,'Commencer','primary','play'),db.done['m'+i]?btn('go:archive:'+i,'Relire ma copie','soft','book'):'')}</div>`).join('');
actions.mockStart=i=>{
 if(db.practice&&!db.practice.finished&&!confirm('Commencer un nouveau sujet ? Le brouillon de la simulation en cours sera remplacé.'))return;
 const [name,time,desc,ids]=mocks[i];db.practice={i,deadline:Date.now()+time*60000,finished:false};
 for(let k of Object.keys(db.draft))if(k.startsWith('test'))delete db.draft[k];
 delete db.notebook.test;save();go('mock')
};
pages.archive=i=>heading('Dernière copie rendue',mocks[i][0],mocks[i][2])+mocks[i][3].map((id,j)=>promptFor(id,j,'copy'+i+'q')).join('')+'<div class="paper">'+rubric('copy'+i)+'</div>';
function promptFor(id,j,archive){
 const c=byID[id],s=id[0]==='s'?getSubject(id):null,x=id[0]==='x';
 return `<section class="paper"><div class="over">Question ${j+1} · ${s?'Développement':x?'Commentaire':'Repère'}</div>
 ${x?`<blockquote>${esc(c.q)}</blockquote>`:''}
 <h3>${s?s.q:x?'Identifie et situe cet extrait. Traduis-le, puis analyse un procédé et son effet.':c.q}</h3>
 ${archive||db.practice.finished?`<p class="preserve">${esc(db.draft[(archive||'test')+j]||'Sans réponse écrite')}</p>`+disclosure('Pistes de correction',s?model(s):explain(c)):field('test'+j,'Réponds ici ou à voix haute…',s?10:x?6:2)}
 </section>`;
}
pages.mock=()=>{
 const m=db.practice;if(!m)return pages.simulations();
 const [title,time,desc,ids]=mocks[m.i];
 return heading(m.finished?'Copie rendue':'Simulation · '+time+' min',title,desc)+
 (m.finished?'':`<p>Le chrono continue si tu quittes cet écran. À zéro, termine quand tu veux. Aucun texte ne sera perdu.</p>`)+ids.map((id,j)=>promptFor(id,j)).join('')+
 (m.finished?`<div class="paper">${rubric('copy'+m.i)+btn('go:simulations','Autres simulations','primary','clock')}</div>`:btn('handin','Terminer et voir les corrigés','primary','check'));
};
actions.handin=()=>{
 const i=db.practice.i,previous=db.done['m'+i];
 if(!confirm(previous?'Rendre cette copie et remplacer celle du même format dans tes archives ?':'Rendre ta copie et passer à la correction ?'))return;
 mocks[i][3].forEach((_,j)=>db.draft['copy'+i+'q'+j]=db.draft['test'+j]||'');
 delete db.notebook['copy'+i];
 db.practice.finished=true;db.done['m'+i]=1;save();render()
};
function tick(){let timer=$('#timer');if(!timer||page!=='mock'||db.practice?.finished||!db.practice)return;let n=Math.max(0,Math.ceil((db.practice.deadline-Date.now())/1000));timer.textContent=n?Math.floor(n/60)+' min '+String(n%60).padStart(2,'0')+' s':'Temps écoulé · termine ta phrase'}
setInterval(tick,1000);
