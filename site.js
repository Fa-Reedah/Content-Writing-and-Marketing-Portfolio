const page=document.body.dataset.page;
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n};
const load=name=>fetch(`content/${name}.json`,{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error(name);return r.json()});
const date=d=>d?new Date(d+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}):'';
const picture=item=>{const i=el('img','pic');if(item.image)i.src=item.image;i.alt='';i.loading='lazy';return i};

function listing(items,key,type){
  const list=document.querySelector('#list'),filters=document.querySelector('#filters'),search=document.querySelector('#search');
  let active='All';
  if(type==='posts')items.sort((a,b)=>(b.date||'').localeCompare(a.date||''));
  const draw=()=>{
    const q=(search?.value||'').toLowerCase();
    const shown=items.filter(i=>(active==='All'||i[key]===active)&&`${i.title} ${i.summary}`.toLowerCase().includes(q));
    list.replaceChildren(...shown.map(i=>{
      const a=el('a');a.href=`post.html?type=${type}&id=${encodeURIComponent(i.slug)}`;
      const text=el('div');
      text.append(el('span','label',[i.client,i[key],date(i.date)].filter(Boolean).join(' · ')),el('h2','',i.title),el('p','',i.summary),el('span','more','Read more →'));
      a.append(picture(i),text);return a;
    }));
    if(!shown.length)list.append(el('p','','Nothing here yet.'));
  };
  ['All',...new Set(items.map(i=>i[key]).filter(Boolean))].forEach(name=>{
    const b=el('button','',name);b.setAttribute('aria-pressed',name===active);
    b.onclick=()=>{active=name;[...filters.children].forEach(c=>c.setAttribute('aria-pressed',c===b));draw()};
    filters.append(b);
  });
  search?.addEventListener('input',draw);
  draw();
}

function single(items){
  const box=document.querySelector('#post'),id=new URLSearchParams(location.search).get('id');
  const p=items.find(i=>i.slug===id);
  if(!p){box.append(el('h1','','Page not found'));return}
  document.title=`${p.title} — Saka Fareedah`;
  box.append(el('h1','',p.title),el('span','label',[p.client,p.topic||p.discipline,date(p.date)].filter(Boolean).join(' · ')),el('p','',p.summary));
  if(p.image)box.append(picture(p));
  const body=el('div','body');body.innerHTML=p.body||'';box.append(body);
  if(p.source){const a=el('a','more','View the original ↗');a.href=p.source;a.target='_blank';a.rel='noreferrer';box.append(a)}
}

const type=page==='work'?'work':page==='blog'?'posts':new URLSearchParams(location.search).get('type')==='work'?'work':'posts';
load(type).then(items=>page==='post'?single(items):listing(items,type==='work'?'discipline':'topic',type))
  .catch(()=>{(document.querySelector('#list')||document.querySelector('#post')).textContent='Could not load the content. Please refresh.'});
