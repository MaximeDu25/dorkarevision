const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('path'),fs=require('fs');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-gpu']});
 try{
 const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true}),errors=[];
 p.on('pageerror',e=>{errors.push(String(e));console.log(e)});p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,200))});
 await p.context().setOffline(true);
 await p.goto(require('url').pathToFileURL(process.env.PACKAGED||path.resolve(__dirname,'../assets/index.html')).href);
 await p.locator('[data-a="paper"]').first().click();
 await p.evaluate(()=>{db.letters=['PRIVATE_TEST'];db.draft.s1='PRIVATE_TEST';db.marks['0-3']=true;db.marks.x4=1});
 if(process.env.CAPTURES)await p.screenshot({path:path.join(process.env.CAPTURES,'paper.png')});
 const downloading=p.waitForEvent('download',{timeout:14000});
 await p.locator('#makePDF').click();const pdf=await downloading;
 assert.equal(await pdf.failure(),null);
 if(process.env.BOOKLET)await pdf.saveAs(process.env.BOOKLET);
 const run=await p.evaluate(async()=>{
  const results=[];
  for(const [m,,] of paperChoices){
   let count=m==='solo'?14:m==='livre'?8:1;
   for(let i=0;i<count;i++){
    const {bytes,toc,count:pages}=await makeBooklet(m,i,i%2===0);
    if(bytes.includes('undefined')||!bytes.endsWith('%%EOF\n'))throw Error(m+' '+i);
    if(m==='cours')console.log(toc);
    results.push([m,i,bytes.length,pages])
   }
  }return results
 });
 console.log(run);assert.equal(run.length,27);assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
