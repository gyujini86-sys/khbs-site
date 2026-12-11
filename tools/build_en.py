import re,json,os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','')
V='1210c'
CAT={'라이브 중계':'Live Broadcast','행사·홍보 영상':'Event & Promo','매장 광고':'Store Ads','콘텐츠·팟캐스트':'Content & Podcast','유튜버 영상 편집':'YouTuber Editing'}
N={0:'J-DEUCE Tournament of Champions',1:'KHBS Mystery Bounty',2:'KHBS Sit & Go',3:'Dealer Team HAN',4:'Runner Guwol × Bupyeong Special',5:'Airline Elite 9',6:'Korea vs Japan',7:'Holdem Fish Hyung · 10K Subscriber Event',8:'CHEEZEE Store Battle',9:'APL Osaka Charity Event',10:'APS',11:'POD',12:'Newstone Arena MOROS Promo',13:'Overlay Hunter',14:'Winnable Assemble',15:'Poker Girls',16:'Heads Up · Training Video',17:'Heads Up · Feature Table Broadcast',18:'Holdem School',19:'AHI',20:'HPT Mokpo',21:'JPT Challenge Jeju',22:'LV Holdem Lounge Jangan',23:'PIMS Ilsan La Festa',24:'TT Meokgol',25:'UTG Bupyeong',26:'NUTS Balsan',27:'Newstone Gangnam',28:'Double Up Sinchon',29:'The Holic Hwaseong',30:'Tteumyeon Naekko Beomgye',31:'Runner Pub Beomgye',32:'Runner Pub Bupyeong',33:'Runner Pub Ansan',34:'Made Wonju',35:'Bluff Poker Cheonan',36:'Big Boss Gyesan',37:'Circus Cheonho',38:'Seed Cat',39:'Ares Poker Venue Hwajeong',40:'N Poker Ilsan La Festa',41:'Elysia Dongtan',42:'Orame Incheon Dongchun',43:'Winners Benefit Gangnam',44:'Wizard Wirye',46:'CHEEZEE Juan',47:'Crown Incheon Yonghyeon',48:'Crypto77 Bucheon',49:'Club Dopa Gangnam',50:'Toschelin',51:'Four Card Seomyeon',52:'Poker Chip Balsan',53:'People Eye',54:'Hijack Lounge Gongneung',55:'Holdem Place Yeongdeungpo',56:'Holdem World Sangam',57:'KHBS Weekly News',58:'CHEEZEE Training Video',59:'CHEEZEE University',60:'Podcast Titles',61:'Wolf King, Grinders, Jjaek Jjaek',62:'Wolf King, Prof. Kim Yongjin, Koo Doha, King Jo · Casino Episode',63:'Wolf King, Rabong, Linda G, Ahn Sungjun',64:'Wolf King, Park Jaehyung, Kim Sujung',65:'Wolf King, Hwang Hyung, Kkarangi',66:'Good Fold',67:'Kim Kibeom · APPT',68:'Kim Kibeom · Quads Series',69:'Kim Kibeom · Club Dopa Lecture',70:'Kim Namhyung',71:'Kkarangi',72:'Kkotboda Holdem',73:'Nokhaeng Sudit',74:'Dodo Holdem',75:'Olin Holdem',76:'Ppabam',77:'Sora Holdem',78:'Soms',79:'Sulju Seoju',80:'Steve Ye',82:'Charity Event Live',83:'Sunny Holdem',84:'Eungyeol',85:'Jjeongi Holdem',86:'Pochinyeo',87:'Triton Poker Jeju II Korean Broadcast',88:'Triton Poker Northern Cyprus Korean Broadcast',90:'Kim Kibeom · Netflix Set Film',92:'Casey',93:'Overlay Hunter Meetup',94:'Dream Casino Promo Film'}
LED={'봄':'Spring','설':'Lunar New Year','치즈':'CHEEZEE','코인포커':'CoinPoker','크리스마스':'Christmas','한일전':'Korea vs Japan','KHBS':'KHBS'}
DESC={'':'Live tournament broadcasts, poker entertainment, brand films and broadcast system builds. KHBS is a Korean production studio that films nothing but poker.',
'services':'Six services from KHBS: tournament live broadcast, broadcast system builds, poker entertainment, brand films, motion graphics and studio rental.',
'work':'Poker projects by KHBS: live broadcasts, event and promo films, store ads, podcasts and YouTuber edits.',
'studio':'How KHBS works, in four steps, and the equipment at our RFID table studio in Bupyeong, Incheon.',
'about':'KHBS is a Korean team that presents poker as a sport. Meet the crew behind the cameras.',
'brand':'KHBS showreel, LED screen visuals and brand guidelines.',
'contact':'Tell KHBS what you need filmed. We reply within one business day.'}
TITLE={'':'KHBS · Poker Content Studio','services':'Services | KHBS','work':'Work | KHBS','studio':'Process · Studio | KHBS','about':'About | KHBS','brand':'Library | KHBS','contact':'Contact | KHBS'}
T={
# shared
'aria-label="주 메뉴"':'aria-label="Main menu"','aria-label="KHBS 처음으로"':'aria-label="KHBS home"','aria-label="다른 페이지"':'aria-label="Other pages"',
'>제작 분야<':'>Services<','>작업<':'>Work<','>제작 방식·스튜디오<':'>Process · Studio<','>회사소개<':'>About<','>자료실<':'>Library<','>제작 문의<':'>Contact<','>처음으로<':'>Home<',
'<small>이전</small>':'<small>Previous</small>','<small>다음</small>':'<small>Next</small>',
'주식회사 케이에이치비에스 · 포커 콘텐츠 제작소':'KHBS Inc. · Poker Content Studio','인천 부평구 원적로 425-1 2층 · khbshelp@gmail.com':'2F, 425-1 Wonjeok-ro, Bupyeong-gu, Incheon, Korea · khbshelp@gmail.com',
# home
'붉은 조명이 비치는 홀덤 방송 테이블 그림':'Illustration of a hold’em broadcast table under red light',
'포커만 찍는 외주 제작사, KHBS':'KHBS, the production studio that only films poker',
'대회 라이브 중계부터 포커 예능, 브랜드 영상, 송출 시스템 구축까지. <span class="nb">기획·촬영·그래픽·송출·편집</span>을 한 팀이 맡습니다':'From live tournament broadcasts to poker shows, brand films and broadcast system builds. One team covers planning, filming, graphics, streaming and editing',
'>제작 문의하기<':'>Start a project<','>작업 보기<':'>See our work<',
'aria-label="KHBS 한눈에"':'aria-label="KHBS at a glance"','aria-label="대표 작업"':'aria-label="Selected work"',
'제작한 포커 콘텐츠':'poker videos produced','PTZ 멀티캠 라이브 송출':'PTZ multicam live streaming','핸드 자동 인식 중계 테이블':'broadcast table that reads hands automatically','자회사 한큐픽쳐스의 영상 제작 경력':'the year our subsidiary hanQ Pictures began producing video',
'작업 91건 전체 보기 →':'See all 91 projects →',
'<span class="t">트라이톤 포커 제주 II</span>':'<span class="t">Triton Poker Jeju II</span>','<span class="t">드림카지노 홍보영상</span>':'<span class="t">Dream Casino Promo Film</span>','<span class="t">KHBS 미스테리바운티</span>':'<span class="t">KHBS Mystery Bounty</span>','<span class="t">치즈 매장대항전</span>':'<span class="t">CHEEZEE Store Battle</span>',
'<span class="lab">함께한 곳</span>':'<span class="lab">Worked with</span>','<li>트라이톤 포커</li>':'<li>Triton Poker</li>','<li>치즈</li>':'<li>CHEEZEE</li>','<li>코인포커</li>':'<li>CoinPoker</li>','<li>드림카지노</li>':'<li>Dream Casino</li>',
'무엇부터 보시겠어요?':'Where would you like to start?','필요한 내용만 골라 보실 수 있게 페이지를 나눴습니다':'The site is split into pages so you can go straight to what you need',
'대회 중계부터 예능, 브랜드 영상, 대관까지 여섯 가지 일을 합니다':'Six services, from tournament broadcasts to shows, brand films and studio rental',
'지금까지 찍어 온 대회와 영상 목록입니다':'The tournaments and videos we have filmed so far',
'문의부터 납품까지의 순서와 인천 부평 스튜디오 장비입니다':'Our steps from enquiry to delivery, and the gear at our Incheon studio',
'KHBS가 어떤 팀인지, 누가 현장을 지키는지 소개합니다':'What kind of team KHBS is and who runs the set',
'쇼릴과 LED 스크린 영상, 브랜드 가이드를 모았습니다':'Showreel, LED screen visuals and brand guidelines',
'문의서를 보내거나 카톡으로 바로 물어보실 수 있습니다':'Send a brief or email us directly',
'보러 가기 →':'Open →',
# services
'포커 영상이라면 처음부터 끝까지 맡습니다':'If it’s poker on screen, we take it from start to finish',
'홀덤을 모르는 제작사는 핸드 흐름을 놓칩니다. KHBS는 테이블 위에서 무슨 일이 벌어지는지 아는 사람들이 카메라를 잡습니다':'A crew that doesn’t know hold’em loses the thread of a hand. At KHBS the people behind the cameras know what is happening on the table',
'<h3>대회 라이브 중계</h3>':'<h3>Tournament Live Broadcast</h3>',
'RFID 테이블로 홀카드를 실시간 인식하고, PTZ 8캠과 PokerGFX 그래픽, 독립된 해설공간(크로마키)과 고음질 마이크로 중계해 유튜브·치지직에 동시 송출합니다':'Our RFID table reads hole cards in real time. We broadcast with eight PTZ cameras, PokerGFX graphics, a separate chroma-key commentary room and broadcast-grade microphones, streaming to YouTube and CHZZK at the same time',
'국내 대회 · 해외 대회 한국어 중계 · 홀덤펍 이벤트':'Korean tournaments · Korean-language coverage of overseas events · Poker pub events',
'<h3>중계 시스템 구축·컨설팅</h3>':'<h3>Broadcast System Build & Consulting</h3>',
'직접 중계를 하고 싶은 대회사와 매장을 위해 장비 구성, 그래픽 세팅, 운영 교육까지 설계합니다. 지금 장비의 화질만 손보는 일부터 풀 턴키 구축까지 범위를 나눠 견적을 드립니다':'For organisers and venues that want to run their own broadcast, we design the equipment setup, graphics configuration and operator training. We quote by scope, from tuning the picture quality of gear you already own to a full turnkey build',
'송출 장비 구성 · PokerGFX 스킨 · 운영 인력 교육':'Streaming equipment setup · PokerGFX skins · Operator training',
'<h3>포커 예능·웹예능</h3>':'<h3>Poker Entertainment & Web Shows</h3>',
'룰을 몰라도 웃을 수 있는 포커 예능을 기획합니다. 출연자 섭외, 세트, 촬영, 자막과 후반까지 시리즈 단위로 만듭니다':'We develop poker shows that are fun even if you don’t know the rules. Casting, set, filming, captions and post-production, built as a series',
'파일럿 기획 · 싯앤고 라이브 · 토너먼트 다큐':'Pilot development · Sit & Go live · Tournament documentary',
'<h3>브랜드·홍보 영상</h3>':'<h3>Brand & Promo Films</h3>',
'대회 홍보, 온라인 포커 런칭, 매장 광고 영상을 만듭니다. 사행성 표현 없이 포커를 스포츠처럼 보여 주는 쪽으로 연출합니다':'We make tournament promos, online poker launch films and store ads. We present poker as a sport, with no gambling-style messaging',
'대회 티저 · 런칭 필름 · 매장 광고':'Tournament teasers · Launch films · Store ads',
'<h3>모션그래픽·쇼츠</h3>':'<h3>Motion Graphics & Shorts</h3>',
'하이라이트 편집, 쇼츠, 카드뉴스, 3D 모션그래픽까지. KHBS의 자회사 한큐픽쳐스는 CG 종합편집실로 출발했습니다':'Highlight edits, shorts, card news and 3D motion graphics. hanQ Pictures, KHBS’s subsidiary, started out as a CG and online editing suite',
'하이라이트 · 쇼츠 · 3D 오프닝 · 방송 그래픽':'Highlights · Shorts · 3D openers · Broadcast graphics',
'<h3>스튜디오 대관</h3>':'<h3>Studio Rental</h3>',
'중계 장비가 다 갖춰진 RFID 테이블 스튜디오와 팟캐스트룸을 빌려 드립니다. 장비 운영 인력도 함께 붙일 수 있습니다':'Rent our RFID table studio, fully equipped for broadcast, or the podcast room. An operating crew can be added as well',
'RFID 테이블 촬영 · 팟캐스트 녹화':'RFID table shoots · Podcast recording',
'RFID 테이블과 LED 전광판이 있는 KHBS 스튜디오':'KHBS studio with the RFID table and LED wall','KHBS 로고가 찍힌 테이블 위의 칩과 카드':'Chips and cards on a table printed with the KHBS logo','KHBS 위클리 뉴스를 찍고 있는 카메라 화면':'Camera monitor during a KHBS Weekly News shoot','모니터 네 대와 스위처가 놓인 중계 컨트롤 데스크':'Broadcast control desk with four monitors and a switcher','마이크와 카메라가 놓인 팟캐스트 녹화룸':'Podcast room with microphones and cameras',
# studio
'문의부터 납품까지, 네 단계':'Four steps from enquiry to delivery',
'<h3>기획·견적</h3>':'<h3>Planning & Quote</h3>','목적, 일정, 송출 채널을 듣고 범위를 나눈 견적서를 드립니다. 착수금 입금 후 일정을 확정합니다':'We listen to your goal, schedule and streaming channels, then send a quote broken down by scope. Dates are confirmed once the deposit is paid',
'<h3>사전 세팅</h3>':'<h3>Setup</h3>','카메라 동선, 테이블 RFID, 그래픽 스킨을 미리 맞추고 현장 리허설로 송출을 점검합니다':'We set camera positions, table RFID and graphics skins in advance and test the stream in an on-site rehearsal',
'<h3>촬영·송출</h3>':'<h3>Filming & Streaming</h3>','PD, 카메라, 그래픽, 해설이 한 팀으로 붙습니다. 라이브는 끊김 없이, 녹화는 멀티캠으로 담습니다':'Producer, camera, graphics and commentary work as one team. Live goes out without interruption and recordings are captured multicam',
'<h3>후반·납품</h3>':'<h3>Post & Delivery</h3>','하이라이트, 쇼츠, 다시보기까지 편집해 정해진 날짜에 넘겨 드립니다. 수정은 두 번까지 포함입니다':'We edit highlights, shorts and replays and hand them over on the agreed date. Two rounds of revisions are included',
'중계 장비가 늘 켜져 있는 스튜디오':'A studio where the broadcast gear is always on',
'인천 부평 스튜디오에 중계 장비를 상시 세팅해 두었습니다. 출장 중계도 같은 장비 구성으로 나갑니다':'Our studio in Bupyeong, Incheon keeps a full broadcast setup standing by. On-location broadcasts go out with the same equipment configuration',
'RFID 포커 테이블과 KHBS 로고가 뜬 LED 전광판이 있는 스튜디오':'Studio with the RFID poker table and an LED wall showing the KHBS logo','RFID 테이블과 9m LED 전광판이 놓인 메인 스튜디오':'Main studio with the RFID table and a 9 m LED wall',
'AVMATRIX PTZ 카메라, 테이블 전 좌석 커버':'AVMATRIX PTZ cameras covering every seat at the table','홀카드 자동 인식 테이블, 디지털 LED 레일':'Table with automatic hole-card reading and a digital LED rail','9m × 1.5m LED 전광판(P1.86), 세트 배경과 그래픽 송출':'9 m × 1.5 m LED wall (P1.86) for set backdrops and graphics','Blackmagic ATEM 스위처·멀티뷰어, vMix·OBS 송출':'Blackmagic ATEM switcher and multiviewer, streaming via vMix and OBS','PokerGFX 커스텀 스킨, 칩 카운트·확률 그래픽':'Custom PokerGFX skins with chip counts and equity graphics','분리된 해설룸, 팟캐스트 녹화룸':'Separate commentary room and podcast room',
'KHBS 로고가 들어간 RFID 포커 테이블과 칩':'RFID poker table and chips with the KHBS logo','<b>RFID 테이블</b>칩과 카드, 좌석 버튼까지 KHBS 전용으로 맞춘 중계 테이블입니다':'<b>RFID Table</b>A broadcast table fitted out for KHBS, down to the chips, cards and seat buttons',
'모니터 넉 대와 스위처, PTZ 컨트롤러가 놓인 중계 데스크':'Broadcast desk with four monitors, a switcher and a PTZ controller','<b>중계 컨트롤 데스크</b>ATEM 스위처와 PTZ 컨트롤러, 그래픽 송출 화면을 한자리에서 다룹니다':'<b>Broadcast Control Desk</b>ATEM switcher, PTZ controller and graphics output, all run from one desk',
'트라이톤 포커 중계 화면 앞에서 헤드셋을 쓰고 해설하는 두 사람':'Two commentators in headsets in front of the Triton Poker broadcast','<b>해설 부스</b>테이블과 분리된 공간에서 해설을 진행합니다':'<b>Commentary Booth</b>Commentary runs in a room separate from the table',
'마이크 네 대가 놓인 팟캐스트 녹화룸':'Podcast room with four microphones','<b>팟캐스트 녹화룸</b>네 명까지 마주 앉아 녹화할 수 있는 전용 룸입니다':'<b>Podcast Room</b>A dedicated room where up to four people can sit facing each other and record',
# about
'포커를 스포츠로 보여 주는 팀':'The team that shows poker as a sport',
'영상 제작 10년의 뿌리':'Ten years of production behind us','자회사 한큐픽쳐스는 2016년부터 EBS 프로그램 종합편집과 CG, 영화 CG, 기업·기관 영상을 만들어 왔습니다. KHBS는 그 스튜디오와 장비, 제작 인력을 함께 씁니다':'Since 2016 our subsidiary hanQ Pictures has handled online editing and CG for EBS programmes, CG for films, and corporate and public-sector video. KHBS shares its studio, equipment and crew',
'포커만 600편 넘게':'More than 600 poker videos','홀덤 유튜버 편집 외주에서 시작해 라이브 중계, 위클리 뉴스, 예능, 쇼츠까지 600편 넘는 포커 콘텐츠를 직접 만들었습니다. 그 경험을 이제 클라이언트의 영상에 씁니다':'We started out editing for hold’em YouTubers and have since made over 600 pieces of poker content ourselves, from live broadcasts and weekly news to shows and shorts. That experience now goes into our clients’ videos',
'사행성 없는 연출':'No gambling-style messaging','환전, 베팅 유도, 결과 보상처럼 오해받을 표현은 처음부터 뺍니다. 플랫폼 정책과 국내 규제를 아는 팀이 만들어야 영상이 오래 살아남습니다':'Anything that could be misread, such as cash-outs, encouragement to bet or rewards tied to results, is left out from the start. Videos last when they are made by a team that knows platform policies and Korean regulations',
'한 팀이 끝까지':'One team to the end','기획한 PD가 현장을 지키고, 촬영한 팀이 편집합니다. 담당자가 바뀌지 않아 말이 두 번 오가지 않습니다':'The producer who planned it stays on set, and the crew that shot it does the edit. Your contact never changes, so nothing has to be explained twice',
'테이블을 아는 사람들이 카메라를 잡습니다':'The people behind the cameras know the table','방송국과 제작사, 대회 현장에서 일해 온 사람들이 KHBS에 모였습니다. 아래에서 한 사람씩 소개합니다':'People who have worked at broadcasters, production companies and tournament venues have come together at KHBS. Meet them one by one below',
'alt="한규진"':'alt="Han Kyujin"','alt="김학준"':'alt="Kim Hakjun"','alt="성유빈"':'alt="Sung Yubin"','alt="김준엽"':'alt="Kim Junyeop"','alt="박서희"':'alt="Park Seohee"','alt="권태현"':'alt="Kwon Taehyun"','alt="유재덕"':'alt="Yoo Jaedeok"',
'<h3>한규진<small>대표</small></h3>':'<h3>Han Kyujin<small>CEO</small></h3>','<h3>김학준<small>실장</small></h3>':'<h3>Kim Hakjun</h3>','<h3>성유빈<small>종편감독</small></h3>':'<h3>Sung Yubin</h3>','<h3>김준엽<small>제작PD</small></h3>':'<h3>Kim Junyeop</h3>','<h3>박서희<small>매니저</small></h3>':'<h3>Park Seohee</h3>','<h3>권태현<small>해외촬영</small></h3>':'<h3>Kwon Taehyun</h3>','<h3>유재덕<small>영업이사</small></h3>':'<h3>Yoo Jaedeok</h3>',
'2016년부터 한큐픽쳐스를 이끌며 EBS 프로그램 종합편집과 CG, 영화 CG를 맡아 왔고 샌드박스 협력업체로도 일했습니다. 동국대 영상대학원 영화영상학과를 수료했고 한국영상대, 김포대, 광운대, 한강미디어고등학교, 부천미디어센터, 경기콘텐츠코리아랩에서 강의했습니다. KHBS의 모든 작업을 기획 단계부터 직접 봅니다':'Has led hanQ Pictures since 2016, handling online editing and CG for EBS programmes and CG for films, and has worked as a partner studio for Sandbox. Completed the film and video programme at Dongguk University’s graduate school, and has taught at Korea University of Media Arts, Kimpo University, Kwangwoon University, Hangang Media High School, Bucheon Media Center and Gyeonggi Content Korea Lab. Oversees every KHBS project from the planning stage',
'포스코 사내방송팀에서 6년, EBS 어린이 프로그램 제작으로 5년을 일했고 방송영상공학을 전공했습니다. 최근 3년은 쩡이홀덤, 소라홀덤, 김기범, 올린홀덤을 비롯한 홀덤 유튜버 17명의 영상을 만들고 JOPT, HGP, APL 같은 대회를 중계하고 촬영했습니다. KHBS의 콘텐츠 제작과 중계를 총괄합니다':'Spent six years on POSCO’s in-house broadcasting team and five years producing children’s programmes for EBS, after majoring in broadcast and video engineering. Over the past three years has made videos for 17 hold’em YouTubers including Jjeongi Holdem, Sora Holdem, Kim Kibeom and Olin Holdem, and has broadcast and filmed tournaments such as JOPT, HGP and APL. Heads content production and broadcasting at KHBS',
'2012년 픽스미디어에서 제품 홍보 영상 촬영과 편집으로 시작해 에이팩스 2D Flame팀에서 모션그래픽과 VFX 합성을 맡았습니다. 코스토리와 블랙루즈에서 SNS 콘텐츠의 기획, 촬영, 편집을 이끌었고 무브멘토 영상사업부 팀장으로 SSG.COM 신세계백화점 콘텐츠를 디렉팅했습니다. KHBS에서는 종편감독으로 종합편집을 맡습니다':'Started in 2012 at Pix Media shooting and editing product promos, then handled motion graphics and VFX compositing on the 2D Flame team at APEX. Led planning, shooting and editing of social content at Costory and Black Rouge, and directed SSG.COM content for Shinsegae Department Store as head of the video team at Movemento. Runs online editing and finishing at KHBS',
'스포티비게임즈와 TV조선에서 조연출로, 숲티비에서 PD로 일했습니다. PNC 2022 국문 제작과 ACE 2025 메인 제작(AWT 25-26 선발전)을 맡았고 HPT 2~4회 제작을 지원했습니다. KHBS에서는 제작PD를 맡고 있습니다':'Worked as an assistant director at SPOTV Games and TV Chosun and as a producer at SOOP TV. Handled Korean-language production for PNC 2022 and main production for ACE 2025 (the AWT 25-26 qualifier), and supported production of HPT 2 to 4. Works as a producer at KHBS',
# work
'우리가 찍어 온 테이블':'The tables we’ve filmed','트라이톤 포커 제주 II 한국어 중계 해설 장면':'Commentators during the Korean broadcast of Triton Poker Jeju II',
'<span class="nb">트라이톤 포커 제주 II</span> <span class="nb">2026 한국어 중계</span>':'<span class="nb">Triton Poker Jeju II</span> <span class="nb">2026 Korean Broadcast</span>',
'해외 대회 영상을 받아 한국어 해설진과 함께 라이브로 다시 중계했습니다. 해설 섭외와 송출 운영을 KHBS가 맡았습니다':'We took the international feed and re-broadcast it live with Korean commentators. KHBS handled commentator booking and stream operations',
'aria-label="작업 분류"':'aria-label="Work categories"','>전체 <i>':'>All <i>',
'대회와 매장 이벤트를 멀티캠으로 생중계했습니다':'Multicam live coverage of tournaments and store events','대회와 행사 현장을 찍어 홍보 영상으로 만들었습니다':'Tournaments and events filmed on site and cut into promo videos','홀덤펍과 브랜드의 광고 영상을 기획부터 모션그래픽까지 제작했습니다':'Ads for poker pubs and brands, from concept to motion graphics','팟캐스트와 위클리 뉴스, 교육·예능 콘텐츠를 시리즈로 만들었습니다':'Podcasts, weekly news, and training and entertainment content made as series','홀덤 유튜버 채널의 브이로그와 쇼츠를 편집했습니다':'Vlogs and shorts edited for hold’em YouTuber channels',
'aria-label="장면 크게 보기"':'aria-label="Enlarged still"','id="lbx">닫기<':'id="lbx">Close<','id="lbp">이전<':'id="lbp">Prev<','id="lbq">다음<':'id="lbq">Next<',"+' 장면 '+":"+' still '+",
# brand
'aria-label="KHBS 쇼릴"':'aria-label="KHBS showreel"','aria-label="KHBS 쇼릴 재생, 30초"':'aria-label="Play the KHBS showreel, 30 seconds"','쇼릴 재생 · 30초':'Play showreel · 30 sec',
'<b>KHBS 쇼릴 2026</b>KHBS가 직접 만든 30초 3D 소개 영상입니다. 누르면 소리와 함께 재생됩니다':'<b>KHBS Showreel 2026</b>A 30-second 3D intro film made in-house by KHBS. Press to play with sound',
'>LED 스크린 영상<':'>LED Screen Visuals<','스튜디오 9m LED 전광판에 띄우는 배경 영상입니다. 방송 주제와 시즌에 맞춰 따로 만듭니다. 누르면 크게 볼 수 있습니다':'Backdrop visuals for the studio’s 9 m LED wall, made separately for each broadcast theme and season. Click one to enlarge',
'KHBS 브랜드 가이드 1.0':'KHBS Brand Guidelines 1.0','로고와 로크업, 컬러, 서체, 그래픽 요소를 어떻게 쓰는지 정리한 기준입니다. 협업 콘텐츠나 파트너 그래픽에 KHBS를 넣을 때 이 가이드를 따라 주세요':'The standard for using the logo, lockups, colour, typefaces and graphic elements. Please follow it when placing KHBS in collaborative content or partner graphics. The guide itself is written in Korean',
'PDF 다운로드 (33쪽 · 1.1MB)':'Download PDF (33 pages · 1.1MB)','PDF 바로 보기':'View PDF','KHBS 브랜드 가이드 표지':'KHBS brand guidelines cover',
'<h3>목차</h3>':'<h3>Contents</h3>','<h3>로고</h3>':'<h3>Logo</h3>','<h3>로고 로크업</h3>':'<h3>Logo Lockup</h3>','<h3>컬러</h3>':'<h3>Colour</h3>','<h3>서체</h3>':'<h3>Typefaces</h3>','<h3>그래픽 요소</h3>':'<h3>Graphic Elements</h3>',
'로고 원본 파일이 필요하시면 <a href="/contact/">제작 문의</a>나 khbshelp@gmail.com으로 요청해 주세요':'Need the original logo files? Ask through <a href="/contact/">Contact</a> or khbshelp@gmail.com',
'KHBS_Company_Profile_2026_KR.pdf':'KHBS_Company_Profile_2026_EN.pdf','회사소개서 PDF 내려받기 (8쪽 · 3.5MB)':'Company profile PDF (8 pages · 3.4MB)','rel="noopener">바로 보기</a></div>':'rel="noopener">View</a></div>',
# contact
'어떤 영상이 필요하세요?':'What do you need filmed?','골라 주시면 문의서가 옆에서 바로 만들어집니다. 연락처만 적고 「문의 보내기」를 누르면 KHBS로 바로 전달됩니다. 영업일 하루 안에 답을 드립니다':'Pick what applies and the brief builds itself alongside. Add your contact details, press “Send brief”, and it goes straight to KHBS. We reply within one business day',
'<p class="lab kr">가벼운 문의</p>':'<p class="lab kr">Quick question</p>','카톡으로 바로 물어보세요':'Just email us','그 날짜에 되는지, 대략 얼마쯤인지 같은 간단한 질문은 문의서 없이 카톡으로 보내 주세요':'For simple questions, such as whether a date is open or a rough price range, skip the brief and write to us',
'카톡 주소 연결 대기 중입니다. 지금은 아래 문의서나 메일을 이용해 주세요':'',
'제작 분야 (여러 개 고를 수 있어요)':'Service (pick as many as you need)','>희망 일정<':'>Preferred dates<','예: 2027년 2월 둘째 주':'e.g. second week of February 2027','>촬영·중계 일수<':'>Shoot or broadcast days<',
'<option value="">미정</option>':'<option value="">Not decided</option>','<option>1일</option>':'<option>1 day</option>','<option>2~3일</option>':'<option>2–3 days</option>','<option>4~7일</option>':'<option>4–7 days</option>','<option>정기(월 단위)</option>':'<option>Recurring (monthly)</option>',
'>장소<':'>Location<','<option>KHBS 스튜디오(인천 부평)</option>':'<option>KHBS studio (Bupyeong, Incheon)</option>','<option>출장(대회장·매장)</option>':'<option>On location (venue or store)</option>','<option>원격 송출만</option>':'<option>Remote streaming only</option>',
'>예산대<':'>Budget range<','<option value="">상담 후 결정</option>':'<option value="">To be discussed</option>','<option>500만 원 미만</option>':'<option>Under KRW 5 million</option>','<option>500만~1,500만 원</option>':'<option>KRW 5–15 million</option>','<option>1,500만~5,000만 원</option>':'<option>KRW 15–50 million</option>','<option>5,000만 원 이상</option>':'<option>Over KRW 50 million</option>',
'>회사·대회명<':'>Company or event<','담당자 연락처 <span style="color:var(--accent)">(필수)</span>':'Your contact <span style="color:var(--accent)">(required)</span>','이름, 전화 또는 메일':'Name and email or phone','답장받을 전화번호나 메일을 적어 주세요':'Tell us where to reply',
'>더 알려 주실 내용<':'>Anything else<','대회 규모, 테이블 수, 송출 채널, 참고 영상 링크 등':'Event size, number of tables, streaming channels, reference links and so on',
'<p class="lab kr">제작 문의서</p>':'<p class="lab kr">Project brief</p>',
'<b>개인정보 수집 안내</b>문의에 답하려고 회사·대회명과 연락처를 받습니다. 답변을 마친 뒤 1년간 보관하고 지웁니다. 「문의 보내기」를 누르면 이에 동의한 것으로 봅니다. 홈페이지는 방문 통계를 내려고 구글 애널리틱스로 방문 페이지와 접속 환경을 익명으로 집계합니다':'<b>Privacy notice</b>We collect your company or event name and contact details in order to reply. We keep them for one year after replying, then delete them. Pressing “Send brief” means you agree to this. This site uses Google Analytics to count visits anonymously, by page viewed and device type',
'id="send" type="button">문의 보내기<':'id="send" type="button">Send brief<','id="copy" type="button">내용 복사<':'id="copy" type="button">Copy text<',
'메일 앱으로 쓰시려면 <a id="mail" href="mailto:khbshelp@gmail.com">여기를 누르세요</a>.':'Prefer your own mail app? <a id="mail" href="mailto:khbshelp@gmail.com">Open it here</a>',
'khbshelp@gmail.com<br>인천 부평구 원적로 425-1 2층 KHBS 스튜디오':'khbshelp@gmail.com<br>KHBS Studio, 2F, 425-1 Wonjeok-ro, Bupyeong-gu, Incheon, Korea',
}
for k,v in CAT.items():
    T['>'+k+' <i>']='>'+v+' <i>'; T['<h3>'+k+'</h3><span class="wn">']='<h3>'+v+'</h3><span class="wn">'; T['<span class="c">'+k+'</span>']='<span class="c">'+v+'</span>'
