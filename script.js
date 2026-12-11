'use strict';
document.documentElement.classList.add('js');
const $=id=>document.getElementById(id), motion=matchMedia('(prefers-reduced-motion: reduce)'), reduce=()=>motion.matches, clamp=(n,l,h)=>Math.min(h,Math.max(l,n));
const menu=$('menu'),nav=$('nav');function setMenu(open){nav.hidden=!open;menu.setAttribute('aria-expanded',String(open));menu.querySelector('span').textContent=open?'−':'＋';}
menu.addEventListener('click',()=>setMenu(nav.hidden));nav.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false);});document.addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false);});
const places=[
{key:'side',name:'SideWay',kind:'勤務店舗 / カウンター',address:'150 Orchard Road #04-37, Orchard Plaza, Singapore 238841',text:'カウンター越しの接客とカラオケがある、アットホームな空間。',photo:'images/side-map.jpg',fallback:'images/sideway.jpg',url:'https://www.instagram.com/club_sideway_/',credit:'店舗提供写真'},
{key:'jan',name:'Jan Jan',kind:'焼肉 / JAPANESE BBQ',address:'43 Cuppage Road, Cuppage Terrace, Singapore 229463',text:'和牛や上ロースなど、日本式の焼肉。お肉を囲んでゆっくり過ごしたい日に。',photo:'images/jan.jpg',url:'https://janjan.sg/',source:'https://eatigo.com/en/branches/3396183420593',credit:'Eatigo'},
{key:'tamaya',name:'タマヤ',kind:'日本食居酒屋 / IZAKAYA',address:'45 Cuppage Road, Cuppage Terrace, Singapore 229464',text:'炭火焼や季節の日本食、しゃぶしゃぶなど。日本の味が恋しい時にも、同伴にも便利な和食店。',photo:'images/tamaya.jpg',url:'https://tamaya.sg/',source:'https://eatigo.com/en/branches/3396180150514',credit:'Eatigo'},
{key:'sushi',name:'鮨 千陽（ちはる）',kind:'鮨 / SUSHI',address:'45A Cuppage Road, Singapore 229464',text:'落ち着いたカウンターで江戸前鮨を楽しめるお店。おまかせや握りが紹介されています。',photo:'images/sushi.webp',url:'https://www.timeout.com/singapore/restaurants/sushi-chiharu',source:'https://www.thepeakmagazine.com.sg/lifestyle/sushi-chiharu-the-lesser-known-but-value-for-money-japanese-restaurant-at-cuppage-terrace',credit:'The Peak',label:'店舗紹介'},
{key:'cc',name:'CC CLUB',kind:'勤務店舗 / ソファー席',address:'49A Cuppage Road 2F, Cuppage Terrace, Singapore 229466',text:'ソファー席でゆったり接客。バーの2階にある隠れ家的なお店。',photo:'images/cc-map.jpg',url:'https://www.instagram.com/ccclub_singapore/',credit:'店舗提供写真'},
{key:'ohsho',name:'餃子の王将',kind:'中華・餃子 / GYOZA',address:'5 Koek Road #01-10, Cuppage Plaza, Singapore 228796',text:'餃子やラーメンなど定番の日本式中華。気軽な外食やテイクアウトに使いやすいお店。',photo:'images/ohsho.jpg',url:'https://www.facebook.com/OhshoSg/',source:'https://uncoverasia.com/gyoza-no-ohsho-singapore/',credit:'Uncover Asia',label:'店舗SNS'}
];
const placeEl=document.querySelector('[data-carousel=places]');
const placeTrack=$('placeTrack'),tabs=placeEl.querySelector('.tabs');
places.forEach(p=>{
 const tab=document.createElement('button');tab.type='button';tab.textContent=p.name;tab.dataset.placeTab=p.key;tabs.append(tab);
 const article=document.createElement('article');article.className='slide place-card';article.dataset.place=p.key;
 article.innerHTML='<div class="card-photo"><img loading="lazy" alt=""><div class="on-photo"><h3></h3><span></span></div></div><div class="card-content"><h3></h3><p class="place-description"></p><dl><dt>住所</dt><dd></dd></dl><div class="place-links"><a class="pill place-url" target="_blank" rel="noopener"></a><a class="pill map-url" target="_blank" rel="noopener">地図を見る</a></div><small class="photo-source"><a target="_blank" rel="noopener"></a></small></div>';
 const img=article.querySelector('img');img.src=p.photo;img.alt=p.name+'の写真';if(p.fallback)img.onerror=()=>{img.onerror=null;img.src=p.fallback;};
 article.querySelector('.on-photo h3').textContent=p.name;article.querySelector('.on-photo span').textContent=p.kind;article.querySelector('.card-content h3').textContent=p.name;article.querySelector('.place-description').textContent=p.text;article.querySelector('dd').textContent=p.address;const link=article.querySelector('.place-url');link.href=p.url;link.textContent=p.label||(['side','cc'].includes(p.key)?'Instagram':'店舗HP');article.querySelector('.map-url').href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(p.name+' '+p.address);const att=article.querySelector('.photo-source a');if(p.source){att.href=p.source;att.textContent='参考写真・情報：'+p.credit;}else{att.remove();article.querySelector('.photo-source').textContent=p.credit;}placeTrack.append(article);
});
const carousels={};
function initCarousel(el){
 const track=el.querySelector('.track'),slides=[...track.querySelectorAll('.slide')],cover=el.classList.contains('cover'),dotlayer=el.querySelector('.dots'),prev=el.querySelector('[data-prev]'),next=el.querySelector('[data-next]');
 let active=-1,positions=[],centers=[],width=0,raf=0,settleTimer=0,forced=null;
 const surfaces=cover?slides.map(s=>s.querySelector(".card-surface")):[];
 const dots=slides.map((slide,i)=>{const b=document.createElement('button');b.type='button';b.className='dot';b.setAttribute('aria-label','カード '+(i+1));b.addEventListener('click',()=>go(i));dotlayer.append(b);return b;});
 function sync(i){i=clamp(i,0,slides.length-1);if(i===active)return;active=i;
  dots.forEach((b,j)=>{const selected=j===active;b.classList.toggle('active',selected);b.setAttribute('aria-current',String(selected));});
  prev.disabled=active===0;next.disabled=active===slides.length-1;
  if(el===placeEl){const key=slides[active].dataset.place;document.querySelectorAll('[data-pin]').forEach(b=>{const a=b.dataset.pin===key;b.classList.toggle('active',a);b.setAttribute('aria-pressed',String(a));});tabs.querySelectorAll('button').forEach(b=>{const a=b.dataset.placeTab===key;b.classList.toggle('active',a);b.setAttribute('aria-pressed',String(a));});}
 }
 function centerTab(){if(el!==placeEl)return;const b=tabs.querySelector('.active');if(!b)return;const r=b.getBoundingClientRect(),t=tabs.getBoundingClientRect();if(r.left<t.left||r.right>t.right)tabs.scrollTo({left:tabs.scrollLeft+(r.left+r.width/2)-(t.left+t.width/2),behavior:'auto'});}
 function measure(){width=track.clientWidth;if(!cover)track.style.setProperty('--endspace',Math.max(0,width-slides[slides.length-1].offsetWidth-24)+'px');const max=Math.max(0,track.scrollWidth-width);centers=slides.map(s=>s.offsetLeft+s.offsetWidth/2);positions=slides.map((s,i)=>clamp(cover?centers[i]-width/2:s.offsetLeft-3,0,max));}
 function nearest(){let best=0,distance=Infinity;const x=track.scrollLeft;positions.forEach((p,i)=>{const d=Math.abs(x-p);if(d<distance){distance=d;best=i;}});return best;}
 function paintCover(){
  if(!cover||reduce())return;
  const mid=track.scrollLeft+width/2;
  surfaces.forEach((surface,i)=>{const ratio=clamp((centers[i]-mid)/(width*.65),-1,1);
   surface.style.setProperty('--tilt',(-ratio*10).toFixed(3)+'deg');
   surface.style.setProperty('--scale',(1-Math.min(.13,Math.abs(ratio)*.13)).toFixed(4));
  });
 }
 function update(){raf=0;paintCover();if(forced===null)sync(nearest());}
 function settled(){clearTimeout(settleTimer);forced=null;paintCover();sync(nearest());centerTab();}
 function scheduleSettle(){clearTimeout(settleTimer);settleTimer=setTimeout(settled,180);}
 function go(i){i=clamp(i,0,slides.length-1);forced=i;sync(i);centerTab();track.scrollTo({left:positions[i],behavior:reduce()?'auto':'smooth'});clearTimeout(settleTimer);settleTimer=setTimeout(settled,650);}
 track.addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(update);scheduleSettle();},{passive:true});
 track.addEventListener('scrollend',settled,{passive:true});
 const interrupt=()=>{forced=null;clearTimeout(settleTimer);};track.addEventListener('touchstart',interrupt,{passive:true});track.addEventListener('pointerdown',interrupt,{passive:true});track.addEventListener('wheel',interrupt,{passive:true});
 prev.onclick=()=>go(active-1);next.onclick=()=>go(active+1);
 const resize=()=>{if(track.clientWidth===width)return;const i=Math.max(active,0);measure();track.scrollTo({left:positions[i],behavior:'instant'});paintCover();sync(i);};
 if('ResizeObserver'in window)new ResizeObserver(resize).observe(track);else window.addEventListener('resize',resize,{passive:true});
 measure();sync(0);requestAnimationFrame(()=>{track.scrollTo({left:positions[0],behavior:'instant'});paintCover();});
 return {go};
}
document.querySelectorAll('[data-carousel]').forEach(el=>carousels[el.dataset.carousel]=initCarousel(el));
function showPlace(key){const index=places.findIndex(p=>p.key===key);if(index>=0)carousels.places.go(index);}
document.querySelectorAll('[data-pin]').forEach(b=>b.onclick=()=>showPlace(b.dataset.pin));tabs.querySelectorAll('button').forEach(b=>b.onclick=()=>showPlace(b.dataset.placeTab));
const daily=[200,205,210,230,250,300,350,400,450,500,550,600];
daily.forEach(x=>{const o=document.createElement('option');o.value=x;o.textContent='S$'+x;$('daily').append(o)});
const calcIds=['daily','days','noms','hours','drinks','dates','group','sales','bottle'],defaults=[200,26,15,1,20,5,2,0,0],RATE=125.84;
const fmt=n=>n.toLocaleString('en-SG',{maximumFractionDigits:2}),sgd=n=>'S$'+fmt(n),jpy=n=>'約 ¥'+Math.round(n*RATE).toLocaleString('ja-JP');
function val(id){const el=$(id);let n=Number(el.value);if(!Number.isFinite(n))n=0;n=clamp(n,0,el.max?Number(el.max):Infinity);return ['hours','sales','bottle'].includes(id)?n:Math.floor(n);}
function calcParts(v){return [v.daily*v.days,v.noms*v.hours*15,Math.floor(v.noms/15)*50,v.drinks*10,v.dates*30,Math.floor(v.dates/5)*50,Math.min(v.dates,v.group)*10,Math.floor(v.sales/10000)*500,v.bottle];}
let rendered=0,animation=0,first=true;
function countSum(total){cancelAnimationFrame(animation);const from=rendered;const start=performance.now();function draw(t){const f=reduce()||first?1:clamp((t-start)/420,0,1);rendered=from+(total-from)*(1-Math.pow(1-f,3));$('barTotal').textContent=sgd(Math.round(rendered*100)/100);$('barYen').textContent=jpy(rendered);if(f<1)animation=requestAnimationFrame(draw);}if(reduce()||first){rendered=total;$('barTotal').textContent=sgd(total);$('barYen').textContent=jpy(total);}else animation=requestAnimationFrame(draw);first=false;}
const rowLabels=['基本日給','本指名バック','本指名ボーナス','ドリンクバック','同伴バック','同伴ボーナス','系列店同伴バック','売上バック','ボトルバック（見込み）'];
function bonusStatus(el,n,threshold,amt,name){const achieved=amt>0;el.classList.toggle('earned',achieved);el.innerHTML='';const left=document.createElement('span');left.textContent=(achieved?'✓ ':'')+Math.floor(n/threshold)+'回加算（'+n+(threshold===15?'本':'回')+'）';left.setAttribute('aria-label',name+' '+Math.floor(n/threshold)+'回加算');const right=document.createElement('b');right.textContent='+'+sgd(amt);el.append(left,right);}
function calculate(){const dates=val('dates');$('group').max=dates;if(Number($('group').value)>dates)$('group').value=dates;
 const v=Object.fromEntries(calcIds.map(id=>[id,val(id)])),parts=calcParts(v),total=Math.round(parts.reduce((a,b)=>a+b,0)*100)/100;
 bonusStatus($('regularStatus'),v.noms,15,parts[2],'本指名ボーナス');bonusStatus($('dateStatus'),v.dates,5,parts[5],'同伴ボーナス');
 const salesStatus=$('salesStatus'),salesCount=Math.floor(v.sales/10000);salesStatus.classList.toggle('earned',parts[7]>0);const salesLabel=document.createElement('span');salesLabel.textContent=(salesCount?'✓ ':'')+salesCount+'回加算（'+sgd(v.sales)+'）';const salesAmount=document.createElement('b');salesAmount.textContent='+'+sgd(parts[7]);salesStatus.replaceChildren(salesLabel,salesAmount);
 $('total').textContent=sgd(total);$('yen').textContent=jpy(total);$('tableTotal').textContent=sgd(total);$('breakdown').replaceChildren(...parts.map((amount,i)=>{const row=document.createElement('tr');if(([2,5,6,7].includes(i))&&amount>0)row.className='earned-row';const l=document.createElement('th');l.scope='row';l.textContent=rowLabels[i]+([2,5,6,7].includes(i)&&amount>0?' ✓':'');const b=document.createElement('td');b.textContent=sgd(amount);row.append(l,b);return row;}));countSum(total);}
