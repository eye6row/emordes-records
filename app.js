(async()=>{
const $=s=>document.querySelector(s);
const data=await (await fetch('data/records.json',{cache:'no-cache'})).json();const R=data.records;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>n==null?'PRICE TBD':'$'+Number(n).toFixed(2).replace(/\.00$/,'');
const th=s=>{const i=s.lastIndexOf('/');return 'images/t_'+s.slice(i+1)};
const full=s=>'images/'+s;
const sleeve=r=>r.sleeveCondition?('SLEEVE '+r.sleeveCondition.replace(/^sleeve\s*/i,'')):(r.condition||'').split('.')[0];
const views=r=>{const m=r.images[r.main||0];const o=r.images.find((x,i)=>i!==(r.main||0));return o?[m,o]:[m]};
const genres=[...new Set(R.flatMap(r=>r.genres||[]))].sort();
const sel=new Set();
$('#genres').innerHTML=genres.map(g=>'<button class="gb" aria-pressed="false" data-g="'+esc(g)+'">'+esc(g)+'</button>').join('');
$('#genres').onclick=e=>{const b=e.target.closest('.gb');if(!b)return;const g=b.dataset.g;sel.has(g)?sel.delete(g):sel.add(g);b.setAttribute('aria-pressed',sel.has(g));render()};
const cmp={title:(a,b)=>a.title.localeCompare(b.title),year:(a,b)=>a.year-b.year,price:(a,b)=>(a.price??1e9)-(b.price??1e9)};
function list(){const q=$('#q').value.trim().toLowerCase();const [k,d]=$('#sort').value.split('-');
const mn=parseFloat($('#pmin').value),mx=parseFloat($('#pmax').value);
let l=R.filter(r=>(!q||(r.title+' '+r.artist).toLowerCase().includes(q))&&(!sel.size||(r.genres||[]).some(g=>sel.has(g)))&&(isNaN(mn)||(r.price!=null&&r.price>=mn))&&(isNaN(mx)||(r.price!=null&&r.price<=mx)));
l.sort((a,b)=>cmp[k](a,b)||a.title.localeCompare(b.title));if(d==='desc')l.reverse();return l}
const mail=r=>'mailto:jh@emordes.studio?subject='+encodeURIComponent('Record inquiry: '+r.artist+' - '+r.title)+'&body='+encodeURIComponent('Hi, is this still available?\n\n'+r.artist+' - '+r.title+' ('+r.year+', '+r.catalog+')\nAsk: '+money(r.price));
function faces(v,r,big){const a=v[0];const b=v[1];
return '<div class="inner"><div class="face"><img '+(big?'':'loading="lazy" ')+'src="'+(big?full(a.src):th(a.src))+'" alt="'+esc(a.label+': '+r.title+' by '+r.artist)+'"></div>'+(b?'<div class="face bk"><img '+(big?'':'loading="lazy" ')+'src="'+(big?full(b.src):th(b.src))+'" alt="'+esc(b.label+': '+r.title+' by '+r.artist)+'"></div>':'')+'</div>'}
function render(){const l=list();
$('#grid').innerHTML=l.map(r=>{const v=views(r);const two=v.length>1;
return '<li class="card" data-id="'+esc(r.id)+'"><div class="well">'+(two?'<button class="flip" aria-pressed="false" aria-label="Flip sleeve: '+esc(r.title)+'. Showing '+esc(v[0].label)+'">'+faces(v,r)+'<span class="fi" aria-hidden="true">⟲</span><span class="fl" aria-hidden="true">'+esc(v[0].label)+'</span></button>':'<div class="flip static">'+faces(v,r)+'</div>')+'</div><div class="meta"><span class="a">'+esc(r.artist)+'</span><button class="t view">'+esc(r.title)+'</button><span class="s">'+r.year+' · '+esc(r.label)+' · '+esc(r.catalog)+'</span><span><span class="badge">'+esc(sleeve(r))+'</span></span><span class="price">'+money(r.price)+'</span><div class="acts"><button class="view">VIEW RECORD</button><a href="'+mail(r)+'">INQUIRE</a></div></div></li>'}).join('');
$('#empty').hidden=l.length>0;$('#count').textContent=l.length+(l.length===1?' RECORD':' RECORDS')+(l.length!==R.length?' OF '+R.length:'')}
['#q','#pmin','#pmax'].forEach(s=>$(s).addEventListener('input',render));$('#sort').onchange=render;
$('#clear').onclick=()=>{sel.clear();document.querySelectorAll('.gb').forEach(b=>b.setAttribute('aria-pressed','false'));$('#q').value='';$('#pmin').value='';$('#pmax').value='';render()};
$('#ftoggle').onclick=e=>{const o=$('#fbody').classList.toggle('open');e.target.setAttribute('aria-expanded',o)};
function doFlip(btn,r){const c=btn.closest('.well,.dwell')||btn.parentElement.querySelector('.dwell');if(!c)return;const f=c.classList.toggle('flipped');const v=views(r);const cur=v[f?1:0];btn.setAttribute('aria-pressed',f);
const lb=c.querySelector('.fl');if(lb)lb.textContent=cur.label;
if(btn.classList.contains('flip'))btn.setAttribute('aria-label','Flip sleeve: '+r.title+'. Showing '+cur.label);return cur}
const dlg=$('#dlg');let opener;
function open(r){const v=views(r);const two=v.length>1;
const tl=(r.tracklist||[]).length?'<h3>TRACKLIST</h3><div class="tl">'+r.tracklist.map(s=>'<h4>'+esc(s.section)+'</h4><ul>'+s.tracks.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>').join('')+'</div>':'';
const rs=r.research?'<h3>PRICE RESEARCH</h3><p style="text-transform:none">'+esc(r.research.summary)+'</p><div class="links">'+(r.research.links||[]).map(l=>'<a href="'+esc(l.url)+'" target="_blank" rel="noopener">'+esc(l.label)+' ↗</a>').join('')+'</div>':'';
$('#dbody').innerHTML='<div class="dgrid"><div><div class="dwell"><div class="flip static" style="aspect-ratio:1;perspective:1400px">'+faces(v,r,true)+'</div></div>'+(two?'<button class="dflipbtn" aria-pressed="false">⟲ FLIP SLEEVE</button>':'')+'<p id="dcap" class="s" aria-live="polite" style="margin-top:8px;color:#767676">'+esc(v[0].label)+'</p></div><div><p style="color:#767676">'+r.year+' · '+esc((r.genres||[]).join(' / '))+'</p><h2 id="dt">'+esc(r.artist)+' — '+esc(r.title)+'</h2><p class="price" style="font-size:24px">'+money(r.price)+' <span style="font-size:10px;font-weight:400;color:#767676">PROVISIONAL ASK</span></p><p class="syn">'+esc(r.synopsis||'')+'</p><dl><div><dt>LABEL</dt><dd>'+esc(r.label)+'</dd></div><div><dt>CATALOG</dt><dd>'+esc(r.catalog)+'</dd></div><div><dt>PRESSING</dt><dd>'+esc(r.country||'')+'</dd></div><div><dt>SLEEVE</dt><dd>'+esc(r.sleeveCondition?('Sleeve '+r.sleeveCondition.replace(/^sleeve\s*/i,'')):(r.condition||''))+'</dd></div><div><dt>VINYL</dt><dd>'+esc(r.vinylCondition||'Not graded')+'</dd></div></dl>'+(r.notes?'<p class="syn">'+esc(r.notes)+'</p>':'')+'<div class="acts"><a href="'+mail(r)+'">INQUIRE</a></div></div></div>'+tl+rs+'<p class="caveat">Vinyl is ungraded and unplayed. Sleeve grade is a photo estimate. Pricing is provisional until playback and runout checks. Discogs figures are reference statistics, not guaranteed sale prices.</p>';
const fb=$('#dbody .dflipbtn');if(fb)fb.onclick=()=>{const cur=doFlip(fb,r);$('#dcap').textContent=cur.label;fb.setAttribute('aria-label','Flip sleeve. Showing '+cur.label)};
dlg.showModal();dlg.scrollTop=0}
$('#grid').addEventListener('click',e=>{const li=e.target.closest('.card');if(!li)return;const r=R.find(x=>x.id===li.dataset.id);
const f=e.target.closest('button.flip');if(f){doFlip(f,r);return}
if(e.target.closest('button.view')){opener=e.target.closest('button.view');open(r)}});
$('#close').onclick=()=>dlg.close();dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
dlg.addEventListener('close',()=>opener&&opener.focus());
render();
})();