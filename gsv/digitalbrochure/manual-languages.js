(() => {
'use strict';
const lang=document.documentElement.lang||'vi';
const assetBase=new URL('.',document.currentScript.src);
// Keep the current chapter when moving between languages.
document.querySelectorAll('.manual-language-menu a').forEach(a=>a.addEventListener('click',()=>{a.hash=location.hash;}));
if(lang==='vi')return;
const normalize=s=>s.replace(/\s+/g,' ').trim();
const attrs=['aria-label','aria-roledescription','title','placeholder','alt'];
fetch(new URL('manual-ui-'+lang+'.json',assetBase)).then(r=>{if(!r.ok)throw Error('Language UI data unavailable');return r.json();}).then(dictionary=>{
 function translate(value){
  const key=normalize(value);let result=dictionary[key];
  const faq=key.match(/^Câu (\d+)–(\d+) \/ (\d+)$/);
  const page=key.match(/^Trang (\d+) trên (\d+)$/);
  if(faq)result=lang==='en'?`Questions ${faq[1]}–${faq[2]} / ${faq[3]}`:`質問 ${faq[1]}–${faq[2]} / ${faq[3]}`;
  if(page)result=lang==='en'?`Page ${page[1]} of ${page[2]}`:`${page[2]}ページ中${page[1]}ページ`;
  if(result===undefined||result===key)return value;
  return (value.match(/^\s*/)?.[0]||'')+result+(value.match(/\s*$/)?.[0]||'');
 }
 function update(root){
  if(root.nodeType===Node.TEXT_NODE){if(!root.parentElement?.closest('script,style,.manual-language-menu')){const v=translate(root.nodeValue);if(v!==root.nodeValue)root.nodeValue=v;}return;}
  if(root.nodeType!==Node.ELEMENT_NODE||root.matches('script,style,.manual-language-menu'))return;
  for(const attr of attrs){if(root.hasAttribute(attr)){const v=root.getAttribute(attr),next=translate(v);if(v!==next)root.setAttribute(attr,next);}}
  for(const child of root.childNodes)update(child);
 }
 update(document.body);
 const observer=new MutationObserver(mutations=>{for(const m of mutations){if(m.type==='childList')m.addedNodes.forEach(update);else if(m.type==='characterData')update(m.target);else update(m.target);}});
 observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attrs});
}).catch(error=>console.error('Manual language UI:',error.message));
})();