KEYS=sorted(T,key=len,reverse=True)
PAGES=['','services','work','studio','about','brand','contact']
def sw(page,en):
    # language switch inserted before the contact button in nav
    href='/'+('' if en else 'en/')+(page+'/' if page else '')
    return f'<a class="lg" href="{href}" lang="{"ko" if en else "en"}" hreflang="{"ko" if en else "en"}" aria-label="{"한국어로 보기" if en else "View in English"}">{"KO" if en else "EN"}</a>\n  '
DESC_KO={'':'포커 대회 중계, 포커 예능, 브랜드 영상, 중계 시스템 구축. 포커만 찍어 온 외주 제작사 KHBS',
'services':'대회 라이브 중계, 중계 시스템 구축, 포커 예능, 브랜드·홍보 영상, 모션그래픽, 스튜디오 대관. KHBS가 하는 여섯 가지 일',
'work':'트라이톤 포커 한국어 중계부터 매장 광고, 팟캐스트, 유튜버 영상 편집까지 KHBS가 만든 포커 영상',
'studio':'문의부터 납품까지 네 단계와 인천 부평 RFID 테이블 스튜디오의 중계 장비 안내',
'about':'포커를 스포츠로 보여 주는 팀 KHBS. 방송국과 제작사에서 일해 온 크루를 소개합니다',
'brand':'KHBS 쇼릴과 회사소개서, LED 스크린 영상, 브랜드 가이드를 볼 수 있습니다',
'contact':'KHBS 제작 문의. 필요한 영상을 골라 보내면 영업일 하루 안에 답을 드립니다'}
def alt_links(page):
    p=(page+'/' if page else '')
    return f'<link rel="canonical" href="https://khbs.co.kr/{p}">\n<link rel="alternate" hreflang="ko" href="https://khbs.co.kr/{p}">\n<link rel="alternate" hreflang="en" href="https://khbs.co.kr/en/{p}">\n<link rel="alternate" hreflang="x-default" href="https://khbs.co.kr/{p}">\n'
