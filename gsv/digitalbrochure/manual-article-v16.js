(() => {
'use strict';
const picker=document.querySelector('#chapter-picker');
const desktop=matchMedia('(min-width:801px)');
function syncPicker(){picker.open=desktop.matches;}
syncPicker();desktop.addEventListener('change',syncPicker);
// Retain the original chapter navigation, tabs and FAQ behaviours.
new MutationObserver(()=>{if(desktop.matches&&!picker.open)picker.open=true;}).observe(picker,{attributes:true,attributeFilter:['open']});
const arrow=(right=false)=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${right?'m9 5 7 7-7 7':'m15 5-7 7 7 7'}"/></svg>`;
const expand='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6M10 7v6m-3-3h6"/></svg>';
const groups=[];
// Give native chart cards the same enlargement affordance without rasterizing them.
document.querySelectorAll('.charge-card,.mcb-chart').forEach(card=>{if(!card.closest('figure')&&card.querySelector('svg')){const figure=document.createElement('figure');figure.className='article-chart-figure';card.before(figure);figure.append(card);}});

const selectors='.product-family-grid,.component-photos,.charger-images,.source-gallery,.mcb-product-showcase,.mcb-anatomy-spread,.mcb-device-grid,.factory-slides,.mcb-chart-pair,.charge-grid';
document.querySelectorAll(selectors).forEach(container=>{
 const items=[...container.children].filter(el=>el.matches('figure')||el.querySelector('figure'));
 if(items.length<2)return;
 const track=document.createElement('div');track.className='article-carousel-track';
 container.classList.add('article-carousel');container.setAttribute('role','region');container.setAttribute('aria-roledescription','trình chiếu');container.setAttribute('aria-label','Hình minh họa kỹ thuật');
 items.forEach(item=>{item.hidden=false;item.classList.add('article-slide');track.append(item);});
 container.append(track);
 const bar=document.createElement('div');bar.className='article-carousel-bar';
 bar.innerHTML='<span class="article-range" aria-live="polite"></span><div class="article-carousel-actions"><button type="button" aria-label="Hình trước">'+arrow()+'</button><button type="button" aria-label="Hình tiếp theo">'+arrow(true)+'</button></div>';
 container.append(bar);
 const [prev,next]=bar.querySelectorAll('button');let active=0;
 const visible=()=>matchMedia('(max-width:800px)').matches?1:2;
 function update(){const width=items[0].getBoundingClientRect().width+16;if(width>16)active=Math.round(track.scrollLeft/width);prev.disabled=active===0;next.disabled=active+visible()>=items.length;bar.querySelector('.article-range').textContent=`${String(active+1).padStart(2,'0')}–${String(Math.min(active+visible(),items.length)).padStart(2,'0')} / ${String(items.length).padStart(2,'0')}`;}
 function move(delta){const target=Math.max(0,Math.min(items.length-visible(),active+delta*visible()));track.scrollTo({left:target*(items[0].getBoundingClientRect().width+16),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});}
 prev.addEventListener('click',()=>move(-1));next.addEventListener('click',()=>move(1));track.addEventListener('scroll',update,{passive:true});new ResizeObserver(update).observe(track);update();
 groups.push(items.map(item=>item.matches('figure')?item:item.querySelector('figure')));
});
// All figure types use one viewer; source diagrams and annotations remain intact.
const figures=[...document.querySelectorAll('.knowledge-content figure')].filter(f=>f.querySelector('img,svg'));
figures.forEach(f=>{f.style.position='relative';if(!f.querySelector('.figure-enlarge,.article-open')){const b=document.createElement('button');b.type='button';b.className='article-open';b.setAttribute('aria-label','Phóng to hình minh họa');b.innerHTML=expand;f.append(b);}const img=f.querySelector('img');if(img)img.style.cursor='zoom-in';});
const dialog=document.createElement('dialog');dialog.className='manual-viewer';dialog.setAttribute('aria-label','Xem hình minh họa');
dialog.innerHTML='<div class="manual-viewer-bar"><span class="manual-viewer-title"></span><div class="manual-viewer-actions"><span class="manual-viewer-count" aria-live="polite"></span><button type="button" class="viewer-prev" aria-label="Hình trước">'+arrow()+'</button><button type="button" class="viewer-next" aria-label="Hình tiếp theo">'+arrow(true)+'</button><button type="button" class="viewer-close" aria-label="Đóng cửa sổ xem hình"><svg viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg></button></div></div><div class="manual-viewer-stage"></div>';
document.body.append(dialog);
let gallery=[],index=0,trigger=null,serial=0;
const stage=dialog.querySelector('.manual-viewer-stage');
function render(){const original=gallery[index],clone=original.cloneNode(true);clone.removeAttribute('id');clone.removeAttribute('style');clone.className='viewer-figure';clone.querySelectorAll('button').forEach(x=>x.remove());
 const ids=new Map();clone.querySelectorAll('[id]').forEach(el=>{const old=el.id,fresh=`viewer-${++serial}-${old}`;ids.set(old,fresh);el.id=fresh;});
 clone.querySelectorAll('*').forEach(el=>{for(const attr of [...el.attributes]){let value=attr.value;ids.forEach((fresh,old)=>{value=value.replaceAll(`url(#${old})`,`url(#${fresh})`);if(value===`#${old}`)value=`#${fresh}`;});if(value!==attr.value)el.setAttribute(attr.name,value);}});
 clone.querySelectorAll('img').forEach(img=>{img.loading='eager';img.removeAttribute('width');img.removeAttribute('height');});
 stage.replaceChildren(clone);stage.scrollTo(0,0);
 dialog.querySelector('.manual-viewer-title').textContent=original.querySelector('img')?.alt||original.querySelector('svg')?.getAttribute('aria-label')||original.querySelector('figcaption')?.textContent||'GS Battery · Hình minh họa kỹ thuật';
 dialog.querySelector('.manual-viewer-count').textContent=`${index+1} / ${gallery.length}`;
 dialog.querySelector('.viewer-prev').disabled=gallery.length<2;dialog.querySelector('.viewer-next').disabled=gallery.length<2;
}
function move(delta){index=(index+delta+gallery.length)%gallery.length;render();}
dialog.querySelector('.viewer-prev').addEventListener('click',()=>move(-1));dialog.querySelector('.viewer-next').addEventListener('click',()=>move(1));dialog.querySelector('.viewer-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowLeft'?-1:1);}});
dialog.addEventListener('close',()=>trigger?.focus({preventScroll:true}));
document.addEventListener('click',e=>{const source=e.target.closest('.knowledge-content figure');if(!source||!figures.includes(source)||!e.target.closest('img,.figure-enlarge,.article-open'))return;
 e.preventDefault();e.stopImmediatePropagation();trigger=source.querySelector('.figure-enlarge,.article-open');gallery=groups.find(g=>g.includes(source))||figures.filter(f=>f.closest('.knowledge-section')===source.closest('.knowledge-section'));index=gallery.indexOf(source);render();dialog.showModal();dialog.querySelector('.viewer-close').focus();},true);
})();
