// Landing page: live example, tool examples, headline, pricing packs and authors.
// site.js loads first and provides the ring, count-up and reveal helpers.
(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const {calm,setRing,count}=window.site;

// Mark the section just below the sticky header, even when the URL hash is stale.
const sectionLinks=new Map($$('#mainNav > a[href^="/#"]').map(link=>[link.hash.slice(1),link]));
const sections=$$('main > section[id]');
let currentSectionLink,navFrame=0;
function updateSectionNav(){
  navFrame=0;
  // Allow for the 80px scroll margin used when jumping to a section.
  const section=sections.find(section=>{
    const {top,bottom}=section.getBoundingClientRect();
    return top<=84&&bottom>84;
  });
  const link=sectionLinks.get(section?.id);
  if(link===currentSectionLink)return;
  currentSectionLink?.removeAttribute('aria-current');
  link?.setAttribute('aria-current','location');
  currentSectionLink=link;
}
function scheduleSectionNav(){
  if(!navFrame)navFrame=requestAnimationFrame(updateSectionNav);
}
for(const event of ['scroll','resize','hashchange','pageshow']){
  window.addEventListener(event,scheduleSectionNav,{passive:true});
}
scheduleSectionNav();

/* Play each sitting bear's sequence on load. Save the FAQ wave for its first view. */
if(!calm){
  window.addEventListener('load',()=>{
    const bears=$$('[data-bear-motion]');
    const observer=new IntersectionObserver(entries=>{
      for(const {target,isIntersecting} of entries){
        if(!isIntersecting)continue;
        const motion=new URL(target.dataset.bearMotion,location.href);
        motion.searchParams.set('view','1');
        target.src=motion.href;
        observer.unobserve(target);
      }
    });
    for(const bear of bears){
      const {top,bottom}=bear.getBoundingClientRect();
      if(!bear.hasAttribute('data-bear-on-view'))bear.src=bear.dataset.bearMotion;
      if(bottom<=0||top>=window.innerHeight)observer.observe(bear);
      else if(bear.hasAttribute('data-bear-on-view'))bear.src=bear.dataset.bearMotion;
    }
  },{once:true});
}

const use=(id,s=12)=>`<svg width="${s}" height="${s}"><use href="#${id}"/></svg>`;
const ringHTML=(v,c,s=86)=>`<div class="ring score-dial" style="--s:${s}px;--c:${c}" data-v="${v}"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="t" cx="50" cy="50" r="42"/><circle class="v" cx="50" cy="50" r="42"/></svg><b>${v}</b><span class="dial-scale">/ 100</span></div>`;

/* template cards: a second copy so the row can loop */
const track=$('#track');
if(!calm)[...track.children].forEach(a=>{const c=a.cloneNode(true);c.setAttribute('aria-hidden','true');c.tabIndex=-1;track.append(c)});

/* Keyboard focus stops the row and brings the focused card into view. */
const marquee=$('.marq');
marquee.addEventListener('focusin',e=>{if(!e.target.matches(':focus-visible'))return;marquee.classList.add('is-focused');e.target.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})});
marquee.addEventListener('focusout',e=>{if(!marquee.contains(e.relatedTarget)){marquee.classList.remove('is-focused');if(!calm)marquee.scrollLeft=0}});

/* Pause buttons for the two moving rows. */
$$('[data-pauses]').forEach(b=>b.onclick=()=>{const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);$(b.dataset.pauses).classList.toggle('is-paused',on)});

/* Portraits loop while visible. The second list only fills the seam. */
const cameoWindow = $('.cameo-window');
if ('IntersectionObserver' in window) {
  const cameoTrack = cameoWindow.querySelector('.cameo-track');
  const duplicate = cameoTrack.firstElementChild.cloneNode(true);
  duplicate.setAttribute('aria-hidden', 'true');
  cameoTrack.append(duplicate);
  cameoWindow.classList.add('is-animated');

  let inView = false;
  function updateCameoMotion() {
    cameoWindow.classList.toggle('is-visible', inView && !document.hidden);
  }
  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    updateCameoMotion();
  });
  observer.observe(cameoWindow);
  document.addEventListener('visibilitychange', updateCameoMotion);
}

