'use strict';
const $=id=>document.getElementById(id);
const KEY='cap-sur-emploi-v1';
const seed=[
{title:'Manpower',url:'https://www.manpower.fr/offre-emploi',category:'Intérim, CDD, CDI',description:'Rechercher des offres, missions et contrats.',notes:''},
{title:'HugoDécrypte Jobs',url:'https://jobs.hugodecrypte.com/offres/contrat-alternance',category:'Alternance',description:'Découvrir les offres en alternance.',notes:''},
{title:'La Bonne Boîte',url:'https://labonneboite.francetravail.fr/',category:'Candidatures spontanées',description:'Repérer des entreprises à contacter directement.',notes:'Exemple : préparer une candidature spontanée.'},
{title:'Zoom Industrie',url:'https://www.zoom-industrie.fr/',category:'Industrie',description:'Explorer les opportunités dans le secteur industriel.',notes:''},
{title:'Agefiph',url:'https://espace-emploi.agefiph.fr/jobs',category:'Emploi et handicap',description:'Consulter les offres d’emploi et les ressources adaptées.',notes:''}];
const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
let records, mode='all', view='grid', editing=null, currentImage='', toastTimer;
try{let stored=localStorage.getItem(KEY);records=stored!==null?JSON.parse(stored):seed.map(x=>({...x,id:uid(),image:''}));if(!Array.isArray(records))throw Error()}catch{records=seed.map(x=>({...x,id:uid(),image:''}))}
const palette=['#2a6869','#375c80','#a26a43','#526d64','#805c68'];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function safeUrl(s){if(!String(s||'').trim())return '';try{let raw=String(s).trim();if(!/^[a-z][a-z0-9+.-]*:/i.test(raw))raw='https://'+raw;let url=new URL(raw);return ['http:','https:'].includes(url.protocol)&&url.hostname.includes('.')?url.href:''}catch{return ''}}
function safeImage(s){return /^data:image\/(png|jpeg|webp|gif|avif);base64,[A-Za-z0-9+/=]+$/i.test(s||'')?s:safeUrl(s)}
function toast(msg){$('toast').textContent=msg;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,3500)}
function save(next){try{localStorage.setItem(KEY,JSON.stringify(next));records=next;render();return true}catch{toast('Stockage indisponible ou plein. Exporte tes fiches et réduis la taille des images.');return false}}
function allCategories(){return [...new Set(records.map(x=>x.category).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'fr'))}
function render(){
 const cats=allCategories(),prev=$('filter').value;
 $('filter').innerHTML='<option value="">Toutes les catégories</option>'+cats.map(c=>'<option>'+esc(c)+'</option>').join('');
 $('filter').value=cats.includes(prev)?prev:'';
 $('categoryOptions').innerHTML=[...new Set([...cats,'Intérim','CDD','CDI','Alternance','Candidatures spontanées','Industrie','Emploi et handicap','Formation'])].map(c=>'<option value="'+esc(c)+'"></option>').join('');
 $('sideCategories').innerHTML=cats.map(c=>'<button class="nav category '+($('filter').value===c?'current':'')+'" data-cat="'+esc(c)+'"><span>◇</span>'+esc(c)+'<small class="cat-count">'+records.filter(x=>x.category===c).length+'</small></button>').join('');
 document.querySelectorAll('[data-nav]').forEach(b=>b.classList.toggle('current',b.dataset.nav===mode&&!$('filter').value));
 $('total').textContent=records.length;$('linkCount').textContent=records.filter(x=>safeUrl(x.url)).length;$('noteCount').textContent=records.filter(x=>x.notes).length;
 const q=$('search').value.trim().toLocaleLowerCase('fr'),cat=$('filter').value;
 const shown=records.filter(x=>(mode!=='notes'||x.notes)&&(mode!=='links'||safeUrl(x.url))&&(!cat||x.category===cat)&&[x.title,x.url,x.category,x.description,x.notes].some(v=>String(v||'').toLocaleLowerCase('fr').includes(q)));
 $('sectionTitle').textContent=cat||({all:'Mes fiches',notes:'Mes fiches avec notes',links:'Mes liens'}[mode]);
 $('results').textContent=shown.length+' fiche'+(shown.length!==1?'s':'')+' affichée'+(shown.length!==1?'s':'')+' sur '+records.length;
 $('empty').hidden=shown.length!==0;
 $('cards').innerHTML=shown.map(x=>{const title=x.title||'Fiche sans titre',url=safeUrl(x.url),img=safeImage(x.image),color=palette[records.indexOf(x)%palette.length],letter=title==='Fiche sans titre'?'⚓':title.trim().slice(0,1).toUpperCase();return '<article class="card" data-id="'+esc(x.id)+'"><div class="cover" style="--cover:'+color+'"><span class="cover-letter">'+esc(letter)+'</span>'+(img?'<img alt="" src="'+esc(img)+'" loading="lazy">':'')+'</div><div class="card-body"><span class="tag">'+esc(x.category||'Sans catégorie')+'</span><h3>'+esc(title)+'</h3>'+(x.description?'<p class="desc">'+esc(x.description)+'</p>':'')+(x.notes?'<p class="note">✎ '+esc(x.notes)+'</p>':'')+(x.url?'<p class="print-only">Lien : '+esc(x.url)+'</p>':'')+'<div class="actions">'+(url?'<a class="btn open" target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">Ouvrir ↗</a>':'')+'<button class="iconbtn" data-act="edit" title="Modifier" aria-label="Modifier '+esc(title)+'">✎ Modifier</button><button class="iconbtn" data-act="print" title="Imprimer cette fiche" aria-label="Imprimer '+esc(title)+'">▧</button><button class="iconbtn delete" data-act="delete" title="Supprimer" aria-label="Supprimer '+esc(title)+'">×</button></div></div></article>'}).join('');
 $('cards').querySelectorAll('img').forEach(img=>{img.onerror=()=>img.remove();if(img.complete&&!img.naturalWidth)img.remove()});
}
function openEditor(id=null){editing=id;let x=records.find(r=>r.id===id)||{};currentImage=x.image||'';$('form').reset();for(let key of ['title','url','category','description','notes'])$(key).value=x[key]||'';$('imageUrl').value=currentImage.startsWith('data:')?'':currentImage;$('formTitle').textContent=id?'Modifier la fiche':'Nouvelle fiche';$('formError').textContent='';updateImageStatus();$('editor').showModal()}
function updateImageStatus(){const f=$('imageFile').files[0];$('imageStatus').hidden=!(currentImage||f);$('imageName').textContent=f?f.name:currentImage.startsWith('data:')?'Image locale enregistrée':'Image enregistrée'}
['heroNew','new','emptyNew'].forEach(id=>$(id).onclick=()=>openEditor());
['cancel','cancelX'].forEach(id=>$(id).onclick=()=>$('editor').close());
$('imageFile').onchange=updateImageStatus;$('removeImage').onclick=()=>{currentImage='';$('imageUrl').value='';$('imageFile').value='';updateImageStatus()};
$('form').onsubmit=async e=>{e.preventDefault();const fail=m=>{$('formError').textContent=m};const raw=$('url').value.trim(),url=safeUrl(raw);if(raw&&!url)return fail('Le lien doit être une adresse web valide (ou reste vide).');const rawImg=$('imageUrl').value.trim(),f=$('imageFile').files[0];let image=rawImg?safeImage(rawImg):currentImage.startsWith('data:')?currentImage:'';if(rawImg&&!image&&!f)return fail('L’adresse de l’image doit être valide (ou reste vide).');if(f){if(f.size>1.5*1024*1024)return fail('Image trop volumineuse (maximum 1,5 Mo).');try{image=await new Promise((resolve,reject)=>{let r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(f)})}catch{return fail('Impossible de lire cette image.')}if(!safeImage(image))return fail('Choisis une image PNG, JPEG, GIF, WebP ou AVIF.')}const obj={id:editing||uid(),title:$('title').value.trim(),url,category:$('category').value.trim(),description:$('description').value.trim(),notes:$('notes').value.trim(),image};const next=editing?records.map(x=>x.id===editing?obj:x):[obj,...records];if(save(next)){$('editor').close();$('search').value='';$('filter').value='';mode='all';render();toast('Fiche enregistrée, capitaine !')}};
$('cards').onclick=e=>{const b=e.target.closest('button[data-act]');if(!b)return;const card=b.closest('.card'),id=card.dataset.id;if(b.dataset.act==='edit')openEditor(id);if(b.dataset.act==='delete'&&confirm('Supprimer cette fiche ?')){if(save(records.filter(x=>x.id!==id)))toast('Fiche supprimée.')}if(b.dataset.act==='print'){document.body.classList.add('print-card');card.classList.add('printing');window.print();document.body.classList.remove('print-card');card.classList.remove('printing')}};
$('print').onclick=()=>window.print();$('search').oninput=render;$('filter').onchange=()=>{mode='all';render()};$('clear').onclick=()=>{mode='all';$('filter').value='';$('search').value='';render()};
document.querySelectorAll('[data-nav]').forEach(b=>b.onclick=()=>{mode=b.dataset.nav;$('filter').value='';$('search').value='';render()});
$('sideCategories').onclick=e=>{let b=e.target.closest('[data-cat]');if(b){mode='all';$('filter').value=b.dataset.cat;$('search').value='';render()}};
function setView(v){view=v;$('cards').classList.toggle('list',v==='list');['grid','list'].forEach(k=>{$(k+'View').classList.toggle('active',k===v);$(k+'View').setAttribute('aria-pressed',String(k===v))})}
$('gridView').onclick=()=>setView('grid');$('listView').onclick=()=>setView('list');
$('export').onclick=()=>{let blob=new Blob([JSON.stringify(records,null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='cap-sur-emploi.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);toast('Carnet exporté.')};
$('importBtn').onclick=()=>$('importFile').click();
$('importFile').onchange=async e=>{let file=e.target.files[0];if(!file)return;try{let data=JSON.parse(await file.text());if(!Array.isArray(data)||data.some(x=>!x||typeof x!=='object'||Array.isArray(x)))throw Error('Format JSON invalide.');if(!confirm('Remplacer les fiches actuelles par '+data.length+' fiche(s) du fichier ?'))return;let next=data.map(x=>({id:uid(),title:String(x.title??x.nom??''),url:safeUrl(x.url??x.lien??''),category:String(x.category??x.categorie??''),description:String(x.description??''),notes:String(x.notes??''),image:safeImage(x.image??x.imageUrl??'')}));if(save(next)){mode='all';$('filter').value='';$('search').value='';render();toast('Carnet importé.')}}catch(err){toast('Import impossible : '+err.message)}finally{e.target.value=''}};
function openNami(){const p=$('namiPanel');p.hidden=!p.hidden;if(!p.hidden)$('chatInput').focus()}
$('floatingNami').onclick=openNami;$('sideNami').onclick=openNami;$('closeNami').onclick=()=>$('namiPanel').hidden=true;
function say(text,kind){let b=document.createElement('div');b.className='bubble '+kind;b.textContent=text;$('messages').appendChild(b);$('messages').scrollTop=$('messages').scrollHeight}
function respond(q){let s=q.toLocaleLowerCase('fr').normalize('NFD').replace(/[\u0300-\u036f]/g,'');const title=x=>x.title||'Fiche sans titre';let answer;
 if(/lien|site|url/.test(s)){let list=records.filter(x=>safeUrl(x.url));answer=list.length?'Voici les destinations de notre voyage, capitaine :\n'+list.map(x=>'• '+title(x)+' — '+x.url).join('\n'):'Pas encore de lien à bord. Ajoute une fiche quand tu veux !'}
 else if(/note/.test(s)){let list=records.filter(x=>x.notes);answer=list.length?'Voici tes notes personnelles :\n'+list.map(x=>'• '+title(x)+' : '+x.notes).join('\n'):'Aucune note pour le moment. Tu peux noter les prochaines étapes sur chaque fiche.'}
 else if(/combien|bilan|nombre|stat/.test(s))answer='Notre carnet contient '+records.length+' fiche(s), '+records.filter(x=>safeUrl(x.url)).length+' lien(s) et '+records.filter(x=>x.notes).length+' fiche(s) avec des notes. On garde le cap !';
 else if(/conseil|maintenant|faire|candidatur|emploi|cv|entretien/.test(s))answer='Mon conseil, capitaine : choisis une opportunité, vérifie les détails de l’offre, adapte ton CV, puis note ta prochaine étape dans la fiche. Une petite action aujourd’hui vaut mieux qu’une carte jamais explorée !';
 else if(/categorie/.test(s))answer='Tes catégories : '+(allCategories().join(', ')||'aucune pour le moment')+'.';
 else if(/bonjour|salut|merci/.test(s))answer='Toujours prête à naviguer avec toi ! Demande-moi ton bilan, tes liens, tes notes ou un conseil.';
 else {let matches=records.filter(x=>s.length>2&&[x.title,x.category,x.description,x.notes].some(v=>String(v||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').includes(s)));answer=matches.length?'J’ai trouvé ces fiches :\n'+matches.map(x=>'• '+title(x)).join('\n'):'Je suis une aide locale, capitaine ! Je peux te donner le bilan, les liens, les notes, les catégories ou un conseil général. Je ne consulte pas Internet.'}say(q,'user');say(answer,'nami')}
$('chatForm').onsubmit=e=>{e.preventDefault();let q=$('chatInput').value.trim();if(q){$('chatInput').value='';respond(q)}};document.querySelectorAll('[data-question]').forEach(b=>b.onclick=()=>respond(b.dataset.question));
render();