calcIds.forEach(id=>{$(id).addEventListener('input',calculate);$(id).addEventListener('change',()=>{if(id!=='daily')$(id).value=val(id);calculate();});});$('calc').addEventListener('submit',e=>e.preventDefault());$('reset').onclick=()=>{calcIds.forEach((id,i)=>$(id).value=defaults[i]);calculate();};calculate();
$('sumJump').onclick=()=>{$('result').scrollIntoView({block:'start',behavior:reduce()?'auto':'smooth'})};
let barShown=false;
function setBar(show){if(show===barShown)return;barShown=show;$('sumBar').classList.toggle('visible',show);$('sumBar').setAttribute('aria-hidden',String(!show));$('sumJump').tabIndex=show?0:-1;}
$('sumJump').tabIndex=-1;
if('IntersectionObserver'in window){const barObserver=new IntersectionObserver(entries=>{entries.forEach(e=>setBar(e.isIntersecting&&e.intersectionRatio>=.04));},{threshold:[0,.04]});barObserver.observe($('sim'));}
const revealEls=[...document.querySelectorAll('.reveal')];revealEls.forEach((e,i)=>{e.style.setProperty('--delay',Math.min((i%5)*70,280)+'ms');if(e.querySelector('a,button,input,select'))e.classList.add('interactive-reveal');});
function animateNumber(e){if(reduce())return;const total=Number(e.dataset.count);if(!Number.isFinite(total))return;const start=performance.now(),pre=e.dataset.prefix||'',suf=e.dataset.suffix||'';function frame(t){const f=clamp((t-start)/1300,0,1);e.textContent=pre+Math.round(total*(1-Math.pow(1-f,3)))+suf;if(f<1)requestAnimationFrame(frame);}requestAnimationFrame(frame);}
if('IntersectionObserver'in window&&!reduce()){const obs=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('seen');obs.unobserve(e.target);}}),{rootMargin:'0px 0px -6% 0px',threshold:0});revealEls.forEach(e=>obs.observe(e));const nums=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){animateNumber(e.target);nums.unobserve(e.target);}}),{threshold:.2});document.querySelectorAll('[data-count]').forEach(e=>nums.observe(e));}else revealEls.forEach(e=>e.classList.add('seen'));
let tick=false;const journey=$('journey'),path=$('routepath'),route=journey.querySelector('.route'),plane=$('plane'),steps=[...journey.querySelectorAll('.step')],photoBlocks=[...document.querySelectorAll('.card-photo')].filter(b=>!b.closest('.cover'));
// Gold celebration when the PASS step reaches the journey's scroll focus.
const passStep=steps.find(s=>s.querySelector('.step-top b')?.textContent.trim()==='PASS');
let passArmed=true;
function celebratePass(rect){
 if(reduce()||!Element.prototype.animate)return;
 const layer=document.createElement('div');
 layer.setAttribute('aria-hidden','true');
 Object.assign(layer.style,{position:'fixed',inset:'0',overflow:'hidden',pointerEvents:'none',zIndex:'60'});
 document.body.append(layer);
 const x=clamp(rect.left+rect.width*.5,36,innerWidth-36),y=clamp(rect.top+rect.height*.32,80,innerHeight-50);
 const gold=['#b7a38b','#a85e4a','#d8e0d1'];
 for(let i=0;i<38;i++){
  const piece=document.createElement('i'),angle=(-Math.PI*.96+Math.random()*Math.PI*.92),speed=75+Math.random()*165;
  const dx=Math.cos(angle)*speed,dy=Math.sin(angle)*speed,spin=180+Math.random()*540;
  const w=3+Math.random()*4,h=6+Math.random()*7;
  Object.assign(piece.style,{position:'absolute',left:x+'px',top:y+'px',width:w+'px',height:h+'px',background:gold[i%gold.length],borderRadius:i%6===0?'50%':'1px',boxShadow:i%7===0?'0 0 4px #b7a38b55':'none',willChange:'transform, opacity'});
  layer.append(piece);
  piece.animate([{transform:'translate3d(0,0,0) rotate(0deg) scale(.35)',opacity:0},{offset:.13,transform:'translate3d('+dx*.38+'px,'+dy*.45+'px,0) rotate('+spin*.2+'deg) scale(1)',opacity:1},{offset:.48,transform:'translate3d('+dx*.8+'px,'+dy+'px,0) rotate('+spin*.55+'deg)',opacity:1},{transform:'translate3d('+dx+'px,'+(dy+175)+'px,0) rotate('+spin+'deg) scale(.75)',opacity:0}],{duration:850+Math.random()*350,easing:'cubic-bezier(.15,.65,.3,1)',delay:Math.random()*70,fill:'both'});
 }
 window.setTimeout(()=>layer.remove(),1380);
}
function checkPass(near,vh){
 if(!passStep)return;
 const r=passStep.getBoundingClientRect(),line=vh*.52;
 if(r.top>line+55)passArmed=true;
 if(passArmed&&steps[near]===passStep&&r.top<=line&&r.bottom>=line){passArmed=false;celebratePass(r);}
}
// E8: activate after the welcome block is comfortably on screen; reset only when fully out of view.
const arrivalE8=document.querySelector('#steps .arrival');
if(arrivalE8)arrivalE8.classList.add('e8-ready');
function checkArrivalE8(vh){
 if(!arrivalE8||reduce())return;
 const r=arrivalE8.getBoundingClientRect();
 if(r.bottom<=0||r.top>=vh){arrivalE8.classList.remove('e8-run');return;}
 if(r.top<=vh*.68&&r.bottom>=vh*.18&&!arrivalE8.classList.contains('e8-run')){
  arrivalE8.classList.add('seen','e8-run');
 }
}
function onScroll(){tick=false;const h=document.documentElement;const vh=innerHeight;$('progress').style.width=(h.scrollHeight>h.clientHeight?h.scrollTop/(h.scrollHeight-h.clientHeight)*100:0)+'%';
 const rect=journey.getBoundingClientRect(),p=clamp((vh*.55-rect.top)/rect.height,0,1),length=path.getTotalLength(),pt=path.getPointAtLength(p*length),ahead=path.getPointAtLength(clamp(p*length+3,0,length)),behind=path.getPointAtLength(clamp(p*length-3,0,length)),r=route.getBoundingClientRect();
 if(!reduce()){const x=r.left-rect.left+pt.x/230*r.width, y=pt.y/700*r.height;plane.style.transform='translate(-50%,-50%)';plane.style.left=x+'px';plane.style.top=y+'px';plane.style.setProperty('--angle',(Math.atan2((ahead.y-behind.y)*r.height/700,(ahead.x-behind.x)*r.width/230)*180/Math.PI+90)+'deg');}
 let near=0,dist=Infinity;steps.forEach((s,i)=>{const r=s.getBoundingClientRect(),d=Math.abs(r.top+r.height/2-vh*.52);if(d<dist){dist=d;near=i;}});steps.forEach((s,i)=>s.classList.toggle('active',i===near));checkPass(near,vh);checkArrivalE8(vh);
 if(!reduce())photoBlocks.forEach(b=>{const rect=b.getBoundingClientRect(),p=clamp((vh-rect.top)/(vh+rect.height),0,1);b.style.setProperty('--zoom',String(1.03+p*.12));});
}
function requestScroll(){if(!tick){tick=true;requestAnimationFrame(onScroll);}}window.addEventListener('scroll',requestScroll,{passive:true});window.addEventListener('resize',requestScroll,{passive:true});onScroll();

