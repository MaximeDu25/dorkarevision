// Convertir les illustrations WebP en JPEG une fois pour les PDF, sans requête réseau.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-gpu']});
 try{
 const p=await b.newPage(),out={},root=path.resolve(__dirname,'../assets');
 await p.context().setOffline(true);
 for(const name of ['hall',...Array.from({length:14},(_,i)=>''+i)]){
  const uri='data:image/webp;base64,'+fs.readFileSync(path.join(root,'art',name+'.webp')).toString('base64');
  out[name]=await p.evaluate(async([name,uri])=>{
   const im=new Image();im.src=uri;await im.decode();
   const cv=document.createElement('canvas');cv.width=Math.min(im.width,name==='hall'?1280:260);cv.height=Math.round(im.height*cv.width/im.width);
   cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);
   return [cv.width,cv.height,cv.toDataURL('image/jpeg',.86).split(',')[1]]
  },[name,uri])
 }
 fs.writeFileSync(path.join(root,'stills.js'),'const stills='+JSON.stringify(out)+';')
 }finally{await b.close()}
})()
