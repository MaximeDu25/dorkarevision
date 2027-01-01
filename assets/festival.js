// Les acquis sont déduits des réponses enregistrées, sans compteur à incrémenter à l'ouverture.
const grades=[[0,'Figurante'],[15,'Première réplique'],[45,'Jeune espoir'],[100,'Tête d’affiche'],[180,'Scénariste'],[300,'Réalisatrice'],[500,'Prix du jury'],[800,'Étoile du festival']];
const travel=[
 ['Le premier café','À l’aube, la première fournée est prête. Tu as rallumé le projecteur.'],
 ['Séville','Un éventail oublié au balcon. Au dos, deux mots écrits par Chimène. Lesquels imagines-tu ?'],
 ['Rome','À la tombée du jour, les colonnes changent de couleur. Derrière le rideau, quelqu’un écoute.'],
 ['Besançon','Suis la boucle du Doubs. Pour retrouver une scène, relie chaque réplique à un lieu de la promenade.'],
 ['Lyon','Le soleil se couche sur les quais. À la terrasse d’un bouchon, quel personnage inviterais-tu à dîner ?'],
 ['Budapest','Ce soir, le Danube se couvre d’or. Et tout au fond de la salle, deux fauteuils attendent le prochain film.']
];
function festival(){
 const a=allItems.filter(seen), stats=a.map(c=>db.memo[c.id]), n=a.length;
 const count=re=>Object.keys(db.done).filter(k=>db.done[k]&&re.test(k)).length;
 const free=stats.filter(m=>m.free).length,ret=stats.filter(m=>m.returned).length;
 const essays=count(/^s\d+$/), mocks=count(/^m\d+$/),pairs=count(/^pair\d$/), gamesDone=count(/^[go]\d+$/),songs=count(/^disc\d$/);
 const xp=starsTotal()*4+stats.reduce((v,m)=>v+5+Math.min(3,Math.max(0,m.correct))*3+(m.free?5:0)+(m.returned?4:0),0)+essays*35+mocks*60+pairs*18+gamesDone*20+songs*24+count(/^gold\d$/)*8+count(/^final\d$/)*15+(db.done.premiere?30:0);
 const rank=grades.filter(([min])=>min<=xp).length-1, next=grades[rank+1]?.[0];
 const stamps=films.map(f=>progress(f)>=3);
 const route=[
 [n,3,'Travaille trois cartes différentes','start:sprint','Trois plans','book'],
 [pairs,1,'Retrouve les quatre paires d’un casting','go:casting','Le casting','layers'],
 [songs,1,'Termine un blind test chanté','go:juke','Le refrain perdu','music'],
 [free,3,'Retrouve trois réponses sans aide en rappel libre','start:flash','Sans souffleur','mic'],
 [essays,1,'Termine un sujet long avec son autoévaluation','go:studio','La plume','pen'],
 [count(/^final\d$/),3,'Résous les trois scènes de la finale','go:finale','Le grand soir','star']
 ];
 // Un succès peut être obtenu dans n’importe quel ordre.
 const wins=route.map(([v,target])=>v>=target),done=wins.filter(Boolean).length;
 const discs=[n>=3,n>=9||!!songs||!!essays];
 return {n,xp,rank,next,route,wins,done,discs,stamps,free,ret,mocks};
}
function restoreFestival(v,out){
 for(const k of Object.keys(v.done||{}))if(/^(pair[0-5]|disc[01]|gold[01]|final[0-2]|premiere)$/.test(k)&&v.done[k]===1)out.done[k]=1;
 if(Number.isInteger(v.decor)&&travel[v.decor])out.decor=v.decor;
 if(Number.isInteger(v.pin)&&films[v.pin])out.pin=v.pin;
 if(v.best&&typeof v.best==='object'){
  out.best={};for(const [k,n] of Object.entries(v.best))if(/^(pair[0-5]|disc[01])$/.test(k)&&Number.isInteger(n)&&n>=0&&n<=1000)out.best[k]=n;
 }
}
function setScenery(){
 const i=db.decor;
 if(document.documentElement.dataset.decor===String(i??'hall'))return;
 document.documentElement.dataset.decor=String(i??'hall');
 const art=travel[i]?'p'+i:'hall';
 document.documentElement.style.setProperty('--hall','url("'+(window.media?media[art]:'art/'+art+'.webp')+'")');
}
function pin(f){
 return f.stamps[db.pin]?img(db.pin):ic('star',24)
}
function miniMeter(f){
 return bar(f.xp-grades[f.rank][0],(f.next||f.xp)-grades[f.rank][0]||1)
}
function passStrip(){
 const f=festival();
 return `<div class="passStrip">
 <button class="pass" data-a="go:festival"><span class="medal">${pin(f)}</span><span class="passBody"><span class="step"><b>Festival 2712</b><strong>${f.xp} XP</strong></span>${miniMeter(f)}<small>Niv. ${f.rank+1} · ${grades[f.rank][1]} &nbsp; ›</small></span></button>
 <button class="discLink" data-a="go:juke"><i class="record"></i><span><b>Juke-box</b><small>${f.discs[0]?f.discs[1]?'2 vinyles à écouter':'1 vinyle débloqué':(3-f.n)+' carte'+(f.n===2?'':'s')+' avant le 1ᵉʳ vinyle'}</small></span>${ic('next',16)}</button></div>`
}
function scoreRibbon(s){
 let streak=0;for(let i=s.results.length-1;i>=0&&s.results[i][1]===2;i--)streak++;
 const f=festival();
 return `<div class="scoreline"><span>✦ ${f.xp} XP</span><span>${streak>1?'Série de '+streak+' !':f.n<3?'Premier disque · '+f.n+'/3 cartes':f.free+' rappels sans aide'}</span></div>`;
}
function showWinnings(){
 const f=festival(),i=f.wins.indexOf(false);
 return `<div class="paper win"><div class="over">✦ +${db.gain||0} XP · ${grades[f.rank][1]}</div>${miniMeter(f)}
 <p>${f.discs[0]&&!db.done.disc0?'Le soufflet de Séville est sur la platine !':i<0?'Les six décors du festival sont à toi.':'Prochain décor · '+f.route[i][2]+'.'}</p>
 ${group(btn('go:festival','Mes récompenses','soft','ticket'),f.discs[0]?btn('go:juke','Mes vinyles','primary','music'):'')}</div>`
}
function announce(before){
 const f=festival(),points=f.xp-before.xp;
 const win=f.wins.findIndex((v,i)=>v&&!before.wins[i]),disc=f.discs.findIndex((v,i)=>v&&!before.discs[i]),stamp=f.stamps.findIndex((v,i)=>v&&!before.stamps[i]);
 const news=[win>=0?'Décor gagné · '+travel[win][0]:'',disc>=0?'Vinyle débloqué · '+tracks[disc].title:'',stamp>=0?'Affiche gagnée · '+films[stamp].title:'',f.rank>before.rank?'Niveau '+(f.rank+1):''].filter(Boolean);
 if(news.length){
  const sparkle=document.createElement('div');sparkle.className='sparkle';sparkle.setAttribute('aria-hidden','true');
  sparkle.innerHTML=Array.from({length:22},(_,i)=>`<i style="left:${2+Math.random()*94}%;animation-delay:${Math.random()*.38}s;color:${['#f5ab45','#d55a33','#39b39b'][i%3]}">✦</i>`).join('');
  document.body.append(sparkle);setTimeout(()=>sparkle.remove(),2000);
 }
 if(news.length||points>0)toast(['+'+points+' XP',...news].join('  ·  '));
}
const routeCard=(f,i)=>{
 const [v,max,task,a,title,icon]=f.route[i],win=f.wins[i];
 const cta=i===4?'root:studio':a;
 return `<article class="souvenir ${win?'won':''}"><div>${img('p'+i)}<b>${win?'✓ '+travel[i][0]:'Acte '+(i+1)}</b></div>
 <section><div class="step"><h3>${title}</h3><b>${Math.min(max,v)}/${max}</b></div><p>${win?travel[i][1]:task+'.'}</p>
 ${win?btn('decor:'+i,db.decor===i?'Décor actif · retirer':'Choisir ce décor','primary','film'):btn(cta,'Jouer','primary',icon)}</section></article>`
};
pages.festival=()=>{
 let f=festival(),now=f.wins.indexOf(false);
 return heading('Le festival · '+f.done+'/6 décors','Mon pass', 'Gagne des cartes postales et choisis le décor de ton cinéma. Tu peux jouer les six actes dans l’ordre que tu veux.')+
 `<div class="ticketPanel"><span class="medal">${pin(f)}</span><div><div class="over">Niveau ${f.rank+1} · ${f.xp} XP</div><h2>${grades[f.rank][1]}</h2>${miniMeter(f)}<small>${f.next?(f.next-f.xp)+' XP avant le niveau suivant':'Niveau maximum · bravo !'}</small></div></div>`+
 group(btn('go:juke','Juke-box · '+f.discs.filter(Boolean).length+'/2','soft','music'),btn('go:album','Affiches · '+f.stamps.filter(Boolean).length+'/14','soft','ticket'))+
 (now>=0?block(f.route[now][3].replace('go:studio','root:studio'),f.route[now][5],'À toi de jouer',f.route[now][2]+'.'):block('start:premiere','star','Le rappel','Quatre questions sans choix et un extrait mystère.'))+
 section('Les six actes')+`<div class="souvenirs">${travel.map((_,i)=>routeCard(f,i)).join('')}</div>`+
 section('Pour aller plus loin')+block('start:premiere','flag',db.done.premiere?'✓ La grande première':'La grande première · 30 XP','Quatre rappels libres et un extrait à défendre.')+
 block('go:simulations','clock',f.mocks+' formats d’examen tentés','60 XP par nouveau format rendu.')+
 disclosure('Comment gagner des points ?',`<p>Chaque étoile du casse rapporte 4 XP. Chaque nouvelle carte rapporte 5 XP. Les trois premières réponses justes sans indice rapportent 3 XP chacune, le premier rappel libre réussi 5 XP et le premier oubli corrigé 4 XP.</p><p>Compte aussi 18 XP par casting, 20 par enquête ou montage, 24 par défi musical et 8 en plus pour un sans-faute, 35 par sujet long et 15 par scène de la finale. Chaque bonus est unique. Une pause ou une erreur ne retire jamais de points.</p>`);
};
actions.decor=i=>{if(!festival().wins[i])return;db.decor=db.decor===+i?null:+i;save();root('home');toast(db.decor===null?'Retour au cinéma':'Décor choisi · '+travel[i][0])};
pages.album=()=>{
 const f=festival();
 return heading('Collection · '+f.stamps.filter(Boolean).length+'/14','Le mur des affiches','Travaille trois cartes différentes d’un chapitre pour accrocher son affiche sur ton pass.')+
 `<div class="album">${films.map((film,i)=>`<button data-a="${f.stamps[i]?'pin:':'start:sprint:'}${i}" class="${f.stamps[i]?'won':''}">${img(i)}<b>${film.title}</b><small>${f.stamps[i]?db.pin===i?'✓ Épinglée · retirer':'Épingler':Math.min(3,progress(film))+'/3 · jouer'}</small></button>`).join('')}</div>`;
};
actions.pin=i=>{if(!festival().stamps[i])return;db.pin=db.pin===+i?null:+i;save();redraw();toast(db.pin===null?'Insigne retiré':'Affiche épinglée sur ton pass')};
