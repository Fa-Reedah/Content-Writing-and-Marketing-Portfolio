const gallery=document.querySelector('.gallery');
const progress=document.querySelector('.progress');
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const desktop=()=>matchMedia('(min-width:701px)').matches;
const SPEED=8; // pixels per second when drifting on its own
let offset=0,maxOffset=0,direction=1,pausedUntil=Date.now()+2800;
[...gallery.children].forEach((tile,i)=>tile.style.setProperty('--i',i));
function paint(){gallery.style.transform=`translate3d(${-offset}px,0,0)`;progress.style.width=`${9+offset/Math.max(1,maxOffset)*65}%`}
function measure(){if(!desktop()){gallery.style.transform='';return}maxOffset=Math.max(0,gallery.scrollWidth-innerWidth);offset=Math.min(offset,maxOffset);paint()}
function move(by){pausedUntil=Date.now()+4000;offset=Math.max(0,Math.min(maxOffset,offset+by));paint()}
addEventListener('resize',measure);
addEventListener('wheel',e=>{if(!desktop()||!maxOffset)return;e.preventDefault();move(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)},{passive:false});
addEventListener('keydown',e=>{if(!desktop())return;if(e.key==='ArrowRight'||e.key==='PageDown')move(innerWidth*.68);if(e.key==='ArrowLeft'||e.key==='PageUp')move(-innerWidth*.68)});
// hold still while a picture is hovered so its title can be read
let hovering=false;
gallery.addEventListener('mouseover',e=>hovering=!!e.target.closest('.tile'));
gallery.addEventListener('mouseleave',()=>hovering=false);
measure();
if(!still){let last=performance.now();requestAnimationFrame(function drift(now){const dt=Math.min(40,now-last);last=now;
if(desktop()&&!hovering&&Date.now()>pausedUntil&&maxOffset>0){offset+=direction*SPEED*dt/1000;if(offset>=maxOffset){offset=maxOffset;direction=-1}if(offset<=0){offset=0;direction=1}paint()}
requestAnimationFrame(drift)})}
document.querySelector('.nav-menu')?.addEventListener('click',()=>{location.href='portfolio.html'});