document.querySelectorAll('.room-photo-toggle').forEach(btn=>{
 const photos=btn.dataset.photos.split(',');let i=0;photos.forEach(src=>{const preload=new Image();preload.src=src;});
 btn.addEventListener('click',()=>{i=(i+1)%photos.length;const img=btn.querySelector('img');img.src=photos[i];img.alt=btn.getAttribute('aria-label').replace('の写真を切り替え','')+'の写真 '+(i+1)+' / '+photos.length;btn.querySelector('.room-photo-count').textContent=(i+1)+' / '+photos.length+'　写真を切替';});
});
const residencePhotos=[...document.querySelectorAll('.residence-bg img')];let residenceIndex=0;
if(!reduce()&&residencePhotos.length>1)setInterval(()=>{if(document.hidden)return;residencePhotos[residenceIndex].classList.remove('active');residenceIndex=(residenceIndex+1)%residencePhotos.length;residencePhotos[residenceIndex].classList.add('active');},4700);

// Composite a single translated strip, independent of native scrolling momentum.
const dormMarquee=document.querySelector('.dorm-marquee');
if(dormMarquee){
 const strip=dormMarquee.querySelector('.dorm-marquee-track'),firstGroup=strip.firstElementChild;
 let cycle=0,phase=0,velocity=0,last=0,frameId=0,visible=false,pointer=null,pauseUntil=0;
 const normalize=x=>cycle?((x%cycle)+cycle)%cycle:0;
 function paint(){if(cycle){phase=normalize(phase);strip.style.transform='translate3d('+(-(cycle+phase)).toFixed(3)+'px,0,0)';}}
 function measure(){const next=firstGroup.getBoundingClientRect().width;if(!next)return;if(cycle)phase=phase/cycle*next;cycle=next;paint();}
 function start(){if(!frameId&&visible&&!document.hidden&&!reduce())frameId=requestAnimationFrame(drift);}
 function stop(){cancelAnimationFrame(frameId);frameId=0;last=0;}
 function drift(t){frameId=0;const dt=last?Math.min(t-last,48):0;last=t;
  if(!visible||document.hidden||reduce()){last=0;return;}
  if(!pointer){if(Math.abs(velocity)>.007){phase+=velocity*dt;velocity*=Math.exp(-dt/160);paint();}else if(t>pauseUntil){phase+=dt*.026;paint();}}
  frameId=requestAnimationFrame(drift);
 }
 measure();if('ResizeObserver'in window)new ResizeObserver(measure).observe(firstGroup);
 if('IntersectionObserver'in window)new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible)start();else stop();},{rootMargin:'100px'}).observe(dormMarquee);else{visible=true;start();}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else start();});
 const motionChange=()=>{if(reduce())stop();else start();};if(motion.addEventListener)motion.addEventListener('change',motionChange);else if(motion.addListener)motion.addListener(motionChange);
 dormMarquee.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;velocity=0;pointer={id:e.pointerId,x:e.clientX,y:e.clientY,lastX:e.clientX,lastT:performance.now(),horizontal:false};});
 dormMarquee.addEventListener('pointermove',e=>{if(!pointer||e.pointerId!==pointer.id)return;
  const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;
  if(!pointer.horizontal){if(Math.abs(dx)<6)return;if(Math.abs(dy)>Math.abs(dx)){pointer=null;return;}pointer.horizontal=true;dormMarquee.classList.add('is-dragging');try{dormMarquee.setPointerCapture(e.pointerId);}catch{}}
  const t=performance.now(),dt=Math.max(t-pointer.lastT,8),delta=pointer.lastX-e.clientX;phase+=delta;velocity=clamp(delta/dt,-.95,.95);pointer.lastX=e.clientX;pointer.lastT=t;paint();
 });
 function release(e){if(!pointer||e.pointerId!==pointer.id)return;if(e.type==='pointercancel'||!pointer.horizontal||performance.now()-pointer.lastT>100||reduce())velocity=0;pointer=null;dormMarquee.classList.remove('is-dragging');pauseUntil=performance.now()+550;start();}
 window.addEventListener('pointerup',release,{passive:true});window.addEventListener('pointercancel',release,{passive:true});dormMarquee.addEventListener('lostpointercapture',release);
 dormMarquee.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY)){e.preventDefault();velocity=0;phase+=e.deltaX;paint();pauseUntil=performance.now()+900;}},{passive:false});
 dormMarquee.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();velocity=0;phase+=(e.key==='ArrowRight'?1:-1)*Math.min(250,dormMarquee.clientWidth*.65);paint();pauseUntil=performance.now()+900;}});
}
