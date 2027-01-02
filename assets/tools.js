const music=$('#sound');music.volume=.21;
if(window.media){document.documentElement.style.setProperty('--hall','url("'+media.hall+'")');music.src=media.song}
actions.music=async()=>{pauseVinyl();if(!music.paused)music.pause();else try{await music.play()}catch{toast('Lecture musicale indisponible sur cet appareil.')}nav()};
function stopVoice(){if(window.Salle)Salle.silence();else window.speechSynthesis?.cancel();speechActive=false;music.volume=.21}
window.lectureFinie=()=>{speechActive=false;music.volume=.21};
actions.stop=stopVoice;
actions.speak=(what,id,j)=>{pauseVinyl();
 if(speechActive){stopVoice();toast('Lecture arrêtée.');return}
 let c=byID[id],f=films[id],text='';
 switch(what){
 case 'episode':text=[f.title,f.pitch,...shuffle(f.cards).slice(0,3).map(k=>k.q+' … '+k.a+'. '+k.why)].join(' ');break;
 case 'book':text=books[id][j][1];break;
 case 'pitch':text=f.pitch;break;
 case 'question':text=c.q+(page==='session'&&db.active&&nowItem()?.id===id&&nowItem().mode==='fake'?' Je dirais '+nowItem().claim+'. Tu valides ?':'');break;
 case 'essay':text=subjects[id].q;break;
 case 'follow':text=subjects[id].follow;break;
 default:text=[c.a,c.who,c.why].filter(Boolean).join('. ');
 }
 music.volume=.035;speechActive=true;
 if(window.Salle){Salle.parler(text);toast('Lecture en français · touche à nouveau pour arrêter.')}
 else if(window.speechSynthesis){let u=new SpeechSynthesisUtterance(text);u.lang='fr-FR';u.rate=.94;u.onend=lectureFinie;u.onerror=()=>{lectureFinie();toast('Voix française indisponible.')};speechSynthesis.speak(u)}
 else {lectureFinie();toast('Voix française indisponible.')}
};
document.addEventListener('visibilitychange',()=>{if(document.hidden){pauseVinyl();stopVoice();music.pause();nav();save()}});
pages.stats=()=>{
 const n=cards.filter(seen).length,ind=cards.filter(c=>level(c)>=2).length,xx=extracts.filter(seen).length;
 return heading('Mon carnet de bord','Mes progrès','Un repère revient après quelques minutes, puis à distance. Chaque tentative te montre quoi revoir.')+
 lightsStats()+passStrip()+`<div class="numbers">${[[n+'/143','repères vus'],[xx+'/50','extraits vus'],[Object.keys(db.done).filter(k=>k[0]==='s').length+'/32','sujets travaillés'],[db.days[today()]||0,'réponses du jour']].map(([n,t])=>`<div><b>${n}</b>${t}</div>`).join('')}</div>
 <div class="tiles">${block('start:due','undo','À reprendre',allItems.filter(c=>due(c)||seen(c)&&!level(c)).length+' rappels et hésitations')+block('start:fav','star','Mes favoris',Object.keys(db.marks).length+' cartes ou extraits')}</div>
 ${section('Les 14 chapitres')}
 <div class="paper">${films.map(f=>`<button class="meter" data-a="go:topic:${f.id}">${img(f.id)}<div><b>${f.title}</b>${bar(progress(f),f.cards.length)}<small>${progress(f)} / ${f.cards.length} vus &nbsp;·&nbsp; ${f.cards.filter(c=>level(c)>=2).length} consolidés</small></div>${ic('next')}</button>`).join('')}</div>
 <p>${ind} repères consolidés. Le compteur progresse après plusieurs passages espacés. Pense à t’exercer aussi sans choix de réponse.</p>
 ${section('Cap sur le 5 janvier')}
 ${[['Découverte','Fais le tour des quatorze thèmes et repère les textes que tu n’as pas encore lus.'],['1ᵉʳ janvier','Baroque, classicisme, contexte, grâce et liberté. Lis Pascal et le passage de la résurrection.'],['2 janvier','Reconstitue les cinq pièces, reprends les scènes inconnues et développe une réponse.'],['3 janvier','Les neuf fables, la commedia et les querelles. Fais un essai à l’oral et une simulation écrite.'],['4 janvier','Refais les passages difficiles, puis une copie chronométrée si tu as le temps. Préserve une vraie pause.'],['5 janvier','Quelques repères familiers, deux exemples précis et du temps pour toi.']].map(([d,m],i)=>disclosure(d+(db.done['day'+i]?' ✓':''),`<p>${m}</p>`+btn('plan:'+i,db.done['day'+i]?'Rouvrir':'Étape terminée','soft','check'))).join('')}
 ${section('Mes brouillons')+subjects.filter(s=>Object.keys(db.draft).some(k=>k===s.id||k.startsWith(s.id+'p')||k===s.id+'fix')).map(s=>block('go:essay:'+s.id.slice(1)+':1','pen',s.q,'Reprendre')).join('')+btn('go:options','Sauvegarde et réglages','soft','settings')}`;
};
actions.plan=i=>{db.done['day'+i]=!db.done['day'+i];redraw()};
const letters=[
 ['Premiers pas','Choisis une œuvre, ferme ta fiche et raconte le début de l’intrigue en trois phrases.'],
 ['Une scène en tête','Essaie de nommer un personnage, son objectif, son obstacle et le moment où tout change.'],
 ['Réviser à deux','Distribuez les rôles et rejouez un bref échange de mémoire. Comparez vos mots aux répliques de la pièce.'],
 ['Avant de rendre la copie','Relis les consignes, les noms propres et les accords. Vérifie que chaque exemple sert ton argument.']
];
pages.letters=()=>`<div class="letterhero"><div class="over">En coulisses</div><h1>Cabine de projection</h1><p>Conseils et notes personnelles.</p></div>`+
 section('Méthodes de révision')+letters.map(([a,b],i)=>disclosure(a,`<p class="lead">${b}</p>`,!i)).join('')+
 section('Tes souvenirs')+db.letters.map((l,i)=>`<article class="paper"><div class="over">${esc(l.name)}</div><p class="preserve">${esc(l.body)}</p>${l.audio?`<audio controls preload="none" src="${esc(l.audio)}"></audio>`:''}${btn('removeLetter:'+i,'Supprimer ce souvenir','link')}</article>`).join('')+
 disclosure('Ajouter un mot ou un vocal',`<p>Garde ici un message reçu. Seule cette tablette le conserve. Les vocaux ne figurent pas dans l’export de progression.</p><input id="letterTitle" placeholder="Titre" maxlength="60" aria-label="Titre du souvenir">${field('letter','Ton message…',3)}
 <label>Enregistrement court · 1 Mo maximum<input type="file" id="voicefile" accept="audio/*"></label>${btn('addLetter','Conserver ici','primary','heart')}`);
