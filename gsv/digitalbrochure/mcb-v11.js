// One consistent enlargement control for original and rebuilt technical figures.
const figureDialog = document.getElementById('figure-dialog');
const figureDialogContent = figureDialog.querySelector('.figure-dialog-content');
let figureTrigger;
document.querySelectorAll('.mcb-v11 .figure-enlarge').forEach(button => {
 button.addEventListener('click',()=>{
  figureTrigger=button;
  const source=button.closest('figure');
  const clone=source.cloneNode(true);
  clone.querySelectorAll('.figure-enlarge').forEach(node=>node.remove());
  clone.querySelectorAll('[id]').forEach(node=>{
   const old=node.id;const next='zoom-'+old;
   clone.querySelectorAll('*').forEach(item=>{
    [...item.attributes].forEach(attr=>{
     if(attr.value.includes('url(#'+old+')'))item.setAttribute(attr.name,attr.value.replaceAll('url(#'+old+')','url(#'+next+')'));
     if(['aria-labelledby','aria-describedby'].includes(attr.name))item.setAttribute(attr.name,attr.value.split(' ').map(v=>v===old?next:v).join(' '));
     if(attr.value==='#'+old)item.setAttribute(attr.name,'#'+next);
    });
   });
   node.id=next;
  });
  clone.querySelectorAll('img').forEach(img=>img.loading='eager');
  figureDialogContent.replaceChildren(clone);
  figureDialog.showModal();
  document.getElementById('figure-dialog-close').focus();
 });
});
function closeFigure(){figureDialog.close();figureTrigger?.focus({preventScroll:true});}
document.getElementById('figure-dialog-close').addEventListener('click',closeFigure);
figureDialog.addEventListener('click',event=>{if(event.target===figureDialog)closeFigure();});
figureDialog.addEventListener('close',()=>figureTrigger?.focus({preventScroll:true}));
