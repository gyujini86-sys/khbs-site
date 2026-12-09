{
const WORK=[
 ['2026','트라이톤 포커 제주 II 한국어 중계','live','라이브 중계','해외 대회 피드에 한국어 해설을 얹어 라이브 재중계'],
 ['2026','APS 대회 홍보영상','brand','브랜드 영상','대회 홍보용 티저와 본편'],
 ['2026','러너스튜디오 외주 제작','ent','예능·콘텐츠','포커 콘텐츠 촬영과 편집'],
 ['2026','NUTS 광고 영상','brand','브랜드 영상','매장 광고 영상 제작'],
 ['2025','헤즈업 대회 중계방송','live','라이브 중계','헤즈업 대회 멀티캠 라이브 중계'],
 ['2025','드림포커 홍보영상','brand','브랜드 영상','대회 홍보 영상 제작'],
 ['2025','KHBS 싯앤고 라이브·미스터리 바운티','ent','예능·콘텐츠','자체 토너먼트 기획과 격주 라이브 중계']
];
// a middle dot between two words must never start or end a line
const nb=t=>t.replace(/(\S)·(?=\S)/g,'$1\u2060·\u2060');
const esc=s=>nb(String(s)).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
{const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){if(n.data.includes('·')&&!n.parentElement.closest('script,style,pre,option'))n.data=nb(n.data)}}
const EN=document.documentElement.lang==='en';
const L=EN?{nd:'Not decided',tbd:'To be discussed',head:'[KHBS project brief]',kind:'Service',date:'Preferred dates',days:'Shoot or broadcast days',where:'Location',budget:'Budget range',org:'Company or event',who:'Contact',memo:'Anything else',memoH:'More details:',subj:'[Project brief] ',from:'KHBS website enquiry (EN)',need:'Please add your contact details so we know where to reply.',sending:'Sending…',done:'Your brief has been received. We will reply to the contact you gave within one business day.',sent:'Sent',fail:'Sending is not working right now. Press “Copy text” and email it to khbshelp@gmail.com, and we will read it the same day.',again:'Send again',copied:'Copied. Paste it into an email and send it to us.',nocopy:'Copying is blocked here. Please select the text above and copy it yourself.'}:{nd:'미정',tbd:'상담 후 결정',head:'[KHBS 제작 문의]',kind:'제작 분야',date:'희망 일정',days:'촬영·중계 일수',where:'장소',budget:'예산대',org:'회사·대회명',who:'담당자 연락처',memo:'추가 내용',memoH:'추가 내용:',subj:'[제작 문의] ',from:'KHBS 홈페이지 문의',need:'담당자 연락처를 적어 주세요. 답장을 드릴 곳이 필요합니다.',sending:'보내는 중…',done:'문의가 접수됐습니다. 영업일 하루 안에 적어 주신 연락처로 답을 드립니다.',sent:'보냈습니다',fail:'전송이 잠시 안 됩니다. 「내용 복사」 후 khbshelp@gmail.com으로 보내 주시면 같은 날 확인합니다.',again:'다시 보내기',copied:'복사했습니다. 메일이나 카카오톡에 붙여 넣어 보내 주세요.',nocopy:'복사가 막혀 있어요. 위 내용을 길게 눌러 직접 복사해 주세요.'};
const body=document.getElementById('logbody');
if(body){
const draw=f=>{body.innerHTML=WORK.filter(w=>f==='all'||w[2]===f).map(w=>`<tr><td>${esc(w[0])}</td><td class="t">${esc(w[1])}</td><td class="k">${esc(w[3])}</td><td class="d">${esc(w[4])}</td></tr>`).join('')};
draw('all');
document.querySelectorAll('.filter button').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.filter button').forEach(x=>x.setAttribute('aria-pressed',x===b));draw(b.dataset.f)}));
}
if(document.getElementById('q')){
const KINDS=EN?['Tournament live broadcast','Broadcast system build','Poker entertainment','Brand & promo film','Motion graphics & shorts','Studio rental']:['대회 라이브 중계','중계 시스템 구축','포커 예능','브랜드·홍보 영상','모션그래픽·쇼츠','스튜디오 대관'];
document.getElementById('kinds').innerHTML=KINDS.map((k,i)=>`<label><input type="checkbox" name="kind" value="${esc(k).replace(/\u2060/g,'')}" ${i===0?'checked':''}><span>${esc(k)}</span></label>`).join('');
const form=document.getElementById('q'),out=document.getElementById('out'),mail=document.getElementById('mail'),ok=document.getElementById('ok');
const val=id=>document.getElementById(id).value.trim();
const build=()=>{
 const kinds=[...form.querySelectorAll('input[name=kind]:checked')].map(i=>i.value);
 const lines=[
  L.head,
  L.kind+': '+(kinds.join(', ')||L.nd),
  L.date+': '+(val('date')||L.nd),
  L.days+': '+(val('days')||L.nd),
  L.where+': '+(val('where')||L.nd),
  L.budget+': '+(val('budget')||L.tbd),
  L.org+': '+(val('org')||'-'),
  L.who+': '+(val('who')||'-')
 ];
 if(val('memo'))lines.push('',L.memoH,val('memo'));
 const t=lines.join('\n');
 out.textContent=t;
 mail.href='mailto:khbshelp@gmail.com?subject='+encodeURIComponent(L.subj+(val('org')||kinds[0]||'KHBS'))+'&body='+encodeURIComponent(t);
 return t;
};
form.addEventListener('input',build);form.addEventListener('change',build);form.addEventListener('submit',e=>e.preventDefault());build();
const send=document.getElementById('send');
send.addEventListener('click',async()=>{
 const who=document.getElementById('who');
 if(!who.value.trim()){ok.textContent=L.need;who.focus();return}
 if(document.getElementById('honey').value)return;
 const kinds=[...form.querySelectorAll('input[name=kind]:checked')].map(i=>i.value);
 const t=build();
 send.disabled=true;send.textContent=L.sending;ok.textContent='';
 try{
  const ac=new AbortController();const tm=setTimeout(()=>ac.abort(),20000);
  const r=await fetch('https://api.web3forms.com/submit',{signal:ac.signal,method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({
   access_key:'1b689cd7-afe7-4763-90d9-e3fb9fd07f9b',subject:L.subj+(val('org')||kinds[0]||'KHBS'),from_name:L.from,botcheck:(document.getElementById('honey')||{}).value||'',
   [L.kind]:kinds.join(', ')||L.nd,[L.date]:val('date')||L.nd,[L.days]:val('days')||L.nd,[L.where]:val('where')||L.nd,[L.budget]:val('budget')||L.tbd,[L.org]:val('org')||'-',[L.who]:val('who'),[L.memo]:val('memo')||'-'})});
  clearTimeout(tm);
  const j=await r.json().catch(()=>({}));
  if(!r.ok||j.success==='false'||j.success===false)throw new Error(j.message||r.status);
  ok.textContent=L.done;send.textContent=L.sent;
 }catch(e){
  ok.textContent=L.fail;send.disabled=false;send.textContent=L.again;
 }
});
document.getElementById('copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(build());ok.textContent=L.copied}catch(e){ok.textContent=L.nocopy}});

}
const v=document.getElementById('reel'),snd=document.getElementById('snd');
if(v&&snd)snd.addEventListener('click',()=>{v.muted=!v.muted;snd.textContent=v.muted?'소리 켜기':'소리 끄기';if(!v.muted){const p=v.play();if(p)p.catch(()=>{})}});

const rvs=[...document.querySelectorAll('[data-rv]')];
// stagger by order among revealed siblings, so each group cascades on its own
rvs.forEach(el=>{if(el.style.getPropertyValue('--i'))return;const sib=[...el.parentElement.children].filter(c=>c.hasAttribute('data-rv'));const i=sib.indexOf(el);if(i>0)el.style.setProperty('--i',Math.min(i,6))});
const show=el=>{el.classList.add('in');if(el.dataset.rv==='rows')setTimeout(()=>el.classList.add('done'),1600)};
const io=('IntersectionObserver' in window)?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){show(e.target);io.unobserve(e.target)}}),{rootMargin:'0px 0px -14% 0px'}):null;
rvs.forEach(el=>io?io.observe(el):show(el));
// the last rows of the page sit inside the trigger margin, so finish them when the page bottoms out
const end=()=>{if(innerHeight+scrollY>=document.documentElement.scrollHeight-8){rvs.forEach(el=>{if(!el.classList.contains('in')){show(el);io&&io.unobserve(el)}});removeEventListener('scroll',end)}};
addEventListener('scroll',end,{passive:true});end();
// 카톡 문의 버튼: 주소가 있으면 켜고, 문의 영역이 화면에 있을 때는 떠 있는 버튼을 숨긴다.
const KAKAO_URL='https://open.kakao.com/o/sZAzVSZi';
{const ks=document.querySelectorAll('[data-kakao]'),fab=document.getElementById('kfab'),kw=document.getElementById('kwait'),ct=document.getElementById('contact');
 if(KAKAO_URL){ks.forEach(a=>{a.href=KAKAO_URL;a.target='_blank';a.rel='noopener'});
  if(fab){if(ct&&'IntersectionObserver' in window)new IntersectionObserver(e=>fab.classList.toggle('off',e[0].isIntersecting)).observe(ct);else fab.classList.remove('off')}
 }else{if(kw)kw.hidden=false;if(fab)fab.hidden=true;
  ks.forEach(a=>{a.setAttribute('aria-disabled','true');a.addEventListener('click',e=>e.preventDefault())})}}

}

/* 크루 사진: 터치 화면에서는 눌렀을 때 컬러 */
document.querySelectorAll('.crew li').forEach(function(li){li.addEventListener('click',function(){var on=li.classList.contains('on');document.querySelectorAll('.crew li.on').forEach(function(x){x.classList.remove('on')});if(!on)li.classList.add('on')})});

/* 자료실 쇼릴: 누를 때만 영상을 불러온다 */
{const rp=document.getElementById('reelplay');if(rp)rp.addEventListener('click',()=>{const v=document.createElement('video');v.src=rp.dataset.src;v.controls=true;v.autoplay=true;v.playsInline=true;v.loop=true;v.setAttribute('aria-label',document.documentElement.lang==='en'?'KHBS 3D showreel':'KHBS 3D 쇼릴');rp.replaceWith(v);const p=v.play();if(p&&p.catch)p.catch(()=>{})})}
