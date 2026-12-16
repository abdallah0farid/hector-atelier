import { L } from './components.mjs';

const FILMS = [
  { key:'campaign', format:'9 / 16', seconds:9, en:'Studio silhouette', ar:'خطوط في الاستوديو', tag:{en:'Campaign sample',ar:'عينة حملة'}, note:{en:'A seated model in a light suit against a muted studio backdrop.',ar:'موديل ببدلة فاتحة وهو قاعد في استوديو بخلفية هادية.'}, source:'https://www.pexels.com/video/a-man-sitting-on-the-chair-7344556/' },
  { key:'collection', format:'9 / 17', seconds:9, en:'A palette of sand', ar:'درجات الرمال', tag:{en:'Collection introduction',ar:'مقدمة مجموعة'}, note:{en:'A beige knit with tan trousers, shown in a clean studio.',ar:'تريكو بيج مع بنطلون رملي في استوديو بسيط.'}, source:'https://www.pexels.com/video/a-man-in-a-beige-sweater-and-tan-pants-9558735/' },
  { key:'garment', format:'16 / 9', seconds:8, en:'Denim up close', ar:'الجينز عن قرب', tag:{en:'Garment demonstration',ar:'عرض تفاصيل قطعة'}, note:{en:'A close view of the denim seam and stitching. No specific catalogue item is shown.',ar:'لقطة قريبة لخياطة الجينز والدرزة. مش تصوير لقطعة من الكتالوج.'}, source:'https://www.pexels.com/video/close-up-footage-of-a-denim-jeans-7792882/' },
  { key:'fabric', format:'16 / 9', seconds:5, en:'Reading a weave', ar:'نسيج القماش', tag:{en:'Fabric study',ar:'تفاصيل القماش'}, note:{en:'The camera shows the surface and weave of a fabric. This is not a material claim about our catalogue.',ar:'لقطة للسطح والنسيج. مش بيان عن خامة أي قطعة في الكتالوج.'}, source:'https://www.pexels.com/video/closeup-view-of-uniform-fabric-texture-30104859/' },
  { key:'editorial', format:'9 / 17', seconds:7, en:'An editorial pose', ar:'لقطة تحريرية', tag:{en:'Fashion editorial',ar:'تصوير أزياء'}, note:{en:'A model in dark tailoring and boots, seated against sculptural fabric.',ar:'موديل ببدلة غامقة وبوت، قاعد وسط قماش متشكل.'}, source:'https://www.pexels.com/video/a-model-wearing-a-suit-and-black-boots-8893569/' },
];

export function filmCard(key) {
  const clip=FILMS.find(x=>x.key===key);
  const play=L({en:'Play sample',ar:'شغّل العينة'});
  return `<article class="film-card" id="film-${clip.key}"><div class="film-card__frame" style="--film-ratio:${clip.format}">
    <div class="film-media"><img src="/assets/film/${clip.key}.webp" alt="" loading="lazy"><button type="button" class="btn film-play" data-film="${clip.key}" aria-label="${play}: ${L(clip)}"><span aria-hidden="true">▶</span> ${play}</button></div></div>
    <div class="film-card__caption"><div class="eyebrow">${L(clip.tag)}</div><h3>${L(clip)}</h3><p class="small">${L(clip.note)}</p><div class="film-credit"><span>${L({en:'Stock sample · Silent',ar:'عينة من مكتبة فيديو · بدون صوت'})} · <bdi>0:${String(clip.seconds).padStart(2,'0')}</bdi></span><a href="${clip.source}" target="_blank" rel="noopener noreferrer">${L({en:'Source on Pexels',ar:'المصدر على Pexels'})}</a></div><p class="small" data-film-status role="status"></p></div>
  </article>`;
}

export function bindFilms(root) {
  root.querySelectorAll('[data-film]').forEach(btn => btn.addEventListener('click', async () => {
    const clip=FILMS.find(x=>x.key===btn.dataset.film);
    const media=btn.closest('.film-media');
    const status=btn.closest('.film-card').querySelector('[data-film-status]');
    const fail=()=>{
      if(!media.isConnected)return;
      media.querySelector('img').hidden=false;
      btn.hidden=false;
      btn.disabled=false;
      btn.removeAttribute('aria-busy');
      status.textContent=L({en:'The video did not load. Try again or open the source.',ar:'الفيديو ما اتحمّلش. جرّب تاني أو افتح المصدر.'});
      btn.focus({preventScroll:true});
    };
    btn.disabled=true;
    btn.setAttribute('aria-busy','true');
    status.textContent=L({en:'Loading the video…',ar:'جاري تحميل الفيديو…'});
    const url=`/assets/film/${clip.key}.mp4`;
    let blob;
    for(let i=0;i<2 && media.isConnected;i++){
      try {
        const response=await fetch(url,{signal:AbortSignal.timeout(12000), cache:i?'reload':'default'});
        if(!response.ok || !response.headers.get('content-type')?.includes('video/mp4')) throw new Error('Video unavailable');
        blob=await response.blob();
        if(blob.size>0)break;
      } catch { /* Allow one retry for a transient edge failure. */ }
    }
    if(!media.isConnected)return;
    if(!blob?.size){fail();return;}
    const video=document.createElement('video');
    video.controls=true;
    video.playsInline=true;
    video.muted=true;
    video.defaultMuted=true;
    video.preload='auto';
    video.poster=`/assets/film/${clip.key}.webp`;
    video.setAttribute('aria-label',`${L(clip)}. ${L(clip.note)}`);
    video.tabIndex=0;
    const src=URL.createObjectURL(blob);
    const watch=new MutationObserver(()=>{
      if(!media.isConnected){URL.revokeObjectURL(src);watch.disconnect();}
    });
    watch.observe(root,{childList:true,subtree:true});
    video.addEventListener('error',()=>{
      URL.revokeObjectURL(src); watch.disconnect(); video.remove(); fail();
    },{once:true});
    video.addEventListener('play',()=>root.querySelectorAll('video').forEach(v=>{ if(v!==video) v.pause(); }));
    status.textContent='';
    media.querySelector('img').hidden=true;
    btn.hidden=true;
    media.append(video);
    video.src=src;
    video.focus({preventScroll:true});
    video.play().catch(()=>{});
  }));
}

export function filmPage() {
  return {title:'Film Room | HECTOR ATELIER',html:`<div class="page-hero edit-mast"><div class="wrap"><div class="eyebrow">HECTOR ATELIER · 02</div><h1>${L({en:'The Film Room',ar:'أفلام هيكتور'})}</h1><p class="lede">${L({en:'Five short references for styling, tailoring and texture. These are stock samples, not HECTOR ATELIER footage or endorsements.',ar:'خمس عينات قصيرة للإلهام في التنسيق والخياطة والخامات. دي فيديوهات تجريبية من مكتبة، مش تصوير لهيكتور ولا إعلان من الموديلات.'})}</p></div></div><div class="wrap section film-grid">${FILMS.map(c=>filmCard(c.key)).join('')}</div>`};
}
