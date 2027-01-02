// Le contenu est assemblé à la demande. Aucun message, vocal ou brouillon privé.
const paperChoices=[
 ['cours','Tout le cours','14 fiches, 143 repères, 50 extraits, 32 sujets, 4 finales et méthode'],
 ['solo','Un chapitre','La fiche, ses passages et les sujets associés'],
 ['court','Fiches essentielles','Les 14 chapitres et leurs repères'],
 ['textes','Les 50 extraits','Situation, interprétation et aide à la traduction'],
 ['jury','Questions longues','32 sujets, 4 finales, preuves et méthode'],
 ['perso','Mes révisions','Les favoris, les erreurs et les rappels du moment'],
 ['livre','Texte de la liseuse','Une lecture dans l’édition de l’application']
];
let paperMode='cours',paperId=0,paperHU=true,printing=false;
function personalList(){return Array.from(new Set([...allItems.filter(c=>db.marks[c.id]),...reviewPool(),...Object.keys(db.lights?.weak||{}).map(id=>byID[id]).filter(Boolean)]))}
actions.paper=t=>{paperId=Number(t)||0;paperMode=t==null?'cours':'solo';go('paper')};
pages.paper=()=>{
 const pick=['livre','solo'].includes(paperMode),n=personalList().length;
 return heading('Le comptoir du cinéma','Mon PDF','À enregistrer sur ta tablette ou à imprimer. Choisis les pages que tu veux emporter.')+
 `<div class="paper printForm"><label for="paperMode">Contenu</label><select id="paperMode">${paperChoices.map(([k,a])=>`<option value="${k}" ${paperMode===k?'selected':''}>${a}</option>`).join('')}</select>
 <p>${paperMode==='perso'?(n?n+' éléments à revoir.':'Ajoute des favoris avec l’étoile dans la cinémathèque.'):paperChoices.find(c=>c[0]===paperMode)[2]+'.'}</p>
 ${pick?`<label for="paperId">${paperMode==='solo'?'Chapitre':'Lecture'}</label><select id="paperId">${films.slice(0,paperMode==='solo'?14:8).map(f=>`<option value="${f.id}" ${paperId===f.id?'selected':''}>${f.title}</option>`).join('')}</select>`:''}
 ${paperMode==='livre'?'<p>La sélection du cours pour les Fables, les Pensées et Jugement. Les graphies des éditions sont conservées.</p>':`<label class="paperCheck"><input type="checkbox" id="paperHU" ${paperHU?'checked':''}> Inclure les aides en hongrois</label>`}
 <button id="makePDF" class="primary" data-a="printOut" ${printing||paperMode==='perso'&&!n?'disabled':''}>${ic('save')} Enregistrer le PDF</button>
 <p role="status" id="paperState">${printing?'Composition en cours…':'Format A4 · Sommaire cliquable · Hors connexion'}</p></div><p>Le PDF ne contient ni tes brouillons ni les messages de la cabine.</p>`
};
document.addEventListener('change',e=>{
 if(e.target.id==='paperMode'){paperMode=e.target.value;if(paperMode==='livre'&&paperId>=8)paperId=0;render()}
 if(e.target.id==='paperId')paperId=Number(e.target.value);
 if(e.target.id==='paperHU')paperHU=e.target.checked
});
function paperDone(msg){printing=false;if($('#paperState')){$('#paperState').textContent=msg;$('#makePDF').disabled=paperMode==='perso'&&!personalList().length}else toast(msg)}
window.paperDone=paperDone;
actions.printOut=async()=>{
 if(printing)return;
 const m=paperMode,id=paperId,hu=paperHU;
 printing=true;render(scrollY);
 const name='Orangerie-'+m+(['livre','solo'].includes(m)?'-'+(id+1):'')+'.pdf';
 try{
  const {bytes,count}=await makeBooklet(m,id,hu);
  if(window.Salle?.pdf){Salle.pdf(name,btoa(bytes));return}
  const a=document.createElement('a'),raw=Uint8Array.from(bytes,c=>c.charCodeAt(0));
  const url=URL.createObjectURL(new Blob([raw],{type:'application/pdf'}));a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);paperDone('PDF prêt · '+count+' pages. Vérifie tes téléchargements.')
 }catch(err){console.error(err);paperDone('Export impossible. Essaie un seul chapitre ou libère de l’espace.')}
};
async function makeBooklet(mode='cours',t=0,hu=true){
 const p=pressDocument(),{ink,rust,dark,muted,cream,paper,sea,gold,box,text,wrap}=p;
 const solo=mode==='solo',full=mode==='cours',personal=mode==='perso',book=mode==='livre',f=films[t];
 const keep=personal?personalList():[],toc=[],topics=solo?[f]:full||mode==='court'?films:[];
 const quotes=extracts.filter(c=>full||mode==='textes'||solo&&c.t===t||personal&&keep.includes(c));
 const essays=subjects.filter(s=>full||mode==='jury'||solo&&s.pair.some(c=>c.t===t));
 const name=book||solo?f.title:full?'Le XVIIe siècle français':paperChoices.find(c=>c[0]===mode)[1];
 if(personal&&!keep.length)throw Error('Liste vide');
 let y,sectionName,chapter,sectionStart;
 const line=(s,n=11,font=0,color=dark,gap=5)=>({s,n,font,color,gap});
 function block(parts,w=517,indent=0){
  const rows=[];let h=0;
  for(const a of parts.filter(Boolean)){
   const size=a.n*1.32;
   for(const str of wrap(a.s,w-indent,a.n,a.font)){rows.push([str,h+a.n,a]);h+=size}
   h+=a.gap
  }
  return {h:h+10,draw:()=>{for(const [s,dy,a] of rows)text(s,39+indent,y+dy,a.n,a.font,a.color);y+=h+10}}
 }
 function head(label,sub){
  p.add();box(39,31,27,4,rust);text('L’ORANGERIE   /   LITTÉRATURE FRANÇAISE',77,37,8.7,1,muted);
  text(sub,556,37,9,1,rust,'right');text(label,39,76,23,2,ink);box(39,90,517,1,ink);y=105
 }
 function start(label,sub){sectionName=label;chapter=sub;head(label,sub);sectionStart=p.sheets.length;toc.push([label,sectionStart])}
 function more(){head(sectionName,chapter+'    /    suite')}
 function place(b){
  if(y+b.h>803)more();if(y+b.h>803)throw Error('Bloc trop long');
  b.draw()
 }
 function stack(blocks){
  // Équilibrer la dernière double page sans séparer question et correction.
  let left=blocks.reduce((v,b)=>v+b.h,0);
  for(const b of blocks){
   if(y>420&&y+left>803&&left<690&&y-105>left-b.h)more();
   place(b);left-=b.h
  }
 }
 const tag=(s)=>line(s,9.3,1,rust,3);
 const fact=(c,i)=>block([line((i+1).toString().padStart(2,'0')+'    '+c.a,13,2,ink,2),line(c.q,10.6,1,rust,2),line(c.why,11,0,dark,3)]);
 const lines=(s,x,y,w,n,font,color)=>{for(const row of wrap(s,w,n,font)){text(row,x,y,n,font,color);y+=n*1.34}return y};
 p.add();await p.loadArt('hall');
 for(const a of topics){
  await p.loadArt(String(a.id));start(a.title,'FICHE  '+String(a.id+1).padStart(2,'0'));
  p.art(String(a.id),39,105,98,142);
  let dy=lines(a.author+'   /   '+a.date,153,119,402,11,1,rust);
  dy=lines(a.pitch,153,dy+7,402,11.3,0,dark);y=Math.max(dy,248)+11;
  if(hu){const trans=block([line('Magyarul   /   '+a.hu,10.6,0,ink,0)],503,11);box(39,y,517,trans.h+6,sea);y+=7;trans.draw();y+=13}
  const list=a.cards.map(fact);
  if(a.story.length)list.push(block([tag('FIL DE L’ACTION'),line(a.story.map((s,i)=>(i+1)+'. '+s).join('   '),10.6)]));
  list.push(block([line('Source   /   '+a.src,9.3,0,muted)]));
  stack(list)
 }
 if(personal&&keep.some(c=>c.ch===undefined)){
  start('Mon carnet de rappel','REPÈRES');
  stack(keep.filter(c=>c.ch===undefined).map((c,i)=>block([tag(films[c.t].title+'    /    '+(i+1)),line(c.q,12.4,2,ink),line(c.a+'   /   '+c.why)])))
 }
 if(quotes.length){
  start('Lire et interpréter','EXTRAITS');
  stack(quotes.map(c=>block([tag('N° '+(extracts.indexOf(c)+1)+'   /   '+films[c.t].title+'   /   '+c.ref),
    line('« '+c.q.replace(/\n/g,' / ')+' »',13,2,ink),line(c.who,10.8,1,ink,3),line(c.why),
    hu&&line('Magyarul   /   '+c.hu,10.4,0,muted)])))
 }
 if(essays.length){
  start('Défendre une idée','SUJETS LONGS');
  stack(essays.map(s=>block([tag('SUJET  '+(+s.id.slice(1)+1)+'   /   '+[...new Set(s.pair.map(c=>films[c.t].title))].join(' × ')),
    line(s.q,13.4,2,ink),line(s.thesis,11,1,ink),
    ...s.pair.map((c,i)=>line((i+1)+'. '+c.a+'   /   '+c.why,10.8)),line(s.link,11),line('Relance   /   '+s.follow,10.6,1,rust,6)])))
  if(full||mode==='jury'){
   start('Croiser les œuvres','FINALES');
   Object.values(finales).forEach(([title,q,min,tips,example],i)=>{
    if(i===2)more();
    place(block([tag('PALIER '+(i+1)+'   /   '+title),line(q,14,2,ink,8),line(tips,11,1,ink,8),line('Une lecture possible   /   '+example,11.3),line('À toi   /   '+min+' mots au minimum dans le jeu. Cette longueur ne préjuge pas des consignes de l’examen.',9.4,0,muted)]));
    for(let n=0;n<3;n++){y+=20;box(39,y,517,.5,'bfcfc4')}
    y+=27
   })
  }
  start('Méthode et vocabulaire','EXAMEN');
  const el=document.createElement('div');el.innerHTML=pages.method();
  const parts=[...el.querySelectorAll('.prose h2,.prose h3,.prose p')].filter(a=>!a.textContent.includes('Un peu de vocabulaire')).map(a=>a.tagName==='P'?line(a.innerHTML.replaceAll('<br>','  ').replaceAll('&amp;','&'),11,0,dark,8):line(a.textContent,14,2,rust));
  if(hu)parts.push(tag('LEXIQUE FRANÇAIS ET HONGROIS'),line([...el.querySelectorAll('.gloss')].map(a=>[...a.children].map(c=>c.textContent).join(' / ')).join('    ·    '),10.6,0,ink,10));
  parts.push(tag('RELIRE SUR 20   /   AUTOÉVALUATION INDICATIVE'),...grid.map(([s,n,d])=>line(s+' ('+n+')   '+d,10.5,0,dark,3)));
  for(const part of parts){const b=block([part]);if(y+b.h>800)more();b.draw();y-=5}
 }
 if(book){
  start(f.title,'LECTURE   /   '+f.author);
  for(const [title,raw] of books[t]){
   if(y>697)more();
   place(block([line(title,15,2,rust)]));
   for(const row of raw.split('\n')){
    const actor=row.trim().length>2&&row===row.toUpperCase(),font=actor?1:0,n=actor?10.3:11;
    const seq=wrap(row,517,n,font);
    if(!seq.length){y+=6;continue}
    if(actor&&y>743)more();
    for(const str of seq){if(y>779)more();text(str,39,y+11,n,font,actor?rust:dark);y+=14.6}
   }
   y+=12
  }
 }
 if(quotes.length||book||essays.length||full){
  start('Repères de lecture','ÉDITIONS ET MÉTHODE');
  const notes=[tag('POUR RÉVISER'),line('Cache le corrigé et réponds de mémoire. À la deuxième lecture, retrouve un exemple, situe-le puis explique son effet. Reviens plus tard sur les hésitations en changeant la question.'),
   tag('PÉRIMÈTRE'),line('Ce carnet reprend les fiches et exercices sélectionnés dans L’Orangerie. Les interprétations sont des pistes de travail. Les traductions pédagogiques sont à confronter à la leçon. Les simulations ne prédisent pas le format de l’épreuve.'),
   tag('THÉÂTRE CLASSIQUE'),line('Pierre Corneille, Le Cid et Horace. Jean Racine, Britannicus et Iphigénie. Molière, Le Misanthrope. Éditions numériques de Paul Fièvre et contributeurs, Théâtre Classique. Transcriptions des corps de pièces, sans appareil critique. Adaptations sous licence CC BY-NC-SA, attribution, usage non commercial et partage dans les mêmes conditions.'),
   line('theatre-classique.fr/pages/documents/   ·   CORNEILLEP_CID.xml, CORNEILLEP_HORACE.xml, RACINE_BRITANNICUS.xml, RACINE_IPHIGENIE.xml, MOLIERE_MISANTHROPE.xml',9.4,0,muted),
   tag('WIKISOURCE'),line('Jean de La Fontaine, Fables, Bernardin-Béchet, 1874, neuf fables. Blaise Pascal, Pensées, Desprez, 1670, VII et XXIII. Transcriptions remises en forme par sélection, sans appareil de notes. Contributeurs de Wikisource, licence CC BY-SA 4.0, creativecommons.org/licenses/by-sa/4.0/.'),
   line('fr.wikisource.org/wiki/Fables_de_La_Fontaine_(éd._1874)   ·   fr.wikisource.org/wiki/Pensées_(Pascal)/2e_éd._Desprez/VII et /XXIII',9.4,0,muted),
   tag('AGRIPPA D’AUBIGNÉ'),line('Les Tragiques, livre VII, Jugement, pages 253 à 285. Samizdat, samizdat.qc.ca/arts/lit/LesTragiques_AD.pdf. Les graphies anciennes et l’extraction automatisée demandent une vérification dans l’édition étudiée avant toute citation.'),
   tag('MISE EN PAGE'),line('DM Sans et Fraunces sous licence SIL Open Font License. Illustrations originales réalisées avec ImageGen. Les barres obliques dans les extraits peuvent marquer un changement de vers.',10,0,muted)];
  for(const note of notes)place(block([note]))
 }
 p.select(0);
 p.art('hall',0,0,595,208);box(0,207,595,4,gold);
 box(0,211,595,116,ink);text('L’ORANGERIE   /   2712      •      XVIIe SIÈCLE',39,239,10,1,gold);
 text(name,39,280,29,2,paper);text('Littérature française     /     '+p.sheets.length+' pages'+(hu&&!book?'     /     Aides en hongrois':''),39,307,11.5,0,paper);
 text('Sommaire',39,365,19,2);text('TOUCHE UN TITRE POUR Y ALLER',556,364,8.6,1,rust,'right');
 toc.forEach(([s,index],i)=>{
  let top=380+i*21;
  if(i%2===0)box(39,top,517,21,sea);
  text(s,49,top+14.5,10.8,1,ink);text(String(index),546,top+14.5,10.8,1,rust,'right');p.link(39,top,517,21,index)
 });
 if(toc.length<13){
  let top=405+toc.length*21;
  text('Avant de tourner la page',39,top+18,15,2,rust);
  lines(book?'Identifie la voix, le destinataire et ce que le public sait déjà. Relève un mot du passage et explique ce que sa présence change.':'Essaie de répondre sans regarder les explications. Reviens sur une hésitation après un autre chapitre. Pour un sujet long, cherche deux preuves avant de lire la réponse proposée.',39,top+43,496,11.6,0,dark)
 }
 return {bytes:p.finish(),count:p.sheets.length,toc}
}
