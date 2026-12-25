'use strict';
const $=id=>document.getElementById(id);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---- motion ---- */
const ease='cubic-bezier(.2,.8,.2,1)';
// A real spring curve, sampled for the browser. Falls back to a plain curve on an old WebView.
const spring=(()=>{const p=[];for(let i=0;i<=40;i++){const t=i/40;p.push((1-Math.exp(-6.5*t)*Math.cos(9.5*t)).toFixed(4))}p[40]='1';const e=`linear(${p.join(',')})`;return window.CSS&&CSS.supports('transition-timing-function',e)?e:'cubic-bezier(.3,1.4,.5,1)'})();
const move=(el,frames,ms,o)=>calm||!el||!el.animate?null:el.animate(frames,Object.assign({duration:ms,easing:ease},o));
const mid=r=>[r.left+r.width/2,r.top+r.height/2];
/** Little squares, like the lights on Boxer's face, thrown out from a point. */
function pixels(x,y,colours,n){
  if(calm)return;
  const box=document.createElement('div');box.className='pixels';document.body.append(box);
  for(let i=0;i<n;i++){const d=document.createElement('i'),a=Math.PI*2*i/n+Math.random()*.5,r=70+Math.random()*110,s=6+Math.random()*7,dx=Math.cos(a)*r,dy=Math.sin(a)*r*.8-40;
    d.style.cssText=`left:${x}px;top:${y}px;width:${s}px;height:${s}px;background:${colours[i%colours.length]}`;box.append(d);
    d.animate([{transform:'translate(-50%,-50%) scale(.2)',opacity:1},{transform:`translate(${dx}px,${dy}px) scale(1) rotate(${r}deg)`,opacity:1,offset:.45,easing:'cubic-bezier(.5,0,.9,.6)'},{transform:`translate(${dx*1.15}px,${dy+130}px) scale(.5) rotate(${r*2}deg)`,opacity:0}],{duration:900+Math.random()*350,easing:'cubic-bezier(.1,.8,.3,1)',fill:'both'})}
  setTimeout(()=>box.remove(),1300);
}

/* ---- saved choices ---- */
const KEY='botsignals';
const S=Object.assign({v:2,fav:[],tried:[],welcomed:false,works:false,alt:false,long:false,boost:true},(()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return {}}})());
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};

/* ---- link to the phone. On a PC it only pretends, so the screens can be tested. ---- */
const Phone=window.Bot||(()=>{let t;return{
  send(code,alt,longer,boost){const n=longer?3:2,ms=450+n*2720+(n-1)*250;clearTimeout(t);setTimeout(()=>botEvent('started',ms),30);t=setTimeout(()=>botEvent('done',''),ms+250);window.lastSend={code,alt,longer,boost}},
  stop(){clearTimeout(t);setTimeout(()=>botEvent('stopped',''),10)},
  audio(){return JSON.stringify(window.fakeAudio||{now:20,max:25,other:false})},tap(){}}})();

