// A pair always covers the same patch. The two historical panoramas have different canvas origins.
for (const panel of document.querySelectorAll('.project[data-pair]')) {
  const [before, after] = panel.dataset.pair.split('|');
  const correction = panel.id === 'background';
  const reveal = correction ? comparison(panel,'original','corrected') : comparison(panel,before,after);
  const fields = panel.querySelectorAll('[data-patch]');
  const images = panel.querySelectorAll('.sky img');
  const caption = panel.querySelector('figcaption');
  const sky = panel.querySelector('.sky');
  let version=0;
  for (const button of fields) button.onclick=async()=>{
    const id=++version;
    const [key,first,last]=button.dataset.patch.split('|');
    const full=key==='full';
    const pair=[after,before].map(day=>{
      const img=new Image();
      img.src=full && panel.id==='night-five' && day==='22' ? panel.dataset.folder+'/M33.jpg' : panel.dataset.folder+'/'+key+'-'+day+'.jpg'+(panel.dataset.rev?'?v='+panel.dataset.rev:'');
      return img;
    });
    caption.textContent='Loading the same patch of sky…';
    try{await Promise.all(pair.map(img=>img.decode()))}catch{
      if(id===version) caption.textContent='Unable to load both images. Select a field to retry.';
      return;
    }
    if(id!==version)return;
    fields.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    images.forEach((img,i)=>{
      img.src=pair[i].src;
      img.alt=(full?(panel.dataset.folder?.startsWith('triangulum/')?'Triangulum mosaic':'Rosette mosaic'):key)+(correction ? (i?' original':' corrected') : ' on December '+(i?before:after));
    });
    sky.style.aspectRatio=pair[0].naturalWidth+'/'+pair[0].naturalHeight;
    const old=images[1].style;
    old.width=full?panel.dataset.oldWidth:'100%';
    old.left=full?panel.dataset.oldLeft:'0';
    old.height=full?panel.dataset.oldHeight:'100%';
    old.top=full?panel.dataset.oldTop:'0';
    caption.textContent=correction ? (full?'Full sky':key)+' · Original and corrected renderings of the same December 19 data.' : full?first+' → '+last+' across the mosaic. Black marks unobserved sky.':
      key+' · '+first+' → '+last+' min at field center. Same 1,280 × 900 pixels on both dates.';
    reveal(50);
  };
}
const dialog=document.getElementById('native');
if(dialog){
  const img=dialog.querySelector('img'), box=dialog.querySelector('.viewport');
  function scale(width){
    const x=(box.scrollLeft+box.clientWidth/2)/Math.max(box.clientWidth,img.width);
    const y=(box.scrollTop+box.clientHeight/2)/Math.max(box.clientHeight,img.height);
    img.style.width=width+'px';
    box.scrollTo(x*img.width-box.clientWidth/2,y*img.height-box.clientHeight/2);
  }
  function fit(){scale(Math.min(box.clientWidth,box.clientHeight*img.naturalWidth/img.naturalHeight))}
  document.querySelector('#open-native').onclick=()=>{
    dialog.showModal();
    img.onload=fit;
    img.src=img.dataset.src;
    if(img.complete && img.naturalWidth)fit();
  };
  dialog.querySelector('[data-close]').onclick=()=>dialog.close();
  dialog.querySelector('[data-fit]').onclick=fit;
  dialog.querySelector('[data-pixel]').onclick=()=>scale(img.naturalWidth);
  dialog.querySelector('[data-in]').onclick=()=>scale(Math.min(img.width*2,img.naturalWidth*2));
  let start;
  box.onpointerdown=e=>{
    if(e.pointerType!=='mouse')return;
    box.setPointerCapture(e.pointerId);
    start=[e.clientX+box.scrollLeft,e.clientY+box.scrollTop];
  };
  box.onpointermove=e=>{if(start&&box.hasPointerCapture(e.pointerId)) box.scrollTo(start[0]-e.clientX,start[1]-e.clientY)};
  box.onlostpointercapture=()=>{start=null};
}
