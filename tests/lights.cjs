const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('path');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-gpu']});
 try{
 const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true}),errors=[];
 p.setDefaultTimeout(10000);p.on('pageerror',e=>{errors.push(String(e));console.log(e)});
 await p.context().setOffline(true);await p.goto(require('url').pathToFileURL(process.env.PACKAGED||path.resolve(__dirname,'../assets/index.html')).href);
 const click=a=>p.locator('[data-a="'+a+'"]:visible').first().tap(),ev=fn=>p.evaluate(fn);
 const answer=async s=>{await p.fill('#lightAnswer',s);await p.locator('#lightForm button').tap()};
 const correct=async()=>answer(await ev(()=>lightTask(sim().layout,levelNow().t).answer));
 const capture=async n=>{if(process.env.CAPTURES)await p.screenshot({path:path.join(process.env.CAPTURES,'four-'+n+'.png')})};
 assert.equal(await ev(()=>journey.filter(playable).length),1);
 await ev(()=>{
   if(!cards.every(c=>echoes[c.t][+c.id.split('-')[1]]))throw Error('Écho absent');
   for(let i=0;i<14;i++){
    const current=stages(i),d=duelStart(i);
    if(d.total!==3+Math.floor(i/2)||d.deck.some(q=>byID[q.id].t>i))throw Error('Duel '+i);
    for(const c of films[i].cards){
     const task=lightTask({deck:[{id:c.id,mode:'echo'}]},i);
     if(!validLight(task,normalize(c.a))||validLight(task,'???'))throw Error(c.id)
    }
    const grid=makeLights(i);if(!grid.a.some((v,x)=>cluster(grid.a,x).length>=2))throw Error('grille');
    if(current[3].kind!=='cascade'||current[7].kind!=='duel')throw Error('ordre')
   }
   const out=empty();restoreNight({night:{0:3,5:2,83:1},target:12},out);
   if(out.night[0]!==3||out.night[83]!==1||out.target!==12)throw Error('import V3');
   db.night={0:3,1:3,2:2};save();root('home')
 });
 await click('mission:84');await click('glow:1');await p.waitForTimeout(380);
 const x=await ev(()=>sim().layout);assert.ok(remainingTest(x)<x.goal);assert.equal(x.moves,1);
 function remainingTest(x){return x.ice.reduce((a,b)=>a+b,0)}
 await p.reload();await click('mission:84');assert.deepEqual(await ev(()=>sim().layout.a),x.a);
 if(await ev(()=>remaining(sim().layout)>0))await click('lightRay');
 await click('refuel');await capture('question');await click('lightHint');await correct();
 assert.equal(await ev(()=>sim().layout.solved),0);await click('lightNext');
 await click('refuel');await answer('interdit');await click('lightNext');await click('refuel');await correct();await click('lightNext');
 assert.ok(await ev(()=>page==='loot'||sim().layout.solved===1));
 await ev(()=>actions.previewLights(13,'duel'));await click('lightStart');
 await capture('expert');await click('lightHint');await correct();await click('lightNext');assert.equal(await ev(()=>sim().layout.deck.length),9);
 await click('lightPass');await click('lightNext');await click('lightPass');await click('lightNext');await capture('failed');
 assert.equal(await ev(()=>sim().layout.failed),true);
 await click('lightRestart');
 for(let i=0;i<3;i++){await correct();await click('lightNext')}
 assert.equal(await ev(()=>sim().layout.shield),true);
 await click('lightPass');await click('lightNext');assert.equal(await ev(()=>sim().layout.hp),2);
 assert.equal(await ev(()=>sim().layout.shield),false);
 for(let i=0;i<6;i++){await correct();await click('lightNext')}
 await capture('final');
 await click('compareBridge:write');assert.equal(await ev(()=>!!sim().layout.compare),false);
 await p.locator('[data-note="pont13"]').fill(await ev(()=>finales[13][4]+' '+finales[13][3]));await click('compareBridge:write');
 assert.equal(await ev(()=>sim().layout.compare),'write');
 await click('bridgeWin');assert.equal(await ev(()=>page),'mission');
 for(let i=0;i<4;i++)await click('bridgeCheck:'+i);
 await click('bridgeWin');assert.equal(await ev(()=>page),'loot');assert.equal(await ev(()=>rating(111)),0);
 await ev(()=>{db.night[84]=2;db.night[111]=3;lightState().weak['2-2']=1;save();root('options')});
 const downloadPromise=p.waitForEvent('download');await click('exportDB');const file=await (await downloadPromise).path();
 await ev(()=>{db=empty();root('options')});p.once('dialog',d=>d.accept());const fc=p.waitForEvent('filechooser');await click('importDB');await (await fc).setFiles(file);
 await p.waitForFunction(()=>page==='stats');assert.deepEqual(await ev(()=>[rating(84),rating(111),db.lights.weak['2-2'],!!db.draft.pont13]),[2,3,1,true]);
 assert.deepEqual(errors,[]);console.log('Étapes verrouillées, erreurs, reprises, bouclier, finale écrite, import V3 et transfert V4 OK')
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
