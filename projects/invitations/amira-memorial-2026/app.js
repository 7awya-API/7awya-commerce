const CHAT_ENDPOINT='https://garhy.ai/api/wird-amira';
const DHIKR_BUBBLES=Object.freeze([
  'سبحان الله',
  'الحمد لله',
  'الله أكبر',
  'لا إله إلا الله',
  'أستغفر الله',
  'سبحان الله وبحمده',
  'اللهم صل وسلم على نبينا محمد',
  'اللهم ارحم أميرة',
  'اللهم اغفر لأميرة وارحمها',
  'اللهم آنس وحشتها ونوّر قبرها'
]);
const BUBBLE_PREF='amiraMemorialDhikrBubbleEnabled';

function normalizeChatText(value,max=2000){
  return String(value??'').replace(/\r\n/g,'\n').trim().slice(0,max);
}

function compactClientHistory(history,maxItems=10,maxChars=7000){
  const out=[];let chars=0;
  for(let i=history.length-1;i>=0&&out.length<maxItems;i--){
    const item=history[i];
    if(!item||!['user','assistant'].includes(item.role))continue;
    const content=normalizeChatText(item.content);
    if(!content)continue;
    if(chars+content.length>maxChars)break;
    chars+=content.length;
    out.unshift({role:item.role,content});
  }
  return out;
}

function appendMessage(node,role,text){
  const article=document.createElement('article');
  article.className='islamic-chat-message '+(role==='user'?'from-user':'from-assistant');
  const label=document.createElement('small');
  label.textContent=role==='user'?'أنت':'مساعد وِرد أميرة الإسلامي';
  const body=document.createElement('p');
  body.textContent=text;
  article.append(label,body);
  node.append(article);
  node.scrollTop=node.scrollHeight;
}

function createIslamicChat({dialog,openButton,closeButton,form,input,messagesNode,statusNode,quickNode,endpoint=CHAT_ENDPOINT}){
  const history=[];let controller=null;
  const setBusy=(busy,message='')=>{
    input.disabled=busy;
    form.querySelector('button[type="submit"]').disabled=busy;
    form.setAttribute('aria-busy',String(busy));
    statusNode.textContent=message;
  };
  const open=()=>{if(!dialog.open)dialog.showModal();requestAnimationFrame(()=>input.focus({preventScroll:true}))};
  const close=()=>{
    controller?.abort();controller=null;setBusy(false,'');
    if(dialog.open)dialog.close();
    openButton.focus({preventScroll:true});
  };
  const submit=async event=>{
    event.preventDefault();
    if(input.disabled)return;
    const text=normalizeChatText(input.value);
    if(!text)return;
    history.push({role:'user',content:text});appendMessage(messagesNode,'user',text);input.value='';
    if(!navigator.onLine){statusNode.textContent='يلزم الاتصال بالإنترنت لاستخدام المساعد الإسلامي.';return}
    setBusy(true,'جارٍ إعداد الإجابة…');
    controller=new AbortController();
    const timeout=setTimeout(()=>controller?.abort(),45000);
    try{
      const response=await fetch(endpoint,{
        method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',cache:'no-store',
        body:JSON.stringify({messages:compactClientHistory(history)}),signal:controller.signal
      });
      let payload=null;try{payload=await response.json()}catch{}
      if(!response.ok)throw new Error(normalizeChatText(payload?.error,300)||'تعذر الحصول على رد من المساعد.');
      const reply=normalizeChatText(payload?.reply,7000);
      if(!reply)throw new Error('لم يُرجع المساعد إجابة صالحة.');
      history.push({role:'assistant',content:reply});appendMessage(messagesNode,'assistant',reply);statusNode.textContent='';
    }catch(error){
      statusNode.textContent=error?.name==='AbortError'?'انتهت مهلة الاتصال بالمساعد. أعد المحاولة.':normalizeChatText(error?.message,300)||'تعذر الاتصال بالمساعد حاليًا.';
    }finally{
      clearTimeout(timeout);controller=null;setBusy(false,statusNode.textContent);input.focus({preventScroll:true});
    }
  };
  openButton.addEventListener('click',open);closeButton.addEventListener('click',close);form.addEventListener('submit',submit);
  dialog.addEventListener('cancel',event=>{event.preventDefault();close()});
  dialog.addEventListener('click',event=>{if(event.target===dialog)close()});
  quickNode?.addEventListener('click',event=>{
    const button=event.target.closest('[data-chat-prompt]');if(!button)return;
    input.value=button.dataset.chatPrompt||button.textContent.trim();input.focus({preventScroll:true});
  });
  return {open,close};
}

function createDhikrBubble({root,bubble,toggle,dialog}){
  let timer=0,hideTimer=0,last=-1;
  const saved=localStorage.getItem(BUBBLE_PREF);
  let enabled=saved===null?true:saved==='true';
  toggle.checked=enabled;
  const clear=()=>{clearTimeout(timer);clearTimeout(hideTimer)};
  const hide=()=>{bubble.hidden=true;bubble.classList.remove('show')};
  const canShow=()=>enabled&&!document.hidden&&!dialog.open;
  const schedule=(delay=7000+Math.random()*5000)=>{clearTimeout(timer);if(!enabled)return;timer=setTimeout(show,delay)};
  const show=()=>{
    if(!canShow()){schedule(4000);return}
    let next=Math.floor(Math.random()*DHIKR_BUBBLES.length);
    if(DHIKR_BUBBLES.length>1&&next===last)next=(next+1)%DHIKR_BUBBLES.length;
    last=next;bubble.textContent=DHIKR_BUBBLES[next];bubble.hidden=false;
    requestAnimationFrame(()=>bubble.classList.add('show'));
    hideTimer=setTimeout(()=>{hide();schedule()},3600);
  };
  const setEnabled=value=>{enabled=Boolean(value);localStorage.setItem(BUBBLE_PREF,String(enabled));clear();hide();if(enabled)schedule(2200)};
  toggle.addEventListener('change',()=>setEnabled(toggle.checked));
  document.addEventListener('visibilitychange',()=>{clear();hide();if(!document.hidden&&enabled)schedule(3500)});
  schedule(1800);
}