/* tool panel */
const bar=(l,v,of,w,c,i)=>`<div class="row"><span>${l}</span><span><b>${v}</b> <small>${of}</small></span></div><div class="bar"><i style="--w:${w}%;--c:${c};--d:${i*.1}s"></i></div>`;
const head=(v,c,tc,tag,t,s)=>`<div class="mini" style="gap:18px">${ringHTML(v,c)}<div><span class="score-status ${tc}">${tag}</span><h3 style="margin-top:7px">${t}</h3><p style="font-size:13px;color:var(--body)">${s}</p></div></div>`;
const tip=(p,t)=>`<div class="tip"><span class="pts">${p}</span><div>${t}</div></div>`;
const chip=(c,i,t)=>`<span class="tag ${c}">${use(i,11)}${t}</span>`;
const warn=t=>`<span class="tag w"><b aria-hidden="true">!</b>${t}</span>`;
const G='var(--green)',A='var(--abar)',B='var(--blue)';
const panels=[
['Bias checker',head(69,A,'w','3 to look at','Senior Data Analyst','From the post you pasted')+bar('Inclusive wording','2','flags',60,A,1)+bar('Core sections','5','of 6',83,B,2)+bar('Reading level','Good','',90,G,3)+'<p class="cap2">Words to look at</p><div class="flags2" style="display:flex;gap:7px;flex-wrap:wrap">'+warn('rockstar')+warn('dominate')+chip('g','ck','collaborate')+'</div>'+tip('Fix','<b>How to raise it.</b> Swap "dominate" for "clear". Say what the work is instead.')],
['Pay transparency checker',head(40,A,'r','Pay missing','Hiring in 2 places','Not legal advice')+bar('Pay range stated','No','',4,A,1)+bar('Locations named','2','of 2',100,G,2)+bar('Benefits described','Partly','',50,B,3)+'<p class="cap2">What the ad has</p><div style="display:flex;gap:7px;flex-wrap:wrap">'+chip('g','ck','Location')+chip('g','ck','Benefits')+chip('r','pl','Pay range')+'</div>'+tip('Add','<b>Add a range.</b> Some of the places you hire in require one. Check the rule for each.')],
['Interview kit',head(75,B,'g','Ready to print','6 questions','Scored 1 to 4')+bar('Question 1: data mistake','4','/ 4',100,G,1)+bar('Question 2: stakeholders','3','/ 4',75,B,2)+bar('Question 3: SQL depth','2','/ 4',50,A,3)+'<p class="cap2">On the sheet</p><div style="display:flex;gap:7px;flex-wrap:wrap">'+chip('g','ck','Questions')+chip('g','ck','Scoring guide')+chip('g','ck','Notes space')+'</div>'+tip('Tip','<b>Strong answers</b> explain how they found the mistake and what changed.')],
['Resume job match',head(84,G,'g','Strong fit','Data Analyst','Runs on rules, nothing saved')+bar('Job title','40','/ 40',100,G,1)+bar('Must-have skills','17','/ 30',56,A,2)+bar('Experience level','15','/ 15',100,G,3)+'<p class="cap2">Skills the posting asks for</p><div style="display:flex;gap:7px;flex-wrap:wrap">'+chip('g','ck','SQL')+chip('g','ck','Excel')+chip('r','pl','Power BI')+'</div>'+tip('+6','<b>How to raise it.</b> The posting asks for Power BI. Add it if you have used it.')]];
function panel(i){const p=$('#pBody'),n=p.cloneNode(false);n.innerHTML=panels[i][1];p.replaceWith(n);$('#pTitle').textContent=panels[i][0];$$('#picker .tool').forEach((b,j)=>{b.classList.toggle('on',i===j);b.setAttribute('aria-pressed',i===j)});if(n.closest('.rv').classList.contains('seen')){const bars=n.querySelectorAll('.bar i');bars.forEach(x=>x.style.transform='scaleX(0)');requestAnimationFrame(()=>requestAnimationFrame(()=>{bars.forEach(x=>x.style.transform='');n.querySelectorAll('.ring').forEach(r=>{setRing(r,+r.dataset.v);count(r.querySelector('b'),+r.dataset.v)})}))}}
panel(0);
$$('#picker .tool').forEach((b,i)=>b.onclick=()=>panel(i));

/* typing role in the headline */
const words=['Data Analyst','Software Engineer','Product Manager','UI/UX Designer','DevOps Engineer'];
if(!calm){
 let w=0,n=words[0].length,del=true,timer;
 const role=$('#role'),button=$('#rolePause');
 const tick=()=>{n+=del?-1:1;role.textContent=words[w].slice(0,n);let wait=del?35:70;if(del&&n===0){del=false;w=(w+1)%words.length;wait=250}else if(!del&&n===words[w].length){del=true;wait=1900}timer=setTimeout(tick,wait)};
 timer=setTimeout(tick,2200);
 // Pausing settles on a whole role, never half a word.
 button.onclick=()=>{const on=button.getAttribute('aria-pressed')!=='true';button.setAttribute('aria-pressed',on);$('.caret').classList.toggle('rest',on);clearTimeout(timer);if(on){n=words[w].length;del=true;role.textContent=words[w]}else timer=setTimeout(tick,900)};
}

