import re,sys
sys.path.insert(0,'/tmp/bro')
src=open('/home/claude/khbs-site/tools/build_en.py',encoding='utf-8').read()
ns={}
exec(src.split("KEYS=sorted")[0].replace("R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','testimage','')","R=''"),ns)
T=dict(ns['T']); CAT=ns['CAT']
b=open('b.html',encoding='utf-8').read()
X={
'<html lang="ko">':'<html lang="en">',
'포커만 찍는 외주 제작사, KHBS':'KHBS, the production studio that only films poker',
'대회 라이브 중계부터 포커 예능, 브랜드 영상, 송출 시스템 구축까지. 기획·촬영·그래픽·송출·편집을 한 팀이 맡습니다':'From live tournament broadcasts to poker shows, brand films and broadcast system builds. One team covers planning, filming, graphics, streaming and editing',
'KHBS는 포커 영상만 만드는 외주 제작사입니다. 테이블 위에서 무슨 일이 벌어지는지 아는 사람들이 카메라를 잡습니다':'KHBS is a production studio that makes nothing but poker video. The people behind the cameras know what is happening on the table',
'홀덤 유튜버 편집 외주에서 시작해 라이브 중계, 위클리 뉴스, 예능, 쇼츠까지 600편 넘는 포커 콘텐츠를 직접 만들었습니다':'We started out editing for hold’em YouTubers and have since made over 600 pieces of poker content ourselves, from live broadcasts and weekly news to shows and shorts',
'RFID 테이블로 홀카드를 실시간 인식하고 PTZ 8캠, PokerGFX 그래픽, 독립된 해설공간으로 중계해 유튜브·치지직에 동시 송출합니다':'Our RFID table reads hole cards in real time. Eight PTZ cameras, PokerGFX graphics and a separate commentary room, streamed to YouTube and CHZZK at once',
'직접 중계를 하고 싶은 대회사와 매장을 위해 장비 구성, 그래픽 세팅, 운영 교육까지 설계합니다. 범위를 나눠 견적을 드립니다':'For organisers and venues that want to run their own broadcast, we design the equipment setup, graphics and operator training, quoted by scope',
'<h3>대회 라이브 중계</h3>':'<h3>Tournament Live Broadcast</h3>','<h3>중계 시스템 구축·컨설팅</h3>':'<h3>Broadcast System Build &amp; Consulting</h3>','<h3>포커 예능·웹예능</h3>':'<h3>Poker Entertainment &amp; Web Shows</h3>','<h3>브랜드·홍보 영상</h3>':'<h3>Brand &amp; Promo Films</h3>','<h3>모션그래픽·쇼츠</h3>':'<h3>Motion Graphics &amp; Shorts</h3>','<h3>스튜디오 대관</h3>':'<h3>Studio Rental</h3>',
'라이브 중계부터 행사·홍보 영상, 매장 광고, 콘텐츠·팟캐스트, 유튜버 영상 편집까지 만들어 왔습니다':'Live broadcasts, event and promo films, store ads, podcasts and content series, and edits for YouTubers',
'<span class="t">트라이톤 포커 제주 II</span>':'<span class="t">Triton Poker Jeju II</span>','<span class="t">트라이톤 포커 북키프로스</span>':'<span class="t">Triton Poker Northern Cyprus</span>','<span class="t">KHBS 미스테리바운티</span>':'<span class="t">KHBS Mystery Bounty</span>','<span class="t">치즈 매장대항전</span>':'<span class="t">CHEEZEE Store Battle</span>','<span class="t">J-DEUCE 왕중왕전</span>':'<span class="t">J-DEUCE Champions</span>','<span class="t">드림카지노 홍보영상</span>':'<span class="t">Dream Casino Promo Film</span>','<span class="t">APL 오사카 채리티행사</span>':'<span class="t">APL Osaka Charity Event</span>','<span class="t">뉴스톤 아레나 모로스 홍보</span>':'<span class="t">Newstone Arena MOROS</span>','<span class="t">헤즈업 피처테이블 중계</span>':'<span class="t">Heads Up Feature Table</span>','<span class="t">오버레이헌터</span>':'<span class="t">Overlay Hunter</span>','<span class="t">뉴스톤 강남점</span>':'<span class="t">Newstone Gangnam</span>','<span class="t">러너펍 부평점</span>':'<span class="t">Runner Pub Bupyeong</span>','<span class="t">KHBS 위클리 뉴스</span>':'<span class="t">KHBS Weekly News</span>','<span class="t">치즈대학</span>':'<span class="t">CHEEZEE University</span>','<span class="t">스티브예</span>':'<span class="t">Steve Ye</span>',
'>함께한 곳<':'>Worked with<',
'<b>견적은 범위를 나눠 드립니다.</b> 지금 장비의 화질만 손보는 일부터 풀 턴키 중계까지, 필요한 만큼만 고르실 수 있습니다. 문의를 주시면 영업일 하루 안에 답을 드립니다':'<b>We quote by scope.</b> From tuning the picture quality of gear you already own to a full turnkey broadcast, you choose only what you need. We reply to enquiries within one business day',
'<h3>사전 세팅</h3>':'<h3>Setup</h3>',
'<span>중계 컨트롤 데스크</span>':'<span>Broadcast control desk</span>','<span>해설 부스</span>':'<span>Commentary booth</span>','<span>팟캐스트 녹화룸</span>':'<span>Podcast room</span>',
'<h3>한규진<small>대표</small></h3>':'<h3>Han Kyujin<small>CEO</small></h3>','<h3>김학준<small>실장</small></h3>':'<h3>Kim Hakjun</h3>','<h3>성유빈<small>종편감독</small></h3>':'<h3>Sung Yubin</h3>','<h3>김준엽<small>제작PD</small></h3>':'<h3>Kim Junyeop</h3>','<h3>박서희<small>매니저</small></h3>':'<h3>Park Seohee</h3>','<h3>권태현<small>해외촬영</small></h3>':'<h3>Kwon Taehyun</h3>','<h3>유재덕<small>영업이사</small></h3>':'<h3>Yoo Jaedeok</h3>',
'2016년부터 한큐픽쳐스를 이끌며 EBS 프로그램 종합편집과 CG, 영화 CG를 맡아 왔습니다. KHBS의 모든 작업을 기획 단계부터 직접 봅니다':'Has led hanQ Pictures since 2016, handling online editing and CG for EBS programmes and CG for films. Oversees every KHBS project from the planning stage',
'포스코 사내방송팀 6년, EBS 어린이 프로그램 제작 5년. 홀덤 유튜버 17명의 영상과 대회 중계를 맡아 왔고 KHBS의 제작과 중계를 총괄합니다':'Six years on POSCO’s in-house broadcasting team, five years producing EBS children’s programmes. Has made videos for 17 hold’em YouTubers and heads production and broadcasting at KHBS',
'2012년부터 홍보 영상, 모션그래픽과 VFX 합성, SNS 콘텐츠 디렉팅을 거쳤습니다. KHBS에서는 종합편집을 맡습니다':'Since 2012 has worked across promo films, motion graphics, VFX compositing and social content direction. Runs online editing at KHBS',
'스포티비게임즈와 TV조선 조연출, 숲티비 PD를 거쳤고 PNC 2022 국문 제작과 ACE 2025 메인 제작을 맡았습니다':'Assistant director at SPOTV Games and TV Chosun, producer at SOOP TV. Handled Korean-language production for PNC 2022 and main production for ACE 2025',
'어떤 영상이 필요한지 알려 주세요. 영업일 하루 안에 답을 드립니다':'Tell us what you need filmed. We reply within one business day',
'<dd>khbs.co.kr<small>제작 문의서를 바로 보낼 수 있습니다</small></dd>':'<dd>khbs.co.kr<small>Send a project brief straight from the site</small></dd>',
'<dt>KakaoTalk</dt><dd>open.kakao.com/o/sZAzVSZi<small>날짜와 대략의 비용 같은 가벼운 질문</small></dd>':'',
'<dd>인천 부평구 원적로 425-1 2층<small>주식회사 케이에이치비에스</small></dd>':'<dd>2F, 425-1 Wonjeok-ro, Bupyeong-gu, Incheon<small>KHBS Inc. · Republic of Korea</small></dd>',
'문의하실 때 알려 주시면 좋은 것':'Helpful to include in your enquiry','제작 분야 (중계, 예능, 홍보 영상, 시스템 구축, 대관)':'Service (broadcast, show, promo film, system build, rental)','희망 일정과 촬영·중계 일수':'Preferred dates and number of shoot or broadcast days','장소 (KHBS 스튜디오, 출장, 원격 송출)':'Location (KHBS studio, on location, remote streaming)','대회 규모와 테이블 수, 송출 채널':'Event size, number of tables and streaming channels','예산대와 참고 영상':'Budget range and reference videos',
'<span class="c">라이브 중계</span>':'<span class="c">Live Broadcast</span>','<span class="c">행사·홍보 영상</span>':'<span class="c">Event &amp; Promo</span>','<span class="c">매장 광고</span>':'<span class="c">Store Ads</span>','<span class="c">콘텐츠·팟캐스트</span>':'<span class="c">Content &amp; Podcast</span>','<span class="c">유튜버 영상 편집</span>':'<span class="c">YouTuber Editing</span>',
}
T.update(X)
for k in sorted(T,key=len,reverse=True):
    if k.startswith('>') and k.endswith('<') and k not in X: continue
    b=b.replace(k,T[k])
b=re.sub(r'(>[^<]*?) & ([^<]*?<)',r'\1 &amp; \2',b)
b=b.replace('zoom:1.2;width:calc(297mm/1.2);height:calc(210mm/1.2)','zoom:1.14;width:calc(297mm/1.14);height:calc(210mm/1.14)')
b=b.replace('word-break:keep-all','word-break:normal').replace('</style>','body{line-height:1.55}h2{font-size:28px}.svc p{font-size:11.8px}.four p,.steps p{font-size:12.4px}.crew p{font-size:10.2px}.wk.five{grid-template-columns:repeat(5,minmax(0,1fr))}.wk.five figure{min-width:0}\n</style>',1)
open('b_en.html','w',encoding='utf-8').write(b)
body=re.sub(r'<style>.*?</style>','',b,flags=re.S)
print(sorted(set(re.findall(r'[^<>"\n]*[가-힣][^<>"\n]*',body))))