function createPrayerRail(){
  const rail=document.querySelector('[data-prayer-rail]');
  const track=rail?.querySelector('.prayer-track');
  if(!rail||!track)return;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  if(motion.matches)return;
  const original=[...track.children];
  for(const card of original)track.append(card.cloneNode(true));
  let x=0,last=performance.now(),paused=false,raf=0;
  const tick=now=>{
    const dt=Math.min(50,now-last);last=now;
    if(!paused){
      x+=dt*0.028;
      const half=track.scrollWidth/2;
      if(x>=half)x-=half;
      track.style.transform='translateX('+x+'px)';
    }
    raf=requestAnimationFrame(tick);
  };
  const pause=()=>{paused=true};const resume=()=>{paused=false;last=performance.now()};
  rail.addEventListener('pointerenter',pause);rail.addEventListener('pointerleave',resume);
  rail.addEventListener('focusin',pause);rail.addEventListener('focusout',resume);
  document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());
  raf=requestAnimationFrame(tick);
  window.addEventListener('pagehide',()=>cancelAnimationFrame(raf),{once:true});
}

function arabicNumber(n){return new Intl.NumberFormat('ar-EG',{useGrouping:false}).format(n)}

function createBaqarahPlayer(){
  const shell=document.querySelector('[data-quran-player]');if(!shell)return;
  const audio=shell.querySelector('[data-quran-audio]');
  const play=shell.querySelector('[data-quran-play]');
  const icon=shell.querySelector('[data-quran-play-icon]');
  const prev=shell.querySelector('[data-quran-prev]');
  const next=shell.querySelector('[data-quran-next]');
  const label=shell.querySelector('[data-ayah-label]');
  const status=shell.querySelector('[data-quran-status]');
  const progress=shell.querySelector('[data-quran-progress]');
  let ayah=1,playing=false,loading=false;
  const sourceFor=a=>'https://cdn.islamic.network/quran/audio/128/ar.alafasy/'+(7+a)+'.mp3';
  const render=()=>{
    label.textContent='الآية '+arabicNumber(ayah)+' من '+arabicNumber(286);
    progress.style.width=((ayah-1)/285*100).toFixed(2)+'%';
    play.setAttribute('aria-pressed',String(playing));
    play.setAttribute('aria-label',playing?'إيقاف التلاوة مؤقتًا':'تشغيل سورة البقرة');
    icon.textContent=loading?'…':playing?'❚❚':'▶';
    prev.disabled=ayah<=1;next.disabled=ayah>=286;
  };
  const loadCurrent=async autoplay=>{
    loading=true;status.textContent='جارٍ تحميل الآية '+arabicNumber(ayah)+'…';render();
    audio.src=sourceFor(ayah);audio.load();
    if(autoplay){
      try{await audio.play()}catch{playing=false;status.textContent='اضغط تشغيل لبدء التلاوة.'}
    }
  };
  play.addEventListener('click',async()=>{
    if(playing){audio.pause();return}
    if(!audio.src)await loadCurrent(false);
    try{await audio.play()}catch{status.textContent='تعذر بدء التشغيل تلقائيًا. أعد المحاولة.'}
  });
  prev.addEventListener('click',()=>{if(ayah>1){ayah--;loadCurrent(playing)}});
  next.addEventListener('click',()=>{if(ayah<286){ayah++;loadCurrent(playing)}});
  audio.addEventListener('loadstart',()=>{loading=true;render()});
  audio.addEventListener('playing',()=>{loading=false;playing=true;status.textContent='تلاوة سورة البقرة · الآية '+arabicNumber(ayah);render()});
  audio.addEventListener('pause',()=>{if(!audio.ended){playing=false;loading=false;render()}});
  audio.addEventListener('ended',()=>{if(ayah<286){ayah++;loadCurrent(true)}else{playing=false;status.textContent='اكتملت سورة البقرة.';render()}});
  audio.addEventListener('error',()=>{loading=false;playing=false;status.textContent='تعذر تحميل التلاوة الآن. تحقق من الاتصال ثم أعد المحاولة.';render()});
  render();
}

document.addEventListener('DOMContentLoaded',()=>{
  createPrayerRail();createBaqarahPlayer();
  const dialog=document.querySelector('[data-assistant-dialog]');
  const openButton=document.querySelector('[data-companion-open]');
  const closeButton=document.querySelector('[data-assistant-close]');
  const form=document.querySelector('[data-chat-form]');
  const input=document.querySelector('[data-chat-input]');
  const messagesNode=document.querySelector('[data-chat-messages]');
  const statusNode=document.querySelector('[data-chat-status]');
  const quickNode=document.querySelector('[data-chat-quick]');
  createIslamicChat({dialog,openButton,closeButton,form,input,messagesNode,statusNode,quickNode});
  createDhikrBubble({root:document.querySelector('[data-companion-root]'),bubble:document.querySelector('[data-dhikr-bubble]'),toggle:document.querySelector('[data-dhikr-toggle]'),dialog});
});
