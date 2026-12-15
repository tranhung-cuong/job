// Manual carousel keeps technical reading stable: no automatic motion or skipped content.
const factoryCarousel=document.querySelector('.mcb-factory-carousel');
if(factoryCarousel){
 const slides=[...factoryCarousel.querySelectorAll('.factory-slide')];
 const dots=[...factoryCarousel.querySelectorAll('[data-factory-slide]')];
 let selected=0;
 function showFactory(index){
  selected=(index+slides.length)%slides.length;
  slides.forEach((slide,i)=>slide.hidden=i!==selected);
  dots.forEach((dot,i)=>dot.setAttribute('aria-pressed',String(i===selected)));
  factoryCarousel.querySelector('.factory-slide-count').textContent=String(selected+1).padStart(2,'0')+' / '+String(slides.length).padStart(2,'0');
 }
 dots.forEach(dot=>dot.addEventListener('click',()=>showFactory(Number(dot.dataset.factorySlide))));
 factoryCarousel.querySelector('[data-factory-prev]').addEventListener('click',()=>showFactory(selected-1));
 factoryCarousel.querySelector('[data-factory-next]').addEventListener('click',()=>showFactory(selected+1));
 factoryCarousel.addEventListener('keydown',event=>{
  if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();showFactory(selected+(event.key==='ArrowLeft'?-1:1));}
 });
}
// Existing viewer handles dialog accessibility/focus; normalize its cloned media only.
const detailZoom=document.createElement('button');
detailZoom.type='button';detailZoom.className='figure-detail-zoom';detailZoom.textContent='Phóng lớn';
detailZoom.setAttribute('aria-pressed','false');detailZoom.setAttribute('aria-label','Phóng lớn để đọc chi tiết hình');
document.querySelector('#figure-dialog-close').before(detailZoom);
detailZoom.addEventListener('click',()=>{
 const figure=document.querySelector('#figure-dialog .figure-dialog-content>figure');
 if(!figure)return;
 const expanded=figure.classList.toggle('zoom-expanded');
 detailZoom.setAttribute('aria-pressed',String(expanded));detailZoom.textContent=expanded?'Vừa khung':'Phóng lớn';
 const content=figure.parentElement;content.scrollTop=0;content.scrollLeft=0;
 if(expanded){figure.style.setProperty('--expanded-width',(content.clientWidth*2.25)+'px');}
});
document.querySelectorAll('.mcb-v11 .figure-enlarge').forEach(button=>{
 button.addEventListener('click',()=>{
  const clone=document.querySelector('#figure-dialog .figure-dialog-content>figure');
  if(!clone)return;
  const image=clone.querySelector(':scope>img');
  if(image?.dataset.zoomSrc){image.src=image.dataset.zoomSrc;image.alt=image.dataset.zoomAlt||image.alt;}
  detailZoom.setAttribute('aria-pressed','false');detailZoom.textContent='Phóng lớn';
  detailZoom.hidden=!image&&!clone.querySelector(':scope>svg.rebuilt-source-diagram');
  const vector=clone.querySelector(':scope>svg.rebuilt-source-diagram');
  clone.classList.add(image?'zoom-raster':vector?'zoom-vector':'zoom-rich');
  const title=document.querySelector('#figure-dialog .figure-dialog-bar>span');
  if(title)title.textContent=image?.alt||button.closest('figure').getAttribute('aria-label')||'Hình minh họa kỹ thuật GS Battery';
 });
});