/* ---- Boxer ---- */
function drawBot(el){
  let dots='';
  for(let y=0;y<8;y++)for(let x=0;x<16;x++)dots+=`<rect x="${(47+x*6.7).toFixed(1)}" y="${(58+y*5.6).toFixed(1)}" width="5.200" height="4.400" rx="1"/>`;
  el.innerHTML=`<svg viewBox="0 0 200 178" aria-hidden="true"><ellipse class="shadow" cx="100" cy="166" rx="92" ry="11"/>
  <g class="body"><rect x="8" y="88" width="34" height="78" rx="17" fill="#0F1A40"/><rect x="158" y="88" width="34" height="78" rx="17" fill="#0F1A40"/><rect x="8" y="98" width="12" height="58" rx="6" fill="#4C74E6"/><rect x="180" y="98" width="12" height="58" rx="6" fill="#4C74E6"/>
  <path d="M26 82Q28 18 68 14H132Q172 18 174 82V136Q174 154 156 154H44Q26 154 26 136Z" fill="#3A62D8"/>
  <path d="M68 14H132Q152 16 163 36H37Q48 16 68 14Z" fill="#5E86F2"/>
  <g fill="#2A49AE">${[0,1,2].map(r=>Array.from({length:7-r%2},(_,i)=>`<circle cx="${79+i*7+(r%2)*3.5}" cy="${20+r*5}" r="1.700"/>`).join('')).join('')}</g>
  <rect x="38" y="48" width="124" height="74" rx="14" fill="#0E1836"/><g class="led">${dots}</g>
  <g><circle cx="58" cy="112" r="5" fill="#26335F"/><circle cx="74" cy="112" r="5" fill="#26335F"/><circle cx="126" cy="112" r="5" fill="#26335F"/><circle cx="142" cy="112" r="5" fill="#26335F"/><circle cx="56.500" cy="110.500" r="1.500" fill="#8FA8FF"/><circle cx="140.500" cy="110.500" r="1.500" fill="#8FA8FF"/></g>
  <path d="M40 132H160" stroke="#2A49AE" stroke-width="4" stroke-linecap="round"/></g></svg>`;
  el.dots=[...el.querySelectorAll('.led rect')];
}
function face(el,rows){rows=typeof rows==='string'?FACES[rows]:rows;el.dots.forEach((d,i)=>d.setAttribute('fill',rows[i>>4][i&15]==='#'?LED:'#1B2850'))}
drawBot($('homeBot'));drawBot($('playBot'));
/* Each card gets a move that suits it. */
const MOVES={
 hop:[[{transform:'none'},{transform:'scale(1.06,.9)',offset:.15},{transform:'translateY(-30px) scale(.97,1.05) rotate(-4deg)',offset:.45},{transform:'scale(1.07,.92)',offset:.75},{transform:'none'}],700],
 dash:[[{transform:'none'},{transform:'translateX(-22px) rotate(-7deg)',offset:.3},{transform:'translateX(46px) rotate(9deg)',offset:.5},{transform:'translateX(-8px) rotate(-3deg)',offset:.75},{transform:'none'}],850],
 flip:[[{transform:'none'},{transform:'scale(1.06,.88)',offset:.15},{transform:'translateY(-46px) rotate(180deg)',offset:.45},{transform:'translateY(-6px) rotate(350deg)',offset:.75},{transform:'scale(1.06,.92) rotate(360deg)',offset:.85},{transform:'rotate(360deg)'}],950],
 dance:[[{transform:'none'},{transform:'translateX(-10px) rotate(-9deg)'},{transform:'translate(0,-10px)'},{transform:'translateX(10px) rotate(9deg)'},{transform:'translate(0,-10px)'},{transform:'translateX(-10px) rotate(-9deg)'},{transform:'translateX(10px) rotate(9deg)'},{transform:'none'}],1500],
 shake:[[0,-5,5,-6,6,-5,5,-3,3,0].map(x=>({transform:`translateX(${x}px) rotate(${x/3}deg)`})),650],
 float:[[{transform:'none'},{transform:'translateY(-34px) rotate(-6deg)',offset:.35},{transform:'translateY(-26px) rotate(6deg)',offset:.65},{transform:'none'}],1900],
 faint:[[{transform:'none'},{transform:'rotate(-8deg)',offset:.2},{transform:'rotate(7deg)',offset:.4},{transform:'rotate(-14deg) translateY(4px)',offset:.6},{transform:'rotate(-14deg) translateY(4px)',offset:.8},{transform:'none'}],1500]};
const MOVE={bowling:'dash',kart:'dash',sling:'dash',crossbow:'dash',tank:'dash',fire:'dash',soccer:'dash',paddle:'dash',stunt:'flip',trick:'flip',dj:'dance',dance:'dance',sing:'dance',helium:'float',fortune:'float',soda:'flip',pepper:'shake',icecream:'shake',luck:'shake',chips:'shake',poison:'faint',burrito:'faint'};
const act=(el,name)=>{const m=MOVES[name||'hop'];move(el.querySelector('.body'),m[0],m[1],{easing:'ease-in-out'})};
/* Eyes that look around: the "open" face, shifted. */
const look=(dx,dy)=>FACES.open.map((_,y)=>{const r=FACES.open[y-dy]||'.'.repeat(16);return [...r].map((_,x)=>r[x-dx]||'.').join('')});
/* Lights come on from the middle outwards. */
function wake(el,rows){if(calm)return face(el,rows);const f=FACES[rows];let w=0;const t=setInterval(()=>{w++;face(el,f.map((r,y)=>[...r].map((c,x)=>Math.abs(x-7.5)<w?(w<9&&Math.abs(x-7.5)>w-1.1?'#':c):'.').join('')));if(w>9){clearInterval(t);face(el,rows)}},45)}
let idleBusy=0,list=[],at=0,busy=false,resting=true,drag=null,sliding=false,slideT=0,sentAt=0;
face($('homeBot'),'open');
let beat=0;
if(!calm)setInterval(()=>{
  if(document.hidden||idleBusy||busy||drag)return;
  const inPlay=!$('play').hidden;if(inPlay&&resting===false)return;
  const el=inPlay?$('playBot'):$('homeBot'),ok=()=>!idleBusy&&!busy&&!drag&&(!inPlay||resting);
  if(++beat%3){face(el,'blink');setTimeout(()=>ok()&&face(el,'open'),130)}
  else{const d=Math.random()<.5?-2:2;face(el,look(d,0));setTimeout(()=>ok()&&face(el,look(-d,0)),500);setTimeout(()=>ok()&&face(el,'open'),1000)}
},3000);
$('homeBot').onclick=()=>{const f=[['happy','hop'],['wide','float'],['star','flip'],['note','dance'],['dizzy','faint'],['mad','shake']][Math.random()*6|0];face($('homeBot'),f[0]);act($('homeBot'),f[1]);Phone.tap();clearTimeout(idleBusy);idleBusy=setTimeout(()=>{idleBusy=0;face($('homeBot'),'open')},1700)};

