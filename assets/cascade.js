// Une étoile est attachée à la verrière. Les lanternes, elles, tombent.
// Chaque ligne décrit une constellation du parcours sur un damier 6 x 6.
const constellations=[
 ['La Petite Ourse',7,8,14,21],
 ['La flèche',8,13,14,15,20,26],
 ['Le pont',6,11,13,16,20,21,24],
 ['Le diadème',6,11,14,15,19,22,26,27],
 ['Le miroir',2,3,7,10,13,16,20,21,26],
 ['L’éventail',0,2,5,7,10,14,15,20,21,26],
 ['Le sablier',1,2,3,4,8,9,20,21,25,26,27,28],
 ['La comète',0,7,14,15,20,21,22,26,27,28,35],
 ['Le soleil',2,4,7,9,12,14,15,17,20,21,25,28,32],
 ['La spirale',7,8,9,10,16,22,28,27,26,25,19,13,15],
 ['Le temple',2,3,7,10,12,13,14,15,16,17,19,22,25,28],
 ['Le vitrail',2,7,9,12,14,16,19,21,23,26,28,33,8,27],
 ['Les losanges',1,6,8,13,4,9,11,16,19,24,26,31,22,27,29,34],
 ['Les deux places',0,1,2,3,4,5,6,8,9,11,12,14,15,17,18,19,20,21,22,23]
];
const lampNames=['soleil','goutte','feuille','rubis','lune'];
const lampShapes=[
 '<circle cx="20" cy="20" r="9"/><path d="M20 3v4m0 26v4M3 20h4m26 0h4M8 8l3 3m18 18 3 3M8 32l3-3m18-18 3-3" stroke="currentColor" stroke-width="3"/>',
 '<path d="M20 3Q8 18 8 24a12 12 0 0 0 24 0Q32 18 20 3Z"/>',
 '<path d="M6 31Q1 8 34 5Q36 35 11 34L27 12Z"/>',
 '<path d="M20 2 35 19 20 38 5 19Z"/>',
 '<path d="M29 5A16 16 0 1 0 35 28A15 15 0 0 1 29 5"/>'
];
const remaining=m=>m.ice.reduce((a,b)=>a+b,0);
function cluster(a,i){
 const path=[i],seen=new Set(path);
 for(const x of path)for(const j of [x-6,x+6,x+1,x-1])if(j>=0&&j<36&&near(x,j)&&a[x]===a[j]&&!seen.has(j)){seen.add(j);path.push(j)}
 return path
}
function keepPairs(m){
 if(!m.a.some((v,i)=>cluster(m.a,i).length>=2)){
  const i=m.ice.findIndex(x=>x);if(i<0)return;
  m.a[i%6===5?i-1:i+1]=m.a[i]
 }
}
function makeLights(t){
 const [title,...places]=constellations[t],ice=range(36).map(()=>0),colors=t<2?3:t<10?4:5;
 for(const [j,id] of places.entries())ice[id]=t>=6&&j%(t>=12?2:4)===0?2:1;
 const free=stages(t).slice(0,3).filter(l=>rating(l.id)===3).length>=2;
 const m={a:range(36).map(()=>Math.floor(Math.random()*colors)),colors,title,ice,moves:0,fuel:2,solved:0,required:tier(t)+1,rays:free?1:0,chain:0,max:0,asks:0,deck:[],retry:[],info:t===0?'Commence par les soleils, en haut à gauche.':'Vise les étoiles dorées sur les lanternes.'};
 if(!t)Object.assign(m.a,{0:0,1:0,7:0,8:0,2:2,6:1,9:1,13:2,14:1});
 keepPairs(m);m.goal=remaining(m);m.par=Math.ceil(m.goal*.78)+2;return m
}
function splash(m,i,ray=false){
 const group=cluster(m.a,i),hit=new Set(ray?[i]:group);
 if(ray||group.length>=5)for(const j of range(36))if(Math.floor(j/6)===Math.floor(i/6)||j%6===i%6)hit.add(j);
 if(!ray&&group.length>=8)for(const j of range(36))if(m.a[j]===m.a[i])hit.add(j);
 return {hit,group}
}
function endCascade(r,l){
 const a=lightState(),m=r.layout;
 a.best[l.t]=Math.min(a.best[l.t]||Infinity,m.moves);
 if(m.moves>m.par)r.extra=1;
 markWin()
}
actions.lightRay=()=>{
 const m=sim().layout;if(!m.rays)return;m.ray=!m.ray;
 m.info=m.ray?'Touche une case pour éclairer sa ligne et sa colonne.':'Rayon rangé.';updateNight()
};
actions.refuel=()=>{
 const r=sim(),m=r.layout,t=levelNow().t;
 if(m.msg||m.deck.length)return;
 if(m.retry.length&&m.last!==m.retry[0]){m.last=m.retry.shift();m.deck.push({id:m.last,mode:'base'})}
 else m.deck.push(nextFuel(m,t));
 m.ray=false;m.fall=null;updateNight(0)
};
actions.glow=i=>{
 const r=sim(),l=levelNow(),m=r.layout;i=+i;
 if(m.deck.length||m.msg||!remaining(m)||i<0||i>35)return;
 if(!m.fuel&&!m.ray)return actions.refuel();
 const ray=m.ray,{group,hit}=splash(m,i,ray);
 if(!ray&&group.length<2){m.info='Lanterne isolée. Cherche deux symboles identiques qui se touchent.';m.fall=null;return updateNight()}
 if(ray){m.rays--;m.ray=false}else m.fuel--;
 m.moves++;const before=remaining(m);m.fall={};
 for(const j of hit)if(m.ice[j])m.ice[j]--;
 // Tasser chaque colonne puis créer de nouvelles lanternes en hauteur.
 for(let x=0;x<6;x++){
  let dst=30+x;
  for(let j=30+x;j>=0;j-=6)if(!hit.has(j)){
   if(dst!==j){m.a[dst]=m.a[j];m.fall[dst]=(dst-j)/6}
   dst-=6
  }
  const n=Math.floor(dst/6)+1;
  for(;dst>=0;dst-=6){m.a[dst]=Math.floor(Math.random()*m.colors);m.fall[dst]=n}
 }
 keepPairs(m);
 const delta=before-remaining(m);
 m.info=(ray?'Rayon ! ':group.length>=8?'Supernova ! ':group.length>=5?'Éclair ! ':'')+(delta?'+'+delta+' éclat'+(delta>1?'s':'')+' · ':'')+hit.size+' lanternes';
 if(!m.fuel&&!m.rays&&remaining(m))m.info+=' · Recharge en répondant.';
 punch(delta?'win':'ok');
 if(!remaining(m)&&m.solved>=m.required)return endCascade(r,l);
 updateNight()
};
engine.cascade=(r,l)=>{
 if(!r.layout){r.layout=makeLights(l.t);save()}
 const m=r.layout,need=remaining(m);
 if(m.msg)return lightResult(m,false);
 if(m.deck.length)return intro('Rallume la verrière','Réponds de mémoire. Deux bonnes réponses de suite te donnent un rayon.')+lightPrompt(m,l.t,false);
 const ready=m.solved>=m.required;
 const top=`<div class="puzzleHead"><b>${m.title}</b><span>★ ${m.goal-need}/${m.goal}</span><span>${ic('keyhole',15)} ${Math.min(m.required,m.solved)}/${m.required}</span></div>`;
 if(!need)return top+`<div class="faceoff">${token(4)}<h2>Les étoiles sont libres !</h2><p>Retrouve encore ${m.required-m.solved} réponse(s) sans le souffleur pour allumer le ciel.</p>${btn('refuel','Derniers verrous','cta','lamp')}</div>`;
 return top+`<p class="lampBrief">Touche au moins deux lanternes identiques côte à côte pour briser les étoiles. ${l.t>=6?'Les doubles étoiles ont deux couches. ':''}5 ensemble déclenchent un rayon !</p>
 <div class="glassGrid ${m.ray?'aim':''}">${m.a.map((v,i)=>`<button data-a="glow:${i}" class="bulb b${v} ${m.ice[i]?'iced':''}" aria-label="${lampNames[v]} · ${m.ice[i]} éclat(s), ligne ${Math.floor(i/6)+1}, colonne ${i%6+1}"><span ${m.fall?.[i]?`class="falling" style="--lift:${-100*m.fall[i]}%"`:''}><svg viewBox="0 0 40 40" fill="currentColor">${lampShapes[v]}</svg></span>${m.ice[i]?`<i>${'★'.repeat(m.ice[i])}</i>`:''}</button>`).join('')}</div>
 <div class="spark" role="status">${m.info}</div>
 <div class="lampActions"><button data-a="refuel" class="cta">${ic('lamp')} ${m.fuel?'Recharger · '+m.fuel+' coup'+(m.fuel>1?'s':''):'Recharger'}</button><button class="glass" data-a="lightRay" ${m.rays?'':'disabled'}>${m.ray?'Annuler':'Rayon ×'+m.rays}</button></div>
 <div class="lampNotes"><span>${m.moves} / ${m.par} coups pour l’or</span><span>${ready?'Verrous ouverts':(m.required-m.solved)+' rappel(s) sans aide'}</span></div>
 ${disclosure('Règles et pouvoirs',`<p>Fais disparaître des groupes reliés horizontalement ou verticalement. Les lanternes tombent, les étoiles restent sur leurs cases. Élimine toutes les étoiles et ouvre les verrous en répondant sans indice.</p><p>Un groupe de 5 libère la ligne et la colonne touchées. À 8, il emporte aussi toute sa couleur. Un rayon permet de toucher une lanterne même isolée.</p><p>Une recharge réussie donne ${l.t<6?3:2} coups, ou un seul avec le souffleur. Deux réponses sans aide à la suite donnent un rayon. Deux victoires à trois étoiles dans les trois missions précédentes en offrent un au départ.</p><p>Pour les trois étoiles, finis sans faute, sans aide et en ${m.par} coups maximum. Au-delà, tu peux toujours gagner.</p>`)}`
};
