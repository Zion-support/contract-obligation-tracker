(() => {
 const button=document.getElementById('review-sample');
 const status=document.getElementById('sample-status');
 let table=document.querySelector('.sample table');
 const sample=table.cloneNode(true);
 button.addEventListener('click',()=>{
  const next=sample.cloneNode(true);
  table.replaceWith(next);
  table=next;
  status.textContent=button.dataset.success;
 });
 button.hidden=false;
})();