/* live demo: brief, draft, check, fix, publish */
const win=$('#win'),cur=$('#cur'),steps=$$('#stepper button'),pace=1.25,dur=[5200,3600,3800,8600,4200].map(ms=>ms/pace);
let run=0,shown=0,running=false,scene=0,paused=false;
const wait=(ms,id)=>new Promise((ok,no)=>setTimeout(()=>id===run?ok():no('stop'),ms/pace));
const at=(el,dx=.5,dy=.6)=>{const w=win.getBoundingClientRect(),r=el.getBoundingClientRect();return[r.left-w.left+r.width*dx,r.top-w.top+r.height*dy]};
async function point(el,id,dx,dy){const[x,y]=at(el,dx,dy);cur.style.translate=`${x}px ${y}px`;await wait(900,id)}
async function click(el,id,cls='press'){cur.classList.remove('press');void cur.offsetWidth;cur.classList.add('press');el&&el.classList.add(cls);await wait(220,id);cur.classList.remove('press');el&&cls==='press'&&el.classList.remove(cls)}
async function type(box,text,id,ms=38){box.classList.add('on');for(let i=1;i<=text.length;i++){box.firstChild.textContent=text.slice(0,i);await wait(ms,id)}box.classList.remove('on')}
function score(v){const r=$('#dRing');setRing(r,v);r.style.setProperty('--c',v>=90?'var(--green)':'var(--abar)');count($('#dNum'),v,0,shown);if(v>shown&&shown>0){const g=$('#gain');g.textContent='+'+(v-shown);g.classList.remove('go2');void g.offsetWidth;g.classList.add('go2')}shown=v}
function tag(t,c){const e=$('#dTag');e.className='tag '+c;e.innerHTML='<i class="dot"></i>'+t}
function status(t,c){const e=$('#status');e.className='tag plain '+(c||'');e.querySelector('b').textContent=t}
function meter(i,pct,text,c){const m=$('#m'+i);m.style.width=pct+'%';m.style.setProperty('--c',c||'var(--blue)');$('#m'+i+'v').textContent=text}
function word(id,cls,text){const w=$(id);w.classList.remove('flag','fixed');void w.offsetWidth;if(cls)w.classList.add(cls);if(text)w.textContent=text}
function done(id){const l=$(id);l.classList.add('show','ok');l.querySelector('.st').innerHTML=use('ck',11)}
function burst(){const[x,y]=at($('#dRing'),.5,.5),b=$('#burst');b.style.cssText=`left:${x}px;top:${y}px`;b.innerHTML=Array.from({length:18},(_,i)=>{const a=i/18*6.283,d=52+(i%3)*16;return`<i style="--x:${Math.cos(a)*d}px;--y:${Math.sin(a)*d}px;background:${['#1f4a78','#35b584','#d98e14','#8fb8e6'][i%4]}"></i>`}).join('')}
const current=(b,on)=>on?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current');
/* the picture as it stands when step s begins */
function set(s){
 ['#fRole','#fSkill','#fPay'].forEach(f=>{$(f).classList.remove('on');$(f).firstChild.textContent=''});
 $$('#win .ln').forEach(l=>l.classList.toggle('show',s>1));$('#empty').classList.toggle('off',s>1);
 $$('#win .log li').forEach(l=>{l.classList.remove('show','ok');l.querySelector('.st').textContent='!'});
 ['#pop','#dl','#toast'].forEach(e=>$(e).classList.remove('show'));$('#scan').classList.remove('go2');$('#burst').innerHTML='';
 $$('.mbtn').forEach(b=>b.classList.remove('hit'));
 word('#w1','','rockstar');word('#w2','','Dominate');word('#w3','','Not listed');
 shown=0;[1,2,3].forEach(i=>meter(i,0,''));
 if(s>0){$('#fRole').firstChild.textContent='Senior Data Analyst';$('#fSkill').firstChild.textContent='SQL, Tableau, weekly reports'}
 if(s>1){meter(2,80,'4 of 5');shown=48}
 if(s>2){word('#w1','flag');word('#w2','flag');word('#w3','flag');$$('#win .log li').forEach(l=>l.classList.add('show'));meter(1,40,'2 flags','var(--abar)');meter(3,4,'Missing','var(--red)')}
 if(s>3){word('#w1','fixed','skilled');word('#w2','fixed','Clear');word('#w3','fixed','$110,000 - $130,000');$('#fPay').firstChild.textContent='$110,000 - $130,000';['#l1','#l2','#l3'].forEach(done);meter(1,100,'Clear','var(--green)');meter(2,100,'5 of 5','var(--green)');meter(3,100,'Listed','var(--green)');shown=96}
 const v=shown;$('#dNum').job=($('#dNum').job||0)+1;$('#gain').classList.remove('go2');setRing($('#dRing'),v);$('#dRing').style.setProperty('--c',v>=90?'var(--green)':'var(--abar)');$('#dNum').textContent=v;
 if(s<2){tag('Waiting','plain');status('Ready')}else if(s===2){tag('Draft ready','plain');status('Saved','good')}else if(s===3){tag('3 to look at','w');status('Checked')}else{tag('Ready to post','g');status('Saved','good')}
}
const scenes=[
 async id=>{status('Taking notes','busy');await point($('#fRole'),id,.7);await click(null,id);await type($('#fRole'),'Senior Data Analyst',id);await point($('#fSkill'),id,.8,.4);await click(null,id);await type($('#fSkill'),'SQL, Tableau, weekly reports',id,28);await point($('#gen'),id);await click($('#gen'),id)},
 async id=>{status('Writing draft','busy');tag('Writing','plain');$('#empty').classList.add('off');for(const[i,l]of $$('#win .ln').entries()){l.classList.add('show');meter(2,(i+1)*20,(i+1)+' of 5');await wait(520,id)}score(48);status('Saved','good');tag('Draft ready','plain')},
 async id=>{status('Checking','busy');tag('Checking','plain');const s=$('#scan');s.classList.remove('go2');void s.offsetWidth;s.classList.add('go2');await wait(550,id);word('#w1','flag');$('#l1').classList.add('show');meter(1,70,'1 flag','var(--abar)');await wait(600,id);word('#w2','flag');$('#l2').classList.add('show');meter(1,40,'2 flags','var(--abar)');await wait(750,id);word('#w3','flag');$('#l3').classList.add('show');meter(3,4,'Missing','var(--red)');await wait(350,id);tag('3 to look at','w');status('Checked')},
 async id=>{status('Fixing','busy');
  for(const[w,l,t,o,n,v]of[['#w1','#l1','Hype word','rockstar','skilled',66],['#w2','#l2','Gender-coded','Dominate','Clear',84]]){
   await point($(w),id,.6,.7);const[x,y]=at($(w),0,1),p=$('#pop');p.style.left=Math.min(x-12,win.offsetWidth-215)+'px';p.style.top=(y+14)+'px';$('#popTag').textContent=t;$('#popOld').textContent=o;$('#popNew').textContent=n;p.classList.add('show');await wait(420,id);
   await point($('#apply'),id,.65,.55);await click($('#apply'),id);p.classList.remove('show');word(w,'fixed',n);done(l);score(v);meter(1,w==='#w1'?70:100,w==='#w1'?'1 flag':'Clear',w==='#w1'?'var(--abar)':'var(--green)');tag(w==='#w1'?'2 to look at':'1 to look at','w');await wait(250,id)}
  await point($('#fPay'),id,.75);await click(null,id);await type($('#fPay'),'$110,000 - $130,000',id,34);word('#w3','fixed','$110,000 - $130,000');done('#l3');score(96);meter(2,100,'5 of 5','var(--green)');meter(3,100,'Listed','var(--green)');tag('Ready to post','g');status('Saved','good');burst()},
 async id=>{await point($('#bWord'),id);await click($('#bWord'),id,'hit');$('#dlt').textContent='Preparing file';$('#dl').classList.add('show');await wait(1100,id);$('#dlt').textContent='Saved to downloads';$('#bWord').classList.remove('hit');await point($('#bCopy'),id);await click($('#bCopy'),id,'hit');$('#toast').classList.add('show');await wait(400,id);$('#bCopy').classList.remove('hit')}];
