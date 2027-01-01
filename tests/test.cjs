// Exécuter avec Playwright et Chrome. Aucune connexion au réseau.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('path'),fs=require('fs');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-gpu']});
 try{
 let p=await b.newPage({viewport:{width:800,height:1150},hasTouch:true});
 let errors=[];p.setDefaultTimeout(9000);
 p.on('pageerror',e=>errors.push(String(e)));p.on('requestfailed',r=>{if(!r.failure()?.errorText.includes('ABORTED'))errors.push(r.url())});p.on('dialog',d=>d.accept());
 await p.context().setOffline(true);
 await p.goto(require('url').pathToFileURL(path.resolve(__dirname,'../assets/index.html')).href);
 const action=a=>p.locator('[data-a="'+a+'"]:visible').first().click(),ev=(fn,arg)=>p.evaluate(fn,arg);
 const summary=await ev(()=>({q:cards.length,x:extracts.length,long:subjects.length,films:films.length,books:books.map(l=>l.length),bad:[...cards,...extracts].filter(k=>!k.why||!k.q||!k.a||k.pos<0).map(k=>k.id),badLinks:subjects.filter(s=>s.pair.includes(undefined)).length}));
 console.log(summary);assert.deepEqual(summary.bad,[]);assert.equal(summary.badLinks,0);
 assert.equal(await ev(()=>document.fonts.check('16px DM')),true);
 const badChoices=await ev(()=>allItems.filter(c=>{const a=item(c,'qcm').choices;return a.length<2||new Set(a).size!==a.length||!a.includes(c.a)}).map(c=>c.id));
 assert.deepEqual(badChoices,[]);
 await ev(()=>{const c=cards[0];record(c,2,true);db.memo[c.id].last-=200000;record(c,2,true)});
 assert.equal(await ev(()=>level(cards[0])),1);
 await ev(()=>{const c=cards[0];db.memo[c.id].last-=200000;record(c,2)});
 assert.equal(await ev(()=>level(cards[0])),2);
 await ev(()=>{db=empty();save();root('home')});
 await action('go:choose');await action('start:detail');await action('reveal');await action('grade:2');await action('finish');await action('root:home');
 await ev(()=>{db=empty();save();root('home')});
 await action('mins:3');await action('start:smart');await action('hint');await action('answer:0');await action('mark:'+await ev(()=>nowItem().id));
 await p.reload();await action('go:session');assert.equal(await ev(()=>nowItem().rev),true);
 await p.locator('[data-a^="grade:"]').first().click();
 while(await ev(()=>!!db.active)){
  await p.locator('[data-a="answer:0"],[data-a="reveal"]').first().click();
  await p.locator('[data-a^="grade:"]').last().click()
 }
 assert.ok(await ev(()=>db.summary.length>=4));console.log('Smart, indices, reprise, bilan OK');
 await action('root:games');await action('go:game:0');
 for(let i=0;i<4;i++){await action('solve:0:1');await action('clue:0')}
 assert.ok(await ev(()=>db.done.g0));await action('root:games');await action('go:mount');await action('order:0');await action('place:3');for(let i=0;i<5;i++)await action('place:'+i);
 assert.ok(await ev(()=>db.done.o0));await action('root:studio');await action('go:essay:0');
 await p.locator('textarea').first().fill('Mon idée');await action('phase:1');await p.locator('textarea').fill('Une preuve en français.');await action('phase:2');
 for(const s of await p.locator('[data-rubric]').all())await s.selectOption('2');
 assert.match(await p.locator('#totals0').innerText(),/10 \/ 20/);await action('complete:s0');
 await action('go:simulations');await action('mockStart:1');await p.locator('textarea').first().fill('Ma copie');await p.reload();await action('go:mock');
 assert.equal(await p.locator('textarea').first().inputValue(),'Ma copie');await action('handin');assert.equal(await ev(()=>db.practice.finished),true);
 await action('go:simulations');await action('mockStart:0');await action('back');await action('go:archive:1');
 assert.match(await p.locator('#main').innerText(),/Ma copie/);
 console.log('Enquête, montage, sujet, note, simulation après fermeture et archive OK');
 await action('root:library');await p.locator('#find').fill('Rodrigue');await p.locator('#results button').first().click();await action('go:read:0');await p.locator('#chapter').selectOption('2');assert.equal(await ev(()=>db.read[0]),2);
 await action('go:options');let [download]=await Promise.all([p.waitForEvent('download'),action('exportDB')]);let file=await download.path();await ev(()=>{db.days={};db.draft={}});let [chooser]=await Promise.all([p.waitForEvent('filechooser'),action('importDB')]);await chooser.setFiles(file);await p.waitForFunction(()=>page==='stats');
 assert.equal(await ev(()=>db.draft.s0),'Une preuve en français.');assert.ok(await ev(()=>db.days[today()]>0));assert.equal(await ev(()=>db.draft.copy1q0),'Ma copie');
 console.log('Recherche, lecture, changement de scène, sauvegarde et restauration OK');
 const out=process.env.CAPTURES;
 const capture=async n=>{if(out){await ev(async()=>{await Promise.all(Array.from(document.images).map(i=>i.decode()));$('#toast').className=''});await p.screenshot({path:path.join(out,n+'.png')})}};
 await ev(()=>{db=empty();save();root('home')});
 await action('go:festival');await capture('festival');
 await action('go:album');await p.setViewportSize({width:411,height:820});await action('start:sprint:0');
 for(let i=0;i<3;i++){
  const choice=await ev(()=>nowItem().choices.indexOf(byID[nowItem().id].a));
  await action('answer:'+choice);
  assert.ok(await ev(()=>document.querySelector('[data-a="grade:2"]').getBoundingClientRect().bottom<=document.querySelector('footer').getBoundingClientRect().top+1));
  await action('grade:2')
 }
 assert.equal(await ev(()=>festival().xp),24);assert.equal(await ev(()=>festival().discs[1]),false);
 await action('go:festival');await action('go:album');await action('pin:0');await action('back');await action('decor:0');
 await p.reload();assert.equal(await ev(()=>db.pin),0);assert.equal(await ev(()=>db.decor),0);
 await p.setViewportSize({width:800,height:1150});await action('go:juke');await capture('vinyles');
 for(let disc=0;disc<2;disc++){
   await action('go:listen:'+disc);await p.locator('details summary').first().click();await action('seekLine:17');await p.waitForFunction(()=>vinyl.currentTime>17&&!vinyl.paused);
   await action('blind:'+disc);
   for(let i=0;i<4;i++){
     await p.waitForFunction(()=>vinyl&&!vinyl.paused&&vinyl.currentTime>0.1);
     if(!disc&&!i)await capture('blind');
     await ev(()=>{vinyl.currentTime=tracks[turn.i].quiz[turn.step][1]-.12});await p.waitForFunction(()=>vinyl.paused);
     await action('guess:3');await p.waitForFunction(()=>!vinyl.paused);await action('nextCue');
   }
   assert.equal(await ev(n=>db.best['disc'+n],disc),4);await action('go:juke')
 }
 await action('root:games');await action('go:casting');await action('cast:0');
 await action('pair:0:1');await action('pair:1:3');assert.ok(await ev(()=>casting.wrong));
 for(let k=0;k<4;k++){await action('pair:1:'+k);await action('pair:0:'+k)}
 assert.equal(await ev(()=>db.best.pair0),5);
 await action('root:games');await action('go:finale');await action('take:0');await action('lastChoice:5');
 for(let k=0;k<3;k++){await action('lastChoice:3');if(k<2)await action('take:'+(k+1))}
 await ev(()=>{cards.slice(0,3).forEach(c=>record(c,2));db.done.s2=1;save();root('home')});
 assert.equal(await ev(()=>festival().done),6);
 await action('go:festival');await capture('won');await action('decor:5');await capture('festivalhome');
 let before=await ev(()=>festival());await ev(()=>{const out=empty();restoreFestival(JSON.parse(JSON.stringify(db)),out);if(out.pin!==0||out.decor!==5||out.best.disc1!==4||!out.done.final2)throw Error('migration')});
 await p.reload();assert.deepEqual(await ev(()=>festival()),before);
 console.log('Festival, album, jeu de paires, finale, deux vinyles, huit pauses musicales, récompenses et reprise OK');
 for(const [width,height] of [[800,1150],[1280,760],[600,900],[360,800]]){
  await p.setViewportSize({width,height});
  const result=await ev(()=>{
   db.marks[cards[0].id]=true;let issues=[];const check=(n)=>{if(document.documentElement.scrollWidth>innerWidth+2)issues.push([n,document.documentElement.scrollWidth]);for(const b of document.querySelectorAll('button[data-a]'))if(!actions[b.dataset.a.split(':')[0]])issues.push(b.dataset.a)};
   for(let scale of [1,1.26]){
    db.scale=scale;
    for(let id of ['home','library','studio','games','stats','radio','options','method','letters','cafe','simulations','mount','choose','festival','juke','album','casting','finale']){root(id);check(id)}
    go('listen',0);check('sous-titres');actions.cast(1);check('casting');actions.take(2);check('finale');
    for(let f of films){root('library');go('topic',f.id);check(f.title);if(books[f.id]){go('read',f.id);check('text'+f.id)}}
    for(let i in games){go('game',i);check('game'+i)}
    for(let phase=0;phase<3;phase++){go('essay',0,phase);check('essay'+phase)}
    for(let m of ['smart','x','easy','diagnostic','fake','flash','oral','theme','fav','qcm']){
      db.active=null;start(m,m==='theme'?2:undefined);check(m);actions.reveal();check('rev'+m)
    }
   }
   db.scale=1;db.active=null;return issues});
  console.log('Largeur',width,'débordements et liens absents',result.slice(0,10));if(result.length)errors.push(JSON.stringify(result));
  if(out&&width===800)for(let [n,c] of Object.entries({home:"root('home')",topic:"go('topic',3)",game:"root('games')",quiz:"start('theme',2)",x:"db.active=null;start('x',1);actions.reveal()",exam:"root('studio')",sujet:"go('essay',5,2)"})){
   await ev(c);await p.screenshot({path:path.join(out,n+'.png')})
  }
 }
 await ev(()=>{
   for(let i in mocks){db.practice=null;actions.mockStart(i);db.practice.finished=true;render()}
   for(let i in subjects)go('essay',i,2);
   for(let k of extracts)if(!books[k.t][k.ch][1].includes(k.q))throw Error('Extrait inconnu '+k.id);
   for(let l in books)for(let i in books[l])go('read',l,i);
 });
 assert.deepEqual(errors,[]);console.log('Tous les corrigés et toutes les lectures accessibles. OK.');
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