left={}
for page in PAGES:
    src=R+(page+'/' if page else '')+'index.html'
    s=open(src,encoding='utf-8').read()
    # --- refresh KO page: version, switch, hreflang
    s=re.sub(r'site\.(css|js)\?v=\w+',lambda m:f'site.{m.group(1)}?v={V}',s)
    s=re.sub(r'<a class="lg".*?</a>\n  ','',s,flags=re.S); s=re.sub(r'<link rel="(?:alternate|canonical)"[^>]*>\n','',s)
    s=re.sub(r'<meta name="robots"[^>]*>\n','',s)
    s=re.sub(r'(<meta name="description" content=")[^"]*',lambda m:m.group(1)+DESC_KO[page],s)
    s=re.sub(r'(og:description" content=")[^"]*',lambda m:m.group(1)+DESC_KO[page],s)
    s=s.replace('<a class="btn" href="/contact/">제작 문의</a>\n</nav>',sw(page,False)+'<a class="btn" href="/contact/">제작 문의</a>\n</nav>',1)
    assert 'class="lg"' in s,page
    s=s.replace('<link rel="preconnect"',alt_links(page)+'<link rel="preconnect"',1)
    open(src,'w',encoding='utf-8').write(s)
    # --- EN page
    e=s.replace(sw(page,False),sw(page,True))
    e=e.replace('<html lang="ko">','<html lang="en">')
    e=e.replace(f'<link rel="canonical" href="https://khbs.co.kr/{page+"/" if page else ""}">',f'<link rel="canonical" href="https://khbs.co.kr/en/{page+"/" if page else ""}">')
    e=re.sub(r'<title>.*?</title>','<title>'+TITLE[page]+'</title>',e)
    e=re.sub(r'(<meta name="description" content=")[^"]*',lambda m:m.group(1)+DESC[page],e)
    e=re.sub(r'(og:description" content=")[^"]*',lambda m:m.group(1)+DESC[page],e)
    e=re.sub(r'(og:title" content=")[^"]*',lambda m:m.group(1)+TITLE[page],e)
    e=e.replace('og:url" content="https://khbs.co.kr/','og:url" content="https://khbs.co.kr/en/')
    e=e.replace('<meta property="og:site_name"','<meta property="og:locale" content="en_US">\n<meta property="og:site_name"')
    if page=='work':
        m=re.search(r'const G=(\[.*?\]);',e,re.S); G=json.loads(m.group(1))
        def card(mm):
            g=int(mm.group(1)); c=CAT[G[g]['c']]; n=N[g]; k=len(G[g]['i'])
            t=mm.group(0); t=re.sub(r'aria-label="[^"]*"',f'aria-label="{c}: {n}, enlarge {k} still{"s" if k>1 else ""}"',t).replace('&','&amp;') if False else re.sub(r'aria-label="[^"]*"',lambda _:f'aria-label="{c}: {n}, enlarge {k} still{"s" if k>1 else ""}"'.replace('&','&amp;'),mm.group(0))
            return re.sub(r'<span class="ttl">[^<]*</span>',lambda _:'<span class="ttl">'+n.replace('&','&amp;')+'</span>',t)
        e=re.sub(r'<button class="wc[^"]*" type="button" data-g="(\d+)".*?</button>',card,e,flags=re.S)
        for i,g in enumerate(G):
            if g['n']: g['c']=CAT[g['c']]; g['n']=N[i]
        m=re.search(r'const G=(\[.*?\]);',e,re.S)
        e=e[:m.start(1)]+json.dumps(G,ensure_ascii=False,separators=(',',':'))+e[m.end(1):]
        e=re.sub(r'나머지 (\d+)건 더 보기',r'Show \1 more',e)
    if page=='brand':
        e=re.sub(r'aria-label="LED 스크린 ([^"]*?) 크게 보기"',lambda m:f'aria-label="Enlarge LED screen visual: {LED[m.group(1)]}"',e)
        e=re.sub(r'alt="LED 스크린 영상, ([^"]*)"',lambda m:f'alt="LED screen visual, {LED[m.group(1)]}"',e)
        e=re.sub(r'</a><span>([^<]*)</span></li>',lambda m:f'</a><span>{LED.get(m.group(1),m.group(1))}</span></li>',e)
        e=re.sub(r'alt="브랜드 가이드 (\d+)쪽"',r'alt="Brand guidelines page \1"',e)
    if page=='contact':
        e=re.sub(r'<a class="btn kakao" data-kakao href="[^"]*">(<svg.*?</svg>)?[^<]*</a>','<a class="btn ghost" href="mailto:khbshelp@gmail.com">khbshelp@gmail.com</a>',e,flags=re.S)
        e=re.sub(r'\s*<p class="kwait"[^>]*>[^<]*</p>','',e)
    for k in KEYS: e=e.replace(k,T[k])
    # links to pages -> /en/
    e=re.sub(r'href="/(?:(services|work|studio|about|brand|contact)/)?"',lambda m:'href="/en/'+((m.group(1)+'/') if m.group(1) else '')+'"',e)
    e=e.replace(f'href="/en/{page+"/" if page else ""}" lang="ko"',f'href="/{page+"/" if page else ""}" lang="ko"')
    e=e.replace('&amp;amp;','&amp;')
    parts=re.split(r'(<script>.*?</script>)',e,flags=re.S)
    e=''.join(x if x.startswith('<script>') else re.sub(r'(>[^<]*?) & ([^<]*?<)',r'\1 &amp; \2',re.sub(r'(>[^<]*?) & ([^<]*?<)',r'\1 &amp; \2',x)) for x in parts)
    d=R+'en/'+(page+'/' if page else ''); os.makedirs(d,exist_ok=True)
    open(d+'index.html','w',encoding='utf-8').write(e)
    body=re.sub(r'<script>.*?</script>','',e,flags=re.S) if page!='work' else e
    left[page]=sorted(set(x for x in re.findall(r'[^<>"\n]*[가-힣][^<>"\n]*',body) if '한국어로 보기' not in x))
for p,l in left.items():
    print('==',p,len(l))
    for x in l[:40]: print('   ',x[:150])
