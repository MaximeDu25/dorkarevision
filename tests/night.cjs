// Jeu complet piloté hors ligne, avec déplacements légaux et validation des sauvegardes.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('path');
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-gpu']});
try {
 const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true}),errors=[];
 p.setDefaultTimeout(10000);p.on('pageerror',e=>{errors.push(String(e));console.log(String(e))});
 await p.context().setOffline(true);
 await p.goto(require('url').pathToFileURL(process.env.PACKAGED||path.resolve(__dirname,'../assets/index.html')).href);
 const evaluate=(fn,arg)=>p.evaluate(fn,arg),click=a=>p.locator('[data-a="'+a+'"]:visible').first().click();
 const capture=async n=>{if(process.env.CAPTURES){await evaluate(async()=>{await Promise.all([...document.images].map(x=>x.decode()));await document.fonts.ready});await p.screenshot({path:path.join(process.env.CAPTURES,'new-'+n+'.png')})}};
 await capture('home');await click('root:atlas');await capture('map');await click('root:heist:0');await capture('district');await click('mission:0');
 await capture('maze');await click('illuminate');await p.reload();await click('mission:0');
 assert.equal(await evaluate(()=>sim().help),1);
 await click('fieldGuide');await p.locator('#guide').waitFor();await click('fieldGuide');
 assert.equal(await evaluate(()=>sim().help),2);
 await evaluate(()=>{
  if(locks.length!==112||new Set(locks.flatMap(l=>l.items.map(c=>c.id))).size!==193)throw Error('programme');
  for(const [i,walls] of floors.entries()){
   const seen=new Set([0]);for(const n of seen)for(let k=0;k<36;k++)if(near(n,k)&&!walls.includes(k))seen.add(k);
   if(seen.size!==36-walls.length)throw Error('Labyrinthe inaccessible '+i+' '+range(36).filter(k=>!seen.has(k)&&!walls.includes(k)))
  }
 });
 const visited=new Set();
 for(let step=0;step<112;step++){
  const id=await evaluate(step=>{const l=journey[step];if(nextLock()!==l||journey.slice(step+1).some(playable))throw Error('progression '+step);return l.id},step);
  const k=await evaluate(id=>{if(!playable(locks[id]))throw Error('mission fermée '+id);actions.mission(id);return levelNow().kind},id);
  if(!visited.has(k)){await capture(k);visited.add(k)}
  if(k==='rush'&&id<12){
   await click('wake');await click('jump');await p.waitForFunction(()=>sim().layout.distance>1&&sim().layout.y>0);await click('freeze')
  }
  if(k==='train'&&id<6){await click('wake');await p.waitForFunction(()=>sim().layout.distance>.01);await click('freeze')}
  await evaluate(id=>{
    const l=locks[id];let tries=0;
    const act=s=>{const el=[...document.querySelectorAll('button[data-a]')].find(x=>x.dataset.a===s&&!x.disabled);
     if(!el)throw Error('introuvable '+s+' '+id+' '+page);el.click()};
    function submit(text){$('#passcode').value=text;$('#gate').requestSubmit()}
    while(page==='mission'&&tries++<260){
     const r=sim(),m=r.layout,c=here();
     if(r.cleared){act('carry');continue}
     switch(l.kind){
     case 'cascade':case 'duel':{
       if(m.trial){act('compareBridge:oral');act('bridgeCheck:0');act('bridgeCheck:1');act('bridgeCheck:2');if(l.t>=6)act('bridgeCheck:3');act('bridgeWin')}
       else if(m.intro)act('lightStart');
       else if(m.msg)act('lightNext');
       else if(m.deck.length){$('#lightAnswer').value=lightTask(m,l.t).answer;$('#lightForm').requestSubmit()}
       else if(m.solved<m.required||!m.rays&&!m.fuel)act('refuel');
       else {
         if(m.rays&&!m.ray)act('lightRay');
         const ranked=range(36).map(i=>{const {group,hit}=splash(m,i,m.ray);
          return [i,!m.ray&&group.length<2?-1:[...hit].filter(j=>m.ice[j]).length*100+hit.size]}).sort((a,b)=>b[1]-a[1]);
         if(ranked[0][1]<0)throw Error('grille bloquée');act('glow:'+ranked[0][0])
       }
       break}

     case 'maze':{
      const letter=clean(mazeWord())[m.at],dst=+Object.keys(m.places).find(j=>m.places[j]===letter);
      const q=[[m.pos]],visited=new Set([m.pos]);let path;
      for(const row of q){const a=row[row.length-1];if(a===dst&&row.length>1){path=row;break}
       for(let j=0;j<36;j++)if(near(a,j)&&(!visited.has(j)||j===dst)&&!m.walls.includes(j)){q.push([...row,j]);visited.add(j)}}
      if(!path)throw Error('chemin '+letter+' '+id);
      act('walk:'+path[1]);break}
     case 'rush':if(!r.calm)act('calm');else submit(shortKeys[l.t]);break;
     case 'train':{if(m.arrived)act('takePrize');else{const correct=routing(m);for(let i=0;i<m.toggles.length;i++)for(let j=i%2;j<m.tracks.length-1;j+=2)if((correct[i]^m.toggles[i])&(1<<j))act('change:'+i+':'+j);act('dispatch')}break}
     case 'cafe':if(m.phase===0)act('openCafe');else if(m.phase===1)act('serve:'+m.tickets[m.tray.length]);else act('nextOrder');break;
     case 'pairs':if(m.preview)act('hideCards');else if(m.won.length===l.items.length)act('takePrize');else{let x=m.a.find(i=>!m.won.includes(i));act('flip:0:'+x);act('flip:1:'+x)}break;
     case 'vault':act('dial:'+Array.from(clean(c.a)).find(a=>!m.opened.includes(a)));break;
     case 'film':if(!m.mode)act('splice:'+m.placed.length);else submit(m.goal);break;
     case 'boss':{
       const [line,x,right]=forgeries[l.t];
       if(!r.phase)act('strike:'+line.split(' ').findIndex(y=>clean(y)===clean(x)));
       else if(r.phase===1)submit(right);
       else if(r.phase===2)act('pledge');
       else{act('proof:0');act('proof:1');act('proof:2');act('verdict')}
       break}
     }
    }
    if(!rating(id)||page!=='loot')throw Error('Mission '+id+' bloquée, type '+l.kind+' essais '+tries);
  },id);
  if(step%8===7)console.log('Quartier '+(step+1)/8+' OK')
 }
 await p.reload();assert.deepEqual(await evaluate(()=>[reels(),Object.keys(db.memo).length,!!nextLock()]),[14,193,false]);
 await click('root:nightEnd');await capture('end');
 await evaluate(()=>{
  record(extracts[0],0);actions.revenge();
  if(levelNow().kind!=='film'||!levelNow().items.some(c=>c.ch!==undefined))throw Error('revanche sur un extrait');
  record(cards[0],0);actions.revenge();if(!['vault','pairs'].includes(levelNow().kind))throw Error('revanche sur une carte')
 });
 await evaluate(()=>actions.root('lobby'));await click('root:duet');await click('newDuo');await capture('duo');
 assert.equal(await evaluate(()=>cards.every(c=>secretWords(c).length===2)),true);
 for(let i=0;i<5;i++)await click('duoPoint:'+(i===2?0:1));
 assert.equal(await evaluate(()=>db.duoBest),4);
 await click('newDuo');assert.equal(await evaluate(()=>db.duo.ids.some(id=>db.duoSeen.includes(id))),false);
 for(const width of [360,412,800,1280]){
  await p.setViewportSize({width,height:width<500?810:900});
  const result=await evaluate(()=>{
   let issues=[];const check=n=>{if(document.documentElement.scrollWidth>innerWidth+2)issues.push(n);for(const b of document.querySelectorAll('[data-a]'))if(!actions[b.dataset.a.split(':')[0]])issues.push(b.dataset.a)};
   for(const size of [1,1.26]){
    db.scale=size;for(const name of ['home','atlas','lobby','duet','nightEnd','paper']){actions.root(name);check(name)}
    for(let i=0;i<14;i++){actions.root('heist',i);check('quartier '+i)}
    for(const k of Object.keys(kinds)){actions.freeGame(k);check(k);if(k==='duel'){actions.lightStart();check('recall')}if(k==='cascade'){actions.refuel();check('fuel')}}
   }return issues
  });
  assert.deepEqual(result,[]);
 }
 assert.deepEqual(errors,[]);console.log('14 bobines, 112 missions, 193 éléments, fin de jeu et arcade OK')
} finally {await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