/* ---- icons ---- */
const HEART='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C5 15.500 2 12 2 8a5.500 5.500 0 0110-3 5.500 5.500 0 0110 3c0 4-3 7.500-10 13z" fill="FILL" stroke="currentColor" stroke-width="2"/></svg>';
const heart=on=>HEART.replace('FILL',on?'currentColor':'none');
$('pBack').innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8 8 8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/* ---- home ---- */
let filter='all';
const byId=id=>CARDS.find(c=>c.id===id);
const inner=c=>`<svg viewBox="0 0 100 100" aria-hidden="true">${ART[c.id]()}</svg><span class="name">${c.name}</span>${S.fav.includes(c.id)?`<span class="mark">${heart(true)}</span>`:''}`;
const shown=()=>filter==='all'?CARDS:filter==='fav'?CARDS.filter(c=>S.fav.includes(c.id)):CARDS.filter(c=>c.group===filter);
function home(){
  $('filters').innerHTML=[['all','All'],['fav','Favourites'],[0,GROUPS[0]],[1,GROUPS[1]],[2,GROUPS[2]]].map(([k,t])=>`<button data-f="${k}" aria-pressed="${k===filter}">${t}</button>`).join('');
  const list=shown();let h='';
  if(filter==='fav')h=list.length?grid(list):'<p class="empty">No favourites yet. Open a card and tap the heart to keep it here.</p>';
  else GROUPS.forEach((g,i)=>{const l=list.filter(c=>c.group===i);if(l.length)h+=(filter==='all'?`<h2>${g}</h2>`:'<div style="height:12px"></div>')+grid(l)});
  $('deck').innerHTML=h;
  $('tally').textContent=S.tried.length>=CARDS.length?'You’ve sent every card.':S.tried.length?`${S.tried.length} of ${CARDS.length} cards sent so far.`:`${CARDS.length} cards to send.`;
}
const grid=l=>`<div class="grid">${l.map(c=>`<button class="card ${c.ink}" style="--c:${c.bg}" data-id="${c.id}" aria-label="${c.name}${S.fav.includes(c.id)?', favourite':''}">${inner(c)}</button>`).join('')}</div>`;
$('filters').onclick=e=>{const b=e.target.closest('button');if(!b)return;const f=b.dataset.f;filter=f==='all'||f==='fav'?f:+f;const left=$('filters').scrollLeft;home();$('filters').scrollLeft=left;const top=$('filters').offsetTop;if($('home').scrollTop>top)$('home').scrollTop=top;deal(22,false)};
$('deck').onclick=e=>{const b=e.target.closest('.card');if(b)open(byId(b.dataset.id),shown(),b)};
/* Cards are dealt onto the screen. Only the ones you can see. */
function deal(gap,big){
  let i=0;const h=innerHeight;
  for(const c of $('deck').querySelectorAll('.card')){const r=c.getBoundingClientRect();if(r.bottom<0||r.top>h)continue;
    move(c,[{transform:big?`translate(${(innerWidth/2-r.left-r.width/2)*.6}px,${h-r.top}px) rotate(${(i%3-1)*14}deg) scale(.7)`:'translateY(18px) scale(.9)',opacity:big?1:0},{transform:'none',opacity:1}],big?760:420,{delay:(big?260:0)+i*gap,easing:big?spring:ease,fill:'backwards'});i++}
}
$('surprise').onclick=()=>{const fresh=CARDS.filter(c=>!S.tried.includes(c.id)),l=fresh.length?fresh:CARDS;open(l[Math.random()*l.length|0],CARDS)};
$('openHelp').onclick=()=>help();

