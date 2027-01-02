// Impression A4 autonome. Coordonnées en points depuis le haut de page.
// Les glyphes Unicode sont ceux des polices de l'application, même hors connexion.
function pressDocument(){
 const ink='123b39',rust='943e20',dark='233737',muted='49615d',cream='fff4dc',paper='ffffff',sea='e9f4ed',gold='ffbe69';
 const objects=[null,null,null],sheets=[],images={},used=paperFonts.map(()=>new Map());
 const obj=s=>objects.push(s)-1,stream=(s,extra='')=>'<< '+extra+' /Length '+s.length+' >>\nstream\n'+s+'\nendstream';
 const fmt=v=>Math.round(v*100)/100,hex=n=>n.toString(16).padStart(4,'0'),rgb=s=>s.match(/../g).map(a=>Math.round(parseInt(a,16)/255*1000)/1000).join(' ');
 const cleanText=s=>String(s).replaceAll('ᵉ','e').replace(/[\u00a0\u202f\t]/g,' ').replaceAll('_',' ').replace(/\s+/g,' ').trim();
 const glyph=(f,c)=>paperFonts[f].map[c]??paperFonts[f].map['?'];
 const width=(s,n,f=0)=>[...s].reduce((v,c)=>v+paperFonts[f].widths[glyph(f,c)],0)*n/1000;
 let pg;
 function add(){pg={cmd:[],links:[]};sheets.push(pg);return sheets.length}
 function wrap(s,w,n,f=0){
  const lines=[];let row='';
  for(const word of cleanText(s).split(' ')){
   if(row&&width(row+' '+word,n,f)>w){lines.push(row);row=''}
   if(width(word,n,f)>w){
    for(const c of word){if(width(row+c,n,f)>w){lines.push(row);row=''}row+=c}
   }else row+=(row?' ':'')+word;
  }
  if(row)lines.push(row);return lines
 }
 function text(s,x,y,n=11,f=0,color=ink,align='left'){
  s=cleanText(s);const w=width(s,n,f);
  if(align==='right')x-=w;else if(align==='center')x-=w/2;
  if(x<-.1||x+w>595.2||y>837||y<0)throw Error('Texte hors page '+s.slice(0,30));
  const code=[...s].map(c=>{const g=glyph(f,c);used[f].set(g,paperFonts[f].map[c]==null?'?':c);return hex(g)}).join('');
  pg.cmd.push(`BT /F${f} ${n} Tf ${rgb(color)} rg ${fmt(x)} ${fmt(842-y)} Td <${code}> Tj ET`)
 }
 function box(x,y,w,h,color){pg.cmd.push(`${rgb(color)} rg ${fmt(x)} ${fmt(842-y-h)} ${fmt(w)} ${fmt(h)} re f`)}
 async function loadArt(name){
  if(images[name])return;
  const [w,h,src]=stills[name],bytes=atob(src);
  images[name]={w:w,h:h,no:obj(stream(bytes,`/Type /XObject /Subtype /Image /ColorSpace /DeviceRGB /BitsPerComponent 8 /Width ${w} /Height ${h} /Filter /DCTDecode`))}
 }
 function art(name,x,y,w,h){
  const im=images[name],k=Math.max(w/im.w,h/im.h),a=k*im.w,b=k*im.h;
  pg.cmd.push(`q ${x} ${842-y-h} ${w} ${h} re W n ${fmt(a)} 0 0 ${fmt(b)} ${fmt(x+(w-a)/2)} ${fmt(842-y-h+(h-b)/2)} cm /I${name} Do Q`)
 }
 function font(f,i){
  const raw=atob(f.data),file=obj(stream(raw,'/Length1 '+raw.length));
  const desc=obj(`<< /Type /FontDescriptor /FontName /${f.name} /Flags 32 /FontBBox [${f.box.join(' ')}] /ItalicAngle 0 /Ascent ${f.asc} /Descent ${f.desc} /CapHeight ${f.cap} /StemV 90 /FontFile2 ${file} 0 R >>`);
  const child=obj(`<< /Type /Font /Subtype /CIDFontType2 /BaseFont /${f.name} /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor ${desc} 0 R /CIDToGIDMap /Identity /W [0 [${f.widths.join(' ')}]] >>`);
  const pairs=[...used[i]].map(([g,c])=>'<'+hex(g)+'> <'+hex(c.charCodeAt(0))+'>');
  let map='/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /Adobe-Identity-UCS def\n/CMapType 2 def\n1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n';
  while(pairs.length){const part=pairs.splice(0,95);map+=part.length+' beginbfchar\n'+part.join('\n')+'\nendbfchar\n'}
  const unicode=obj(stream(map+'endcmap\nCMapName currentdict /CMap defineresource pop\nend end'));
  return obj(`<< /Type /Font /Subtype /Type0 /BaseFont /${f.name} /Encoding /Identity-H /DescendantFonts [${child} 0 R] /ToUnicode ${unicode} 0 R >>`)
 }
 function finish(){
  sheets.forEach((s,i)=>{pg=s;
   box(39,804,517,.7,'bfcfc4');
   text('L’ORANGERIE   /   2712',39,822,8.5,1,muted);
   text(i?'Retour au sommaire':'Littérature française',298,822,9,0,muted,'center');
   if(i)s.links.push([230,808,135,22,1]);
   text((i+1)+'   /   '+sheets.length,556,822,9,1,ink,'right')
  });
  const ff=paperFonts.map(font).map((id,i)=>'/F'+i+' '+id+' 0 R').join(' '),ii=Object.entries(images).map(([k,v])=>'/I'+k+' '+v.no+' 0 R').join(' ');
  const resources=obj('<< /Font << '+ff+' >> /XObject << '+ii+' >> >>'),kids=sheets.map(()=>obj(''));
  sheets.forEach((s,i)=>{
   const id=obj(stream(s.cmd.join('\n')));
   const anns=s.links.map(([x,y,w,h,to])=>obj(`<< /Type /Annot /Subtype /Link /Rect [${x} ${842-y-h} ${x+w} ${842-y}] /Border [0 0 0] /Dest [${kids[to-1]} 0 R /Fit] >>`)+' 0 R').join(' ');
   objects[kids[i]]=`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources ${resources} 0 R /Contents ${id} 0 R /Annots [${anns}] >>`
  });
  objects[1]='<< /Type /Catalog /Pages 2 0 R /Lang (fr-FR) >>';
  objects[2]='<< /Type /Pages /Count '+kids.length+' /Kids ['+kids.map(x=>x+' 0 R').join(' ')+'] >>';
  let output='%PDF-1.5\n%\xE2\xE3\xCF\xD3\n',offsets='0000000000 65535 f \n';
  for(let i=1;i<objects.length;i++){offsets+=String(output.length).padStart(10,'0')+' 00000 n \n';output+=i+' 0 obj\n'+objects[i]+'\nendobj\n'}
  return output+'xref\n0 '+objects.length+'\n'+offsets+'trailer\n<< /Size '+objects.length+' /Root 1 0 R >>\nstartxref\n'+output.length+'\n%%EOF\n'
 }
 return {ink,rust,dark,muted,cream,paper,sea,gold,add,wrap,text,box,loadArt,art,finish,sheets,select:i=>pg=sheets[i],link:(...a)=>pg.links.push(a)}
}
