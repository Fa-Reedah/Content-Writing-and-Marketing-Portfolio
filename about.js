const get=n=>fetch(`content/${n}.json`,{cache:'no-cache'}).then(r=>r.json());
const make=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n};
get('about').then(a=>{
  document.querySelector('#me-heading').textContent=a.heading||'';
  document.querySelector('#me-intro').textContent=a.intro||'';
  document.querySelector('#me-story').innerHTML=a.story||'';
  if(a.photo){const i=document.querySelector('#me-photo');i.src=a.photo;i.hidden=false}
  if(location.hash)document.querySelector(location.hash)?.scrollIntoView();
});
Promise.all([get('work'),get('posts')]).then(([work,posts])=>{
  const all=[...work.map(i=>({...i,type:'work'})),...posts.map(i=>({...i,type:'posts'}))];
  document.querySelector('#picks').append(...all.filter(i=>i.featured).slice(0,4).map(i=>{
    const a=make('a');a.href=`post.html?type=${i.type}&id=${encodeURIComponent(i.slug)}`;
    const img=make('img','pic');if(i.image)img.src=i.image;img.alt='';
    a.append(img,make('span','label',i.client||i.topic),make('h3','',i.title),make('span','more','Read more →'));return a}));
});
