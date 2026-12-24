// Opening screen: the headline alone, then it glides to its place and the page appears.
(()=>{
  const cover=document.querySelector('.cover'),words=cover.querySelector('.cover-words');
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.body.classList.add('covered');
  let timer;
  function open(){
    if(!document.body.classList.contains('covered'))return;
    clearTimeout(timer);
    const from=words.getBoundingClientRect();
    document.body.classList.replace('covered','opened');
    const to=words.getBoundingClientRect();
    if(!still)words.animate([{transform:`translate(${from.left-to.left}px,${from.top-to.top}px)`},{transform:'none'}],{duration:900,easing:'cubic-bezier(.65,0,.25,1)'});
  }
  if(cover.dataset.intro==='arrow')cover.querySelector('.intro-arrow').addEventListener('click',open);
  else timer=setTimeout(open,2500);
})();