/* ---- play screen ---- */
let progress=null,backTo=null,fly=null;
const cur=()=>list[at];
function open(c,from,source){
  if(!$('play').hidden)return;
  list=from.slice();at=list.indexOf(c);backTo=source?c.id:null;
  $('play').hidden=false;$('home').inert=true;$('play').scrollTop=0;
  show();Phone.tap();$('pBack').focus({preventScroll:true});
  const el=$('track').querySelector('.now'),b=el.getBoundingClientRect(),rest=el.style.transform;
  if(source){const a=source.getBoundingClientRect(),[ax,ay]=mid(a),[bx,by]=mid(b);
    move(el,[{transform:`translate(${ax-bx}px,${ay-by}px) scale(${a.width/b.width})`},{transform:rest}],560,{easing:spring})}
  else move(el,[{transform:`translateY(${innerHeight*.6}px) rotateY(540deg) scale(.5)`},{transform:rest}],900,{easing:spring});
  for(const o of $('track').querySelectorAll('.card'))if(o!==el)move(o,[{opacity:0,transform:`translateX(${o.dataset.d*innerWidth}px)`},{opacity:1,transform:o.style.transform}],480,{delay:90,fill:'backwards'});
  [...el.querySelector('svg').children].forEach((p,i)=>move(p,[{opacity:0,translate:'0 14px'},{opacity:1,translate:'0 0'}],420,{delay:(source?120:420)+Math.min(i,10)*32,fill:'backwards'}));
  move($('playBot'),[{transform:'translateY(-90px)',opacity:0},{transform:'none',opacity:1}],620,{delay:60,easing:spring,fill:'backwards'});
  for(const e of [document.querySelector('.info'),document.querySelector('.sendbar')])move(e,[{transform:'translateY(28px)',opacity:0},{transform:'none',opacity:1}],420,{delay:160,fill:'backwards'});
}
function shut(){
  if($('play').hidden)return;
  clearTimeout(slideT);sliding=false;
  if(busy)Phone.stop();
  setBusy(false);
  const now=$('track').querySelector('.now'),from=fly?null:now.getBoundingClientRect(),ghost=now.cloneNode(true);
  if(fly){fly.cancel();fly=null}
  drag=null;$('play').hidden=true;$('home').inert=false;home();face($('homeBot'),'open');
  const b=$('deck').querySelector(`[data-id="${cur().id}"]`)||(backTo&&$('deck').querySelector(`[data-id="${backTo}"]`));
  if(b){const r=b.getBoundingClientRect();if(r.top<64||r.bottom>innerHeight-90)b.scrollIntoView({block:'center'})}
  if(b&&from&&!calm&&b.dataset.id===cur().id){
    // The card flies back to its place in the grid.
    const to=b.getBoundingClientRect(),[ax,ay]=mid(from),[bx,by]=mid(to),box=document.createElement('div');
    box.className='track ghost';ghost.style.cssText+=`;left:${from.left}px;top:${from.top}px;width:${from.width}px;height:${from.height}px;margin:0;aspect-ratio:auto;transform:none`;
    box.append(ghost);document.body.append(box);b.style.visibility='hidden';
    const end=()=>{box.remove();b.style.visibility=''};
    const a=move(ghost,[{transform:'none'},{transform:`translate(${bx-ax}px,${by-ay}px) scale(${to.width/from.width})`}],340,{fill:'forwards'});
    if(a){a.onfinish=a.oncancel=end;setTimeout(end,600)}else end();
    move($('home'),[{opacity:.3},{opacity:1}],300);
  }(b||$('surprise')).focus({preventScroll:true});
}
function step(){const t=$('track');return t.querySelector('.now').offsetWidth+16}
function show(){
  const c=cur(),t=$('track');t.classList.remove('moving','sending');if(fly){fly.cancel();fly=null}
  $('play').style.setProperty('--c',c.bg);resting=true;
  t.innerHTML='<div class="rings"><i></i><i></i><i></i></div>'+[-1,0,1].map(d=>{const k=list[at+d];return k?`<div class="card ${k.ink}${d?'':' now'}" data-d="${d}" style="--c:${k.bg}">${inner(k)}</div>`:''}).join('');
  place(0,0);
  $('pName').textContent=c.name;$('pDoes').textContent=c.does;
  $('pMore').innerHTML=(c.need?`<li><b>You need:</b> ${c.need}.</li>`:'')+(c.how?`<li><b>To play:</b> ${c.how}</li>`:'');
  favIcon();face($('playBot'),'open');say('Flick the card up, or tap Send');
  $('pWake').innerHTML='Hold the button on Boxer’s back until the second chime. <b>Show me</b>';
}
/* Cards sit on a gentle curve and tip as they move. */
function place(x,y){const w=step();for(const el of $('track').querySelectorAll('.card')){const d=+el.dataset.d,o=Math.max(-1.2,Math.min(1.2,(d*w+x)/w)),far=Math.abs(o);
  el.style.transform=`perspective(900px) translate(${d*w+x-o*10}px,${d?0:y}px) rotateX(${d?0:Math.max(-14,y*.09)}deg) rotateY(${calm?0:-o*20}deg) scale(${1-far*.1})`;
  el.querySelector('svg').style.transform=calm?'':`translateX(${o*-14}px)`}}
