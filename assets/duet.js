// Deux mots interdits choisis pour chaque carte, dans l’ordre des œuvres.
const taboo=[
 'gifle joue|père honneur|Chimène duel|Rodrigue père|princesse rang|duel rival|Maures combat|roi Castille|genre dénouement|règles polémique|haine moins|auteur dramaturge',
 'épouse Albe|sœur malédiction|fiancé Albe|père mourir|ruse courir|accusation amoureux|roi grâce|intrigue principale|violence public|Rome sœur',
 'mère pouvoir|frère poison|Néron Vestales|conseiller vertu|trahison poison|empereur monstre|repas poison|historien Rome|tragique Dieu|regard pouvoir|psychanalyse inconscient|artifice simplicité',
 'père roi|fille sacrifice|héros fiancé|mère colère|victime rivale|oracle prêtre|crédible public|violence scène|source grecque|création jardins|inconscient psychanalyse|regard désir|Dieu tragique',
 'sincérité société|ami politesse|salon coquette|sonnet poète|prude jalousie|cousine Philinte|marquis lettres|justice tribunal|fuite monde|société satire',
 'hiver chanter|fromage flatterie|odeur palais|cire feu|chevaux carrosse|repas bruit|fromage ermite|coquille voyage|mer mensonge',
 'philosophe mathématicien|Mémorial conversion|jésuites lettres|défense religion|publication fragments|Dieu gagner|habitude croire|fragile nature|grandeur misère|jeu partage',
 'protestant poète|blessure bataille|poème guerres|dernier livre|morts corps|répétition lieux|rêve dormir|opposition contraste|combat héroïque|vision poète',
 'Nantes religion|Église ordre|ordre privilèges|peuple ordre|Richelieu roi|ministre cardinal|Soleil Versailles|artistes protection|Riquet eau',
 'bijou portugais|mouvement changement|transformation forme|miroir théâtre|opposition contraste|liste abondance|comique noble|Espagne poésie|Corneille théâtre',
 'jour heures|espace décor|intrigue principale|crédible possible|public choquer|raconter violence|passions purification|modèle Anciens|poétique règles',
 'jésuites ordre|éducation programme|liberté refuser|salut volonté|Augustinus évêque|abbaye jansénisme|volonté honneur|passion fatalité|tragédie Phèdre|Bible Saint-Cyr',
 'métier acteurs|pièces troupe|improvisation canevas|chef troupe|gag geste|personnages masques|marchand Venise|valet losanges|servante amoureuse|médecin Bologne|Italie emprunts',
 'langue Richelieu|Cid débats|Bible mythologie|Modernes contes|digression Modernes|Antiquité modèles|avenir jugement|sciences connaissances|modèles copier'
].map(line=>line.split('|').map(s=>s.split(' ')));
const duoButton=()=>`<button class="partner" data-a="root:duet">${token(7)}<span><b>À mots couverts</b><small>À deux · Cinq secrets à faire deviner</small></span>${ic('play')}</button>`;
function secretWords(c){return taboo[c.t][+c.id.split('-')[1]]}
actions.newDuo=()=>{
 const order=db.duoSeen||[],ids=[],answers=new Set();
 const pool=shuffle(cards).sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id));
 for(const c of pool)if(!answers.has(normalize(c.a))){
  answers.add(normalize(c.a));ids.push(c.id);if(ids.length===5)break
 }
 db.duo={ids,result:[]};updateNight(0)
};
actions.duoPoint=n=>{
 const d=db.duo,id=d?.ids[d.result.length];if(!id)return;
 db.duoSeen=[...(db.duoSeen||[]).filter(s=>s!==id),id];
 d.result.push(+n);
 if(d.result.length===5)db.duoBest=Math.max(db.duoBest||0,d.result.filter(Boolean).length);
 punch(+n?'ok':'bad');updateNight(0)
};
pages.duet=()=>{
 const d=db.duo,title=nightTitle('À mots couverts','En duo · Record '+(db.duoBest||0)+' / 5');
 if(!d)return title+`<div class="stolen duocard">${token(7)}<h2>Un écran pour deux</h2><p>En appel ou côte à côte, garde l’écran secret. Fais deviner cinq noms ou idées en français, sans prononcer la réponse ni les deux mots barrés.</p><p>Un mot interdit ? Passe la carte. À la fin, relisez vos indices et échangez les rôles si vous voulez.</p>${btn('newDuo','Voir mon premier secret','cta','play')}</div>`;
 const i=d.result.length,c=byID[d.ids[i]],count=d.result.filter(Boolean).length;
 if(!c)return title+`<div class="haul">${token(count===5?1:0)}<h1>${count} / 5 · ${count===5?'Sans faute !':'Fin de la manche'}</h1>${group(btn('newDuo','Autres secrets','cta','play'),btn('root:lobby','Arcade','glass','film'))}</div><div class="stolen"><b>Le mot de la fin</b>${d.ids.map((id,j)=>`<p>${d.result[j]?'★':'↻'} <b>${esc(byID[id].a)}</b> · ${esc(byID[id].why)}</p>`).join('')}</div>`;
 return title+`<div class="stolen duocard"><div class="over">Secret ${i+1} / 5 · ${count} ★</div>${img(c.t)}<h2>${esc(c.a)}</h2><p>Fais deviner sans dire ces mots</p><div class="silentWords">${secretWords(c).map(s=>`<span>${s}</span>`).join('')}</div><p>${films[c.t].title} · Explique avec tes mots.</p>${group(btn('duoPoint:1','Trouvé !','cta','check'),btn('duoPoint:0','Je passe','soft','next'))}</div>`+disclosure('Besoin d’une piste ?',`<p>${esc(c.why)}</p>`)
};