async function play(from){const id=++run;try{for(let s=from;;s=(s+1)%5){scene=s;set(s);steps.forEach((b,i)=>{b.classList.remove('on');current(b,i===s);b.classList.toggle('was',i<s);b.style.setProperty('--t',dur[s]+'ms')});void steps[s].offsetWidth;steps[s].classList.add('on');const t=Date.now();await scenes[s](id);await wait(Math.max(900,(dur[s]-(Date.now()-t))*pace),id)}}catch(e){if(e!=='stop')throw e}}
/* Pause freezes the current scene. Play starts that scene again. */
const demoPause=$('#demoPause');
function setPaused(on){paused=on;running=!on;demoPause.setAttribute('aria-pressed',on);$('.demo-shell').classList.toggle('is-paused',on)}
demoPause.onclick=()=>{if(paused){setPaused(false);play(scene)}else{setPaused(true);run++}};
steps.forEach((b,i)=>b.onclick=()=>{if(calm){set(i+1);steps.forEach((x,j)=>{x.classList.toggle('on',i===j);current(x,i===j)})}else{setPaused(false);play(i)}});
if(calm){set(4);steps[4].classList.add('on');current(steps[4],true);cur.style.display='none'}
else{set(0);new IntersectionObserver(([e])=>{if(paused)return;if(e.isIntersecting&&!running){running=true;play(0)}else if(!e.isIntersecting&&running){running=false;run++}},{threshold:.35}).observe(win)}