function favIcon(){const on=S.fav.includes(cur().id);$('pFav').innerHTML=heart(on);$('pFav').classList.toggle('on',on);$('pFav').setAttribute('aria-label',on?'Remove from favourites':'Add to favourites');$('pFav').setAttribute('aria-pressed',on)}
const say=t=>{$('pStatus').textContent=t};
$('pBack').onclick=shut;
$('pFav').onclick=()=>{move($('pFav'),[{transform:'scale(.6)'},{transform:'none'}],500,{easing:spring});const id=cur().id,i=S.fav.indexOf(id);if(i<0)S.fav.push(id);else S.fav.splice(i,1);save();favIcon();Phone.tap();if(i<0){const [x,y]=mid($('pFav').getBoundingClientRect());pixels(x,y,['#F4523B','#FF86B6'],10)}toast(i<0?'Added to favourites':'Removed from favourites')};
$('pWake').onclick=()=>guide(false);
$('pSend').onclick=()=>{if(!busy)send();else if(performance.now()-sentAt>600)Phone.stop()}; // a double tap must not cancel

function slide(d){
  if(busy||sliding||!list[at+d]){$('track').classList.add('moving');place(0,0);return}
  sliding=true;$('track').classList.add('moving');place(-d*step(),0);
  slideT=setTimeout(()=>{sliding=false;at+=d;show();move(document.querySelector('.info'),[{opacity:0,transform:`translateX(${d*24}px)`},{opacity:1,transform:'none'}],260)},calm?0:300);
}
$('track').onpointerdown=e=>{if(busy||sliding||drag)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp,axis:''};$('track').setPointerCapture(e.pointerId);$('track').classList.remove('moving')};
$('track').onpointermove=e=>{if(!drag||e.pointerId!==drag.id)return;const x=e.clientX-drag.x,y=e.clientY-drag.y;
  if(!drag.axis&&Math.hypot(x,y)>10)drag.axis=Math.abs(x)>Math.abs(y)?'x':'y';
  if(drag.axis==='x')place(list[at-Math.sign(x)]?x:x*.25,0);else if(drag.axis==='y')place(0,y<0?y:y*.2);
  if(drag.axis)face($('playBot'),drag.axis==='x'?look(Math.max(-2,Math.min(2,Math.round(x/40))),0):y<-20?'wide':'open')};
$('track').onpointerup=$('track').onpointercancel=e=>{if(!drag||e.pointerId!==drag.id)return;const g=drag,x=e.clientX-g.x,y=e.clientY-g.y,ms=Math.max(1,e.timeStamp-g.t);drag=null;
  $('track').classList.add('moving');
  if(e.type==='pointerup'&&g.axis==='x'&&(Math.abs(x)>70||Math.abs(x)/ms>.5))return slide(x<0?1:-1);
  if(e.type==='pointerup'&&g.axis==='y'&&(y<-80||(y<-24&&-y/ms>.5)))return send(y);
  place(0,0);face($('playBot'),'open')};
document.addEventListener('keydown',e=>{if(e.key==='Escape')onBack();if($('play').hidden||!$('sheet').hidden)return;if(e.key==='ArrowRight')slide(1);if(e.key==='ArrowLeft')slide(-1)});

