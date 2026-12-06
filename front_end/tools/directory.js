// Each audience arrives as one short sequence, when it enters the viewport.
(() => {
 if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
 const groups=document.querySelectorAll('.directory-group,.directory-guides');
 const observer=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{
   if(!entry.isIntersecting)return;
   entry.target.classList.add('directory-present');
   observer.unobserve(entry.target);
  });
 },{threshold:.08});
 groups.forEach(group=>{
  group.querySelectorAll('.directory-row').forEach((row,index)=>{
   row.style.setProperty('--arrival-delay',`${Math.min(index,4)*30}ms`);
  });
  observer.observe(group);
 });
})();