/* start mode */
$$('#seg button').forEach((b,i)=>b.onclick=()=>{$$('#seg button').forEach((x,j)=>{x.classList.toggle('on',i===j);x.setAttribute('aria-pressed',i===j)});$$('.mode').forEach((m,j)=>m.hidden=i!==j)});

/* pricing packs */
$$('#packs button').forEach(b=>b.onclick=()=>{$$('#packs button').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b)});$('#amt').textContent=b.dataset.a;$('#yld').textContent=b.dataset.y});

/* authors, from data/authors.json */
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const root=p=>/^(https?:)?\//.test(p)?p:'/'+p;
const cryingFace=`<svg width="20" height="20" viewBox="0 0 24 24" style="display:inline;vertical-align:-0.25em" aria-hidden="true">
 <circle cx="12" cy="12" r="10" fill="#ffcf49" stroke="#e9a823"/>
 <path d="m6 8 3-2m6 0 3 2" stroke="#704117" stroke-width="1.5" stroke-linecap="round"/>
 <path d="M6 12c0-4 4-4 4 0v9H6Zm8 0c0-4 4-4 4 0v9h-4Z" fill="#28a9e2"/>
 <path d="M6 11c0-3 4-3 4 0m4 0c0-3 4-3 4 0" fill="none" stroke="#704117" stroke-width="1.5" stroke-linecap="round"/>
 <ellipse cx="12" cy="16" rx="2" ry="2.5" fill="#704117"/>
</svg>`;
const cryingSkull=`<svg width="20" height="20" viewBox="0 0 24 24" style="display:inline;vertical-align:-0.25em" aria-hidden="true">
 <path d="M6 20v-3c-2-1-3-3-3-6a9 9 0 0 1 18 0c0 3-1 5-3 6v3a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1Z" fill="#fff" stroke="currentColor" stroke-width="1.5"/>
 <circle cx="8" cy="11" r="2" fill="currentColor"/><circle cx="16" cy="11" r="2" fill="currentColor"/>
 <path d="m12 13-1.5 2.5h3ZM9 18h1.5v3H9zm4.5 0H15v3h-1.5z" fill="currentColor"/>
 <path d="M5 12.5c-.6 1.2-2.5 3.7-2.5 5a2.5 2.5 0 0 0 5 0c0-1.3-1.9-3.8-2.5-5Z" fill="#0077b5"/>
</svg>`;
const person=(a,i)=>`<article class="person up1" style="--d:${.15+i*.1}s">
 <div class="phead"><img src="${esc(root(a.image))}" alt="${esc(a.name)}" width="76" height="76" loading="lazy"><div><h3>${esc(a.name)}</h3><span class="prole">${esc(a.role)}</span></div></div>
 <p class="pdesc">${esc(a.desc)}</p>
 <p class="ptags">${(a.skills||[]).map(s=>`<span class="chipo">${esc(s)}</span>`).join('')}</p>
 <p class="plinks">${(a.contacts||[]).map(c=>`<a class="btn" href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.label)} <span class="arr">↗</span></a>`).join('')}</p>
 ${a.donation_qr?`<div class="tipjar"><a href="${esc(a.donation_url)}" target="_blank" rel="noopener"><img src="${esc(root(a.donation_qr))}" alt="Donation QR code for ${esc(a.name)}" width="92" height="92" loading="lazy"></a><p>"${esc(a.donation_caption)}&nbsp;${a.donation_icon==='crying-face'?cryingFace:cryingSkull}"<small>Scan or click to support</small></p></div>`:''}
</article>`;
const people=$('#people');
fetch('/data/authors.json').then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(list=>{people.innerHTML=list.map(person).join('');if(location.hash==='#authors')$('#authors').scrollIntoView()}).catch(e=>{console.warn('Authors failed to load:',e);people.innerHTML='<p class="fail">Failed to load authors.</p>'});
})();