/* The card shrinks into Boxer's face. */
function flyIn(y){
  const el=$('track').querySelector('.now'),[bx,by]=mid($('playBot').querySelector('.led').getBoundingClientRect()),[ax]=mid($('track').getBoundingClientRect()),t=$('track').getBoundingClientRect(),dx=bx-ax,dy=by-(t.top+t.height/2);
  fly=move(el,[{transform:el.style.transform,opacity:1},{transform:`perspective(900px) translate(${dx*.5}px,${Math.min(y,0)*.6+dy*.45}px) rotateX(24deg) scale(.62)`,opacity:1,offset:.55},{transform:`perspective(900px) translate(${dx}px,${dy}px) rotateX(50deg) scale(.1)`,opacity:.9,offset:.97},{transform:`translate(${dx}px,${dy}px) scale(.05)`,opacity:0}],460,{easing:'cubic-bezier(.45,0,.75,.5)',fill:'forwards'});
  if(fly)setTimeout(()=>{if(busy){move($('playBot').querySelector('svg'),[{transform:'scale(1.12)'},{transform:'none'}],520,{easing:spring})}},430);
}
function deliver(){ /* a fresh copy of the card comes back */
  const el=$('track').querySelector('.now');place(0,0);
  if(fly){fly.cancel();fly=null;move(el,[{transform:'perspective(900px) translateY(90px) rotateX(-30deg) scale(.7)',opacity:0},{transform:el.style.transform,opacity:1}],700,{easing:spring})}
}
function blocked(){
  let a;try{a=JSON.parse(Phone.audio())}catch(e){return false}
  const why=a.other?['Disconnect headphones first','Boxer listens to the phone’s own speaker. Turn off or unplug any headphones or Bluetooth speaker, then send again.']:!S.boost&&a.now<a.max*.6?['Turn the volume up','Boxer needs a loud signal. Turn the media volume all the way up, then send again.']:null;
  if(!why)return false;
  place(0,0);face($('playBot'),'open');
  sheet(`<h2>${why[0]}</h2><p>${why[1]}</p><div class="btns"><button class="btn main" data-do="again">Send again</button><button class="btn" data-do="any">Send anyway</button></div>`,{again(){hide();send()},any(){hide();send(0,true)}},why[0]);
  return true;
}
function send(y,anyway){
  if(busy||sliding||(anyway!==true&&blocked()))return;
  sentAt=performance.now();
  setBusy(true);say('Sending '+cur().name+'. Keep the phone close');
  resting=false;$('track').classList.remove('moving');flyIn(typeof y==='number'?y:0);
  Phone.tap();Phone.send(cur().code,S.alt,S.long,S.boost);
}
function setBusy(on){
  busy=on;$('pSend').classList.toggle('busy',on);$('pSendText').textContent=on?'Stop':'Send to Boxer';
  $('playBot').classList.toggle('listen',on);$('track').classList.toggle('sending',on);$('pFill').style.transform='';
  $('pWake').style.visibility=on?'hidden':'';
  cancelAnimationFrame(progress);
}
/* The phone reports what the speaker is doing. It cannot tell whether Boxer heard it. */
window.botEvent=(type,arg)=>{
  if($('play').hidden||!busy)return;
  if(type==='started'){
    const t0=performance.now(),ms=+arg;cancelAnimationFrame(progress);
    (function tick(){const p=Math.min(1,(performance.now()-t0)/ms);$('pFill').style.transform=`scaleX(${p})`;
      face($('playBot'),FACES.open.map((r,y)=>[...r].map((_,x)=>{const h=calm?4:2+Math.round(3*Math.abs(Math.sin(x*1.7+performance.now()/130)*Math.cos(x*.6-performance.now()/210)));return x<p*16?(y>=7-h&&y<7?'#':'.'):(y===6?'#':'.')}).join('')));
      if(p<1&&busy)progress=requestAnimationFrame(tick)})();
    return;
  }
  setBusy(false);deliver();
  if(type==='done'){
    const c=cur(),first=!S.tried.includes(c.id);if(first){S.tried.push(c.id);save()}
    face($('playBot'),c.face);act($('playBot'),MOVE[c.id]);if(first){const [x,y]=mid($('playBot').getBoundingClientRect());pixels(x,y,[c.bg,LED,'#FFC629','#3A62D8'],22)}Phone.tap();say(c.name+' sent');
    if(!S.works)setTimeout(()=>{if(!busy&&!S.works&&!$('play').hidden&&cur()===c&&$('sheet').hidden)ask()},calm?0:1100);
  }else if(type==='error'){face($('playBot'),'dizzy');say(arg==='busy'?'Another app is using the sound. End any call, then try again.':'The phone couldn’t play the signal. Try again.')}
  else{resting=true;face($('playBot'),'open');say(arg==='cut'?'Another app interrupted the signal. Send it again.':'Stopped')}
};