actions.addLetter=async()=>{
 let name=$('#letterTitle').value.trim()||'Un mot pour toi',body=$('textarea[data-note="letter"]').value.trim(),file=$('#voicefile').files[0];
 if(!body&&!file)return toast('Ajoute un mot ou un fichier audio.');
 if(file&&(file.size>1048576||!file.type.startsWith('audio/')))return toast('Choisis un fichier audio de moins de 1 Mo.');
 let audio='';
 if(file){try{audio=await new Promise((ok,fail)=>{let r=new FileReader();r.onload=()=>ok(r.result);r.onerror=fail;r.readAsDataURL(file)})}catch{return toast('Impossible de lire ce fichier.')}}
 db.letters.push({name,body,audio});db.draft.letter='';save();
 if(!storageOK){db.letters.pop();db.draft.letter=body;save();toast('Mémoire pleine. Essaie un vocal plus court.');return}render()
};
actions.removeLetter=i=>{if(confirm('Supprimer ce souvenir de la tablette ?')){db.letters.splice(i,1);redraw()}};
pages.options=()=>heading('Cabine technique','Réglages')+
 `<div class="paper"><h3>Taille du texte</h3>${pills(['Petit','Normal','Grand','Très grand'],[.94,1,1.14,1.26].indexOf(db.scale),'scale')}
 <h3>Sauvegarde sur la tablette</h3><p>Tes bobines, cartes, réponses, simulations et brouillons sont enregistrés automatiquement ici. Exporte une copie avant de changer d’appareil ou de désinstaller. Les souvenirs et les manches en cours sont exclus du transfert. Les missions terminées sont conservées.</p>
 ${group(btn('exportDB','Exporter','primary','save'),btn('importDB','Restaurer','soft','undo'))}
 <input hidden type="file" id="importfile" accept=".json,application/json">
 <p class="source">Aucun compte. Aucun suivi. La voix française utilise le moteur de synthèse de l’appareil avec une voix locale si disponible. La musique est facultative et s’arrête quand tu changes d’application.</p></div>
 ${section('Le programme')}
 ${disclosure('Ce qui est attendu',`<p>La fiche des lectures 2026 mentionne une reconnaissance, une traduction et une analyse au début d’un oral, puis des questions sur les courants, le théâtre et les querelles. L’épreuve annoncée pour le 5 janvier dure 1 h 30. Vérifie auprès de l’équipe enseignante la forme de cette épreuve et la langue de traduction. Les simulations ne prédisent pas le sujet.</p>`)}
 ${disclosure('Sources et éditions',`<p>Fiche des lectures 2026 et onze présentations du cours de littérature française du XVIIᵉ siècle. Les résumés, exercices et traductions pédagogiques sont originaux. Les lectures de Mauron, Goldmann et Barthes sont des interprétations étudiées dans le cours.</p><p>Pièces · Théâtre Classique, Paul Fièvre et contributeurs. Transcriptions des corps de pièces, sans appareil critique, mises en forme et extraits sous CC BY-NC-SA. Les leçons et la numérotation peuvent varier avec l’édition. Pour Ériphile, la préface de Racine donne Hélène et Thésée, contrairement à la diapositive 5.</p><p>La Fontaine et Pascal · Wikisource, éditions Bernardin-Béchet (1874) et Desprez (1670). D’Aubigné · Samizdat, Les Tragiques, p. 253 à 285. Les graphies anciennes sont conservées. Voir le fichier SOURCES.md pour les références complètes.</p>`)}
 ${disclosure('Générique',`<p>Un cinéma pour réviser la littérature. Illustrations originales créées avec ImageGen, musique instrumentale avec Sound. Polices Fraunces et DM Sans sous SIL Open Font License.</p><p>Chansons de révision réalisées avec Suno. Version 4.0 · L’Orangerie 2712</p>`)}`;
