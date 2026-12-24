const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n};
fetch('content/experience.json',{cache:'no-cache'}).then(r=>r.json()).then(list=>{
  document.querySelector('.roles').append(...list.map(x=>{
    const a=el('article'),box=el('div'),h=el('h3','',x.role+' ');
    h.append(el('small','',x.company));box.append(h,el('p','',x.description));
    a.append(el('span','role-date',x.dates),box,el('span','role-type',x.location));return a}));
  if(location.hash&&!document.body.classList.contains('locked'))document.querySelector(location.hash)?.scrollIntoView();
});
// opening screen: only the headline and arrow until the arrow is pressed
const words=document.querySelector('.hero-words'),arrow=document.querySelector('.round-link');
if(!location.hash){
  document.body.classList.add('locked');scrollTo(0,0);
  arrow.addEventListener('click',e=>{
    if(!document.body.classList.contains('locked'))return;
    e.preventDefault();
    const from=words.getBoundingClientRect();
    document.body.classList.replace('locked','revealed');
    const to=words.getBoundingClientRect();
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
      words.animate([{transform:`translate(${from.left-to.left}px,${from.top-to.top}px)`},{transform:'none'}],{duration:900,easing:'cubic-bezier(.65,0,.25,1)'});
  });
}