/* ---- sheets ---- */
let sheetFrom=null;
function sheet(html,on,label){
  if($('sheet').hidden)sheetFrom=document.activeElement;
  $('panel').innerHTML='<div class="grip"><i></i></div>'+html;$('panel').style.transform='';$('sheet').hidden=false;$('sheet').setAttribute('aria-label',label);
  $('play').inert=true;$('home').inert=true;$('panel').scrollTop=0;$('panel').focus({preventScroll:true});
  $('panel').onclick=e=>{const b=e.target.closest('[data-do]');if(b)on[b.dataset.do](b)};
}
function hide(){
  if($('sheet').hidden)return;
  if(!calm){const g=$('sheet').cloneNode(true);g.removeAttribute('id');g.className='sheet';g.inert=true;g.style.pointerEvents='none';g.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));document.body.append(g);
    g.querySelector('.panel').style.animation='none';g.querySelector('.panel').scrollTop=$('panel').scrollTop;
    const from=$('panel').style.transform||'none';move(g.querySelector('.panel'),[{transform:from},{transform:'translateY(100%)'}],240,{easing:'cubic-bezier(.4,0,1,.8)',fill:'forwards'});move(g.querySelector('.shade'),[{opacity:1},{opacity:0}],240,{fill:'forwards'});setTimeout(()=>g.remove(),250)}
  $('panel').style.transform='';$('sheet').hidden=true;$('play').inert=false;$('home').inert=!$('play').hidden;if(sheetFrom&&sheetFrom.isConnected)sheetFrom.focus({preventScroll:true});sheetFrom=null}
$('shade').onclick=()=>{if(!S.welcomed){S.welcomed=true;save()}hide()};

/* Pull the sheet down by its handle to close it. */
let pull=null;
$('panel').addEventListener('pointerdown',e=>{if(!e.target.closest('.grip'))return;pull={y:e.clientY,id:e.pointerId};$('panel').setPointerCapture(e.pointerId)});
$('panel').addEventListener('pointermove',e=>{if(pull&&e.pointerId===pull.id)$('panel').style.transform=`translateY(${Math.max(0,e.clientY-pull.y)}px)`});
for(const t of ['pointerup','pointercancel'])$('panel').addEventListener(t,e=>{if(!pull||e.pointerId!==pull.id)return;const y=e.clientY-pull.y;pull=null;if(t==='pointerup'&&y>90)$('shade').onclick();else{const was=$('panel').style.transform;$('panel').style.transform='';move($('panel'),[{transform:was||'none'},{transform:'none'}],420,{easing:spring})}});

const PIC={
 wake:`<svg viewBox="0 0 100 100"><rect width="100" height="100" fill="#FFC629"/><rect x="14" y="48" width="16" height="36" rx="8" fill="${N}"/><rect x="70" y="48" width="16" height="36" rx="8" fill="${N}"/><path d="M22 46Q22 18 40 17H60Q78 18 78 46V70Q78 78 70 78H30Q22 78 22 70Z" fill="${B1}"/><rect x="38" y="40" width="24" height="24" rx="5" fill="${B2}"/><circle cx="50" cy="52" r="7" fill="${W}"/><circle cx="50" cy="52" r="13" fill="none" stroke="${R}" stroke-width="3.500" stroke-dasharray="58 24" stroke-linecap="round"/><path d="M47 54q3-4 7 0l14 20q4 8 12 10v16H60q-2-12-6-20z" fill="#F2B48C"/></svg>`,
 near:`<svg viewBox="0 0 100 100"><rect width="100" height="100" fill="#6CC4FF"/>${boxer(29,58,.78,'open')}<g transform="rotate(90 78 58)"><rect x="54" y="42" width="48" height="30" rx="6" fill="${N}"/><rect x="57" y="45" width="42" height="24" rx="3" fill="${W}"/></g><path d="M58 50q-5 8 0 16M53 44q-9 14 0 28" fill="none" stroke="${W}" stroke-width="4" stroke-linecap="round"/></svg>`,
 flick:`<svg viewBox="0 0 100 100"><rect width="100" height="100" fill="#FF86B6"/>${boxer(50,24,.6,'happy')}<g transform="rotate(-7 50 72)"><rect x="33" y="50" width="34" height="44" rx="6" fill="${W}"/><circle cx="50" cy="68" r="10" fill="${Y}"/><rect x="39" y="83" width="22" height="4" rx="2" fill="${N}"/></g><path d="M80 78V48M72 56l8-8 8 8" fill="none" stroke="${N}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`};
