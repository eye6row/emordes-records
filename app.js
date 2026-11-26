(async()=>{
const $=s=>document.querySelector(s);
const res=await fetch('data/records.json');const data=await res.json();const R=data.records;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>'$'+Number(n).toFixed(2).replace(/\.00$/,'');
const genres=[...new Set(R.flatMap(r=>r.genres))].sort();
const sel=new Set();
$('#chips').innerHTML=genres.map(g=>'<button class="chip" aria-pressed="false" data-g="'+esc(g)+'">'+esc(g)+'</button>').join('');
$('#chips').addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;const g=b.dataset.g;sel.has(g)?sel.delete(g):sel.add(g);b.setAttribute('aria-pressed',sel.has(g));render()});
const cmp={title:(a,b)=>a.title.localeCompare(b.title),year:(a,b)=>a.year-b.year,price:(a,b)=>a.price-b.price};
function list(){const q=$('#q').value.trim().toLowerCase();const [k,dir]=$('#sort').value.split('-');
let l=R.filter(r=>(!q||(r.title+' '+r.artist).toLowerCase().includes(q))&&(!sel.size||r.genres.some(g=>sel.has(g))));
l.sort((a,b)=>cmp[k](a,b)||a.title.localeCompare(b.title));if(dir==='desc')l.reverse();return l}
function render(){const l=list();
$('#grid').innerHTML=l.map(r=>{const m=r.images[r.main];return '<li><button class="card" data-id="'+esc(r.id)+'" aria-label="'+esc(r.title+' by '+r.artist+', '+money(r.price)+'. Open details')+'"><div class="img"><img loading="lazy" src="images/t_'+esc(m.src)+'" alt="'+esc(m.label+': '+r.title+' by '+r.artist)+'" width="500" height="500"><span class="price">'+money(r.price)+'</span></div><h2>'+esc(r.title)+'</h2><div class="artist">'+esc(r.artist)+'</div><div class="m tag small">'+r.year+' · '+esc(r.label)+' · '+esc(r.catalog)+'</div><div class="g">'+r.genres.map(g=>'<span>'+esc(g)+'</span>').join('')+'</div><div class="cond">'+esc(r.condition)+'</div></button></li>'}).join('');
$('#empty').hidden=l.length>0;$('#count').textContent=String(R.length).padStart(2,'0')+' RECORDS';
$('#status').textContent=l.length+' of '+R.length+' records shown'}
$('#q').addEventListener('input',render);$('#sort').addEventListener('change',render);
const dlg=$('#dlg');let opener;
function open(id){const r=R.find(x=>x.id===id);let cur=r.main;
const body=()=>{const im=r.images[cur];return '<div class="dgrid"><div><img class="dmain" src="images/'+esc(im.src)+'" alt="'+esc(im.label+': '+r.title)+'"><p class="tag small cap">'+esc(im.label)+'</p><div class="thumbs">'+r.images.map((x,i)=>'<button data-i="'+i+'" aria-pressed="'+(i===cur)+'" aria-label="Show '+esc(x.label)+'"><img src="images/t_'+esc(x.src)+'" alt=""></button>').join('')+'</div></div>'+
'<div><p class="tag small">'+r.year+' · '+esc(r.genres.join(' / '))+'</p><h2 id="dt">'+esc(r.title)+'</h2><p class="dart">'+esc(r.artist)+'</p><dl class="meta"><div><dt>Label</dt><dd>'+esc(r.label)+'</dd></div><div><dt>Catalog</dt><dd>'+esc(r.catalog)+'</dd></div><div><dt>Pressing</dt><dd>'+esc(r.country)+'</dd></div><div><dt>Condition</dt><dd>'+esc(r.condition)+'</dd></div></dl>'+(r.notes?'<p class="tag small" style="margin-top:10px;text-transform:none">'+esc(r.notes)+'</p>':'')+'<p class="pr">'+money(r.price)+' <span class="tag small">provisional ask</span></p></div></div>'+
'<h3>Tracklist</h3><div class="tl">'+r.tracklist.map(s=>'<h4>'+esc(s.section)+'</h4><ul>'+s.tracks.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>').join('')+'</div>'+
'<h3>Price research</h3><p class="tag" style="text-transform:none">'+esc(r.research.summary)+'</p><div class="links">'+r.research.links.map(l=>'<a href="'+esc(l.url)+'" target="_blank" rel="noopener">'+esc(l.label)+' ↗</a>').join('')+'</div>'+
'<p class="caveat">Vinyl is ungraded and unplayed. Pricing is provisional until playback and runout checks are done. Discogs figures are reference statistics, not guaranteed sale prices.</p>'};
const draw=()=>{$('#dbody').innerHTML=body()};draw();
$('#dbody').onclick=e=>{const b=e.target.closest('.thumbs button');if(b){cur=+b.dataset.i;draw();$('#dbody .thumbs button[data-i="'+cur+'"]').focus()}};
dlg.showModal();dlg.scrollTop=0}
$('#grid').addEventListener('click',e=>{const b=e.target.closest('.card');if(b){opener=b;open(b.dataset.id)}});
$('#close').addEventListener('click',()=>dlg.close());
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
dlg.addEventListener('close',()=>opener&&opener.focus());
render();
})();