actions.exportDB=()=>{
 const state={...db,runs:{},letters:[],draft:{...db.draft,letter:''}};
 const raw=JSON.stringify(state);
 if(window.Salle){Salle.exporter(raw);return}
 let url=URL.createObjectURL(new Blob([raw],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='Orangerie-'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
};
actions.importDB=()=>{
 let input=$('#importfile');input.onchange=async()=>{
 try{
 const file=input.files[0];if(!file)return;if(file.size>3000000)throw Error();
 const v=JSON.parse(await file.text());
 if(v.version!==1||!v.memo||!v.draft||Object.keys(v.memo).some(k=>!Object.prototype.hasOwnProperty.call(byID,k)))throw Error();
 // Ne réimporter que les champs attendus. Les séances sont reconstruites depuis les références internes.
 let out=empty();out.letters=db.letters;
 for(let [k,d] of Object.entries(v.memo))if(d&&[0,1,2,3,4].includes(d.lv)&&Number.isFinite(d.due))out.memo[k]={lv:d.lv,due:d.due,last:+d.last||0,log:+d.log||0,correct:+d.correct||0,free:d.free?1:0,missed:d.missed?1:0,returned:d.returned?1:0};
 for(let [k,d] of Object.entries(v.draft))if(/^(s[0-9]+(p[0-3]|fix)?|test[0-9]+|copy[0-5]q[0-9]+)$/.test(k)&&typeof d==='string')out.draft[k]=d;
 for(let k of Object.keys(v.marks||{}))if(byID[k])out.marks[k]=true;
 for(let [k,d] of Object.entries(v.days||{}))if(/^\d{4}-\d\d-\d\d$/.test(k)&&Number.isInteger(d))out.days[k]=d;
 for(let k of Object.keys(v.done||{}))if(/^(g|s|o|day|m)[0-9]+$/.test(k)&&v.done[k])out.done[k]=1;
 for(let [k,a] of Object.entries(v.notebook||{}))if(/^(test|copy[0-5]|s[0-9]+)$/.test(k)&&Array.isArray(a))out.notebook[k]=a.map((v,i)=>Number.isInteger(v)&&v>=0&&v<=grid[i]?.[1]?v:null);
 for(let [k,d] of Object.entries(v.read||{}))if(/^[0-7]$/.test(k)&&Number.isInteger(d)&&books[k][d])out.read[k]=d;
 const m=v.practice;if(m&&Number.isInteger(+m.i)&&mocks[+m.i]&&Number.isFinite(m.deadline))out.practice={i:+m.i,finished:!!m.finished,deadline:m.deadline};
 restoreFestival(v,out);restoreNight(v,out);
 if(confirm('Remplacer la progression par cette copie ? Les souvenirs restent ici. Les jeux et la séance de cartes en cours redémarreront.')){let prev=db;db=out;save();if(!storageOK){db=prev;return}root('stats');toast('Progression restaurée.')}
 }catch{toast('Sauvegarde illisible ou incompatible.')}finally{input.value=''}
 };input.click();
};
render();