const STEPS=`<ol class="steps">
<li><div class="pic">${PIC.wake}</div><div><b>1. Get Boxer listening</b><span>Turn him on, then hold the button on his back for 2 seconds, until the second chime.</span></div></li>
<li><div class="pic">${PIC.near}</div><div><b>2. Bring the phone close</b><span>Put the bottom of the phone, where the speaker is, right next to him.</span></div></li>
<li><div class="pic">${PIC.flick}</div><div><b>3. Send a card</b><span>Flick it up or tap Send. The phone makes a faint, very high chirp. That’s the signal.</span></div></li></ol>`;
function guide(first){
  sheet(`<h2>${first?'Say hello to Boxer':'Get Boxer ready'}</h2>${STEPS}<div class="btns"><button class="btn main" data-do="ok">${first?'Pick a card':'Got it'}</button></div>`,
    {ok(){S.welcomed=true;save();hide()}},'Get Boxer ready');
}
function ask(){
  sheet(`<h2>Did Boxer react?</h2><p>The phone can send, but it can’t hear him answer.</p><div class="btns"><button class="btn main" data-do="yes">Yes, he did</button><button class="btn" data-do="no">No, nothing happened</button></div>`,
    {yes(){S.works=true;save();hide();act($('playBot'),'flip');pixels(innerWidth/2,innerHeight*.35,CARDS.map(c=>c.bg),44);toast('Great. These settings are saved.')},no:fix},'Did Boxer react?');
}
function resend(change){Object.assign(S,change);save();hide();if($('play').hidden)open(byId('soccer'),CARDS);else send()}
function fix(){
  let a;try{a=JSON.parse(Phone.audio())}catch(e){a={now:1,max:1}}
  const low=a.other?'<li><b>Headphones or a Bluetooth speaker are connected.</b> Disconnect them first.</li>':!S.boost&&a.now<a.max?'<li><b>The volume isn’t at maximum.</b> Turn it all the way up.</li>':'';
  const next=!S.long?['Send for longer',{long:true}]:!S.alt?['Try the other signal',{alt:true}]:['Go back to the usual signal',{alt:false,long:false}];
  sheet(`<h2>Let’s get him listening</h2><ul class="tips">${low}<li>Hold the button on Boxer’s back again and wait for the second chime.</li><li>Hold the bottom of the phone almost touching him.</li><li>Take off a thick case if it covers the speaker.</li></ul>
  <div class="btns"><button class="btn main" data-do="again">Send again</button><button class="btn" data-do="next">${next[0]}</button><button class="btn" data-do="help">More help</button></div>`,
    {again:()=>resend({}),next:()=>resend(next[1]),help},'Boxer didn’t react');
}
const toggle=(k,t,d)=>`<button class="row" role="switch" aria-checked="${S[k]}" data-do="set" data-k="${k}"><span><b>${t}</b><small>${d}</small></span><span class="sw"></span></button>`;
function help(){
  sheet(`<h2>Help</h2>${STEPS}
  <h3>If Boxer doesn’t react</h3><ul class="tips"><li>Check his battery, and that you heard the second chime.</li><li>Disconnect headphones and Bluetooth speakers.</li><li>In the phone’s Settings, open Sound and turn off Adaptive Sound. It can change the signal.</li><li>Then try the switches below, one at a time.</li></ul>
  <h3>Signal</h3>${toggle('boost','Full volume while sending','Your volume goes back to normal afterwards.')}${toggle('long','Send for longer','Adds a third round with both speakers together.')}${toggle('alt','Use the other signal','A second version found in the original app. Not proven to work.')}
  <h3>About</h3><p style="color:var(--soft)">Bot Signals 2.2. A home-made app, not an official Spin Master product. Signal sounds used with permission from Spin Master.</p>
  <div class="btns"><button class="btn main" data-do="ok">Done</button></div>`,
    {ok:hide,set(b){const k=b.dataset.k;S[k]=!S[k];if(k!=='boost')S.works=false;save();b.setAttribute('aria-checked',S[k]);Phone.tap()}},'Help');
}
let toastT;function toast(t){$('toast').textContent=t;$('toast').classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>$('toast').classList.remove('on'),2200)}

/* Android's back gesture. Returns true if something was closed. */
window.onBack=()=>{if(!$('sheet').hidden){$('shade').onclick();return true}if(!$('play').hidden){shut();return true}return false};

home();
move($('homeBot'),[{transform:'translateY(-220px) rotate(-8deg)'},{transform:'none'}],900,{easing:spring});
if(!calm){face($('homeBot'),Array(8).fill('.'.repeat(16)));idleBusy=1;setTimeout(()=>wake($('homeBot'),'open'),520);setTimeout(()=>{idleBusy=0},1200)}
move(document.querySelector('.say'),[{opacity:0,transform:'translateX(24px)'},{opacity:1,transform:'none'}],500,{delay:350,fill:'backwards'});
move(document.querySelector('.dock'),[{transform:'translateY(100%)'},{transform:'none'}],600,{delay:500,easing:spring,fill:'backwards'});
deal(55,true);
if(!S.welcomed)setTimeout(()=>{if($('sheet').hidden&&$('play').hidden)guide(true)},calm?0:1500);
