'use strict';
(() => {
 const dialog=document.getElementById('preset-dialog');
 const items=[...document.querySelectorAll('.preset-open')];
 let index=0, opener=null;
 function display(i){
  index=(i+items.length)%items.length;
  const {preview,palette,name}=items[index].dataset;
  document.getElementById('preset-title').textContent=name;
  const full=document.getElementById('preset-full');full.src=preview;full.alt=name+' full mod loader interface concept';
  const colors=document.getElementById('preset-palette');colors.src=palette;colors.alt=name+' colour palette';
  document.getElementById('preset-download').href=preview;
  document.getElementById('preset-position').textContent=`${index+1} / ${items.length}`;
 }
 document.querySelectorAll('[data-preview]').forEach(button=>button.addEventListener('click',()=>{opener=button;display(items.findIndex(item=>item.dataset.preview===button.dataset.preview));dialog.showModal();}));
 document.getElementById('preset-prev').addEventListener('click',()=>display(index-1));
 document.getElementById('preset-next').addEventListener('click',()=>display(index+1));
 document.getElementById('preset-close').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('keydown',event=>{if(event.key==='ArrowRight'){event.preventDefault();display(index+1);}else if(event.key==='ArrowLeft'){event.preventDefault();display(index-1);}});
 dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();}});
 dialog.addEventListener('close',()=>opener?.focus());
})();
