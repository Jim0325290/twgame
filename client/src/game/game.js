export function startGame(){

"use strict";
var errBoxTimer=null;
window.addEventListener("error",function(e){
  var b=document.getElementById("errBox");if(!b)return;
  b.style.display="block";
  b.textContent="出了點問題，請重新整理再試一次。("+(e.message||"error")+")（點一下關閉）";
  b.onclick=function(){b.style.display="none";};
  clearTimeout(errBoxTimer);
  errBoxTimer=setTimeout(function(){b.style.display="none";},10000);
});
/* ================= helpers ================= */
function mulberry(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;var t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
var rand=mulberry(101508);
function rr(a,b){return a+rand()*(b-a)}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function lerp(a,b,t){return a+(b-a)*t}
function smooth(t){return t*t*(3-2*t)}
var TAU=Math.PI*2;

/* ================= i18n: 繁中 / English / 日本語 / 한국어 / 简体中文 =================
   Real shop/place names stay in the original script; generic UI, HUD,
   phone, quests, jobs, payment, account and sign wording translate.
   Dictionary rows: [zh-TW, en, ja, ko, zh-CN]. */
var LANGS=[["zh-TW","繁體中文"],["en","English"],["ja","日本語"],["ko","한국어"],["zh-CN","简体中文"]];
var curLang="zh-TW";
try{var _savedLang=localStorage.getItem("taipei101-lang");
  if(_savedLang&&LANGS.some(function(l){return l[0]===_savedLang;}))curLang=_savedLang;}catch(e){}
var I18N=[
["選單","Menu","メニュー","메뉴","菜单"],["手機","Phone","スマホ","휴대폰","手机"],
["任務","Quests","クエスト","퀘스트","任务"],["橫向","Landscape","横画面","가로 화면","横向"],
["直向","Portrait","縦画面","세로 화면","竖向"],["景點","Sights","スポット","명소","景点"],
["黃昏","Dusk","夕方","황혼","黄昏"],["白天","Day","昼","낮","白天"],["夜晚","Night","夜","밤","夜晚"],
["101小知識","101 Facts","101豆知識","101 상식","101小知识"],["拍照","Photo","写真","사진","拍照"],
["貢獻資料","Contribute","貢献データ","기여 자료","贡献资料"],["聲音開","Sound On","音声オン","소리 켜짐","声音开"],
["聲音關","Sound Off","音声オフ","소리 꺼짐","声音关"],["車輛","Vehicles","車両","차량","车辆"],
["教學","Tutorial","チュートリアル","튜토리얼","教学"],["地點","Places","場所","장소","地点"],
["登入","Log in","ログイン","로그인","登录"],["註冊","Sign up","登録","회원가입","注册"],
["帳號","Account","アカウント","계정","账号"],["後台","Admin","管理画面","관리자","后台"],
["管理員後台","Admin panel","管理パネル","관리자 패널","管理员后台"],["多人","Multiplayer","マルチプレイ","멀티플레이","多人"],
["語言","Language","言語","언어","语言"],["設定","Settings","設定","설정","设置"],
["關閉","Close","閉じる","닫기","关闭"],["返回","Back","戻る","뒤로","返回"],
["確認","Confirm","確認","확인","确认"],["取消","Cancel","キャンセル","취소","取消"],
["開始散步","Start walking","散歩を始める","산책 시작","开始散步"],["先看任務","See quests first","先にクエストを見る","퀘스트 먼저 보기","先看任务"],
["走路","Walk","歩く","걷기","走路"],["跳","Jump","ジャンプ","점프","跳"],["快跑","Run","ダッシュ","달리기","快跑"],
["放煙火","Fireworks","花火","불꽃놀이","放烟火"],["使用","Use","使う","사용","使用"],
["拿出手機","Take out phone","スマホを出す","휴대폰 꺼내기","拿出手机"],["收起手機","Put phone away","スマホをしまう","휴대폰 넣기","收起手机"],
["任務中心","Quest Center","クエストセンター","퀘스트 센터","任务中心"],["樓層與景點","Floors & Sights","フロアとスポット","층과 명소","楼层与景点"],
["選樓層","Choose floor","フロア選択","층 선택","选楼层"],["購物籃","Basket","買い物かご","장바구니","购物篮"],
["收據","Receipt","レシート","영수증","收据"],["繼續逛","Keep browsing","買い物を続ける","계속 둘러보기","继续逛"],
["收好收據","Put receipt away","レシートをしまう","영수증 챙기기","收好收据"],["敬請期待","Coming soon","近日公開","준비 중","敬请期待"],
["尚未完成，敬請期待","Under construction, coming soon","工事中・近日公開","공사 중, 준비 중","尚未完成，敬请期待"],
["待貢獻","To be contributed","貢献待ち","기여 대기","待贡献"],["工作","Jobs","仕事","일자리","工作"],
["錢包/銀行","Wallet / Bank","財布／銀行","지갑/은행","钱包/银行"],["訊息","Messages","メッセージ","메시지","消息"],
["天氣","Weather","天気","날씨","天气"],["地圖","Map","地図","지도","地图"],["相機","Camera","カメラ","카메라","相机"],
["銀行餘額","Bank balance","銀行残高","은행 잔액","银行余额"],["現金","Cash","現金","현금","现金"],
["刷卡","Card","カード","카드 결제","刷卡"],["行動支付","Mobile pay","モバイル決済","모바일 결제","移动支付"],
["付款","Pay","支払い","결제","付款"],["結帳","Checkout","会計","계산","结账"],
["水豚台幣","Capy TWD","カピ台湾ドル","카피 대만달러","水豚台币"],["報酬","Reward","報酬","보상","报酬"],
["薪水","Salary","給料","급여","薪水"],["接案","Accept job","仕事を受ける","일 수락","接单"],
["取消工作","Cancel job","仕事をキャンセル","일 취소","取消工作"],["工作完成","Job complete","仕事完了","일 완료","工作完成"],
["外送餐點","Food delivery","フードデリバリー","음식 배달","外送餐点"],["店員補貨","Restock shelves","品出し","진열 보충","店员补货"],
["收銀支援","Cashier support","レジ応援","계산 지원","收银支援"],["服務台導覽","Info desk guide","案内ガイド","안내 데스크 가이드","服务台导览"],
["捷運站指引","MRT guide","MRT案内","MRT 안내","捷运站指引"],["拍照接案","Photo job","写真の仕事","사진 의뢰","拍照接案"],
["清潔巡檢","Cleaning patrol","清掃巡回","청소 순찰","清洁巡检"],["停車場找車協助","Find-my-car help","駐車場の車探し","주차장 차량 찾기","停车场找车协助"],
["辦公文件快遞","Office courier","書類配達","문서 배달","办公文件快递"],["送文件到台北車站","Deliver to Taipei Main Station","台北駅へ書類配達","타이베이역으로 문서 배달","送文件到台北车站"],
["接旅客回花壇","Take a guest to Huatan","花壇へお客様を送る","화탄으로 손님 모시기","接旅客回花坛"],
["車站拍照打卡","Station photo check-ins","駅で写真チェックイン","역 사진 체크인","车站拍照打卡"],
["阿美素食外送","Ami Vegetarian delivery","阿美素食デリバリー","아메이 채식 배달","阿美素食外送"],
["阿美素食店員協助","Help at Ami Vegetarian","阿美素食のお手伝い","아메이 채식 가게 돕기","阿美素食店员协助"],
["跨區任務鏈：101到阿美素食","Grand tour: 101 to Ami Vegetarian","長距離クエスト：101から阿美素食へ","장거리 퀘스트: 101에서 아메이 채식까지","跨区任务链：101到阿美素食"],
["阿美素食專屬任務","Ami Vegetarian special quest","阿美素食スペシャルクエスト","아메이 채식 전용 퀘스트","阿美素食专属任务"],
["只收現金","Cash only","現金のみ","현금만 가능","只收现金"],
["下午不休息","Open all afternoon","昼休みなし","오후에도 영업","下午不休息"],
["湯可續","Free soup refills","スープおかわり自由","국물 리필 가능","汤可续"],
["自製辣椒","Homemade chili","自家製唐辛子","수제 고추","自制辣椒"],
["店員聊天","Chat with staff","店員と話す","직원과 대화","店员聊天"],
["聊天","Chat","話す","대화","聊天"],["續湯","Refill soup","スープおかわり","국물 리필","续汤"],
["看素圓","Look at the 素圓","素圓を見る","쑤위안 보기","看素圆"],
["加一點辣椒","Add some chili","唐辛子を足す","고추 추가","加一点辣椒"],
["招牌手工香菇素圓","Signature handmade mushroom 素圓","名物手作り椎茸素圓","수제 버섯 쑤위안","招牌手工香菇素圆"],
["美食巡禮","Food tour","グルメ巡り","맛집 투어","美食巡礼"],["限時購物挑戰","Timed shopping challenge","タイムショッピング","시간 제한 쇼핑","限时购物挑战"],
["拍照打卡之旅","Photo check-in tour","写真チェックインの旅","사진 체크인 여행","拍照打卡之旅"],
["找櫃位大挑戰","Find-the-counter challenge","カウンター探し","매장 찾기 챌린지","找柜位大挑战"],
["登高望遠","To the summit","展望台へ","전망대로","登高望远"],["捷運站探索","MRT exploration","MRT探検","MRT 탐험","捷运站探索"],
["辦公樓層送文件","Office document delivery","オフィス書類配達","사무실 문서 배달","办公楼层送文件"],
["停車場找車","Find the car","車探し","차량 찾기","停车场找车"],
["晴天","Sunny","晴れ","맑음","晴天"],["多雲","Cloudy","曇り","흐림","多云"],["毛毛雨","Drizzle","小雨","이슬비","毛毛雨"],
["晚霞","Sunset glow","夕焼け","노을","晚霞"],["天氣變化","Weather change","天気の変化","날씨 변화","天气变化"],
["騎車小心路滑","ride carefully, roads are slippery","路面が滑るので注意","길이 미끄러우니 조심하세요","骑车小心路滑"],
["出口","Exit","出口","출구","出口"],["入口","Entrance","入口","입구","入口"],
["洗手間","Restrooms","トイレ","화장실","洗手间"],["上廁所","Use toilet","トイレを使う","화장실 사용","上厕所"],["沖水","Flush","流す","물 내리기","冲水"],["洗手","Wash hands","手を洗う","손 씻기","洗手"],["尿意","Bladder","尿意","요의","尿意"],["進洗手間","Enter restroom","トイレに入る","화장실 들어가기","进洗手间"],["男廁","Men","男性用","남자 화장실","男厕"],["女廁","Women","女性用","여자 화장실","女厕"],["無障礙親子廁所","Accessible / family","バリアフリー・親子","장애인·가족 화장실","无障碍亲子厕所"],["想上廁所","Need the toilet","トイレに行きたい","화장실 가고 싶어요","想上厕所"],["電梯","Elevator","エレベーター","엘리베이터","电梯"],
["觀景台","Observatory","展望台","전망대","观景台"],["服務台","Info desk","案内所","안내 데스크","服务台"],
["收銀台","Cashier","レジ","계산대","收银台"],["停車場","Parking","駐車場","주차장","停车场"],
["月台","Platform","ホーム","승강장","月台"],["售票處","Ticket office","切符売り場","매표소","售票处"],
["往象山","To Xiangshan","象山方面","샹산 방면","往象山"],["往淡水","To Tamsui","淡水方面","단수이 방면","往淡水"],
["淡水信義線","Tamsui-Xinyi Line","淡水信義線","단수이-신이선","淡水信义线"],
["台北101廣場","Taipei 101 Plaza","台北101広場","타이베이 101 광장","台北101广场"],
["台北101購物中心","Taipei 101 Mall","台北101モール","타이베이 101 쇼핑몰","台北101购物中心"],
["近實景3D重建 · 非即時照片","Near-real 3D reconstruction · not live photos","実景に近い3D再現・ライブ写真ではありません","실경에 가까운 3D 재현 · 실시간 사진 아님","近实景3D重建 · 非即时照片"],
["飽足","Fullness","満腹度","포만감","饱足"],["印章","Stamps","スタンプ","스탬프","印章"],
["前往","Head to","向かう先","이동","前往"],["展開","Expand","開く","펼치기","展开"],["收合","Collapse","閉じる","접기","收合"],
["目前任務，點開任務中心","Current quest — tap for Quest Center","現在のクエスト（タップでクエストセンター）","현재 퀘스트 — 탭하면 퀘스트 센터","当前任务，点开任务中心"],
["點「任務」選一條路線開始玩","Tap Quests and pick a route","「クエスト」でルートを選ぼう","퀘스트를 눌러 경로를 선택하세요","点「任务」选一条路线开始玩"],
["不能轉手機？按「選單」裡的「橫向」，畫面直接轉橫","Can't rotate? Tap Menu, then Landscape","回転できない場合は「メニュー」の「横画面」をタップ","회전이 안 되면 메뉴에서 가로 화면을 누르세요","不能转手机？按「菜单」里的「横向」，画面直接转横"],
["警察罰單","Police ticket","警察の罰金","경찰 범칙금","警察罚单"],["停車費","Parking fee","駐車料金","주차 요금","停车费"],
["車票","Ticket","切符","승차권","车票"],["租借","Rent","レンタル","대여","租借"],["購買","Buy","購入","구매","购买"],
["腳踏車","Bicycle","自転車","자전거","自行车"],["摩托車","Scooter","スクーター","스쿠터","摩托车"],["汽車","Car","自動車","자동차","汽车"],
["普發一萬","NT$10,000 grant","1万台湾ドル給付","1만 대만달러 지급","普发一万"],
["餘額不足","Insufficient balance","残高不足","잔액 부족","余额不足"],["去工作賺錢","Go earn money","仕事で稼ぐ","일해서 돈 벌기","去工作赚钱"],
["交易紀錄","Transactions","取引履歴","거래 내역","交易记录"],["提款","Withdraw","出金","출금","取款"],["存款","Deposit","預金","입금","存款"],
["查餘額","Check balance","残高照会","잔액 조회","查余额"],["儲值","Top up","チャージ","충전","储值"],
["轉帳","Transfer","送金","송금","转账"],["收款","Request money","請求","송금 요청","收款"],
["好友","Friends","友達","친구","好友"],["群組","Groups","グループ","그룹","群组"],
["傳送位置","Share location","位置を共有","위치 공유","传送位置"],["通知","Notifications","通知","알림","通知"],
["主畫面","Home","ホーム","홈 화면","主画面"],["回主畫面或收起手機","Home / put phone away","ホーム／スマホをしまう","홈 / 휴대폰 넣기","回主画面或收起手机"],
["下一句","Next","次へ","다음","下一句"],["問路","Ask directions","道を聞く","길 묻기","问路"],["結束對話","End chat","会話を終える","대화 종료","结束对话"],
["拍下","Snap","撮影","촬영","拍下"],["離開拍照","Exit photo mode","撮影を終了","사진 모드 종료","离开拍照"],
["選樓層（全部樓層）","Choose a floor (all floors)","フロア選択（全フロア）","층 선택 (전 층)","选楼层（全部楼层）"],
["手機自助結帳（刷卡／行動支付）","Phone self-checkout (card / mobile pay)","スマホセルフレジ（カード／モバイル決済）","휴대폰 셀프 계산 (카드/모바일 결제)","手机自助结账（刷卡／移动支付）"],
["好，留在月台","OK, stay on the platform","ホームに残る","승강장에 머물기","好，留在月台"],
["送出貢獻（存伺服器）","Submit contribution (save to server)","貢献を送信（サーバー保存）","기여 제출 (서버 저장)","送出贡献（存服务器）"],
["複製貢獻 JSON","Copy contribution JSON","貢献JSONをコピー","기여 JSON 복사","复制贡献 JSON"],
["下載貢獻 JSON","Download contribution JSON","貢献JSONをダウンロード","기여 JSON 다운로드","下载贡献 JSON"],
["樓層","Floor","フロア","층","楼层"],["類型","Type","種類","유형","类型"],["名稱","Name","名前","이름","名称"],
["相對位置","Relative position","相対位置","상대 위치","相对位置"],["販售商品或服務","Products or services","商品・サービス","판매 상품 또는 서비스","贩售商品或服务"],
["資料來源連結","Source link","出典リンク","출처 링크","资料来源链接"],["備註","Notes","備考","비고","备注"],
["貢獻者暱稱（選填）","Contributor nickname (optional)","貢献者ニックネーム（任意）","기여자 닉네임 (선택)","贡献者昵称（选填）"],
["辦公室","Office","オフィス","사무실","办公室"],["櫃位","Counter","カウンター","매장","柜位"],["餐廳","Restaurant","レストラン","식당","餐厅"],["設施","Facility","施設","시설","设施"],
["畫質：流暢","Quality: Smooth","画質：スムーズ","화질: 부드럽게","画质：流畅"],
["畫質：平衡","Quality: Balanced","画質：バランス","화질: 균형","画质：平衡"],
["回到大廳（防卡住）","Back to hall (unstuck)","ホールへ戻る（詰み防止）","대합실로 돌아가기(끼임 방지)","回到大厅（防卡住）"],
["回大廳","Back to hall","ホールへ","대합실로","回大厅"],
["解析度上限","Resolution cap","解像度上限","해상도 상한","分辨率上限"],
["出站","Exit","出口","출구","出站"],
["台中捷運綠線","Taichung MRT Green Line","台中メトロ緑線","타이중 MRT 그린선","台中捷运绿线"],
["捷運綠線","MRT Green Line","メトロ緑線","MRT 그린선","捷运绿线"],
["往北屯總站","To Beitun Main","北屯総站方面","베이툰총역 방면","往北屯总站"],
["往高鐵台中站","To HSR Taichung","高鉄台中站方面","고속철 타이중역 방면","往高铁台中站"],
["自動售票機","Ticket machines","自動券売機","자동 발권기","自动售票机"],
["刷票進站","Tap ticket to enter","切符をかざして入場","승차권 태그 후 입장","刷票进站"],
["上車","Board","乗車","승차","上车"],["買票","Buy ticket","切符を買う","승차권 구매","买票"],
["房仲","Real estate","不動産","부동산","房产中介"],
["私人住宅","Private home","私有住宅","개인 주택","私人住宅"],
["闖民宅","Trespassing","住居侵入","주거 침입","闯民宅"],
["買房子","Buy a house","家を買う","집 구매","买房子"],
["房貸分期","Mortgage","住宅ローン","주택 대출","房贷分期"],
["家具店","Furniture store","家具店","가구점","家具店"],
["我的家","My home","マイホーム","내 집","我的家"],
["瀏覽器","Browser","ブラウザ","브라우저","浏览器"],
["買網址","Buy a domain","ドメイン購入","도메인 구매","买网址"],
["網址註冊","Domain registration","ドメイン登録","도메인 등록","网址注册"],
["查詢可用性","Check availability","空き確認","사용 가능 조회","查询可用性"],
["續費一年","Renew 1 year","1年更新","1년 연장","续费一年"],
["我的網站","My sites","マイサイト","내 사이트","我的网站"],
["配送","Delivery","配送","배송","配送"],
["自取","Self pickup","店頭受取","직접 수령","自取"],
["書籤","Bookmarks","ブックマーク","북마크","书签"],
["出口 → 大廳","Exit → Hall","出口 → ホール","출구 → 대합실","出口 → 大厅"],
["畫質：精緻","Quality: Pretty","画質：きれい","화질: 선명하게","画质：精致"],
["畫質：超真實","Quality: Ultra","画質：超リアル","화질: 울트라","画质：超真实"],
["登出","Log out","ログアウト","로그아웃","登出"],["訪客","Guest","ゲスト","게스트","访客"],
["使用者名稱","Username","ユーザー名","사용자 이름","用户名"],["密碼","Password","パスワード","비밀번호","密码"],
["顯示名稱","Display name","表示名","표시 이름","显示名称"],
["開房間","Host a room","部屋を作る","방 만들기","开房间"],["加入房間","Join a room","部屋に参加","방 참가","加入房间"],
["房間碼","Room code","部屋コード","방 코드","房间码"],["暱稱","Nickname","ニックネーム","닉네임","昵称"],
["待審核","Pending review","審査待ち","심사 대기","待审核"],["核准","Approve","承認","승인","核准"],["拒絕","Reject","却下","거절","拒绝"],
["匯出","Export","エクスポート","내보내기","导出"],["公開","Public","公開","공개","公开"],
["現實時間","Real time","現実の時間","실제 시간","现实时间"],
["天氣資料暫時無法更新","Weather data temporarily unavailable","天気データを更新できません","날씨 데이터를 업데이트할 수 없습니다","天气资料暂时无法更新"],
["出了點問題，請重新整理再試一次。","Something went wrong — please refresh and try again.","問題が発生しました。再読み込みしてください。","문제가 발생했습니다. 새로고침 후 다시 시도하세요.","出了点问题，请重新整理再试一次。"],
["（點一下關閉）"," (tap to dismiss)","（タップで閉じる）"," (탭하여 닫기)","（点一下关闭）"],
["電子郵件","Email","メール","이메일","电子邮件"],
["使用者名稱或電子郵件","Username or email","ユーザー名またはメール","사용자 이름 또는 이메일","用户名或电子邮件"],
["使用者名稱（自己取）","Username (choose your own)","ユーザー名（自分で決める）","사용자 이름 (직접 정하기)","用户名（自己取）"],
["電子郵件（選填，之後可用來登入）","Email (optional, can be used to log in)","メール（任意、ログインに使えます）","이메일 (선택, 로그인에 사용 가능)","电子邮件（选填，之后可用来登录）"],
["電子郵件（選填，可用來登入）","Email (optional, for login)","メール（任意、ログイン用）","이메일 (선택, 로그인용)","电子邮件（选填，可用来登录）"],
["顯示名稱（自己設定）","Display name (choose your own)","表示名（自分で設定）","표시 이름 (직접 설정)","显示名称（自己设定）"],
["註冊並登入","Sign up & log in","登録してログイン","가입 후 로그인","注册并登录"],
["儲存","Save","保存","저장","保存"],
["搶路人的錢包","Rob a passerby's wallet","通行人の財布を奪う","행인 지갑 빼앗기","抢路人的钱包"],
["搶其他玩家的現金","Rob another player's cash","他のプレイヤーの現金を奪う","다른 플레이어 현금 빼앗기","抢其他玩家的现金"],
["收銀機","register","レジ","계산기","收银机"],["搶","Rob ","奪う：","빼앗기: ","抢"],
["家鄉：花壇","Hometown: Huatan","故郷：花壇","고향: 화탄","家乡：花坛"],
["警鈴大作 · 保安追捕中","Alarm! Security chasing","警報！警備員が追跡中","경보! 보안 요원 추격 중","警铃大作 · 保安追捕中"],
["已報警 · 警察出動中","Police called — on their way","通報済み・警察出動中","신고 완료 · 경찰 출동 중","已报警 · 警察出动中"],
["保安室","Security room","警備室","보안실","保安室"],
["投降歸還","Surrender & return loot","降参して返却","자수하고 반환","投降归还"],
["銀行","Bank","銀行","은행","银行"],["餘額","Balance","残高","잔액","余额"],
["分鐘","min","分","분","分钟"],["小時","hours","時間","시간","小时"],
["預計","Est.","予定","예상","预计"],["步驟","Steps","ステップ","단계","步骤"],
["進行中","In progress","進行中","진행 중","进行中"],["已完成","Completed","完了","완료","已完成"],
["評分","Rating","評価","평점","评分"],["接單成功","Job accepted","受注成功","수락 완료","接单成功"],
["薪水入帳","Salary deposited","給料入金","급여 입금","薪水入账"],
["購物","Shopping","買い物","쇼핑","购物"],["美食","Food","グルメ","음식","美食"],
["櫃位名稱","Counter name","カウンター名","매장 이름","柜位名称"],
["請輸入","Please enter","入力してください","입력하세요","请输入"],
["密碼至少 8 個字","Password must be at least 8 characters","パスワードは8文字以上","비밀번호는 8자 이상","密码至少 8 个字"],
["登入中…","Logging in…","ログイン中…","로그인 중…","登录中…"],
["註冊中…","Signing up…","登録中…","가입 중…","注册中…"],
["已登出","Logged out","ログアウトしました","로그아웃됨","已登出"],
["歡迎回來","Welcome back","おかえりなさい","다시 오신 것을 환영합니다","欢迎回来"],
["進度已保存到帳號","Progress saved to your account","進捗をアカウントに保存しました","진행 상황이 계정에 저장됨","进度已保存到账号"],
["立即保存進度","Save progress now","今すぐ進捗を保存","지금 진행 상황 저장","立即保存进度"],
["讀取帳號進度","Load account progress","アカウントの進捗を読む","계정 진행 상황 불러오기","读取账号进度"],
["進入後台","Open admin","管理画面へ","관리자 열기","进入后台"],
["玩家帳號","Player account","プレイヤーアカウント","플레이어 계정","玩家账号"],
["登入 / 註冊","Log in / Sign up","ログイン／登録","로그인 / 회원가입","登录 / 注册"],
["管理員","Admin","管理者","관리자","管理员"],["玩家","Player","プレイヤー","플레이어","玩家"],
["統計","Stats","統計","통계","统计"],["貢獻審核","Contribution review","貢献審査","기여 심사","贡献审核"],
["帳號管理","Account management","アカウント管理","계정 관리","账号管理"],
["停用","Disable","無効化","비활성화","停用"],["啟用","Enable","有効化","활성화","启用"],
["開房","Host","部屋を作る","방 만들기","开房"],["加入","Join","参加","참가","加入"],
["複製","Copy","コピー","복사","复制"],["下載","Download","ダウンロード","다운로드","下载"],
["上傳","Upload","アップロード","업로드","上传"],["搜尋","Search","検索","검색","搜索"],
["地址","Address","住所","주소","地址"],["電話","Phone","電話","전화","电话"],
["營業時間","Opening hours","営業時間","영업시간","营业时间"],["休息","Closed","定休日","휴무","休息"],
["星期三休息","Closed Wednesdays","水曜定休","수요일 휴무","星期三休息"],
["只收現金","Cash only","現金のみ","현금만 가능","只收现金"],
["外帶","Takeaway","テイクアウト","포장","外带"],["內用","Dine-in","店内飲食","매장 식사","堂食"],
["總計","Total","合計","합계","总计"],["數量","Quantity","数量","수량","数量"],
["單價","Unit price","単価","단가","单价"],["找零","Change","お釣り","거스름돈","找零"],
["發票","Receipt/invoice","領収書","영수증","发票"],["掃碼","Scan QR","QRスキャン","QR 스캔","扫码"],
["警鈴","Alarm","警報","경보","警铃"],["報警","Call police","通報","신고","报警"],
["保安","Security","警備員","보안 요원","保安"],["警察","Police","警察","경찰","警察"],
["罰單","Ticket/fine","罰金","범칙금","罚单"],["贓款","Stolen cash","盗んだ現金","훔친 돈","赃款"],
["逃脫","Escape","逃走","도주","逃脱"],["被抓","Caught","逮捕","잡힘","被抓"],
["速度","Speed","速度","속도","速度"],["體力","Stamina","体力","체력","体力"],
["功能選單","Feature menu","機能メニュー","기능 메뉴","功能菜单"],
["所有功能都收在這裡，畫面只留搖桿、跳／快跑、互動、手機與選單。","Everything lives here — the screen keeps only joystick, jump/run, interact, phone and menu.","機能はすべてここに。画面にはジョイスティック・ジャンプ／ダッシュ・スマホ・メニューだけ残ります。","모든 기능은 여기에 있습니다. 화면에는 조이스틱, 점프/달리기, 휴대폰, 메뉴만 남습니다.","所有功能都收在这里，画面只留摇杆、跳／快跑、互动、手机与菜单。"]
];
var I18N_MAP={},I18N_FRAG=[];
I18N.forEach(function(r){I18N_MAP[r[0]]=r;});
I18N.slice().sort(function(a,b){return b[0].length-a[0].length;})
  .forEach(function(r){if(r[0].length>=2)I18N_FRAG.push(r);});
function langIdx(){for(var i=0;i<LANGS.length;i++)if(LANGS[i][0]===curLang)return i;return 0;}
function tr(s){
  if(typeof s!=="string"||curLang==="zh-TW")return s;
  var idx=langIdx(),t=s.trim();
  if(I18N_MAP[t])return s.replace(t,I18N_MAP[t][idx]);
  var out=s;
  for(var i=0;i<I18N_FRAG.length;i++){
    var r=I18N_FRAG[i];
    if(out.indexOf(r[0])>=0)out=out.split(r[0]).join(r[idx]);
  }
  return out;
}
/* Escape user/contribution-derived text before any innerHTML sink:
   approved contribution names must never execute as markup. */
function escHtml(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){
  return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}

/* weekday light color (Asia/Taipei) */
var WEEK=[{n:"週日",c:0x9b5de5,css:"#9b5de5"},{n:"週一",c:0xff4b4b,css:"#ff4b4b"},
 {n:"週二",c:0xff8c42,css:"#ff8c42"},{n:"週三",c:0xffd23f,css:"#ffd23f"},
 {n:"週四",c:0x3fd97e,css:"#3fd97e"},{n:"週五",c:0x3f8cff,css:"#3f8cff"},
 {n:"週六",c:0x5a5ae0,css:"#7a7af0"}];
var taipeiDay=(function(){
  try{var s=new Intl.DateTimeFormat("en-US",{timeZone:"Asia/Taipei",weekday:"short"}).format(new Date());
    return {Sun:0,Mon:1,Tue:2,Wed:3,Thu:4,Fri:5,Sat:6}[s]||0;}catch(e){return new Date().getDay()}
})();
var todayLight=WEEK[taipeiDay];

/* ================= renderer / scene ================= */
var canvas=document.getElementById("scene");
var preSoftwareGL=false;
try{
  var probeCanvas=document.createElement("canvas");
  var probeCtx=probeCanvas.getContext("webgl2")||probeCanvas.getContext("webgl");
  var probeDbg=probeCtx&&probeCtx.getExtension("WEBGL_debug_renderer_info");
  var probeName=probeDbg?String(probeCtx.getParameter(probeDbg.UNMASKED_RENDERER_WEBGL)):"";
  preSoftwareGL=/swiftshader|llvmpipe|software|microsoft basic/i.test(probeName);
}catch(e){}
var renderer=new THREE.WebGLRenderer({canvas:canvas,antialias:!preSoftwareGL,
  powerPreference:"high-performance"});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2.5));
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.06;
var isSoftwareGL=false,glRendererName="";
try{
  var glCtx=renderer.getContext();
  var dbg=glCtx.getExtension("WEBGL_debug_renderer_info");
  glRendererName=dbg?String(glCtx.getParameter(dbg.UNMASKED_RENDERER_WEBGL)):"";
  isSoftwareGL=/swiftshader|llvmpipe|software|microsoft basic|angle \(google/i.test(glRendererName);
}catch(e){}
var scene=new THREE.Scene();
scene.fog=new THREE.Fog(0xcfe4ee,700,3400);
var interiorGroup=new THREE.Group(),farGroup=new THREE.Group(),
    mountainGroup=new THREE.Group(),treeGroup=new THREE.Group(),
    carGroup=new THREE.Group(),walkerGroup=new THREE.Group(),
    dynamicGroup=new THREE.Group();
scene.add(interiorGroup);scene.add(farGroup);scene.add(mountainGroup);
scene.add(treeGroup);scene.add(carGroup);scene.add(walkerGroup);
scene.add(dynamicGroup);
var camera=new THREE.PerspectiveCamera(70,1,0.1,9000);
camera.rotation.order="YXZ";
/* no environment map: keeps fragment cost low on phones */

var landMode=false;
/* Visible rect: the Muse shell overlays its header and tab bar on the
   full-screen webview, so 100dvh/innerHeight include covered bands.
   The host reports them as --header-height / --bottom-padding plus the
   safe-area insets (SDK styles.css / tailwindcss-safe-area vars). The
   rotated landscape stage must fit ONLY the visible strip between
   them, or its ends slide under the chrome and buttons get cut off
   (iPhone 16e screenshot, 2026-12-27). */
var stageEl=document.getElementById("stage");
function cssPx(name){
  var n=parseFloat(getComputedStyle(stageEl).getPropertyValue(name));
  return isFinite(n)?n:0;
}
function visibleRect(){
  var vv=window.visualViewport;
  var vw=vv?vv.width:window.innerWidth;
  var vh=vv?vv.height:window.innerHeight;
  var ox=vv?vv.offsetLeft:0,oy=vv?vv.offsetTop:0;
  var top=cssPx("--header-height")+cssPx("--twsa-safe-area-inset-top");
  var bottom=Math.max(cssPx("--bottom-padding"),
    cssPx("--twsa-safe-area-inset-bottom"));
  var left=cssPx("--twsa-safe-area-inset-left");
  var right=cssPx("--twsa-safe-area-inset-right");
  return {x:ox+left,y:oy+top,vw:vw,vh:vh,
    w:Math.max(280,vw-left-right),
    h:Math.max(280,vh-top-bottom)};
}
function resize(){
  var r=visibleRect(),w,h;
  if(landMode&&r.vw<r.vh){
    /* in-page landscape: stage local width = visible height,
       local height = visible width, centred on the visible strip */
    w=r.h;h=r.w;
    stageEl.style.width=w+"px";stageEl.style.height=h+"px";
    stageEl.style.left=(r.x+r.w/2)+"px";
    stageEl.style.top=(r.y+r.h/2)+"px";
    stageEl.style.transform="translate(-50%,-50%) rotate(90deg)";
  }else if(landMode){
    /* viewport already landscape (phone really rotated): no rotation,
       just fit the visible rect so chrome never covers the HUD */
    w=r.w;h=r.h;
    stageEl.style.width=w+"px";stageEl.style.height=h+"px";
    stageEl.style.left=(r.x+r.w/2)+"px";
    stageEl.style.top=(r.y+r.h/2)+"px";
    stageEl.style.transform="translate(-50%,-50%)";
  }else{
    w=window.innerWidth;h=window.innerHeight;
    stageEl.style.width="";stageEl.style.height="";
    stageEl.style.left="";stageEl.style.top="";
    stageEl.style.transform="";
  }
  document.body.classList.toggle("vp-land",r.vw>r.vh&&r.vh<=560);
  /* tracker starts collapsed in portrait AND landscape so it can
     never cover the joystick; expand it with its toggle */
  if(!document.body.dataset.qtUser){
    document.body.classList.add("qt-mini");
    if(typeof syncQtToggle==="function")syncQtToggle();
  }
  document.documentElement.style.setProperty("--sw",w+"px");
  document.documentElement.style.setProperty("--sh",h+"px");
  renderer.setSize(w,h,false);
  camera.aspect=w/h;
  camera.fov=(w<h)?78:70;
  camera.updateProjectionMatrix();
}
window.addEventListener("resize",resize);
window.addEventListener("orientationchange",function(){
  resize();setTimeout(resize,120);setTimeout(resize,400);
});
if(window.visualViewport){
  window.visualViewport.addEventListener("resize",resize);
  window.visualViewport.addEventListener("scroll",resize);
}
resize();

/* ================= canvas textures ================= */
function makeTex(w,h,draw,rx,ry){
  var c=document.createElement("canvas");c.width=w;c.height=h;
  draw(c.getContext("2d"),w,h);
  var t=new THREE.CanvasTexture(c);
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx||1,ry||1);
  t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
  return t;
}
/* 101 green glass: one texture tile = one floor band segment face */
var tex101=makeTex(256,256,function(g,w,h){
  var grad=g.createLinearGradient(0,0,w,h);
  grad.addColorStop(0,"#3d9c8f");grad.addColorStop(.5,"#2c7f78");grad.addColorStop(1,"#256e6d");
  g.fillStyle=grad;g.fillRect(0,0,w,h);
  for(var i=0;i<380;i++){g.fillStyle="rgba(255,255,255,"+(rand()*0.10)+")";
    g.fillRect(rand()*w,rand()*h,rr(4,26),rr(2,7));}
  g.fillStyle="rgba(10,40,42,.85)";
  for(var x=0;x<=w;x+=32)g.fillRect(x-1,0,2,h);
  for(var y=0;y<=h;y+=32)g.fillRect(0,y-1,w,2);
  g.fillStyle="rgba(220,255,248,.20)";
  for(var x2=0;x2<w;x2+=32)g.fillRect(x2+2,0,3,h);
},4,3);
var tex101Night=makeTex(256,256,function(g,w,h){
  g.fillStyle="#000";g.fillRect(0,0,w,h);
  for(var y=0;y<h;y+=32)for(var x=0;x<w;x+=32){
    if(rand()<0.36){g.fillStyle=rand()<0.72?"rgba(255,214,140,.9)":"rgba(190,235,255,.85)";
      g.fillRect(x+6,y+6,20,20);}}
},4,3);
function officeTex(base,win,lit){
  return makeTex(128,256,function(g,w,h){
    g.fillStyle=base;g.fillRect(0,0,w,h);
    for(var y=6;y<h-8;y+=16)for(var x=6;x<w-8;x+=16){
      g.fillStyle=rand()<lit?win:"rgba(20,34,44,.75)";
      g.fillRect(x,y,10,10);}
    g.fillStyle="rgba(0,0,0,.18)";g.fillRect(0,0,3,h);g.fillRect(w-3,0,3,h);
  },1,1);
}
function officeNightTex(){
  return makeTex(128,256,function(g,w,h){
    g.fillStyle="#000";g.fillRect(0,0,w,h);
    for(var y=6;y<h-8;y+=16)for(var x=6;x<w-8;x+=16){
      if(rand()<0.34){g.fillStyle=rand()<0.75?"rgba(255,205,130,.95)":"rgba(200,230,255,.9)";
        g.fillRect(x,y,10,10);}}
  },1,1);
}
var texPave=makeTex(256,256,function(g,w,h){
  g.fillStyle="#b9b3a6";g.fillRect(0,0,w,h);
  for(var i=0;i<2600;i++){g.fillStyle="rgba("+(90+rand()*80|0)+","+(85+rand()*70|0)+","+(70+rand()*60|0)+",.25)";
    g.fillRect(rand()*w,rand()*h,2,2);}
  g.strokeStyle="rgba(80,76,66,.55)";g.lineWidth=2;
  for(var x=0;x<=w;x+=64){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke();
    g.beginPath();g.moveTo(0,x);g.lineTo(w,x);g.stroke();}
},40,40);
var texGrass=makeTex(256,256,function(g,w,h){
  g.fillStyle="#5d8f4e";g.fillRect(0,0,w,h);
  for(var i=0;i<5200;i++){g.fillStyle="rgba("+(40+rand()*50|0)+","+(105+rand()*70|0)+","+(40+rand()*40|0)+",.5)";
    g.fillRect(rand()*w,rand()*h,2,3);}
},30,30);
var texRoad=makeTex(128,128,function(g,w,h){
  g.fillStyle="#3c4046";g.fillRect(0,0,w,h);
  for(var i=0;i<1500;i++){g.fillStyle="rgba(255,255,255,"+(rand()*0.07)+")";
    g.fillRect(rand()*w,rand()*h,2,2);}
},24,24);
var texFloorObs=makeTex(256,256,function(g,w,h){
  g.fillStyle="#8a7a63";g.fillRect(0,0,w,h);
  for(var y=0;y<h;y+=32){g.fillStyle=(y/32)%2?"rgba(255,240,210,.10)":"rgba(60,40,20,.12)";
    g.fillRect(0,y,w,32);}
  g.strokeStyle="rgba(70,55,35,.6)";g.lineWidth=2;
  for(var y2=0;y2<=h;y2+=32){g.beginPath();g.moveTo(0,y2);g.lineTo(w,y2);g.stroke();}
},10,10);

/* ================= sky & lights ================= */
var skyUni={
  topColor:{value:new THREE.Color(0x3a7bd5)},
  midColor:{value:new THREE.Color(0x9fd0ec)},
  botColor:{value:new THREE.Color(0xe8f2f2)},
  sunDir:{value:new THREE.Vector3(0.5,0.8,0.3)},
  sunColor:{value:new THREE.Color(0xfff3d6)},
  sunI:{value:1.0}
};
var sky=new THREE.Mesh(new THREE.SphereGeometry(4200,32,18),new THREE.ShaderMaterial({
  side:THREE.BackSide,depthWrite:false,fog:false,uniforms:skyUni,
  vertexShader:"varying vec3 vW;void main(){vW=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
  fragmentShader:[
    "varying vec3 vW;uniform vec3 topColor,midColor,botColor,sunColor,sunDir;uniform float sunI;",
    "void main(){float h=clamp(vW.y,-0.12,1.0);",
    "vec3 c=h<0.07?mix(botColor,midColor,smoothstep(-0.12,0.07,h)):mix(midColor,topColor,smoothstep(0.07,0.55,h));",
    "float d=max(dot(normalize(vW),normalize(sunDir)),0.0);",
    "c+=sunColor*(pow(d,700.0)*1.6+pow(d,24.0)*0.16)*sunI;",
    "gl_FragColor=vec4(c,1.0);}"].join("\n")
}));
scene.add(sky);

var hemi=new THREE.HemisphereLight(0xcfe8ff,0x8a9077,0.85);scene.add(hemi);
var sun=new THREE.DirectionalLight(0xfff1d8,2.6);
sun.position.set(600,900,350);sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024);
sun.shadow.camera.left=-330;sun.shadow.camera.right=330;
sun.shadow.camera.top=330;sun.shadow.camera.bottom=-330;
sun.shadow.camera.near=50;sun.shadow.camera.far=2600;
sun.shadow.bias=-0.0006;
scene.add(sun);scene.add(sun.target);
var fill=new THREE.DirectionalLight(0xbcd8ff,0.35);fill.position.set(-500,300,-400);scene.add(fill);

/* stars */
var starGeo=new THREE.BufferGeometry(),starPos=[];
for(var si=0;si<900;si++){
  var th=rand()*TAU,ph=Math.acos(rr(0.06,1));
  starPos.push(3900*Math.sin(ph)*Math.cos(th),3900*Math.cos(ph),3900*Math.sin(ph)*Math.sin(th));
}
starGeo.setAttribute("position",new THREE.Float32BufferAttribute(starPos,3));
var starMat=new THREE.PointsMaterial({color:0xdfe9ff,size:2.2,sizeAttenuation:false,
  transparent:true,opacity:0,fog:false,depthWrite:false});
scene.add(new THREE.Points(starGeo,starMat));

/* clouds: soft sprite puffs */
function puffTex(){
  var c=document.createElement("canvas");c.width=c.height=128;var g=c.getContext("2d");
  for(var i=0;i<16;i++){
    var x=rr(28,100),y=rr(48,84),r=rr(14,30);
    var gr=g.createRadialGradient(x,y,0,x,y,r);
    gr.addColorStop(0,"rgba(255,255,255,.55)");gr.addColorStop(1,"rgba(255,255,255,0)");
    g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();
  }
  var t=new THREE.CanvasTexture(c);return t;
}
var cloudTex=puffTex(),clouds=[];
var cloudMat=new THREE.SpriteMaterial({map:cloudTex,transparent:true,opacity:0.85,depthWrite:false,fog:false});
for(var ci=0;ci<42;ci++){
  var sp=new THREE.Sprite(cloudMat);
  var ca=rand()*TAU,cd=rr(700,2600);
  sp.position.set(Math.cos(ca)*cd,rr(430,760),Math.sin(ca)*cd);
  var cs=rr(260,620);sp.scale.set(cs,cs*0.36,1);
  sp.userData.v=rr(1.2,3.2);
  scene.add(sp);clouds.push(sp);
}

/* ================= shared materials ================= */
var mat101=new THREE.MeshStandardMaterial({map:tex101,emissiveMap:tex101Night,
  emissive:0xffdfae,emissiveIntensity:0,roughness:0.34,metalness:0.12});
var mat101Dark=new THREE.MeshStandardMaterial({color:0x1e4f4c,roughness:0.4,metalness:0.4});
var matEdge=new THREE.MeshStandardMaterial({color:0xd8e8e2,emissive:todayLight.c,
  emissiveIntensity:0.06,roughness:0.35,metalness:0.2});
var matGold=new THREE.MeshStandardMaterial({color:0xd9a441,roughness:0.38,metalness:0.55});
var matSteel=new THREE.MeshStandardMaterial({color:0xb9c4c9,roughness:0.38,metalness:0.55});
var matConcrete=new THREE.MeshLambertMaterial({color:0xb5afa2});
var matWhite=new THREE.MeshLambertMaterial({color:0xf0ede4});
var matGlassDark=new THREE.MeshStandardMaterial({color:0x2a4a56,roughness:0.22,metalness:0.3});
var matTrunk=new THREE.MeshLambertMaterial({color:0x5d4630});
var matLeaf=new THREE.MeshLambertMaterial({color:0x4a7d3c});
var matLeaf2=new THREE.MeshLambertMaterial({color:0x5d9148});

function box(w,h,d,mat,x,y,z,parent,shadow){
  var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
  m.position.set(x,y,z);
  if(shadow!==false){m.castShadow=true;m.receiveShadow=true;}
  (parent||scene).add(m);return m;
}
function cyl(rt,rb,h,mat,x,y,z,parent,seg){
  var m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg||20),mat);
  m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;
  (parent||scene).add(m);return m;
}

/* chamfered-square loft (101 segment): bottom half-width wb -> top wt */
function loftGeo(wb,wt,h,cham){
  function ring(w,y){
    var c=w*cham,pts=[];
    var corners=[[w-c,w],[w,w-c],[w,-(w-c)],[w-c,-w],[-(w-c),-w],[-w,-(w-c)],[-w,w-c],[-(w-c),w]];
    for(var i=0;i<8;i++)pts.push([corners[i][0],y,corners[i][1]]);
    return pts;
  }
  var bot=ring(wb,0),top=ring(wt,h),pos=[],uv=[],idx=[];
  for(var i=0;i<8;i++){
    var j=(i+1)%8,base=pos.length/3;
    pos.push(bot[i][0],bot[i][1],bot[i][2],bot[j][0],bot[j][1],bot[j][2],
             top[j][0],top[j][1],top[j][2],top[i][0],top[i][1],top[i][2]);
    var faceW=(i%2===0)?1:0.34;
    uv.push(0,0,faceW,0,faceW,1,0,1);
    idx.push(base,base+1,base+2,base,base+2,base+3);
  }
  /* top cap */
  var cb=pos.length/3;pos.push(0,h,0);uv.push(.5,.5);
  for(var k=0;k<8;k++){pos.push(top[k][0],h,top[k][2]);uv.push(.5+top[k][0]/90,.5+top[k][2]/90);}
  for(var k2=0;k2<8;k2++)idx.push(cb,cb+1+k2,cb+1+(k2+1)%8);
  var g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));
  g.setIndex(idx);g.computeVertexNormals();
  return g;
}

/* ================= Taipei 101 ================= */
var tower=new THREE.Group();scene.add(tower);
var colliders=[]; /* {x,z,hw,hd} AABB on ground */
function addCollider(x,z,hw,hd){colliders.push({x:x,z:z,hw:hw,hd:hd});}

/* podium (mall) */
var podium=new THREE.Group();tower.add(podium);
box(158,2.2,136,mat101Dark,0,25,0,podium);
box(120,7,100,mat101,0,29.5,0,podium);            /* upper podium tier */
box(126,1.6,106,mat101Dark,0,33.6,0,podium);
/* podium roof garden */
var roofGarden=box(112,0.5,92,new THREE.MeshLambertMaterial({map:texGrass}),0,34.6,0,podium);
roofGarden.castShadow=false;
/* entrance canopy, east (Songzhi Rd) + south (Xinyi Rd) */
function entrance(x,z,rotY){
  var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rotY;tower.add(g);
  var canopy=box(34,1.1,13,matGlassDark,0,8.6,6,g);canopy.rotation.x=0.1;
  /* open doorway: glass side panels only */
  [-11.5,11.5].forEach(function(px){
    box(7,8,0.35,new THREE.MeshStandardMaterial({color:0x9fd4d8,roughness:0.12,metalness:0.3,
      transparent:true,opacity:0.4}),px,4,0.2,g);
  });
  for(var i=-2;i<=2;i++)cyl(0.28,0.28,8.4,matSteel,i*7.4,4.2,11.4,g,10);
  var sign=box(16,2.4,0.5,matGold,0,11.4,0.4,g);sign.castShadow=false;
  return g;
}
entrance(75.2,0,Math.PI/2);
entrance(0,64.2,0);
entrance(-75.2,0,-Math.PI/2);
/* podium colliders are wall segments, added with the interior */

/* lower trunk tapering in */
var trunk=new THREE.Mesh(loftGeo(34,27,78,0.16),mat101);
trunk.position.y=34;trunk.castShadow=true;trunk.receiveShadow=true;tower.add(trunk);

/* 8 pagoda segments */
var segBaseY=112,segH=34,segGap=2.4;
for(var s=0;s<8;s++){
  var y=segBaseY+s*(segH+segGap);
  var seg=new THREE.Mesh(loftGeo(25.5,30.5,segH,0.16),mat101);
  seg.position.y=y;seg.castShadow=true;seg.receiveShadow=true;tower.add(seg);
  /* glowing ring at segment top */
  var ring=new THREE.Mesh(loftGeo(30.9,30.9,1.15,0.16),matEdge);
  ring.position.y=y+segH-0.4;tower.add(ring);
  /* gold coin ornaments at corners */
  for(var q=0;q<4;q++){
    var a=Math.PI/4+q*Math.PI/2;
    var coin=cyl(2.5,2.5,0.7,matGold,Math.cos(a)*39.5,y+segH-3.4,Math.sin(a)*39.5,tower,24);
    coin.rotation.z=Math.PI/2;coin.rotation.y=-a+Math.PI/2;
    coin.rotateX(Math.PI/2);
  }
  /* corner fins */
  for(var f=0;f<4;f++){
    var fa=Math.PI/4+f*Math.PI/2;
    var fin=box(1.1,segH*0.92,1.1,mat101Dark,Math.cos(fa)*37.4,y+segH/2,Math.sin(fa)*37.4,tower);
    fin.rotation.y=-fa;
  }
}
var segTopY=segBaseY+8*(segH+segGap); /* 403.2 */

/* crown stepping in */
var crownSteps=[[24,15],[19.5,14],[15,13],[10.5,12]];
var cy=segTopY;
for(var cs2=0;cs2<crownSteps.length;cs2++){
  var cw=crownSteps[cs2][0],ch=crownSteps[cs2][1];
  var cm=new THREE.Mesh(loftGeo(cw,cw*0.9,ch,0.16),mat101);
  cm.position.y=cy;cm.castShadow=true;tower.add(cm);
  var cr=new THREE.Mesh(loftGeo(cw*0.92,cw*0.92,1.0,0.16),matEdge);
  cr.position.y=cy+ch-0.5;tower.add(cr);
  cy+=ch;
}
/* spire to 508 */
var spireBase=cy; /* ~457 */
cyl(3.4,5.2,10,mat101Dark,0,spireBase+4,0,tower,16);
var spire=cyl(0.22,2.5,508-spireBase-6,matSteel,0,(508+spireBase+6)/2-2,0,tower,12);
var beaconMat=new THREE.MeshStandardMaterial({color:0xffffff,emissive:todayLight.c,emissiveIntensity:0.15});
var beacon=new THREE.Mesh(new THREE.SphereGeometry(1.7,16,12),beaconMat);
beacon.position.y=505;tower.add(beacon);
var beaconGlow=new THREE.Sprite(new THREE.SpriteMaterial({map:cloudTex,color:todayLight.c,
  transparent:true,opacity:0,depthWrite:false}));
beaconGlow.scale.set(46,46,1);beaconGlow.position.y=505;tower.add(beaconGlow);

/* ================= ground, roads, plaza ================= */
var ground=new THREE.Mesh(new THREE.CircleGeometry(3400,48),
  new THREE.MeshLambertMaterial({color:0x7e8b74}));
ground.rotation.x=-Math.PI/2;ground.position.y=-0.25;ground.receiveShadow=true;scene.add(ground);

/* city base slab */
var cityBase=new THREE.Mesh(new THREE.PlaneGeometry(1900,1900),
  new THREE.MeshLambertMaterial({color:0x9aa08f}));
cityBase.rotation.x=-Math.PI/2;cityBase.position.y=-0.12;cityBase.receiveShadow=true;scene.add(cityBase);

/* 101 plaza paving */
var plaza=new THREE.Mesh(new THREE.PlaneGeometry(300,300),
  new THREE.MeshLambertMaterial({map:texPave}));
plaza.rotation.x=-Math.PI/2;plaza.position.y=0.02;plaza.receiveShadow=true;scene.add(plaza);
/* plaza lawns */
function lawn(x,z,w,d){
  var m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),
    new THREE.MeshLambertMaterial({map:texGrass}));
  m.rotation.x=-Math.PI/2;m.position.set(x,0.06,z);m.receiveShadow=true;scene.add(m);return m;
}
lawn(-118,-112,58,64);lawn(118,-112,58,64);lawn(-118,112,58,64);lawn(118,112,58,64);
/* LOVE sculpture homage (red letters, Xinyi plaza landmark) */
(function(){
  var g=new THREE.Group();g.position.set(112,0,-86);g.rotation.y=0.7;scene.add(g);
  var red=new THREE.MeshStandardMaterial({color:0xc1272d,roughness:0.45,metalness:0.25});
  function bar(w,h,x,y,rz){var b=box(w,h,0.9,red,x,y,0,g);if(rz)b.rotation.z=rz;return b;}
  bar(0.9,5.4,-7.6,2.7);bar(3.2,0.9,-6.4,0.45);                 /* L */
  var o=new THREE.Mesh(new THREE.TorusGeometry(2.1,0.48,10,26),red);
  o.position.set(-2.4,2.7,0);o.castShadow=true;g.add(o);          /* O */
  bar(0.9,5.6,1.6,2.8,0.32);bar(0.9,5.6,3.6,2.8,-0.32);          /* V */
  bar(0.9,5.4,6.2,2.7);bar(3.0,0.9,7.4,5.0);bar(2.6,0.9,7.2,2.7);bar(3.0,0.9,7.4,0.45); /* E */
  box(19,0.5,2.4,matConcrete,0,0.25,0,g);
  addCollider(112,-86,9,3);
})();
/* fountain ring SE plaza */
(function(){
  var basin=cyl(9,9.6,1.0,matConcrete,96,0.5,118,scene,36);
  var water=cyl(8.4,8.4,0.25,new THREE.MeshStandardMaterial({color:0x3f9db8,roughness:0.12,
    metalness:0.3,transparent:true,opacity:0.88}),96,0.95,118,scene,36);
  water.castShadow=false;
  window.__fountainWater=water;
  addCollider(96,118,9.5,9.5);
})();

/* roads (map-checked 2026-12-28): Xinyi Rd Sec.5 NORTH of 101,
   Songlian Rd south, Shifu Rd west, Songzhi Rd east, Songren Rd
   further east, Guangfu S. Rd far west. */
var matRoad=new THREE.MeshLambertMaterial({map:texRoad});
var matLine=new THREE.MeshBasicMaterial({color:0xf5f2e4});
var matLineY=new THREE.MeshBasicMaterial({color:0xf2c94c});
var dashSpots=[],stripeSpots=[];
function road(x,z,w,d,vertical){
  var m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),matRoad);
  m.rotation.x=-Math.PI/2;m.position.set(x,0.04,z);m.receiveShadow=true;scene.add(m);
  var len=vertical?d:w,n=Math.floor(len/14);
  for(var i=0;i<n;i++){
    var off=-len/2+7+i*14;
    dashSpots.push([x+(vertical?0:off),z+(vertical?off:0),vertical]);
  }
  return m;
}
road(0,172,1700,44,false);      /* Songlian Rd (south) */
road(0,-172,1700,44,false);     /* Xinyi Rd Sec.5 (north) */
road(172,0,40,1700,true);       /* Songzhi Rd */
road(-172,0,40,1700,true);      /* Shifu Rd (west) */
road(0,372,1700,34,false);road(0,-372,1700,34,false);
road(372,0,34,1700,true);road(-372,0,34,1700,true);
road(0,572,1700,30,false);road(0,-572,1700,30,false);
road(572,0,30,1700,true);road(-572,0,30,1700,true);
/* crosswalks at SE corner */
function crosswalk(x,z,vertical){
  for(var i=0;i<7;i++)
    stripeSpots.push([x+(vertical?(i-3)*5.4:0),z+(vertical?0:(i-3)*5.4),vertical]);
}
function buildRoadMarkings(){
  var dummy=new THREE.Object3D();
  var dashGeo=new THREE.PlaneGeometry(6,0.5);dashGeo.rotateX(-Math.PI/2);
  var dashes=new THREE.InstancedMesh(dashGeo,matLineY,dashSpots.length);
  dashSpots.forEach(function(p,i){
    dummy.position.set(p[0],0.07,p[1]);dummy.rotation.set(0,p[2]?Math.PI/2:0,0);
    dummy.scale.set(1,1,1);dummy.updateMatrix();dashes.setMatrixAt(i,dummy.matrix);
  });
  scene.add(dashes);
  var stripeGeo=new THREE.PlaneGeometry(1.1,3.4);stripeGeo.rotateX(-Math.PI/2);
  var stripes=new THREE.InstancedMesh(stripeGeo,matLine,stripeSpots.length);
  stripeSpots.forEach(function(p,i){
    dummy.position.set(p[0],0.08,p[1]);dummy.rotation.set(0,p[2]?Math.PI/2:0,0);
    dummy.updateMatrix();stripes.setMatrixAt(i,dummy.matrix);
  });
  scene.add(stripes);
}
crosswalk(172,140,true);crosswalk(140,172,false);
crosswalk(-172,140,true);crosswalk(140,-172,false);
buildRoadMarkings();
/* road name signs at the 101 block corners (real street names) */
(function(){
  function rs(text,x,z,ry,sub){
    var m=signPlane(text,17,2.6,"#17301f","#ffd98a",sub||"信義區");
    m.position.set(x,4.6,z);m.rotation.y=ry;scene.add(m);
    cyl(0.12,0.12,4.6,matSteel,x,2.3,z,scene,8);
  }
  rs("信義路五段",120,-150,0,"台北101北側 · 捷運台北101／世貿站");
  rs("松智路",150,-120,-Math.PI/2,"台北101東側");
  rs("松廉路",120,150,Math.PI,"世貿中心 · 微風南山方向");
  rs("市府路",-150,-120,Math.PI/2,"往台北市政府（北）");
  rs("松仁路",350,-120,-Math.PI/2,"南山廣場方向");
  rs("台北市政府 →",-60,-196,0,"市府路1號 · 北邊");
  rs("台北世界貿易中心 →",196,96,-Math.PI/2,"松廉路3號 · 東邊");
})();

/* Keelung River to the north */
var river=new THREE.Mesh(new THREE.PlaneGeometry(4200,190),
  new THREE.MeshStandardMaterial({color:0x3d7ea6,roughness:0.2,metalness:0.25}));
river.rotation.x=-Math.PI/2;river.position.set(0,0.0,-980);scene.add(river);
lawn(0,-862,2400,44);lawn(0,-1098,2400,44);
/* bridges */
for(var bx=-1;bx<=1;bx++){
  var br=box(20,3,230,matConcrete,bx*520,7,-980,scene);
  box(1.2,26,1.2,matSteel,bx*520-8,16,-980,scene);
  box(1.2,26,1.2,matSteel,bx*520+8,16,-980,scene);
}

/* ================= surrounding city ================= */
var cityMats=[
  new THREE.MeshLambertMaterial({color:0x5d6874,map:officeTex("#8fa3ad","#cfe6f2",0.55),emissiveMap:officeNightTex(),emissive:0xffd9a0,emissiveIntensity:0}),
  new THREE.MeshLambertMaterial({color:0x5d6874,map:officeTex("#a89a86","#e8ddc4",0.4),emissiveMap:officeNightTex(),emissive:0xffd9a0,emissiveIntensity:0}),
  new THREE.MeshLambertMaterial({color:0x5d6874,map:officeTex("#6f8a96","#bfe0ee",0.65),emissiveMap:officeNightTex(),emissive:0xffd9a0,emissiveIntensity:0}),
  new THREE.MeshLambertMaterial({color:0x5d6874,map:officeTex("#b5b0a4","#e6e2d4",0.35),emissiveMap:officeNightTex(),emissive:0xffd9a0,emissiveIntensity:0})
];
var reserved=[ /* x,z,radius keep-clear zones */
  [0,0,215],[335,30,150],[300,-40,120],[-40,-300,160],[-620,-380,240],[-380,-520,210],
  [640,560,330],[180,-300,130],[300,120,110],[218,-70,78]
];
function isReserved(x,z){
  for(var i=0;i<reserved.length;i++){
    var dx=x-reserved[i][0],dz=z-reserved[i][1];
    if(dx*dx+dz*dz<reserved[i][2]*reserved[i][2])return true;
  }
  if(Math.abs(z+980)<150)return true;              /* river */
  var roads=[172,-172,372,-372,572,-572];
  for(var j=0;j<roads.length;j++){
    if(Math.abs(x-roads[j])<34||Math.abs(z-roads[j])<34)return true;
  }
  return false;
}
var cityGroup=new THREE.Group();scene.add(cityGroup);
(function buildCity(){
  var dummy=new THREE.Object3D();
  var placements=[[],[],[],[]];
  for(var gx=-880;gx<=880;gx+=52){
    for(var gz=-820;gz<=880;gz+=52){
      var x=gx+rr(-9,9),z=gz+rr(-9,9);
      if(isReserved(x,z))continue;
      if(rand()<0.16)continue;
      var distC=Math.sqrt(x*x+z*z);
      var hMax=distC<420?185:(distC<650?120:75);
      var h=rr(16,hMax)*(rand()<0.08?1.4:1);
      placements[Math.floor(rand()*4)].push({x:x,z:z,w:rr(24,42),d:rr(24,42),h:h});
      if(distC<430)addCollider(x,z,21,21);
    }
  }
  var unitBox=new THREE.BoxGeometry(1,1,1);unitBox.translate(0,0.5,0);
  for(var m=0;m<4;m++){
    var list=placements[m];
    var inst=new THREE.InstancedMesh(unitBox,cityMats[m],list.length);
    for(var i=0;i<list.length;i++){
      dummy.position.set(list[i].x,0,list[i].z);
      dummy.scale.set(list[i].w,list[i].h,list[i].d);
      dummy.rotation.y=0;dummy.updateMatrix();
      inst.setMatrixAt(i,dummy.matrix);
    }
    inst.castShadow=true;inst.receiveShadow=true;
    cityGroup.add(inst);
  }
})();

/* ---- named neighbours (simplified silhouettes) ---- */
/* Nan Shan Plaza (E/NE of 101, Songren Rd 100, 272m tapered) */
(function(){
  var g=new THREE.Group();g.position.set(335,0,30);scene.add(g);
  var body=new THREE.Mesh(loftGeo(34,21,215,0.22),cityMats[2]);
  body.castShadow=true;g.add(body);
  var tip=new THREE.Mesh(loftGeo(21,7,52,0.22),cityMats[2]);
  tip.position.y=215;tip.castShadow=true;g.add(tip);
  box(96,20,86,cityMats[1],0,10,0,g);
  addCollider(335,30,52,48);
})();
/* Breeze Nan Shan / Cathay towers (E) */
(function(){
  var a=new THREE.Mesh(loftGeo(27,23,196,0.14),cityMats[0]);
  a.position.set(308,0,-46);a.castShadow=true;scene.add(a);
  box(84,22,76,cityMats[3],308,11,-46,scene);
  var b=new THREE.Mesh(loftGeo(24,20,168,0.14),cityMats[2]);
  b.position.set(300,0,-196);b.castShadow=true;scene.add(b);
  addCollider(308,-46,46,42);addCollider(300,-196,28,28);
})();
/* Taipei City Hall (NORTH of 101 across Xinyi Rd, Shifu Rd 1) */
(function(){
  var g=new THREE.Group();g.position.set(-40,0,-300);scene.add(g);
  box(150,52,80,cityMats[3],0,26,0,g);
  box(158,4,88,matConcrete,0,54,0,g);
  box(60,14,52,cityMats[1],0,63,0,g);
  var hs=signPlane("臺北市政府",34,5,"#17301f","#ffffff","市府路1號");
  hs.position.set(0,30,41);g.add(hs);
  lawn(-40,-232,190,44);
  addCollider(-40,-300,79,44);
})();
/* Shin Kong Mitsukoshi / ATT blocks (NORTH across Xinyi Rd) */
(function(){
  box(88,64,80,cityMats[1],120,32,-292,scene);
  box(70,48,66,cityMats[0],228,24,-296,scene);
  box(120,16,70,cityMats[3],170,8,-286,scene);
  var ms=signPlane("新光三越 信義新天地",40,5,"#3a2a4a","#ffffff","松壽路 · ATT 4 FUN");
  ms.position.set(120,42,-251);scene.add(ms);
  addCollider(120,-292,46,42);addCollider(228,-296,37,35);
})();
/* Taipei World Trade Center (EAST of 101, Songlian Rd 3): low wide
   exhibition hall, not a tower. */
(function(){
  box(110,26,84,cityMats[2],305,13,132,scene);
  box(118,3,92,matConcrete,305,27.5,132,scene);
  var ws=signPlane("台北世界貿易中心",44,5.5,"#14424a","#ffffff","松廉路3號 · 展覽館");
  ws.position.set(249,17,132);ws.rotation.y=-Math.PI/2;scene.add(ws);
  addCollider(305,132,58,45);
})();
/* Sun Yat-sen Memorial Hall (NW): hip roof + plaza */
(function(){
  var g=new THREE.Group();g.position.set(-620,0,-380);scene.add(g);
  lawn(-620,-380,430,360);
  box(120,26,86,matWhite,0,13,0,g);
  var roofMat=new THREE.MeshStandardMaterial({color:0xd8a03c,roughness:0.6,flatShading:true});
  var roof=new THREE.Mesh(new THREE.ConeGeometry(86,30,4),roofMat);
  roof.rotation.y=Math.PI/4;roof.scale.set(1.25,1,0.92);roof.position.y=41;
  roof.castShadow=true;g.add(roof);
  box(30,7,10,roofMat,0,58,0,g);
  for(var i=0;i<9;i++)cyl(1.1,1.1,24,matWhite,-52+i*13,12,45,g,10);
  box(240,0.4,150,new THREE.MeshStandardMaterial({map:texPave,roughness:1}),40,0.1,120,g).castShadow=false;
  addCollider(-620,-380,64,47);
})();
/* Taipei Dome (NW of 101, Zhongxiao E. Rd Sec.4) */
(function(){
  var g=new THREE.Group();g.position.set(-380,0,-520);scene.add(g);
  var dome=new THREE.Mesh(new THREE.SphereGeometry(105,36,18,0,TAU,0,Math.PI/2),
    new THREE.MeshStandardMaterial({color:0xd9dee2,roughness:0.45,metalness:0.3}));
  dome.scale.y=0.52;dome.castShadow=true;g.add(dome);
  cyl(106,108,10,matConcrete,0,5,0,g,40);
  addCollider(-380,-520,108,108);
})();

/* ================= mountains & Elephant Mountain ================= */
var matMountain=new THREE.MeshLambertMaterial({color:0x4c7050});
var matMountainFar=new THREE.MeshLambertMaterial({color:0x5d7f72});
function ridge(cx,cz,radius,hgt,mat,seedOff){
  var geo=new THREE.ConeGeometry(radius,hgt,9,3);
  var p=geo.attributes.position;
  for(var i=0;i<p.count;i++){
    var y=p.getY(i);
    if(y>-hgt/2+1){
      p.setX(i,p.getX(i)+rr(-radius*0.14,radius*0.14));
      p.setZ(i,p.getZ(i)+rr(-radius*0.14,radius*0.14));
    }
  }
  geo.computeVertexNormals();
  var m=new THREE.Mesh(geo,mat);
  m.position.set(cx,hgt/2-14,cz);mountainGroup.add(m);return m;
}
/* Yangmingshan north, Nangang east, hills south */
ridge(-900,-1750,1150,520,matMountainFar);ridge(500,-1900,1300,600,matMountainFar);
ridge(1750,-900,1000,460,matMountainFar);ridge(1950,300,1050,520,matMountain);
ridge(1500,1250,950,430,matMountain);ridge(-300,1950,1250,470,matMountainFar);
ridge(-1750,900,1050,500,matMountain);ridge(-1950,-500,1100,540,matMountainFar);
ridge(1050,-1500,800,380,matMountain);

/* Elephant Mountain (Xiangshan) SE with viewing platform */
var xiang={x:660,z:580,h:96};
(function(){
  var hill=ridge(xiang.x+90,xiang.z+110,430,190,matMountain);
  hill.position.y=190/2-26;
  ridge(xiang.x+330,xiang.z+40,360,160,matMountain);
  ridge(xiang.x-60,xiang.z+330,380,150,matMountain);
  /* platform */
  var plat=cyl(17,19,2.4,matConcrete,xiang.x,xiang.h,xiang.z,scene,28);
  var deck=cyl(16.4,16.4,0.35,new THREE.MeshStandardMaterial({map:texFloorObs,roughness:0.9}),
    xiang.x,xiang.h+1.35,xiang.z,scene,28);
  /* railing posts + rail */
  for(var i=0;i<26;i++){
    var a=i/26*TAU;
    cyl(0.09,0.09,1.15,matSteel,xiang.x+Math.cos(a)*15.8,xiang.h+2.1,xiang.z+Math.sin(a)*15.8,scene,6);
  }
  var rail=new THREE.Mesh(new THREE.TorusGeometry(15.8,0.09,8,64),matSteel);
  rail.rotation.x=Math.PI/2;rail.position.set(xiang.x,xiang.h+2.68,xiang.z);scene.add(rail);
  /* six giant rocks */
  for(var r2=0;r2<6;r2++){
    var rock=new THREE.Mesh(new THREE.DodecahedronGeometry(rr(2.4,4.2),0),
      new THREE.MeshStandardMaterial({color:0x8d8d84,roughness:1,flatShading:true}));
    var ra=rr(0,TAU);
    rock.position.set(xiang.x+Math.cos(ra)*rr(19,27),xiang.h+rr(0.5,2),xiang.z+Math.sin(ra)*rr(19,27));
    rock.rotation.set(rand()*3,rand()*3,rand()*3);rock.castShadow=true;scene.add(rock);
  }
  /* stone steps down toward city */
  for(var st=0;st<16;st++){
    box(7,0.7,2.6,matConcrete,xiang.x-24-st*4.6,xiang.h-2-st*3.4,xiang.z-16-st*3.2,scene);
  }
})();

/* ================= trees & lamps ================= */
var treeSpots=[];
function treeLine(x0,z0,x1,z1,n,jitter){
  for(var i=0;i<n;i++){
    var t=n===1?0.5:i/(n-1);
    treeSpots.push([lerp(x0,x1,t)+rr(-jitter,jitter),lerp(z0,z1,t)+rr(-jitter,jitter),rr(0.8,1.35)]);
  }
}
treeLine(-140,146,140,146,15,2);treeLine(-140,-146,140,-146,15,2);
treeLine(146,-140,146,140,15,2);treeLine(-146,-140,-146,140,15,2);
treeLine(-130,120,130,120,11,3);treeLine(120,-130,120,130,11,3);
treeLine(-820,-210,-440,-210,16,6);treeLine(-800,-550,-440,-550,14,6);
for(var ti=0;ti<130;ti++){ /* park / hill trees */
  var px,pz;
  if(ti<55){var a=rand()*TAU,d=rr(46,300);px=xiang.x+Math.cos(a)*d;pz=xiang.z+Math.sin(a)*d;}
  else if(ti<90){px=rr(-800,-440);pz=rr(-540,-220);if(Math.abs(px+620)<90&&Math.abs(pz+380)<70)continue;}
  else{px=rr(-700,700);pz=rr(-700,700);if(isReserved(px,pz))continue;}
  treeSpots.push([px,pz,rr(0.9,1.7)]);
}
(function plantTrees(){
  var n=treeSpots.length,dummy=new THREE.Object3D();
  var trunks=new THREE.InstancedMesh(new THREE.CylinderGeometry(0.22,0.34,3.4,7),matTrunk,n);
  var crowns=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(2.12,1),matLeaf,n);
  var crowns2=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.42,1),matLeaf2,n);
  function hillY(x,z){
    var dx=x-(xiang.x+90),dz=z-(xiang.z+110),d=Math.sqrt(dx*dx+dz*dz);
    if(d<430)return Math.max(0,(1-d/430)*164-24);
    return 0;
  }
  for(var i=0;i<n;i++){
    var x=treeSpots[i][0],z=treeSpots[i][1],s=treeSpots[i][2];
    var y=(Math.abs(x-xiang.x)<340&&Math.abs(z-xiang.z)<340)?hillY(x,z):0;
    dummy.rotation.set(0,rand()*TAU,0);
    dummy.position.set(x,y+1.7*s,z);dummy.scale.set(s,s,s);dummy.updateMatrix();
    trunks.setMatrixAt(i,dummy.matrix);
    dummy.position.set(x,y+(3.4+1.9)*s,z);dummy.updateMatrix();
    crowns.setMatrixAt(i,dummy.matrix);
    dummy.position.set(x+rr(-1,1),y+(3.4+3.1)*s,z+rr(-1,1));dummy.updateMatrix();
    crowns2.setMatrixAt(i,dummy.matrix);
  }
  trunks.castShadow=crowns.castShadow=crowns2.castShadow=true;
  treeGroup.add(trunks);treeGroup.add(crowns);treeGroup.add(crowns2);
})();

var lampGlowMat=new THREE.MeshStandardMaterial({color:0xfff2cf,emissive:0xffc978,emissiveIntensity:0.06});
var lampGlows=[],lampSpots=[];
function lamp(x,z){
  lampSpots.push([x,z]);
  var glow=new THREE.Sprite(new THREE.SpriteMaterial({map:cloudTex,color:0xffc978,
    transparent:true,opacity:0,depthWrite:false}));
  glow.scale.set(9,9,1);glow.position.set(x,7.7,z);scene.add(glow);
  lampGlows.push(glow);
}
function buildLamps(){
  var dummy=new THREE.Object3D();
  var poles=new THREE.InstancedMesh(new THREE.CylinderGeometry(0.14,0.18,7.5,8),matSteel,lampSpots.length);
  var bulbs=new THREE.InstancedMesh(new THREE.SphereGeometry(0.42,12,10),lampGlowMat,lampSpots.length);
  lampSpots.forEach(function(p,i){
    dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1);
    dummy.position.set(p[0],3.75,p[1]);dummy.updateMatrix();poles.setMatrixAt(i,dummy.matrix);
    dummy.position.set(p[0],7.7,p[1]);dummy.updateMatrix();bulbs.setMatrixAt(i,dummy.matrix);
  });
  poles.castShadow=true;scene.add(poles);scene.add(bulbs);
}
for(var li=-3;li<=3;li++){lamp(li*44,150);lamp(li*44,-150);lamp(150,li*44);lamp(-150,li*44);}
lamp(96,96);lamp(-96,96);lamp(96,-96);lamp(-96,-96);
buildLamps();

/* ================= cars ================= */
var cars=[];
var carColors=[0xd84a4a,0x3f6fd8,0xf2f2f2,0x2b2f36,0xf2c94c,0x7ac7b8,0xc0c6cc,0x8a5aa8];
function makeCar(color){
  var g=new THREE.Group();
  var paint=new THREE.MeshStandardMaterial({color:color,roughness:0.35,metalness:0.5});
  var body=box(4.4,1.05,1.9,paint,0,0.75,0,g);
  var cab=box(2.3,0.85,1.7,matGlassDark,-0.15,1.62,0,g);
  var wheelG=new THREE.CylinderGeometry(0.38,0.38,0.3,12);
  var wheelM=new THREE.MeshStandardMaterial({color:0x1a1c1e,roughness:0.9});
  [[1.45,0.85],[1.45,-0.85],[-1.45,0.85],[-1.45,-0.85]].forEach(function(p){
    var w=new THREE.Mesh(wheelG,wheelM);
    w.rotation.x=Math.PI/2;w.position.set(p[0],0.38,p[1]);g.add(w);
  });
  var hl=new THREE.Mesh(new THREE.BoxGeometry(0.12,0.28,1.5),
    new THREE.MeshStandardMaterial({color:0xfff6d8,emissive:0xffe9a8,emissiveIntensity:0.15}));
  hl.position.set(2.22,0.82,0);g.add(hl);g.userData.hl=hl.material;
  var tl=new THREE.Mesh(new THREE.BoxGeometry(0.12,0.26,1.5),
    new THREE.MeshStandardMaterial({color:0xaa2222,emissive:0xff3333,emissiveIntensity:0.2}));
  tl.position.set(-2.22,0.85,0);g.add(tl);
  carGroup.add(g);return g;
}
var carLanes=[
  {axis:"x",fixed:160,dir:1},{axis:"x",fixed:184,dir:-1},
  {axis:"x",fixed:-163,dir:-1},{axis:"x",fixed:-181,dir:1},
  {axis:"z",fixed:161,dir:-1},{axis:"z",fixed:183,dir:1},
  {axis:"z",fixed:-161,dir:1},{axis:"z",fixed:-183,dir:-1},
  {axis:"x",fixed:363,dir:1},{axis:"x",fixed:381,dir:-1},
  {axis:"z",fixed:363,dir:-1},{axis:"z",fixed:-381,dir:1}
];
for(var carI=0;carI<20;carI++){
  var lane=carLanes[carI%carLanes.length];
  var car=makeCar(carColors[carI%carColors.length]);
  cars.push({g:car,lane:lane,t:rr(-760,760),speed:rr(8,14)});
}
function updateCars(dt){
  for(var i=0;i<cars.length;i++){
    var c=cars[i];c.t+=c.speed*c.lane.dir*dt;
    if(c.t>800)c.t=-800;if(c.t<-800)c.t=800;
    if(c.lane.axis==="x"){
      c.g.position.set(c.t,0,c.lane.fixed);
      c.g.rotation.y=c.lane.dir>0?0:Math.PI;
    }else{
      c.g.position.set(c.lane.fixed,0,c.t);
      c.g.rotation.y=c.lane.dir>0?-Math.PI/2:Math.PI/2;
    }
  }
}

/* ================= observatory interiors ================= */
/* 89F floor inside top segment (segment 8 spans y 367..401); glass is
   front-side only so from inside you see straight out over the city. */
var OBS_Y=382,DECK_Y=segTopY+1.2,DAMPER_Y=352;
function roundFloor(y,r,mat){
  var f=cyl(r,r,0.5,mat,0,y-0.25,0,scene,44);
  f.castShadow=false;return f;
}
var postSpots=[];
function railing(y,r,posts){
  for(var i=0;i<posts;i++){
    var a=i/posts*TAU;
    postSpots.push([Math.cos(a)*r,y+0.56,Math.sin(a)*r]);
  }
  [1.12,0.62].forEach(function(h){
    var rail=new THREE.Mesh(new THREE.TorusGeometry(r,0.055,8,72),matSteel);
    rail.rotation.x=Math.PI/2;rail.position.y=y+h;scene.add(rail);
  });
}
(function buildObservatory(){
  var floorMat=new THREE.MeshStandardMaterial({map:texFloorObs,roughness:0.85});
  roundFloor(OBS_Y,25.0,floorMat);
  /* ceiling ring + light band */
  var ceil=new THREE.Mesh(new THREE.RingGeometry(9,28.5,44),
    new THREE.MeshStandardMaterial({color:0xe8e2d2,roughness:0.9,side:THREE.DoubleSide}));
  ceil.rotation.x=Math.PI/2;ceil.position.y=OBS_Y+13.5;scene.add(ceil);
  var lightBand=new THREE.Mesh(new THREE.TorusGeometry(20,0.32,8,64),
    new THREE.MeshStandardMaterial({color:0xfff4dc,emissive:0xffe6b0,emissiveIntensity:1.4}));
  lightBand.rotation.x=Math.PI/2;lightBand.position.y=OBS_Y+13.1;scene.add(lightBand);
  /* window mullions */
  (function(){
    var dummy=new THREE.Object3D();
    var mullions=new THREE.InstancedMesh(new THREE.BoxGeometry(0.34,13.5,0.34),mat101Dark,36);
    for(var i=0;i<36;i++){
      var a=i/36*TAU;
      dummy.position.set(Math.cos(a)*27.6,OBS_Y+6.75,Math.sin(a)*27.6);
      dummy.rotation.set(0,-a,0);dummy.scale.set(1,1,1);dummy.updateMatrix();
      mullions.setMatrixAt(i,dummy.matrix);
    }
    scene.add(mullions);
  })();
  [0.4,6.8,13.2].forEach(function(h){
    var band=new THREE.Mesh(new THREE.TorusGeometry(27.6,0.16,8,72),mat101Dark);
    band.rotation.x=Math.PI/2;band.position.y=OBS_Y+h;scene.add(band);
  });
  railing(OBS_Y,24.2,40);
  /* elevator core */
  cyl(7.5,7.5,13.5,new THREE.MeshStandardMaterial({color:0xcfc6b2,roughness:0.7}),0,OBS_Y+6.75,0,scene,28).castShadow=false;
  var doorMat=new THREE.MeshStandardMaterial({color:0x9fb4ba,roughness:0.25,metalness:0.85});
  for(var d=0;d<4;d++){
    var da=d*Math.PI/2+Math.PI/4;
    var door=box(2.6,4.4,0.24,doorMat,Math.cos(da)*7.55,OBS_Y+2.2,Math.sin(da)*7.55,scene,false);
    door.rotation.y=-da+Math.PI/2;
  }
  /* info panels + telescopes + souvenir counter */
  var panelMat=new THREE.MeshStandardMaterial({color:0x14424a,roughness:0.5,
    emissive:0x2e8c80,emissiveIntensity:0.35});
  for(var p=0;p<6;p++){
    var pa=p/6*TAU+0.4;
    var panel=box(3.4,2.1,0.22,panelMat,Math.cos(pa)*21,OBS_Y+1.75,Math.sin(pa)*21,scene,false);
    panel.rotation.y=-pa-Math.PI/2;
    cyl(0.09,0.09,0.8,matSteel,Math.cos(pa)*21,OBS_Y+0.4,Math.sin(pa)*21,scene,8).castShadow=false;
  }
  for(var t2=0;t2<4;t2++){
    var ta=t2/4*TAU+0.9,tx=Math.cos(ta)*23.4,tz=Math.sin(ta)*23.4;
    cyl(0.09,0.13,1.25,matSteel,tx,OBS_Y+0.62,tz,scene,8).castShadow=false;
    var scope=cyl(0.17,0.22,1.15,matGold,tx,OBS_Y+1.5,tz,scene,12);
    scope.rotation.z=1.05;scope.rotation.y=-ta;scope.castShadow=false;
  }
  var counter=box(9,1.25,2.2,new THREE.MeshStandardMaterial({color:0x7a5c3e,roughness:0.7}),
    14,OBS_Y+0.62,14,scene,false);
  counter.rotation.y=Math.PI/4;
  for(var s2=0;s2<7;s2++){
    var mini=new THREE.Mesh(loftGeo(0.32,0.4,1.5,0.16),mat101);
    mini.position.set(11.4+s2*0.85,OBS_Y+1.25,11.4+s2*0.85);scene.add(mini);
  }
  /* warm interior lights */
  /* interior glow comes from emissive bands, no point light */
})();

/* 91F outdoor deck */
(function buildDeck(){
  var floorMat=new THREE.MeshLambertMaterial({map:texPave});
  roundFloor(DECK_Y,26,floorMat);
  railing(DECK_Y,24.6,44);
  /* windsock + bench ring */
  cyl(0.09,0.09,5.4,matSteel,14,DECK_Y+2.7,14,scene,8);
  var sock=new THREE.Mesh(new THREE.ConeGeometry(0.55,2.6,12),
    new THREE.MeshStandardMaterial({color:0xe8722a,roughness:0.8}));
  sock.rotation.z=Math.PI/2.25;sock.position.set(15.2,DECK_Y+5.1,14);scene.add(sock);
  window.__windsock=sock;
  for(var i=0;i<8;i++){
    var a=i/8*TAU+0.3;
    var bench=box(3.2,0.5,1.0,new THREE.MeshStandardMaterial({color:0x8a6a48,roughness:0.85}),
      Math.cos(a)*19,DECK_Y+0.45,Math.sin(a)*19,scene,false);
    bench.rotation.y=-a+Math.PI/2;
  }
})();

/* tuned mass damper deck (87F) */
var damperBall;
(function buildDamper(){
  var floorMat=new THREE.MeshStandardMaterial({map:texFloorObs,roughness:0.85});
  /* ring floor around the ball */
  var ring=new THREE.Mesh(new THREE.RingGeometry(8.6,24,44),
    new THREE.MeshStandardMaterial({map:texFloorObs,roughness:0.85,side:THREE.DoubleSide}));
  ring.rotation.x=-Math.PI/2;ring.position.y=DAMPER_Y;ring.receiveShadow=true;scene.add(ring);
  var skirt=cyl(24,24,0.5,floorMat,0,DAMPER_Y-0.28,0,scene,44);skirt.castShadow=false;
  /* interior wall cylinder (seen from inside) */
  var wall=new THREE.Mesh(new THREE.CylinderGeometry(27.8,27.8,30,44,1,true),
    new THREE.MeshStandardMaterial({color:0x3d5a5e,roughness:0.8,side:THREE.BackSide}));
  wall.position.y=DAMPER_Y+9;scene.add(wall);
  /* the 660t golden ball, 5.5m across */
  damperBall=new THREE.Group();damperBall.position.set(0,DAMPER_Y+5.4,0);scene.add(damperBall);
  var ball=new THREE.Mesh(new THREE.SphereGeometry(4.6,36,26),
    new THREE.MeshStandardMaterial({color:0xd9a441,roughness:0.3,metalness:0.55}));
  ball.castShadow=false;damperBall.add(ball);
  for(var i=0;i<5;i++){ /* stacked plate seams */
    var seam=new THREE.Mesh(new THREE.TorusGeometry(4.6*Math.cos((i-2)*0.42),0.07,8,44),matGold);
    seam.rotation.x=Math.PI/2;seam.position.y=4.6*Math.sin((i-2)*0.42);damperBall.add(seam);
  }
  var cap=cyl(1.1,1.5,1.1,matSteel,0,4.9,0,damperBall,16);cap.castShadow=false;
  /* suspension cables */
  for(var c=0;c<8;c++){
    var ca=c/8*TAU;
    var cable=cyl(0.07,0.07,17,matSteel,Math.cos(ca)*6.4,DAMPER_Y+16.4,Math.sin(ca)*6.4,scene,6);
    cable.rotation.z=Math.cos(ca)*0.42;cable.rotation.x=-Math.sin(ca)*0.42;cable.castShadow=false;
  }
  /* hydraulic dampers below */
  for(var hd=0;hd<8;hd++){
    var ha=hd/8*TAU+0.39;
    var rod=cyl(0.16,0.16,6.4,matSteel,Math.cos(ha)*6.8,DAMPER_Y+2.2,Math.sin(ha)*6.8,scene,8);
    rod.rotation.z=Math.cos(ha)*0.85;rod.rotation.x=-Math.sin(ha)*0.85;rod.castShadow=false;
  }
  railing(DAMPER_Y,9.4,28);
  railing(DAMPER_Y,23.2,36);
  /* damper glow from emissive plaque + gold material */
  /* mascot plaque */
  var plaque=box(4.6,2.6,0.24,new THREE.MeshStandardMaterial({color:0x14424a,roughness:0.5,
    emissive:0xd9a441,emissiveIntensity:0.3}),0,DAMPER_Y+2.0,14.5,scene,false);
})();

/* instanced railing posts (observatory + deck + damper) */
(function buildPosts(){
  var dummy=new THREE.Object3D();
  var posts=new THREE.InstancedMesh(new THREE.CylinderGeometry(0.06,0.06,1.12,6),matSteel,postSpots.length);
  postSpots.forEach(function(p,i){
    dummy.position.set(p[0],p[1],p[2]);dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1);
    dummy.updateMatrix();posts.setMatrixAt(i,dummy.matrix);
  });
  scene.add(posts);
})();

/* ================= Taipei 101 interior (near-real reconstruction) ================= */
var interiorGlowMats=[];
var balconyColliders=[];
var matWallWarm=new THREE.MeshStandardMaterial({color:0xf0e6d0,roughness:0.85,emissive:0x8a7a5c,emissiveIntensity:0.22});
var matWallBand=new THREE.MeshStandardMaterial({color:0xd9cdb2,roughness:0.85});
var matBronze=new THREE.MeshStandardMaterial({color:0x6b543a,roughness:0.45,metalness:0.55});
var matCeil=new THREE.MeshStandardMaterial({color:0xf2ecdd,roughness:0.95,emissive:0x9a8c6e,emissiveIntensity:0.3});
var texMarble=makeTex(256,256,function(g,w,h){
  g.fillStyle="#e9e2d2";g.fillRect(0,0,w,h);
  for(var y=0;y<2;y++)for(var x=0;x<2;x++){
    if((x+y)%2===0){g.fillStyle="#ddd2ba";g.fillRect(x*128,y*128,128,128);}
  }
  for(var i=0;i<70;i++){
    g.strokeStyle="rgba(150,135,105,"+(0.12+rand()*0.2)+")";g.lineWidth=1;
    g.beginPath();var sx=rand()*w,sy=rand()*h;g.moveTo(sx,sy);
    g.lineTo(sx+rr(-70,70),sy+rr(-24,24));g.stroke();
  }
  g.strokeStyle="rgba(120,105,80,.65)";g.lineWidth=3;
  g.strokeRect(0,0,w,h);g.beginPath();g.moveTo(128,0);g.lineTo(128,h);
  g.moveTo(0,128);g.lineTo(w,128);g.stroke();
},26,22);
var matMarble=new THREE.MeshStandardMaterial({map:texMarble,roughness:0.32,metalness:0.08});

function signTex(text,bg,fg,sub,aspect){
  text=tr(text);if(sub)sub=tr(sub);
  /* canvas ratio MUST equal the plane ratio, or glyphs stretch/squash */
  var a=Math.max(0.08,Math.min(24,aspect||4)),W,H;
  if(a>=1){W=1024;H=Math.max(48,Math.round(1024/a));}
  else{H=1024;W=Math.max(48,Math.round(1024*a));}
  var c=document.createElement("canvas");c.width=W;c.height=H;
  var g=c.getContext("2d");
  g.fillStyle=bg;g.fillRect(0,0,W,H);
  g.fillStyle=fg;g.textAlign="center";g.textBaseline="middle";
  function fit(t,weight,size){
    var fs=size;
    g.font=weight+" "+fs+"px 'PingFang TC','Microsoft JhengHei',sans-serif";
    while(g.measureText(t).width>W-36&&fs>15){fs-=2;
      g.font=weight+" "+fs+"px 'PingFang TC','Microsoft JhengHei',sans-serif";}
    return fs;
  }
  fit(text,"900",Math.min(sub?H*0.42:H*0.52,W*0.16));
  g.fillText(text,W/2,sub?H*0.36:H*0.52);
  if(sub){fit(sub,"700",H*0.26);
    g.globalAlpha=0.88;g.fillText(sub,W/2,H*0.76);g.globalAlpha=1;}
  var t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
  t.anisotropy=Math.min(16,(renderer.capabilities.getMaxAnisotropy?renderer.capabilities.getMaxAnisotropy():8));
  t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;
  return t;
}
function signPlane(text,w,h,bg,fg,sub){
  var m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),
    new THREE.MeshBasicMaterial({map:signTex(text,bg,fg,sub,w/h)}));
  return m;
}
/* Taipei Metro style line strip: correct station order, dots, arrows.
   Drawn from scratch (no official artwork copied). */
function mrtLineSign(){
  var W=2048,H=224,c=document.createElement("canvas");
  c.width=W;c.height=H;var g=c.getContext("2d");
  g.fillStyle="#ffffff";g.fillRect(0,0,W,H);
  g.fillStyle="#c1272d";g.fillRect(0,0,W,54);
  g.fillStyle="#ffffff";g.textBaseline="middle";
  g.font="900 34px 'PingFang TC','Microsoft JhengHei',sans-serif";
  g.textAlign="left";g.fillText("← 往淡水  TO TAMSUI",26,29);
  g.textAlign="center";g.fillText("淡水信義線  TAMSUI-XINYI LINE",W/2,29);
  g.textAlign="right";g.fillText("往象山  TO XIANGSHAN →",W-26,29);
  var stations=[["淡水","Tamsui"],["台北車站","Taipei Main Stn."],
    ["台大醫院","NTU Hospital"],["中正紀念堂","C.K.S. Memorial Hall"],
    ["東門","Dongmen"],["大安森林公園","Daan Park"],["大安","Daan"],
    ["信義安和","Xinyi Anhe"],["台北101／世貿","Taipei 101 / WTC"],
    ["象山","Xiangshan"]];
  var x0=110,x1=W-110,y=118;
  g.strokeStyle="#c1272d";g.lineWidth=10;
  g.beginPath();g.moveTo(x0,y);g.lineTo(x1,y);g.stroke();
  g.fillStyle="#c1272d";
  g.beginPath();g.moveTo(x1+34,y);g.lineTo(x1+2,y-15);g.lineTo(x1+2,y+15);
  g.closePath();g.fill();
  g.beginPath();g.moveTo(x0-34,y);g.lineTo(x0-2,y-15);g.lineTo(x0-2,y+15);
  g.closePath();g.fill();
  stations.forEach(function(st,i){
    var x=x0+(x1-x0)*i/(stations.length-1);
    var here=(i===stations.length-2);
    g.beginPath();g.arc(x,y,here?21:14,0,TAU);
    g.fillStyle=here?"#c1272d":"#ffffff";g.fill();
    g.lineWidth=6;g.strokeStyle="#c1272d";g.stroke();
    if(here){g.beginPath();g.arc(x,y,8,0,TAU);g.fillStyle="#ffffff";g.fill();}
    g.fillStyle=here?"#c1272d":"#222222";g.textAlign="center";
    g.font=(here?"900 ":"700 ")+(here?40:34)+"px 'PingFang TC','Microsoft JhengHei',sans-serif";
    g.fillText(st[0],x,y+52);
    g.fillStyle="#555555";g.font="600 21px sans-serif";
    g.fillText(st[1],x,y+86);
    if(i===0){g.fillStyle="#888888";g.font="700 30px sans-serif";
      g.fillText("···",x+(x1-x0)/(stations.length-1)/2,y-26);}
  });
  var t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
  t.anisotropy=Math.min(16,(renderer.capabilities.getMaxAnisotropy?renderer.capabilities.getMaxAnisotropy():8));
  t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;
  var m=new THREE.Mesh(new THREE.PlaneGeometry(38,38*H/W),
    new THREE.MeshBasicMaterial({map:t}));
  return m;
}

/* ================= real mall tenants by floor =================
   Names/floors from public Taipei 101 floor guides (2025). Counter
   positions inside each floor are an approximate reconstruction.
   def = [shop, item sold, price (capy coins), kind, sign bg, sign fg, glow] */
var SHOP_NAMES={
"B1":["鼎泰豐",(window.__approvedB1Shop||"竣師父牛肉麵"),"Mia C'bon","FamilyMart 全家","Aesop","agete","ALLSAINTS",
 "Arc'teryx","Atelier Cologne","Brooks Brothers","Calvin Klein","CHARLES & KEITH",
 "CREED","Devialet","Läderach","LAMY","lululemon","Maje","Massimo Dutti","MIRROR 皇宣緣",
 "MLB Korea","NB GREY","Nike Taipei","Onitsuka Tiger 鬼塚虎","PANDORA",
 "PORTER INTERNATIONAL","Sony","THE NORTH FACE","TISSOT","TOM FORD","TOMMY HILFIGER",
 "UGG","vacanza","VIVAIA","阿達師五星麵舖","飛機河粉","雪嶽山韓式料理","瑞記雞飯","林聰明沙鍋魚頭","MOO 101","興葉蚵仔煎","小南門傳統豆花","五燈獎","忠青商行","美利港式茶餐廳","了凡油雞"],
"1F":["ROLEX 勞力士","OMEGA 歐米茄","LONGINES 浪琴錶","MONTBLANC 萬寶龍","IWC 萬國錶",
 "PANERAI 沛納海","BREITLING 百年靈","TAG HEUER","RADO 雷達錶","GRAND SEIKO",
 "Apple Taipei 101","ZARA","BOSS","LONGCHAMP","POLO RALPH LAUREN","SWAROVSKI 施華洛世奇",
 "CHANEL BEAUTY","DIOR BEAUTY","JO MALONE LONDON","YSL BEAUTÉ","APM MONACO","Diptyque",
 "SISLEY","SWATCH","Tudor–Dickson 帝舵","TUMI","台北富邦銀行"],
"2F":["PATEK PHILIPPE 百達翡麗","TIFFANY & CO. 蒂芙尼","VACHERON CONSTANTIN 江詩丹頓",
 "HUBLOT 宇舶","JAEGER-LECOULTRE 積家","Buccellati","CHANEL 腕錶與高級珠寶","周大福",
 "FRED","HARRY WINSTON","MIKIMOTO 御木本","Sincere Haute Horlogerie",
 "COACH","Tory Burch","BAO BAO ISSEY MIYAKE","COS","HOGAN","MICHAEL KORS",
 "HOMME PLISSÉ ISSEY MIYAKE","ISSEY MIYAKE","PLEATS PLEASE ISSEY MIYAKE",
 "BANG & OLUFSEN","2020EYEHAUS","ZARA"],
"3F":["BALENCIAGA","BOTTEGA VENETA","CELINE","FENDI","Moncler","Ermenegildo Zegna",
 "FERRAGAMO","Berluti","Cartier 卡地亞","VAN CLEEF & ARPELS 梵克雅寶","CHOPARD 蕭邦",
 "A. Lange & Söhne 朗格","BLANCPAIN 寶珀","BOUCHERON 寶詩龍","BREGUET 寶璣",
 "Chaumet 尚美","De Beers 戴比爾斯","Jadegia","Loro Piana","PIAGET 伯爵",
 "Roger Dubuis 羅杰杜彼","TIFFANY & CO. 蒂芙尼"],
"4F":["Louis Vuitton","GUCCI","Dior","BURBERRY","BVLGARI 寶格麗","Cartier 卡地亞",
 "SAINT LAURENT","Delvaux","The One at Taipei 101 獨一文創","CHUYU","COVA","SALT & STONE"],
"5F":["觀景台售票中心","GUCCI","Cartier 卡地亞","ABC Cooking Studio","BACHA Coffee",
 "101紀念酒"],
"85F":["隨意鳥地方 DIAMOND TONY'S","捌伍添第 85TD","隨意鳥地方","捌伍添第 夜景酒吧"],
"86F":["饗 A JOY · 海","饗 A JOY · 山","饗 A JOY · 原","饗 A JOY · 城"]
};
var ITEM_OVERRIDES={
 "鼎泰豐":["小籠包（一籠）",280,"food"],"竣師父牛肉麵":["牛肉麵",240,"food"],
 "Mia C'bon":["進口零食",189,"food"],"FamilyMart 全家":["橘子",25,"food"],
 "Apple Taipei 101":["iPhone",32900,"souvenir"],"台北富邦銀行":["101聯名卡",100,"souvenir"],
 "觀景台售票中心":["89樓觀景台門票",600,"souvenir"],"BACHA Coffee":["精品咖啡",380,"food"],
 "101紀念酒":["101紀念酒",1280,"food"],"ABC Cooking Studio":["手作蛋糕課程",1800,"food"],
 "隨意鳥地方 DIAMOND TONY'S":["爐烤牛排套餐",2880,"food"],"捌伍添第 85TD":["港式點心",880,"food"],
 "隨意鳥地方":["紅酒",1280,"food"],"捌伍添第 夜景酒吧":["調酒",450,"food"],
 "饗 A JOY · 海":["饗 A JOY 自助餐",3880,"food"],"饗 A JOY · 山":["饗 A JOY 自助餐",3880,"food"],
 "饗 A JOY · 原":["饗 A JOY 自助餐",3280,"food"],"饗 A JOY · 城":["饗 A JOY 自助餐",3280,"food"],
 "Sony":["Sony耳機",8990,"souvenir"],"Devialet":["無線喇叭",14900,"souvenir"],
 "BANG & OLUFSEN":["B&O耳機",12900,"souvenir"],"LAMY":["LAMY鋼筆",890,"souvenir"],
 "Läderach":["巧克力",680,"food"],"COVA":["提拉米蘇",380,"food"],
 "SALT & STONE":["香氛乳液",980,"souvenir"],"CHUYU":["設計小物",590,"souvenir"],
 "The One at Taipei 101 獨一文創":["101紀念品",350,"souvenir"]
};
function shopItemFor(name){
  if(ITEM_OVERRIDES[name])return ITEM_OVERRIDES[name];
  var hash=0;for(var i=0;i<name.length;i++)hash=(hash*31+name.charCodeAt(i))%997;
  function pick(arr,base){return [arr[hash%arr.length],base+(hash%5)*Math.round(base*0.06),"souvenir"];}
  if(/ROLEX|OMEGA|LONGINES|IWC|PANERAI|BREITLING|TAG|RADO|SEIKO|PATEK|VACHERON|HUBLOT|JAEGER|TISSOT|SWATCH|Tudor|Lange|BLANCPAIN|BREGUET|PIAGET|Roger|CHOPARD|Sincere|CHANEL 腕錶/.test(name))
    return pick(["手錶","機械手錶","腕錶"],/SWATCH/.test(name)?6500:185000);
  if(/TIFFANY|Cartier|BVLGARI|VAN CLEEF|Buccellati|周大福|FRED|HARRY|MIKIMOTO|BOUCHERON|Chaumet|De Beers|SWAROVSKI|APM|PANDORA|agete|vacanza|Jadegia/.test(name))
    return pick(["項鍊","戒指","手環","耳環"],68000);
  if(/BEAUTY|JO MALONE|Diptyque|SISLEY|Aesop|Cologne|CREED|TOM FORD/.test(name))
    return pick(["香水","唇膏","香氛蠟燭","護手霜"],3200);
  if(/Nike|NB GREY|Onitsuka|UGG|VIVAIA|HOGAN|Arc'teryx|NORTH FACE|lululemon|MLB/.test(name))
    return pick(["球鞋","運動鞋","運動外套"],4200);
  if(/COACH|Tory|BAO BAO|LONGCHAMP|PORTER|CHARLES|Delvaux|MICHAEL/.test(name))
    return pick(["包","手提包","後背包"],18500);
  if(/TUMI/.test(name))return ["TUMI行李箱",19800,"souvenir"];
  if(/2020EYEHAUS/.test(name))return ["太陽眼鏡",6800,"souvenir"];
  if(/MONTBLANC/.test(name))return ["萬寶龍鋼筆",12500,"souvenir"];
  return pick(["外套","洋裝","襯衫","設計小物","圍巾"],6800);
}
var SIGN_PALETTES=[["#2b2b30","#e8d9a8",0xfff0c0],["#14424a","#ffffff",0xd8f2e8],
 ["#8c2f39","#ffffff",0xffe0d0],["#f2ece2","#2b2b2b",0xfffaf0],
 ["#1c2c4e","#ffffff",0xdde8ff],["#2e5e3a","#ffffff",0xe2f2c8],
 ["#6e4a1e","#fff2d8",0xffe2b0],["#141414","#ffffff",0xf0f0f0]];
var REAL_SHOPS={};
Object.keys(SHOP_NAMES).forEach(function(floor){
  REAL_SHOPS[floor]=SHOP_NAMES[floor].map(function(name,i){
    var it=shopItemFor(name),pal=SIGN_PALETTES[(i+floor.length)%SIGN_PALETTES.length];
    return [name,it[0],it[1],it[2],pal[0],pal[1],pal[2]];
  });
});
/* storefront spots in the 1F/2F atrium (shared by signs + shopping) */
var SHOP_SPOTS_1F=[],SHOP_SPOTS_2F=[];
[-45.5,-32.5,-19.5,-6.5,6.5,19.5,32.5,45.5].forEach(function(x){
  SHOP_SPOTS_1F.push({x:x,z:-49,rot:0,ix:x,iz:-46.2,w:12.4});});
[-45.5,-32.5,-19.5,-6.5,6.5,19.5,32.5,45.5].forEach(function(x){
  SHOP_SPOTS_1F.push({x:x,z:49,rot:Math.PI,ix:x,iz:46.2,w:12.4});});
[-36,-20,20,36].forEach(function(z){
  SHOP_SPOTS_1F.push({x:-60,z:z,rot:Math.PI/2,ix:-57.2,iz:z,w:14});});
[-36,-20,20,36].forEach(function(z){
  SHOP_SPOTS_1F.push({x:60,z:z,rot:-Math.PI/2,ix:57.2,iz:z,w:14});});
[-42,-28,-14,0,14,28,42].forEach(function(x){
  SHOP_SPOTS_2F.push({x:x,z:-49,rot:0,ix:x,iz:-46.2,w:13.2});});
[-35,-21,-7,7,21,35].forEach(function(x){
  SHOP_SPOTS_2F.push({x:x,z:49,rot:Math.PI,ix:x,iz:46.2,w:13.2});});
[-32,-16,0,16,32].forEach(function(z){
  SHOP_SPOTS_2F.push({x:-60,z:z,rot:Math.PI/2,ix:-57.2,iz:z,w:14.5});});
[-32,-16,16,32].forEach(function(z){
  SHOP_SPOTS_2F.push({x:60,z:z,rot:-Math.PI/2,ix:57.2,iz:z,w:14.5});});
/* overflow brands as atrium island kiosks */
var SHOP_KIOSKS=[
 {level:0,x:-32,z:26,y:0,rot:Math.PI},{level:0,x:32,z:-26,y:0,rot:0},
 {level:0,x:0,z:-31,y:0,rot:0},
 {level:1,x:-32,z:37,y:8,rot:Math.PI},{level:1,x:32,z:-37,y:8,rot:0}
];
var shopGlassMats=[],ultraShopGroups=[];

/* Procedural shop-interior backdrops: shelves, products, spotlights.
   Drawn from public descriptions of the mall (marble, warm light,
   tall glass storefronts); no brand logos or photos. */
var backdropCache={};
function backdropTex(style){
  if(backdropCache[style])return backdropCache[style];
  var pal={
    dark:{wall:"#2a241e",wall2:"#171310",shelf:"#8a6a48",glow:"rgba(255,214,150,.55)",
      prod:["#c8a878","#8c2f39","#e8e2d4","#3a4a5e","#b8862e"]},
    light:{wall:"#f2ece0",wall2:"#ddd2ba",shelf:"#b8a888",glow:"rgba(255,255,255,.65)",
      prod:["#d84a6e","#f2c94c","#7ac7b8","#3a3f6e","#f6efdd"]},
    warm:{wall:"#5e3420",wall2:"#3a2012",shelf:"#a87848",glow:"rgba(255,190,110,.6)",
      prod:["#f2c94c","#d84a4a","#7ac74f","#f28c28","#fff2d8"]},
    sport:{wall:"#e8ecee",wall2:"#c8d2d8",shelf:"#5a6a74",glow:"rgba(210,240,255,.6)",
      prod:["#d84a4a","#2b2f36","#3f6fd8","#f2f2f2","#3fd97e"]}
  }[style]||pal.dark;
  var t=makeTex(512,256,function(g,w,h){
    var grad=g.createLinearGradient(0,0,0,h);
    grad.addColorStop(0,pal.wall);grad.addColorStop(1,pal.wall2);
    g.fillStyle=grad;g.fillRect(0,0,w,h);
    for(var sx=0;sx<5;sx++){ /* spotlight cones */
      var cx=52+sx*102;
      var cone=g.createLinearGradient(0,0,0,h);
      cone.addColorStop(0,pal.glow);cone.addColorStop(1,"rgba(255,255,255,0)");
      g.fillStyle=cone;g.beginPath();
      g.moveTo(cx-7,0);g.lineTo(cx+7,0);g.lineTo(cx+52,h);g.lineTo(cx-52,h);
      g.closePath();g.fill();
      g.fillStyle="rgba(255,246,220,.95)";g.beginPath();
      g.arc(cx,7,5,0,TAU);g.fill();
    }
    [74,132,190].forEach(function(sy,row){
      g.fillStyle=pal.shelf;g.fillRect(18,sy+34,w-36,6);
      for(var i=0;i<11;i++){
        var px=30+i*44,ph=20+((i+row)%3)*7;
        g.fillStyle=pal.prod[(i+row*2)%5];
        if((i+row)%3===2){g.fillRect(px+8,sy+34-ph,13,ph);
          g.fillRect(px+11,sy+28-ph,7,7);}
        else g.fillRect(px,sy+34-ph,29,ph);
        g.fillStyle="rgba(255,255,255,.35)";g.fillRect(px,sy+34-ph,29,4);
      }
    });
    g.fillStyle="rgba(0,0,0,.28)";g.fillRect(0,h-16,w,16);
  },1,1);
  backdropCache[style]=t;return t;
}
function backdropStyle(def){
  if(def[3]==="food")return "warm";
  if(/NIKE|ADIDAS|ZARA|COS|HOGAN|CROCS/.test(def[0]))return "sport";
  if(/APPLE|CHANEL|DIOR|JO MALONE|AESOP|TIFFANY|BAO BAO|CELINE|MIKIMOTO|2020/.test(def[0]))return "light";
  return "dark";
}

(function buildInterior(){
  var G=new THREE.Group();interiorGroup.add(G);
  /* floor */
  var floor=new THREE.Mesh(new THREE.PlaneGeometry(150,128),matMarble);
  floor.rotation.x=-Math.PI/2;floor.position.y=0.09;floor.receiveShadow=true;G.add(floor);
  var carpet=new THREE.Mesh(new THREE.PlaneGeometry(64,44),
    new THREE.MeshStandardMaterial({color:0x7a2e35,roughness:1}));
  carpet.rotation.x=-Math.PI/2;carpet.position.y=0.13;carpet.receiveShadow=true;G.add(carpet);

  /* ---- podium walls with real door openings (glass out / warm in) ---- */
  function wallSeg(w,h,d,x,y,z,outer){
    /* exterior faces = 101 green glass; only the inner face is warm wall,
       so from the plaza you never face a flat beige slab */
    var mats=[mat101,mat101,mat101Dark,mat101Dark,mat101,mat101];
    mats[outer^1]=matWallWarm;
    var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mats);
    m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;G.add(m);return m;
  }
  /* east wall x=75, door z[-8,8] h9 */
  wallSeg(1.4,24,56,75,12,-36,0);wallSeg(1.4,24,56,75,12,36,0);
  wallSeg(1.4,15,16,75,16.5,0,0);
  /* west wall x=-75 */
  wallSeg(1.4,24,56,-75,12,-36,1);wallSeg(1.4,24,56,-75,12,36,1);
  wallSeg(1.4,15,16,-75,16.5,0,1);
  /* south wall z=64, door x[-8,8] */
  wallSeg(67,24,1.4,-41.5,12,64,4);wallSeg(67,24,1.4,41.5,12,64,4);
  wallSeg(16,15,1.4,0,16.5,64,4);
  /* north wall z=-64 */
  wallSeg(150,24,1.4,0,12,-64,5);
  /* wall colliders */
  addCollider(75,-36,1.2,28);addCollider(75,36,1.2,28);
  addCollider(-75,-36,1.2,28);addCollider(-75,36,1.2,28);
  addCollider(-41.5,64,33.5,1.2);addCollider(41.5,64,33.5,1.2);
  addCollider(0,-64,75,1.2);

  /* ceiling + light rings over atrium */
  var ceil=box(148,0.6,126,matCeil,0,23.8,0,G,false);ceil.receiveShadow=false;
  [16,11,6].forEach(function(r,i){
    var ring=new THREE.Mesh(new THREE.TorusGeometry(r,0.22,8,64),
      new THREE.MeshBasicMaterial({color:0xffe9bb}));
    ring.rotation.x=Math.PI/2;ring.position.y=22.6-i*0.9;G.add(ring);
  });
  for(var b=0;b<7;b++)box(148,0.5,1.1,matBronze,0,23.3,-54+b*18,G,false);
  /* hanging banners */
  var bannerCols=["#8c2f39","#14424a","#b8862e","#2e5e4e"];
  for(var bn=0;bn<4;bn++){
    var ba=bn*Math.PI/2+Math.PI/4;
    var bc=document.createElement("canvas");bc.width=160;bc.height=512;
    var bg2=bc.getContext("2d");bg2.fillStyle=bannerCols[bn];bg2.fillRect(0,0,160,512);
    bg2.fillStyle="#fff6e0";bg2.textAlign="center";
    bg2.font="900 74px 'PingFang TC','Microsoft JhengHei',sans-serif";
    "台北101".split("").forEach(function(ch,ci){bg2.fillText(ch,80,110+ci*92);});
    var bTex=new THREE.CanvasTexture(bc);bTex.colorSpace=THREE.SRGBColorSpace;
    var banner=new THREE.Mesh(new THREE.PlaneGeometry(3.4,11),
      new THREE.MeshBasicMaterial({map:bTex,side:THREE.DoubleSide}));
    banner.position.set(Math.cos(ba)*24,16.5,Math.sin(ba)*17);
    banner.rotation.y=-ba+Math.PI/2;G.add(banner);
    cyl(0.05,0.05,2.4,matSteel,Math.cos(ba)*24,23.2,Math.sin(ba)*17,G,6).castShadow=false;
  }

  /* ---- balcony ring (2F) ---- */
  function balconySlab(w,d,x,z){
    var s=box(w,0.7,d,matMarble,x,7.65,z,G,false);s.receiveShadow=true;
    box(w,0.55,d,matWallBand,x,7.05,z,G,false); /* fascia/underside */
  }
  balconySlab(132,34,0,44);balconySlab(132,34,0,-44);
  balconySlab(34,54,55,0);balconySlab(34,54,-55,0);
  /* landing platforms at escalator tops */
  box(10,0.7,7,matMarble,0,7.65,23.5,G,false);
  box(9,0.7,7,matMarble,18.5,7.65,-23.5,G,false);
  /* ceiling light strips under balcony */
  var stripMat=new THREE.MeshBasicMaterial({color:0xffedb8});
  [[120,0.5,0,28.5],[120,0.5,0,-28.5],[0.5,54,39.5,0],[0.5,54,-39.5,0]].forEach(function(p){
    box(p[0],0.12,p[1],stripMat,p[2],6.72,p[3],G,false);
  });
  /* glass railing along atrium void (gap at escalator landings) */
  var railGlass=new THREE.MeshStandardMaterial({color:0xbfe0e2,roughness:0.12,metalness:0.2,
    transparent:true,opacity:0.32,side:THREE.DoubleSide});
  function railingRun(w,d,x,z){
    box(w,1.05,d,railGlass,x,8.55,z,G,false);
    box(w===0.18?0.3:w,0.14,d===0.18?0.3:d,matBronze,x,9.14,z,G,false);
  }
  railingRun(33,0.18,-21.5,27);railingRun(33,0.18,21.5,27);
  railingRun(52,0.18,-12,-27);railingRun(15,0.18,30.5,-27);
  railingRun(0.18,54,38,0);railingRun(0.18,54,-38,0);
  balconyColliders.push(
    {x:-21.5,z:27,hw:16.5,hd:0.5},{x:21.5,z:27,hw:16.5,hd:0.5},
    {x:-12,z:-27,hw:26,hd:0.5},{x:30.5,z:-27,hw:7.5,hd:0.5},
    {x:38,z:0,hw:0.5,hd:27},{x:-38,z:0,hw:0.5,hd:27},
    {x:0,z:20,hw:5,hd:0.5},{x:18.5,z:-20,hw:4.5,hd:0.5});

  /* columns around atrium */
  [[-38,-27],[38,-27],[-38,27],[38,27],[-38,0],[38,0],[0,-27],[-19,27],[19,-27]].forEach(function(p){
    cyl(0.85,0.95,23.6,matWallWarm,p[0],11.8,p[1],G,16).castShadow=false;
    cyl(1.05,1.05,0.5,matGold,p[0],8.25,p[1],G,16).castShadow=false;
    addCollider(p[0],p[1],1,1);
  });

  /* ---- shops: real tenant names per floor, each sells an item ---- */
  var prodMats=[0x8c2f39,0x14424a,0xb8862e,0x3a3f6e,0x2e5e4e,0xd84a6e,0xf2f2f2,0x2b2b30]
    .map(function(c){return new THREE.MeshStandardMaterial({color:c,roughness:0.55,metalness:0.15});});
  function shop(x,z,rotY,baseY,width,def){
    var g=new THREE.Group();g.position.set(x,baseY,z);g.rotation.y=rotY;G.add(g);
    var doorW=3.8,segW=(width-doorW)/2;
    /* facade segments leave a clear centre doorway into the shop */
    box(segW,7.4,0.7,matBronze,-(doorW/2+segW/2),3.7,-0.35,g,false);
    box(segW,7.4,0.7,matBronze,(doorW/2+segW/2),3.7,-0.35,g,false);
    box(doorW,2.6,0.7,matBronze,0,6.1,-0.35,g,false);
    /* walk-in interior: floor, back/side walls, display tables, counter */
    box(width,0.14,6.6,matMarble,0,0.07,-3.3,g,false);
    var backWall=box(width,7.4,0.5,matWallWarm,0,3.7,-6.45,g,false);
    box(0.5,7.4,6.6,matWallWarm,-(width/2-0.25),3.7,-3.3,g,false);
    box(0.5,7.4,6.6,matWallWarm,(width/2-0.25),3.7,-3.3,g,false);
    [-width/4,width/4].forEach(function(tx){
      box(2.7,0.95,1.25,matBronze,tx,0.48,-3.4,g,false);
      box(2.9,0.12,1.45,matMarble,tx,1.0,-3.4,g,false);
      for(var tp=0;tp<3;tp++)
        box(0.55,0.5,0.45,prodMats[(tp+1)%8],tx+(tp-1)*0.8,1.32,-3.4,g,false);
    });
    box(3.4,1.15,1.1,matBronze,-width/4,0.58,-5.55,g,false);   /* shop counter */
    box(3.6,0.14,1.3,matMarble,-width/4,1.22,-5.55,g,false);
    if(baseY===0){ /* colliders once; both floors share the footprint.
       Walls/furniture only — the doorway stays fully walkable. */
      var cs=Math.cos(rotY),sn=Math.sin(rotY);
      function col(lx,lz,hw,hd){
        var wx=x+lx*cs+lz*sn,wz=z-lx*sn+lz*cs;
        if(Math.abs(sn)>0.5)addCollider(wx,wz,hd,hw);
        else addCollider(wx,wz,hw,hd);
      }
      col(-(doorW/2+segW/2),0,segW/2,0.55);
      col((doorW/2+segW/2),0,segW/2,0.55);
      col(0,-6.45,width/2,0.45);
      col(-(width/2-0.25),-3.3,0.45,3.3);
      col((width/2-0.25),-3.3,0.45,3.3);
      col(-width/4,-3.4,1.5,0.8);
      col(width/4,-3.4,1.5,0.8);
      col(-width/4,-5.55,1.85,0.7);
    }
    var bd=backdropTex(backdropStyle(def));
    var glowMat=new THREE.MeshStandardMaterial({color:0x8a8a8a,map:bd,
      emissive:0xffffff,emissiveMap:bd,emissiveIntensity:0.55,roughness:0.4});
    interiorGlowMats.push(glowMat);
    /* stone pillars + header, like the mall's tall storefront bays */
    box(0.75,7.4,0.95,matWallBand,-(width/2-0.38),3.7,0.05,g,false);
    box(0.75,7.4,0.95,matWallBand,width/2-0.38,3.7,0.05,g,false);
    box(width,0.55,0.95,matWallBand,0,7.15,0.05,g,false);
    box(width,0.4,1.5,matBronze,0,0.2,0.35,g,false);
    /* open doorway frame (no door leaf, nothing blocks the entrance) */
    box(doorW+0.5,0.3,0.45,matBronze,0,4.85,0.2,g,false);
    box(0.2,4.8,0.45,matBronze,-doorW/2,2.4,0.2,g,false);
    box(0.2,4.8,0.45,matBronze,doorW/2,2.4,0.2,g,false);
    var winW=(width-1.8-doorW)/2;
    [-1,1].forEach(function(sd){
      var win=new THREE.Mesh(new THREE.PlaneGeometry(winW,4.4),glowMat);
      win.position.set(sd*(doorW/2+winW/2),2.5,0.06);g.add(win);
    });
    /* display silhouettes in the window */
    if(baseY===0){
      for(var d=0;d<2;d++){
        var dx=(d?-1:1)*(width/2-2.2);
        box(0.9,rr(1.2,2.1),0.5,prodMats[d%3],dx,1.15,0.3,g,false);
        var orb=new THREE.Mesh(new THREE.SphereGeometry(0.34,12,10),matGold);
        orb.position.set(dx,2.55,0.3);g.add(orb);
      }
    }
    /* ultra-realistic display: shelves of products + spot glow (toggled) */
    var disp=new THREE.Group();disp.visible=false;g.add(disp);ultraShopGroups.push(disp);
    [1.35,2.45,3.55].forEach(function(sy,si){
      box(width-3.2,0.1,0.62,matSteel,0,sy,-5.95,disp,false);
      for(var pi=0;pi<6;pi++){
        var px=-(width-4.4)/2+pi*(width-4.4)/5;
        var ph=0.55+((pi+si)%3)*0.28;
        if((pi+si)%3===2){
          var bottle=cyl(0.16,0.19,ph,prodMats[(pi+si*2)%8],px,sy+0.05+ph/2,-5.95,disp,10);
          bottle.castShadow=false;
        }else{
          box(0.62,ph,0.42,prodMats[(pi+si*3)%8],px,sy+0.05+ph/2,-5.95,disp,false);
        }
      }
    });
    [-width/4,width/4].forEach(function(lx){
      var spot=new THREE.Mesh(new THREE.SphereGeometry(0.13,10,8),
        new THREE.MeshBasicMaterial({color:0xfff2d0}));
      spot.position.set(lx,4.55,-3);disp.add(spot);
    });
    var sign=signPlane(def[0],width-1.2,1.35,def[4],def[5],
      def[1]+" · "+def[2]+"水豚台幣");
    sign.position.set(0,6.15,0.08);g.add(sign);
    /* glass sheen */
    var glassMat=new THREE.MeshStandardMaterial({color:0xcfe8ea,transparent:true,opacity:0.16,roughness:0.1,metalness:0.2});
    shopGlassMats.push(glassMat);
    [-1,1].forEach(function(sd){
      var glass=new THREE.Mesh(new THREE.PlaneGeometry(winW,4.4),glassMat);
      glass.position.set(sd*(doorW/2+winW/2),2.5,0.55);g.add(glass);
    });
  }
  SHOP_SPOTS_1F.forEach(function(sp,i){
    shop(sp.x,sp.z,sp.rot,0,sp.w,REAL_SHOPS["1F"][i]);});
  SHOP_SPOTS_2F.forEach(function(sp,i){
    shop(sp.x,sp.z,sp.rot,8,sp.w,REAL_SHOPS["2F"][i]);});
  /* island kiosks for the remaining real brands */
  var kioskDefs=REAL_SHOPS["1F"].slice(SHOP_SPOTS_1F.length)
    .concat(REAL_SHOPS["2F"].slice(SHOP_SPOTS_2F.length));
  SHOP_KIOSKS.forEach(function(k,i){
    var def=kioskDefs[i];if(!def)return;
    var g=new THREE.Group();g.position.set(k.x,k.y,k.z);g.rotation.y=k.rot;G.add(g);
    box(5.6,1.25,1.8,matBronze,0,0.62,0,g,false);
    box(6,0.16,2.1,matMarble,0,1.32,0,g,false);
    var bd=backdropTex(backdropStyle(def));
    var back=new THREE.Mesh(new THREE.PlaneGeometry(5.6,3.4),
      new THREE.MeshStandardMaterial({color:0x8a8a8a,map:bd,emissive:0xffffff,
        emissiveMap:bd,emissiveIntensity:0.55,roughness:0.4}));
    interiorGlowMats.push(back.material);
    back.position.set(0,2.9,-1.15);g.add(back);
    box(5.9,3.7,0.3,matBronze,0,2.9,-1.35,g,false);
    var ksign=signPlane(def[0],5.4,1.25,def[4],def[5],def[1]+" · "+def[2]+"水豚台幣");
    ksign.position.set(0,5.15,-1.1);g.add(ksign);
    cyl(0.05,0.05,1.6,matSteel,-2.5,4.4,-1.1,g,6).castShadow=false;
    cyl(0.05,0.05,1.6,matSteel,2.5,4.4,-1.1,g,6).castShadow=false;
    addCollider(k.x,k.z,3.1,1.6);
  });
  /* upper wall band above shops */
  box(148,8,1,matWallBand,0,19.6,-49.6,G,false);
  box(148,8,1,matWallBand,0,19.6,49.6,G,false);
  box(1,8,98,matWallBand,-60.6,19.6,0,G,false);
  box(1,8,98,matWallBand,60.6,19.6,0,G,false);
  /* per-shop facade/interior colliders are added in shop() with an open
     doorway; here only the back perimeter and east/west facade fillers
     between bays, so players cannot slip behind the shops. */
  addCollider(0,-56.2,62,0.8);
  addCollider(-35,56.2,26,0.8);addCollider(35,56.2,26,0.8);
  addCollider(-67.2,-29,0.8,20);addCollider(-67.2,29,0.8,20);
  addCollider(67.2,-29,0.8,20);addCollider(67.2,29,0.8,20);
  [-60,60].forEach(function(fx){
    addCollider(fx,-28,0.8,1.2);addCollider(fx,28,0.8,1.2);
    addCollider(fx,-10.5,0.8,2.6);addCollider(fx,10.5,0.8,2.6);
  });
  /* entrance corridor side walls (start behind shop interiors) */
  addCollider(-9,59.5,0.8,4.5);addCollider(9,59.5,0.8,4.5);
  addCollider(-67.5,-8.5,7.5,0.8);addCollider(-67.5,8.5,7.5,0.8);
  addCollider(67.5,-8.5,7.5,0.8);addCollider(67.5,8.5,7.5,0.8);
  box(0.6,9,9,matWallWarm,-9,4.5,59.5,G,false);box(0.6,9,9,matWallWarm,9,4.5,59.5,G,false);
  box(15,9,0.6,matWallWarm,-67.5,4.5,-8.5,G,false);box(15,9,0.6,matWallWarm,-67.5,4.5,8.5,G,false);
  box(15,9,0.6,matWallWarm,67.5,4.5,-8.5,G,false);box(15,9,0.6,matWallWarm,67.5,4.5,8.5,G,false);
  /* corridor welcome signs */
  var welcome=signPlane("台北101購物中心",13,2.6,"#14424a","#ffe9bb","TAIPEI 101 MALL");
  welcome.position.set(0,7.6,48.4);G.add(welcome);
  var welcome2=signPlane("觀景台電梯",11,2.4,"#8c2f39","#ffffff","OBSERVATORY 89F");
  welcome2.position.set(59.4,7.6,0);welcome2.rotation.y=Math.PI/2;G.add(welcome2);

  /* ---- escalators ---- */
  var stepTex=makeTex(64,64,function(g,w,h){
    g.fillStyle="#b4b9bf";g.fillRect(0,0,w,h);
    g.fillStyle="#7d8288";g.fillRect(0,0,w,10);
    g.fillStyle="#f2c94c";g.fillRect(0,10,w,4);
  },1,14);
  window.__stepTex=stepTex;
  function escalator(cx,dir){ /* dir 1: base south z44 -> top z26 ; -1 mirrored */
    var g=new THREE.Group();G.add(g);
    var ang=Math.atan2(8,18),len=Math.sqrt(18*18+8*8);
    [-2.3,2.3].forEach(function(off){
      var ramp=new THREE.Mesh(new THREE.BoxGeometry(4.2,0.5,len),
        new THREE.MeshStandardMaterial({map:stepTex,roughness:0.6,metalness:0.4}));
      ramp.position.set(cx+off,3.8,dir*35);
      ramp.rotation.x=dir>0?ang:-ang;
      g.add(ramp);
    });
    [-4.9,0,4.9].forEach(function(off){
      var side=box(0.35,1.5,len,railGlass,cx+off,4.6,dir*35,g,false);
      side.rotation.x=dir>0?ang:-ang;
      var rail=box(0.42,0.22,len,new THREE.MeshStandardMaterial({color:0x2b2b2b,roughness:0.5}),
        cx+off,5.45,dir*35,g,false);
      rail.rotation.x=dir>0?ang:-ang;
    });
    box(10.4,0.35,2.6,matSteel,cx,0.18,dir*45.2,G,false);
    box(10.4,0.35,2.6,matSteel,cx,8.05,dir*24.8,G,false);
    var upSign=signPlane("扶梯上二樓",5,1.2,"#14424a","#ffffff");
    upSign.position.set(cx,6.1,dir*46.6);
    if(dir<0)upSign.rotation.y=Math.PI;
    G.add(upSign);
    addCollider(cx-5.5,dir*35,0.6,9.5);addCollider(cx+5.5,dir*35,0.6,9.5);
  }
  escalator(0,1);
  escalator(18.5,-1);

  /* ---- atrium centre: golden capybara statue fountain ---- */
  var basin=cyl(6.4,7,1.1,matWallWarm,0,0.55,0,G,36);basin.castShadow=false;
  var water=cyl(5.8,5.8,0.22,new THREE.MeshStandardMaterial({color:0x3f9db8,roughness:0.12,
    metalness:0.3,transparent:true,opacity:0.9}),0,1.05,0,G,36);water.castShadow=false;
  cyl(1.7,2.1,1.6,matBronze,0,1.6,0,G,20).castShadow=false;
  var statue=new THREE.Group();statue.position.set(0,2.4,0);statue.rotation.y=0.6;G.add(statue);
  var sBody=new THREE.Mesh(new THREE.SphereGeometry(1.15,20,16),matGold);
  sBody.scale.set(1.3,0.95,0.9);sBody.position.y=1.05;statue.add(sBody);
  var sHead=new THREE.Mesh(new THREE.SphereGeometry(0.72,18,14),matGold);
  sHead.scale.set(1.15,0.95,0.9);sHead.position.set(1.45,1.55,0);statue.add(sHead);
  box(0.7,0.55,0.66,matGold,2.1,1.35,0,statue,false);
  [[0.8,0.55],[0.8,-0.55],[-0.85,0.55],[-0.85,-0.55]].forEach(function(p){
    cyl(0.24,0.28,0.9,matGold,p[0],0.45,p[1],statue,10).castShadow=false;
  });
  var sOrange=new THREE.Mesh(new THREE.SphereGeometry(0.36,14,12),
    new THREE.MeshStandardMaterial({color:0xf28c28,roughness:0.6}));
  sOrange.position.set(1.35,2.45,0);statue.add(sOrange);
  addCollider(0,0,7.2,7.2);
  /* kiosks + benches + potted trees */
  [[-24,-15],[24,-15],[-24,15],[24,15]].forEach(function(p,i){
    box(5,2.6,3.4,matBronze,p[0],1.3,p[1],G,false);
    var kSign=signPlane(["服務台","退稅櫃台","寄物櫃","會員中心"][i],4.4,1.1,"#2b2b30","#ffe9bb");
    kSign.position.set(p[0],3.25,p[1]+(p[1]>0?-1.75:1.75));
    if(p[1]>0)kSign.rotation.y=Math.PI;
    G.add(kSign);
    box(5.6,0.25,4,matWallBand,p[0],2.85,p[1],G,false);
    addCollider(p[0],p[1],2.8,2);
  });
  [[-15,0],[15,0],[0,-17],[0,17]].forEach(function(p){
    box(4.2,0.55,1.2,new THREE.MeshStandardMaterial({color:0x8a6a48,roughness:0.85}),
      p[0],0.5,p[1],G,false);
    addCollider(p[0],p[1],2.2,0.8);
  });
  [[-33,-21],[33,-21],[-33,21],[33,21],[-14,-21],[14,21]].forEach(function(p){
    cyl(0.85,1.0,1.1,matBronze,p[0],0.55,p[1],G,14).castShadow=false;
    cyl(0.14,0.2,1.8,matTrunk,p[0],1.9,p[1],G,8).castShadow=false;
    var crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.55,1),matLeaf2);
    crown.position.set(p[0],3.7,p[1]);G.add(crown);
    addCollider(p[0],p[1],1.1,1.1);
  });

  /* ---- elevator lobby (east) ---- */
  [[-11.5],[11.5]].forEach(function(zc){
    box(18,15,13,matWallWarm,63,7.5,zc[0],G,false);
  });
  addCollider(63,-11.5,9.5,7);addCollider(63,11.5,9.5,7);
  var doorSteel=new THREE.MeshStandardMaterial({color:0xaebbc0,roughness:0.28,metalness:0.7});
  [-11.5,11.5].forEach(function(zc){
    [-3.4,3.4].forEach(function(off){
      box(0.4,4.6,2.9,doorSteel,53.8,2.3,zc+off,G,false);
      box(0.44,4.6,0.14,matBronze,53.8,2.3,zc+off,G,false);
      var lampDot=new THREE.Mesh(new THREE.SphereGeometry(0.17,10,8),
        new THREE.MeshBasicMaterial({color:0xffd98a}));
      lampDot.position.set(53.5,5.15,zc+off);G.add(lampDot);
    });
  });
  var elevSign=signPlane("觀景台電梯",10,2.2,"#14424a","#ffe9bb","89F OBSERVATORY");
  elevSign.position.set(53.6,6.6,0);elevSign.rotation.y=-Math.PI/2;G.add(elevSign);
  /* ticket counter */
  box(2.2,1.3,11,matBronze,47,0.65,13.5,G,false);
  box(2.6,0.18,11.6,matMarble,47,1.38,13.5,G,false);
  var ticketSign=signPlane("觀景台售票處",8.6,1.9,"#8c2f39","#ffffff","TICKETS · 89F");
  ticketSign.position.set(47,4.4,13.5);ticketSign.rotation.y=-Math.PI/2;G.add(ticketSign);
  cyl(0.07,0.07,3.4,matSteel,47,3.1,9.6,G,8).castShadow=false;
  cyl(0.07,0.07,3.4,matSteel,47,3.1,17.4,G,8).castShadow=false;
  addCollider(47,13.5,1.5,5.8);
  /* queue poles */
  for(var qp=0;qp<4;qp++){
    cyl(0.09,0.09,1.0,matSteel,42.5,0.5,8+qp*3.6,G,8).castShadow=false;
    var orb2=new THREE.Mesh(new THREE.SphereGeometry(0.16,10,8),matGold);
    orb2.position.set(42.5,1.05,8+qp*3.6);G.add(orb2);
  }
  /* directory totem near south entrance */
  box(1.7,3.6,0.5,matBronze,12.5,1.8,43,G,false);
  var dirSign=signPlane("樓層指南",1.55,0.95,"#14424a","#ffffff","1F 中庭 · 2F 迴廊 · 89F");
  dirSign.position.set(12.5,3.0,42.72);G.add(dirSign);
  addCollider(12.5,43,1,0.6);

  /* ---- office lobby (west) ---- */
  box(2.4,1.25,12,matMarble,-47,0.62,0,G,false);
  box(2.8,0.16,12.6,matBronze,-47,1.32,0,G,false);
  box(15,7.6,0.6,matWallBand,-50,3.8,-9.2,G,false);
  var logoSign=signPlane("TAIPEI 101",11,2.6,"#1e2a24","#e8d9a8","台北101辦公大樓");
  logoSign.position.set(-50,5.4,-8.85);G.add(logoSign);
  addCollider(-50,-9.2,7.5,0.6);
  addCollider(-47,0,1.6,6.3);
  /* optical gates + visitor pass kiosks (office tower lobby) */
  for(var og=0;og<5;og++){
    box(2.6,1.1,0.55,matSteel,-42,0.55,-7.5+og*3.6,G,false);
    var ogLamp=new THREE.Mesh(new THREE.SphereGeometry(0.13,10,8),
      new THREE.MeshBasicMaterial({color:0x3fd97e}));
    ogLamp.position.set(-43.2,1.22,-7.5+og*3.6);G.add(ogLamp);
  }
  var ogSign=signPlane("光學閘門",7,1.7,"#23282e","#ffffff","訪客發卡 · VISITOR PASS");
  ogSign.position.set(-42,3.6,0);ogSign.rotation.y=Math.PI/2;G.add(ogSign);
  addCollider(-42,0,1.6,8.6);
  [[-52,-13],[-52,13]].forEach(function(p){
    box(4.6,1.0,1.9,new THREE.MeshStandardMaterial({color:0x3a4a52,roughness:0.9}),
      p[0],0.55,p[1],G,false);
    box(4.6,1.1,0.5,new THREE.MeshStandardMaterial({color:0x3a4a52,roughness:0.9}),
      p[0],1.2,p[1]+(p[1]>0?0.85:-0.85),G,false);
    addCollider(p[0],p[1],2.5,1.2);
  });
  /* mini 101 model on pedestal */
  cyl(1.5,1.7,1.1,matBronze,-42,0.55,-13,G,18).castShadow=false;
  for(var ms=0;ms<8;ms++){
    var miniSeg=new THREE.Mesh(loftGeo(0.52,0.62,0.72,0.16),mat101);
    miniSeg.position.set(-42,1.35+ms*0.78,-13);G.add(miniSeg);
  }
  cyl(0.03,0.16,1.5,matSteel,-42,8.3,-13,G,8).castShadow=false;
  addCollider(-42,-13,1.8,1.8);

  /* food-court tables north strip */
  [[-30,-38],[-18,-38],[30,-38],[42,-38],[-30,38],[30,38]].forEach(function(p){
    cyl(1.15,1.15,0.14,matMarble,p[0],0.95,p[1],G,18).castShadow=false;
    cyl(0.12,0.12,0.9,matSteel,p[0],0.45,p[1],G,8).castShadow=false;
    addCollider(p[0],p[1],1.3,1.3);
  });
})();

/* ---- 89F damper display + direction signs ---- */
(function buildObsExtras(){
  var g=new THREE.Group();g.position.set(11.5,OBS_Y,-11.5);g.rotation.y=-Math.PI/4;scene.add(g);
  cyl(1.5,1.8,1.0,matBronze,0,0.5,0,g,20).castShadow=false;
  var ball=new THREE.Mesh(new THREE.SphereGeometry(1.25,24,18),
    new THREE.MeshStandardMaterial({color:0xd9a441,roughness:0.3,metalness:0.55}));
  ball.position.y=2.45;g.add(ball);
  for(var i=0;i<4;i++){
    var cable=cyl(0.03,0.03,2.6,matSteel,Math.cos(i*Math.PI/2+0.78)*0.95,4.4,
      Math.sin(i*Math.PI/2+0.78)*0.95,g,6);
    cable.rotation.z=Math.cos(i*Math.PI/2+0.78)*0.4;
    cable.rotation.x=-Math.sin(i*Math.PI/2+0.78)*0.4;cable.castShadow=false;
  }
  var plaque=signPlane("風阻尼器展示",3.6,1.5,"#14424a","#ffe9bb","660公噸 · 87-92F");
  plaque.position.set(0,1.15,1.95);g.add(plaque);
  /* 89F real counters: souvenir shop, kafeD, Milksha */
  var souvSign=signPlane("TAIPEI 101禮品店",6.4,1.7,"#8c2f39","#ffffff","101模型紀念品 · 45水豚台幣");
  souvSign.position.set(12.4,OBS_Y+2.9,12.4);souvSign.rotation.y=-Math.PI*0.75;scene.add(souvSign);
  [[-14,-14,"kafeD 咖啡滴","手沖咖啡 · 40水豚台幣","#4a3220"],
   [-14,14,"迷客夏 MILKSHA","珍珠奶茶 · 35水豚台幣","#2e5e3a"]].forEach(function(c){
    var ctr=box(8,1.25,2.2,new THREE.MeshStandardMaterial({color:0x7a5c3e,roughness:0.7}),
      c[0],OBS_Y+0.62,c[1],scene,false);
    ctr.rotation.y=Math.atan2(c[0],c[1])+Math.PI/2;
    var sg=signPlane(c[2],6.4,1.7,c[4],"#ffffff",c[3]);
    sg.position.set(c[0]*0.885,OBS_Y+2.9,c[1]*0.885);
    sg.rotation.y=Math.atan2(-c[0],-c[1]);scene.add(sg);
    for(var cup=0;cup<4;cup++){
      var cm=cyl(0.22,0.17,0.55,new THREE.MeshStandardMaterial({color:0xf6efdd,roughness:0.6}),
        c[0]+(cup-1.5)*1.1,OBS_Y+1.55,c[1]+(cup-1.5)*1.1*(c[1]>0?-1:1),scene,10);
      cm.castShadow=false;
    }
  });
  var obsShopCtr=box(7,1.25,2.2,new THREE.MeshStandardMaterial({color:0x7a5c3e,roughness:0.7}),
    18.5,OBS_Y+0.62,-7,scene,false);
  obsShopCtr.rotation.y=Math.PI/2;
  var obsShopSign=signPlane("觀景台商店",5.6,1.6,"#14424a","#ffe9bb","101明信片 · 20水豚台幣");
  obsShopSign.position.set(16.8,OBS_Y+2.9,-7);obsShopSign.rotation.y=-Math.PI/2;scene.add(obsShopSign);
  var dirs=[["北 · 基隆河",0,-24.6,0],["東 · 南港山系",24.6,0,-Math.PI/2],
            ["南 · 象山",0,24.6,Math.PI],["西 · 市中心",-24.6,0,Math.PI/2]];
  dirs.forEach(function(d){
    var s=signPlane(d[0],5.2,1.25,"#10222c","#ffe9bb");
    s.position.set(d[1],OBS_Y+2.6,d[2]);s.rotation.y=d[3];scene.add(s);
  });
})();

/* ---- distant city density + road light trails (seen from 89F) ---- */
var roadGlowMat=new THREE.MeshBasicMaterial({color:0xffc978,transparent:true,opacity:0});
(function buildFarCity(){
  var dummy=new THREE.Object3D();
  var spots=[];
  for(var i=0;i<900;i++){
    var a=rand()*TAU,d=rr(900,1750);
    var x=Math.cos(a)*d,z=Math.sin(a)*d;
    if(Math.abs(z+980)<170&&Math.abs(x)<1500)continue; /* river */
    spots.push([x,z,rr(26,58),rr(18,95)*(d<1150?1.25:0.8)]);
  }
  var unitBox=new THREE.BoxGeometry(1,1,1);unitBox.translate(0,0.5,0);
  for(var m=0;m<4;m++){
    var list=spots.filter(function(_,idx){return idx%4===m;});
    var inst=new THREE.InstancedMesh(unitBox,cityMats[m],list.length);
    list.forEach(function(p,idx){
      dummy.position.set(p[0],0,p[1]);dummy.scale.set(p[2],p[3],p[2]);
      dummy.rotation.set(0,rand()*0.6,0);dummy.updateMatrix();
      inst.setMatrixAt(idx,dummy.matrix);
    });
    farGroup.add(inst);
  }
  /* glowing road ribbons for night view from the observatory */
  function ribbon(x,z,w,d){
    var m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),roadGlowMat);
    m.rotation.x=-Math.PI/2;m.position.set(x,0.32,z);farGroup.add(m);
  }
  ribbon(0,172,1900,3.2);ribbon(0,-172,1900,3.2);
  ribbon(172,0,3.2,1900);ribbon(-172,0,3.2,1900);
  ribbon(0,372,1900,2.6);ribbon(0,-372,1900,2.6);
  ribbon(372,0,2.6,1900);ribbon(-372,0,2.6,1900);
  ribbon(0,572,1900,2.2);ribbon(0,-572,1900,2.2);
  ribbon(572,0,2.2,1900);ribbon(-572,0,2.2,1900);
  /* streetlight dots along main roads */
  var dotSpots=[];
  for(var t=-820;t<=820;t+=46){
    dotSpots.push([t,150],[t,194],[t,-150],[150,t],[194,t],[-150,t]);
  }
  var dots=new THREE.InstancedMesh(new THREE.SphereGeometry(0.85,8,6),
    new THREE.MeshBasicMaterial({color:0xffd9a0,transparent:true,opacity:0}),dotSpots.length);
  dotSpots.forEach(function(p,idx){
    dummy.position.set(p[0],7.6,p[1]);dummy.scale.set(1,1,1);dummy.rotation.set(0,0,0);
    dummy.updateMatrix();dots.setMatrixAt(idx,dummy.matrix);
  });
  farGroup.add(dots);
  window.__streetDots=dots;
})();

/* ================= dynamic floors: load on enter, dispose on leave ================= */
var PARK_Y=-8,OFFICE_Y=198;
var detailGroups=[];
var dynamicColliders=[],dynamicInteract=[];
var currentFloorId=null;
function clearDynamic(){
  dynamicGroup.traverse(function(o){
    if(o.geometry)o.geometry.dispose();
    if(o.material&&o.material.userData&&o.material.userData.own){
      if(o.material.map)o.material.map.dispose();
      o.material.dispose();
    }
  });
  while(dynamicGroup.children.length)dynamicGroup.remove(dynamicGroup.children[0]);
  dynamicColliders=[];dynamicInteract=[];detailGroups=[];
}
function ownMat(m){m.userData.own=true;return m;}
function dynSign(text,w,h,bg,fg,sub){
  var s=signPlane(text,w,h,bg,fg,sub);s.material=ownMat(s.material);return s;
}
function instanced(geo,mat,spots,place,parent){
  var inst=new THREE.InstancedMesh(geo,mat,spots.length);
  var dummy=new THREE.Object3D();
  spots.forEach(function(p,i){place(dummy,p,i);dummy.updateMatrix();inst.setMatrixAt(i,dummy.matrix);});
  parent.add(inst);return inst;
}

function buildParkingFloor(level){
  var G=dynamicGroup,Y=-4.2*level;
  var rnd=mulberry(level*7919+13);
  var concrete=ownMat(new THREE.MeshLambertMaterial({color:0x8f9296}));
  var concreteDark=ownMat(new THREE.MeshLambertMaterial({color:0x64686c}));
  var floor=new THREE.Mesh(new THREE.PlaneGeometry(118,90),
    ownMat(new THREE.MeshLambertMaterial({color:0x7c8085})));
  floor.rotation.x=-Math.PI/2;floor.position.y=Y+0.05;floor.receiveShadow=true;G.add(floor);
  box(118,0.6,90,concreteDark,0,Y+5.4,0,G,false);
  box(118,5.4,1,concrete,0,Y+2.7,-45,G,false);
  box(118,5.4,1,concrete,0,Y+2.7,45,G,false);
  box(1,5.4,90,concrete,-59,Y+2.7,0,G,false);
  box(1,5.4,90,concrete,59,Y+2.7,0,G,false);
  var stripeCols=[0xf2c94c,0x3fbfa9,0xff8c42,0x5a8cff,0xc86ee0];
  var stripeMat=ownMat(new THREE.MeshBasicMaterial({color:stripeCols[level-1]}));
  box(118,0.5,0.15,stripeMat,0,Y+1.1,-44.4,G,false);
  box(118,0.5,0.15,stripeMat,0,Y+1.1,44.4,G,false);
  [[-40,-44.3,0],[40,-44.3,0],[-40,44.3,Math.PI],[40,44.3,Math.PI]].forEach(function(p){
    var s=dynSign("B"+level+" 停車場",9,2.2,"#14424a","#ffffff","TAIPEI 101 PARKING");
    s.position.set(p[0],Y+3.9,p[1]);s.rotation.y=p[2];G.add(s);
  });
  var lightSpots=[];
  for(var lx=-48;lx<=48;lx+=12)for(var lz=-36;lz<=36;lz+=12)lightSpots.push([lx,lz]);
  instanced(new THREE.BoxGeometry(3.4,0.12,0.7),
    ownMat(new THREE.MeshBasicMaterial({color:0xfff3d0})),lightSpots,
    function(d,p){d.position.set(p[0],Y+5.05,p[1]);d.rotation.set(0,0,0);d.scale.set(1,1,1);},G);
  var colSpots=[];
  for(var cx=-48;cx<=48;cx+=16)for(var cz=-30;cz<=30;cz+=20){
    if(Math.abs(cx)<10)continue; /* keep central aisle clear */
    colSpots.push([cx,cz]);dynamicColliders.push({x:cx,z:cz,hw:0.85,hd:0.85});
  }
  instanced(new THREE.BoxGeometry(1.1,5.4,1.1),
    ownMat(new THREE.MeshLambertMaterial({color:0xd8d2c2,emissive:0x6e6250,emissiveIntensity:0.35})),
    colSpots,function(d,p){d.position.set(p[0],Y+2.7,p[1]);d.rotation.set(0,0,0);d.scale.set(1,1,1);},G);
  var rows=[{z:-39,dir:1},{z:-14,dir:1},{z:-8,dir:-1},{z:17,dir:1},{z:23,dir:-1},{z:39,dir:-1}];
  var lineSpots=[];
  rows.forEach(function(r){for(var x=-52;x<=52;x+=5.2)lineSpots.push([x,r.z]);});
  instanced(new THREE.BoxGeometry(0.16,0.03,5.6),
    ownMat(new THREE.MeshBasicMaterial({color:0xf5f2e4})),lineSpots,
    function(d,p){d.position.set(p[0],Y+0.1,p[1]);d.rotation.set(0,0,0);d.scale.set(1,1,1);},G);
  var arrowTex=(function(){
    var c=document.createElement("canvas");c.width=c.height=128;var g=c.getContext("2d");
    g.fillStyle="rgba(245,242,228,.92)";
    g.beginPath();g.moveTo(64,8);g.lineTo(112,66);g.lineTo(80,66);g.lineTo(80,120);
    g.lineTo(48,120);g.lineTo(48,66);g.lineTo(16,66);g.closePath();g.fill();
    return new THREE.CanvasTexture(c);
  })();
  var arrowMat=ownMat(new THREE.MeshBasicMaterial({map:arrowTex,transparent:true,depthWrite:false}));
  [[-30,-25,Math.PI/2],[10,-25,Math.PI/2],[40,-25,Math.PI/2],
   [-40,6,-Math.PI/2],[0,6,-Math.PI/2],[36,6,-Math.PI/2],
   [-24,33,Math.PI/2],[24,33,Math.PI/2]].forEach(function(p){
    var a=new THREE.Mesh(new THREE.PlaneGeometry(3.4,3.4),arrowMat);
    a.rotation.x=-Math.PI/2;a.rotation.z=p[2];a.position.set(p[0],Y+0.12,p[1]);G.add(a);
  });
  var density=0.45+level*0.07,carSpots=[];
  rows.forEach(function(r){
    for(var x=-49.4;x<=50;x+=5.2){
      if(rnd()>density)continue;
      if(Math.abs(x)<9&&r.z<-8)continue;
      carSpots.push([x+(rnd()-0.5)*0.6,r.z, r.dir>0?0:Math.PI]);
      dynamicColliders.push({x:x,z:r.z,hw:1.25,hd:2.55});
    }
  });
  var palette=[0xd84a4a,0x3f6fd8,0xf2f2f2,0x2b2f36,0xc0c6cc,0x7ac7b8,0xf2c94c,0x8a5aa8];
  var bodyInst=instanced(new THREE.BoxGeometry(2.1,0.85,4.7),
    ownMat(new THREE.MeshLambertMaterial({color:0xffffff})),carSpots,
    function(d,p){d.position.set(p[0],Y+0.72,p[1]);d.rotation.set(0,p[2],0);d.scale.set(1,1,1);},G);
  carSpots.forEach(function(p,i){
    bodyInst.setColorAt(i,new THREE.Color(palette[Math.floor(rnd()*palette.length)]));
  });
  instanced(new THREE.BoxGeometry(1.85,0.75,2.4),
    ownMat(new THREE.MeshLambertMaterial({color:0x22303a})),carSpots,
    function(d,p){d.position.set(p[0],Y+1.48,p[1]);d.rotation.set(0,p[2],0);d.scale.set(1,1,1);},G);
  instanced(new THREE.BoxGeometry(2.16,0.42,4.76),
    ownMat(new THREE.MeshLambertMaterial({color:0x1c1e20})),carSpots,
    function(d,p){d.position.set(p[0],Y+0.28,p[1]);d.rotation.set(0,p[2],0);d.scale.set(1,1,1);},G);
  box(18,5.4,7,matWallWarm,0,Y+2.7,-41,G,false);
  dynamicColliders.push({x:0,z:-41,hw:9.4,hd:3.9});
  var doorSteel=ownMat(new THREE.MeshLambertMaterial({color:0xaebbc0}));
  [-4.2,4.2].forEach(function(off){
    box(2.9,3.6,0.35,doorSteel,off,Y+1.8,-37.4,G,false);
    box(0.14,3.6,0.4,matBronze,off,Y+1.8,-37.4,G,false);
  });
  var lobbySign=dynSign("電梯廳",7.5,1.9,"#14424a","#ffe9bb","B"+level+" · 往購物中心 · 辦公室 · 89F");
  lobbySign.position.set(0,Y+4.45,-37.35);G.add(lobbySign);
  box(1.5,2.1,0.9,matBronze,11.5,Y+1.05,-36.5,G,false);
  var paySign=dynSign("繳費機",1.7,0.85,"#2b2b30","#7ae0c8","PAY");
  paySign.position.set(11.5,Y+1.75,-36.02);G.add(paySign);
  dynamicColliders.push({x:11.5,z:-36.5,hw:1,hd:0.8});
  var ramp=box(16,0.5,9,concreteDark,50,Y+2.2,33,G,false);ramp.rotation.z=-0.32;
  var rampSign=dynSign(level===2?"出口 EXIT":"往B"+(level-1)+" 出口",6,1.6,"#2e5e3a","#ffffff");
  rampSign.position.set(52,Y+4.6,33);rampSign.rotation.y=-Math.PI/2;G.add(rampSign);
  dynamicColliders.push({x:52,z:33,hw:7,hd:5});
  var detail=new THREE.Group();G.add(detail);detailGroups.push(detail);
  for(var ci=0;ci<8;ci++){
    var cone=new THREE.Mesh(new THREE.ConeGeometry(0.34,0.85,12),
      ownMat(new THREE.MeshLambertMaterial({color:0xe8722a})));
    cone.position.set(-36+ci*4.4,Y+0.45,11.5);detail.add(cone);
  }
  return {y:Y,bounds:{x:57,z:43},spawn:[0,31,0,0.02],
    loc:"B"+level+"地下停車場",sub:"近實景重建 · 進入才載入此層"};
}

/* Office tenants from public sources (KPMG official address, Wikipedia
   floor directory, news reports). Floors not listed are representative. */
var OFFICE_TENANTS={
 9:"臺灣證券交易所",10:"臺灣證券交易所",11:"臺灣證券交易所",12:"臺灣證券交易所",
 13:"酷澎 Coupang",15:"臺灣證券交易所",
 35:"便利設施（便利商店/星巴克）",36:"台北101國際會議中心",
 37:"The Executive Centre 德事商務中心",47:"麥肯錫 McKinsey",
 49:"The Executive Centre 德事商務中心",53:"台灣拜耳 Bayer",54:"台灣拜耳 Bayer",
 57:"The Executive Centre 德事商務中心",59:"台北金融大樓股份有限公司",
 60:"空中大廳 Sky Lobby",68:"KPMG 安侯建業",73:"Google 台灣",
 16:"兆豐銀行總行部室",40:"兆豐銀行總行部室",41:"兆豐銀行總行部室",84:"風雲會（多功能活動場地）"
};
if(window.__approvedTenants){for(var _af in window.__approvedTenants){if(!OFFICE_TENANTS[_af])OFFICE_TENANTS[_af]=window.__approvedTenants[_af];}}
var REP_OFFICE_TYPES=["金融辦公室","科技辦公室","顧問辦公室","律師事務所"];
var MECH_FLOORS={34:1,42:1,50:1,58:1,66:1,74:1,82:1};

function buildOfficeFloor(floor){
  var G=dynamicGroup,Y=20+floor*4.1;
  var rnd=mulberry(floor*104729+7);
  var half=25+((floor-9)%8)*0.35;
  var warm=floor%3===0;
  var carpetTex=makeTex(256,256,function(g,w,h){
    g.fillStyle=["#4a5a66","#5a4a52","#44584e"][floor%3];g.fillRect(0,0,w,h);
    for(var i=0;i<5200;i++){
      g.fillStyle="rgba(255,255,255,"+(rand()*0.09)+")";
      g.fillRect(rand()*w,rand()*h,2,2);}
    g.strokeStyle="rgba(0,0,0,.30)";g.lineWidth=2;
    for(var t=0;t<=4;t++){g.beginPath();g.moveTo(t*64,0);g.lineTo(t*64,h);g.stroke();
      g.beginPath();g.moveTo(0,t*64);g.lineTo(w,t*64);g.stroke();}
    g.strokeStyle="rgba(255,217,138,.20)";g.lineWidth=3;
    g.strokeRect(10,10,w-20,h-20);
  },14,14);
  var carpetMat=ownMat(new THREE.MeshLambertMaterial({map:carpetTex}));
  var floorPlate=box(half*2,0.5,half*2,carpetMat,0,Y-0.25,0,G,false);
  floorPlate.receiveShadow=true;
  box(half*2,0.5,half*2,matCeil,0,Y+5.6,0,G,false);
  var panelSpots=[];
  for(var px=-20;px<=20;px+=8)for(var pz=-20;pz<=20;pz+=8)panelSpots.push([px,pz]);
  instanced(new THREE.BoxGeometry(3.6,0.1,1.4),
    ownMat(new THREE.MeshBasicMaterial({color:warm?0xffe6c0:0xeaf2ff})),panelSpots,
    function(d,p){d.position.set(p[0],Y+5.3,p[1]);d.rotation.set(0,0,0);d.scale.set(1,1,1);},G);
  var mullionSpots=[];
  for(var m=-half;m<=half;m+=4.33){
    mullionSpots.push([m,-half-0.6]);mullionSpots.push([m,half+0.6]);
    mullionSpots.push([-half-0.6,m]);mullionSpots.push([half+0.6,m]);
  }
  instanced(new THREE.BoxGeometry(0.28,5.6,0.28),mat101Dark,mullionSpots,
    function(d,p){d.position.set(p[0],Y+2.8,p[1]);d.rotation.set(0,0,0);d.scale.set(1,1,1);},G);
  [0.25,5.35].forEach(function(h){
    box(half*2+1.2,0.3,0.3,mat101Dark,0,Y+h,-half-0.6,G,false);
    box(half*2+1.2,0.3,0.3,mat101Dark,0,Y+h,half+0.6,G,false);
    box(0.3,0.3,half*2+1.2,mat101Dark,-half-0.6,Y+h,0,G,false);
    box(0.3,0.3,half*2+1.2,mat101Dark,half+0.6,Y+h,0,G,false);
  });
  var stoneTex=makeTex(256,256,function(g,w,h){
    g.fillStyle="#d9cdb2";g.fillRect(0,0,w,h);
    for(var i=0;i<90;i++){
      g.strokeStyle="rgba(150,132,100,"+(0.12+rand()*0.2)+")";g.lineWidth=1;
      g.beginPath();var sx=rand()*w,sy=rand()*h;g.moveTo(sx,sy);
      g.lineTo(sx+rr(-70,70),sy+rr(-20,20));g.stroke();}
    g.strokeStyle="rgba(110,96,72,.65)";g.lineWidth=3;
    for(var t=0;t<=2;t++){g.beginPath();g.moveTo(t*128,0);g.lineTo(t*128,h);g.stroke();
      g.beginPath();g.moveTo(0,t*128);g.lineTo(w,t*128);g.stroke();}
  },3,1);
  box(15,5.6,15,ownMat(new THREE.MeshLambertMaterial({map:stoneTex})),0,Y+2.8,-8,G,false);
  dynamicColliders.push({x:0,z:-8,hw:7.9,hd:7.9});
  /* optical security gates in front of the elevator core */
  for(var gt2=0;gt2<4;gt2++){
    box(0.55,1.1,2.6,matSteel,-4.8+gt2*3.2,Y+0.55,1.8,G,false);
    var gl2=new THREE.Mesh(new THREE.SphereGeometry(0.13,10,8),
      new THREE.MeshBasicMaterial({color:0x3fd97e}));
    gl2.position.set(-4.8+gt2*3.2,Y+1.22,0.7);G.add(gl2);
  }
  var gateSign2=dynSign("光學閘門",5.5,1.3,"#23282e","#ffffff","訪客請至接待櫃台");
  gateSign2.position.set(0,Y+2.6,0.4);G.add(gateSign2);
  var doorSteel=ownMat(new THREE.MeshLambertMaterial({color:0xaebbc0}));
  [-3.8,3.8].forEach(function(off){
    box(2.9,3.8,0.35,doorSteel,off,Y+1.9,-0.35,G,false);
    box(0.14,3.8,0.4,matBronze,off,Y+1.9,-0.35,G,false);
  });
  var tenant=OFFICE_TENANTS[floor]||(window.__approvedTenants&&window.__approvedTenants[floor]);
  var coreSign=dynSign(tenant||"辦公室（租戶未公開）",11,2.1,"#14424a","#ffe9bb",
    tenant?(floor+"F · 公開租戶資料 · 近實景重建")
      :(floor+"F · 租戶未公開，知道真實名稱歡迎貢獻"));
  coreSign.position.set(0,Y+4.7,-0.3);G.add(coreSign);
  box(6.5,1.15,1.6,matMarble,0,Y+0.58,4.5,G,false);
  dynamicColliders.push({x:0,z:4.5,hw:3.5,hd:1.1});
  var variant=floor%4,deskSpots=[];
  var clusters=[[-19,-19],[-19,-11],[-19,12],[-19,20],[19,-19],[19,-11],[19,12],[19,20],
    [-11,19],[11,19],[-11,-20],[11,-20]];
  if(variant===1)clusters=clusters.filter(function(_,i){return i%3!==2;});
  if(variant===2)clusters=clusters.map(function(c){return [c[1]*0.9,c[0]*0.9];});
  clusters.forEach(function(base){
    var n=variant===3?6:4;
    for(var d=0;d<n;d++){
      if(rnd()<0.12)continue;
      deskSpots.push([base[0]+(d%2)*3.4-1.7,base[1]+Math.floor(d/2)*2.6-1.3,
        base[0]<0?Math.PI/2:-Math.PI/2]);
    }
  });
  var deskMat=ownMat(new THREE.MeshLambertMaterial({color:warm?0xd9cdb2:0xc8d2d8}));
  var chairMat=ownMat(new THREE.MeshLambertMaterial({color:[0x2e4a5e,0x5e2e3a,0x2e5e46][floor%3]}));
  function placeDesk(d,p,y,fx,fz){d.rotation.set(0,p[2],0);d.scale.set(1,1,1);
    d.position.set(p[0]+fx,y,p[1]+fz);}
  instanced(new THREE.BoxGeometry(2.9,0.14,1.5),deskMat,deskSpots,
    function(d,p){placeDesk(d,p,Y+1.02,0,0);},G);
  instanced(new THREE.BoxGeometry(2.6,0.95,0.16),
    ownMat(new THREE.MeshLambertMaterial({color:0x6e7276})),deskSpots,
    function(d,p){placeDesk(d,p,Y+0.5,-Math.sin(p[2])*0.55,-Math.cos(p[2])*0.55);},G);
  instanced(new THREE.BoxGeometry(0.95,0.16,0.95),chairMat,deskSpots,
    function(d,p){placeDesk(d,p,Y+0.62,Math.sin(p[2])*1.35,Math.cos(p[2])*1.35);},G);
  instanced(new THREE.BoxGeometry(0.95,1.15,0.16),chairMat,deskSpots,
    function(d,p){placeDesk(d,p,Y+1.25,Math.sin(p[2])*1.85,Math.cos(p[2])*1.85);},G);
  var monitors=instanced(new THREE.BoxGeometry(1.25,0.8,0.08),
    ownMat(new THREE.MeshBasicMaterial({color:0xffffff})),deskSpots,
    function(d,p){placeDesk(d,p,Y+1.62,-Math.sin(p[2])*0.35,-Math.cos(p[2])*0.35);},G);
  var screenCols=[0x9fd4ff,0xbfe8c8,0xffe2b0,0xd8c8ff,0xa8ecf0];
  deskSpots.forEach(function(p,i){
    monitors.setColorAt(i,new THREE.Color(screenCols[Math.floor(rnd()*screenCols.length)]));
    dynamicColliders.push({x:p[0],z:p[1],hw:1.7,hd:1.7});
  });
  var partGlass=ownMat(new THREE.MeshLambertMaterial({color:0xbfe0e2,transparent:true,opacity:0.3,
    side:THREE.DoubleSide}));
  var parts=variant===2?[[0,-14.5,34,0.18],[0,14.5,34,0.18]]:
    [[-14.5,0,0.18,34],[14.5,0,0.18,34],[0,15.5,20,0.18]];
  parts.forEach(function(p){
    box(p[2],3.4,p[3],partGlass,p[0],Y+1.7,p[1],G,false);
    dynamicColliders.push({x:p[0],z:p[1],hw:p[2]/2+0.4,hd:p[3]/2+0.4});
  });
  var mrPos=variant%2?[19,19]:[-19,19];
  var mr=new THREE.Group();mr.position.set(mrPos[0],Y,mrPos[1]);G.add(mr);
  box(13,3.6,0.18,partGlass,0,1.8,-6.5,mr,false);
  box(0.18,3.6,13,partGlass,mrPos[0]>0?-6.5:6.5,1.8,0,mr,false);
  box(7.5,0.18,3,matBronze,0,1.05,0,mr,false);
  box(7,0.95,2.5,matWallWarm,0,0.5,0,mr,false);
  for(var mc=0;mc<6;mc++)
    box(0.95,0.16,0.95,chairMat,-3+mc*1.25,0.62,mc%2?2.3:-2.3,mr,false);
  var board=dynSign("會議室",4.6,1.6,"#f2f6f4","#14424a","MEETING · 近實景重建");
  board.position.set(0,2.5,6.35);board.rotation.y=Math.PI;mr.add(board);
  dynamicColliders.push({x:mrPos[0],z:mrPos[1],hw:4.2,hd:2.2},
    {x:mrPos[0],z:mrPos[1]-6.5,hw:6.8,hd:0.5});
  wcDoorSign(G,-11,Y,-1.2,Math.PI/2);
  addWcDoor("dyn:"+floor,-8.6,-1.2);
  box(1.1,1.5,0.9,matSteel,11,Y+0.75,-1,G,false);
  addFacility("dyn:"+floor,11,0.8,"飲水機","喝水","喝了一口冰水，舒服");
  makeCapyNPC(G,0,Y,6.4,-Math.PI/2,0x14424a,"接待人員",null);
  makeCapyNPC(G,6.4,Y,1.8,-Math.PI/2,0x24406e,"保全",0x1c2c4e);
  var offArea="dyn:"+floor;
  SEATS=SEATS.filter(function(st){return st.area!==offArea;});
  registerTable("off"+floor+"-meet",offArea,mrPos[0],mrPos[1],Y+1.16,G,
    [[-2.6,0],[-0.9,0.5],[0.9,-0.5],[2.6,0],[0,0.7],[0,-0.7]]);
  for(var ms2=0;ms2<6;ms2++)
    addSeat(offArea,mrPos[0]-3+ms2*1.25,mrPos[1]+(ms2%2?2.3:-2.3),Y,ms2%2?0:Math.PI);
  /* lounge coffee table + chairs near reception */
  box(2.6,0.14,1.4,matMarble,-12,Y+0.62,9,G,false);
  box(2.2,0.55,1.1,matBronze,-12,Y+0.3,9,G,false);
  registerTable("off"+floor+"-lounge",offArea,-12,9,Y+0.7,G);
  makeChair(G,-12,Y,6.9,0,0x3a4a5e);
  makeChair(G,-12,Y,11.1,Math.PI,0x3a4a5e);
  addSeat(offArea,-12,6.9,Y,Math.PI);
  addSeat(offArea,-12,11.1,Y,0);
  dynamicColliders.push({x:-12,z:9,hw:1.6,hd:1});
  var detail=new THREE.Group();G.add(detail);detailGroups.push(detail);
  [[-24,-24],[24,-24],[-24,24],[-10,8],[10,8]].forEach(function(p){
    cyl(0.7,0.85,0.95,matBronze,p[0],Y+0.48,p[1],detail,12).castShadow=false;
    var crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.25,1),matLeaf2);
    crown.position.set(p[0],Y+2.1,p[1]);detail.add(crown);
  });
  box(5,1.0,1.9,ownMat(new THREE.MeshLambertMaterial({color:0x7a4a52})),
    -19,Y+0.55,2,detail,false);
  /* roller blinds at the window line (pretty / ultra) */
  var blindMat=ownMat(new THREE.MeshLambertMaterial({color:0xe8e2d2,transparent:true,opacity:0.85}));
  for(var bl=-half+4;bl<half-2;bl+=8){
    box(6.8,1.7,0.08,blindMat,bl,Y+4.5,-half-0.35,detail,false);
    box(6.8,1.7,0.08,blindMat,bl,Y+4.5,half+0.35,detail,false);
    box(0.08,1.7,6.8,blindMat,-half-0.35,Y+4.5,bl,detail,false);
    box(0.08,1.7,6.8,blindMat,half+0.35,Y+4.5,bl,detail,false);
  }
  var wallArt=dynSign(tenant||"辦公室（租戶未公開）",9,2,"#10222c","#ffd98a",
    tenant?(floor+"F · 台北101辦公大樓"):"租戶未公開，歡迎貢獻真實名稱");
  wallArt.position.set(-half-0.3,Y+3.1,0);wallArt.rotation.y=Math.PI/2;G.add(wallArt);
  return {y:Y,bounds:{x:half-0.6,z:half-0.6},spawn:[8,8,-0.85,-0.02],core:[0,2],
    loc:floor+"F "+(tenant||"辦公室（租戶未公開）"),
    sub:tenant?"公開租戶資料 · 室內為近實景重建":"租戶未公開 · 歡迎貢獻真實名稱"};
}

function buildMallFloor(floor){ /* floor 0 = B1 food, 3..5 mall, 85/86 restaurant */
  var isFood=floor===0,isRest=floor>=85;
  var Y=isFood?-4.2:(isRest?20+floor*4.1:(floor-1)*8);
  var half=isRest?26:34,G=dynamicGroup;
  var rnd=mulberry(floor*31337+5);
  var floorMat=ownMat(new THREE.MeshLambertMaterial({color:isFood?0xd8c8a8:0xe6dcc8}));
  var plate=box(half*2,0.5,half*2,floorMat,0,Y-0.25,0,G,false);plate.receiveShadow=true;
  box(half*2,0.5,half*2,matCeil,0,Y+5.6,0,G,false);
  var panelSpots=[];
  for(var px=-24;px<=24;px+=8)for(var pz=-24;pz<=24;pz+=8)panelSpots.push([px,pz]);
  instanced(new THREE.BoxGeometry(3.6,0.1,1.4),
    ownMat(new THREE.MeshBasicMaterial({color:0xfff0d0})),panelSpots,
    function(d,p){d.position.set(p[0],Y+5.3,p[1]);d.rotation.set(0,0,0);d.scale.set(1,1,1);},G);
  var mullionSpots=[];
  for(var m=-half;m<=half;m+=4.33){
    mullionSpots.push([m,-half-0.6]);mullionSpots.push([m,half+0.6]);
    mullionSpots.push([-half-0.6,m]);mullionSpots.push([half+0.6,m]);
  }
  instanced(new THREE.BoxGeometry(0.28,5.6,0.28),mat101Dark,mullionSpots,
    function(d,p){d.position.set(p[0],Y+2.8,p[1]);d.rotation.set(0,0,0);d.scale.set(1,1,1);},G);
  box(15,5.6,13,matWallWarm,0,Y+2.8,-half+7,G,false);
  dynamicColliders.push({x:0,z:-half+7,hw:7.9,hd:6.9});
  var doorSteel=ownMat(new THREE.MeshLambertMaterial({color:0xaebbc0}));
  [-3.8,3.8].forEach(function(off){
    box(2.9,3.8,0.35,doorSteel,off,Y+1.9,-half+13.7,G,false);
  });
  if(!isRest){ /* enclosed mall floors: warm perimeter walls, no outside view */
    box(half*2,5.6,0.8,matWallWarm,0,Y+2.8,-half,G,false);
    box(half*2,5.6,0.8,matWallWarm,0,Y+2.8,half,G,false);
    box(0.8,5.6,half*2,matWallWarm,-half,Y+2.8,0,G,false);
    box(0.8,5.6,half*2,matWallWarm,half,Y+2.8,0,G,false);
  }
  var label=isFood?"B1 美食街 · 伴手禮":(isRest?floor+"F 景觀餐廳":floor+"F 購物中心");
  var coreSign=dynSign(label,10,2.2,isFood?"#8c2f39":"#14424a","#ffe9bb","近實景重建 · 進入才載入此層");
  coreSign.position.set(0,Y+4.7,-half+13.8);G.add(coreSign);
  var defs=REAL_SHOPS[isFood?"B1":floor+"F"];
  function mallSpots(count){
    var out=[],i;
    function row(n,z,facing,step){
      for(i=0;i<n;i++)out.push({x:(i-(n-1)/2)*step,z:z,facing:facing});}
    function col(n,x,facing,step){
      for(i=0;i<n;i++)out.push({x:x,z:(i-(n-1)/2)*step,facing:facing});}
    if(count>=30){row(10,-21,0,6.6);row(10,21,Math.PI,6.6);
      col(7,-30,Math.PI/2,6.4);col(7,30,-Math.PI/2,6.4);}
    else if(count>=18){row(7,-20,0,9.4);row(7,20,Math.PI,9.4);
      col(4,-29,Math.PI/2,9);col(4,29,-Math.PI/2,9);}
    else if(count>=10){row(4,-19,0,15);row(4,19,Math.PI,15);
      col(2,-28,Math.PI/2,16);col(2,28,-Math.PI/2,16);}
    else if(count>=5){row(3,-18,0,17);row(3,18,Math.PI,17);}
    else{out=[{x:-20,z:-16,facing:0},{x:20,z:-16,facing:0},
      {x:-20,z:16,facing:Math.PI},{x:20,z:16,facing:Math.PI}];}
    return out.slice(0,count);
  }
  var spots=mallSpots(defs.length);
  var cw=defs.length>=30?5.9:(defs.length>=18?8.6:11);
  var detail=new THREE.Group();G.add(detail);detailGroups.push(detail);
  spots.forEach(function(p,i){
    var def=defs[i],facing=p.facing;
    var g=new THREE.Group();g.position.set(p.x,Y,p.z);g.rotation.y=facing;G.add(g);
    box(cw,3.2,1.2,ownMat(new THREE.MeshLambertMaterial({color:0x9a7a52,emissive:0x4a3820,emissiveIntensity:0.5})),0,1.6,-1.4,g,false);
    box(cw,0.25,2.2,matMarble,0,1.25,-0.4,g,false);
    var bd2=backdropTex(backdropStyle(def));
    var glow=ownMat(new THREE.MeshLambertMaterial({color:0x9a9a9a,map:bd2,
      emissive:0xffffff,emissiveMap:bd2,emissiveIntensity:0.6}));
    interiorGlowMats.push(glow);
    var win=new THREE.Mesh(new THREE.PlaneGeometry(cw-1.4,2.6),glow);
    win.position.set(0,3.15,-3.45);g.add(win);
    var sign=dynSign(def[0],cw-0.6,1.55,def[4],def[5],
      def[1]+" · "+def[2]+"水豚台幣");
    sign.position.set(0,4.65,-3.35);g.add(sign);
    [-cw/4,cw/4].forEach(function(px){
      cyl(0.03,0.03,1.1,matSteel,px,5.15,-0.4,g,6).castShadow=false;
      var shade=cyl(0.16,0.42,0.4,matBronze,px,4.5,-0.4,g,12);shade.castShadow=false;
      var bulb=new THREE.Mesh(new THREE.SphereGeometry(0.15,10,8),
        new THREE.MeshBasicMaterial({color:0xffe9bb}));
      bulb.position.set(px,4.32,-0.4);g.add(bulb);
    });
    if(cw>=8){
      var menu=dynSign(def[1],3.6,1.5,"#fff6e0","#5e3420","招牌 · "+def[2]+"水豚台幣");
      menu.position.set(cw/2-1.4,3.1,-3.3);g.add(menu);
    }
    var caseGlass=ownMat(new THREE.MeshLambertMaterial({color:0xbfe0e2,transparent:true,opacity:0.3}));
    box(cw-2.2,0.95,1.5,caseGlass,0,1.9,-0.4,g,false);
    box(cw-2,0.12,1.7,matBronze,0,2.42,-0.4,g,false);
    for(var it=0;it<3;it++){
      var item=new THREE.Mesh(new THREE.SphereGeometry(0.4,12,10),
        ownMat(new THREE.MeshLambertMaterial({color:[0xf28c28,0xd84a4a,0x7ac7b8][it]})));
      item.position.set((it-1)*(cw/3.4),1.85,-0.4);g.add(item);
    }
    var dg=new THREE.Group();dg.position.copy(g.position);dg.rotation.y=facing;
    detail.add(dg);
    for(var pi=0;pi<4;pi++){
      var px=(pi-1.5)*(cw/4.6);
      if(def[3]==="food"){
        var plate=cyl(0.5,0.42,0.1,matWhite,px,1.45,-0.4,dg,14);plate.castShadow=false;
        var food=new THREE.Mesh(new THREE.SphereGeometry(0.33,12,10),
          ownMat(new THREE.MeshLambertMaterial({color:[0xf2c94c,0xd84a4a,0x7ac74f,0xf28c28][pi]})));
        food.scale.y=0.62;food.position.set(px,1.66,-0.4);dg.add(food);
      }else{
        box(0.8,0.95,0.48,ownMat(new THREE.MeshLambertMaterial(
          {color:[0x8c2f39,0x14424a,0xb8862e,0x3a3f6e][pi]})),
          px,1.88,-0.4,dg,false);
      }
    }
    if(Math.abs(Math.sin(facing))>0.5)
      dynamicColliders.push({x:p.x,z:p.z,hw:2.4,hd:cw/2+0.3});
    else dynamicColliders.push({x:p.x,z:p.z,hw:cw/2+0.3,hd:2.4});
    var ix=p.x+Math.sin(facing)*3.4,iz=p.z+Math.cos(facing)*3.4;
    dynamicInteract.push({x:ix,z:iz,shop:def[0],name:def[1],price:def[2],kind:def[3]});
  });
  /* seating tables */
  var tableSpots=[];
  for(var tx=-18;tx<=18;tx+=9)for(var tz=-8;tz<=8;tz+=8){
    if(Math.abs(tx)<6&&tz<0)continue;
    tableSpots.push([tx+ (rnd()-0.5)*2,tz]);
    dynamicColliders.push({x:tx,z:tz,hw:1.4,hd:1.4});
  }
  instanced(new THREE.CylinderGeometry(1.15,1.15,0.14,16),matMarble,tableSpots,
    function(d,p){d.position.set(p[0],Y+0.95,p[1]);d.rotation.set(0,0,0);d.scale.set(1,1,1);},G);
  instanced(new THREE.CylinderGeometry(0.12,0.12,0.9,8),matSteel,tableSpots,
    function(d,p){d.position.set(p[0],Y+0.45,p[1]);d.rotation.set(0,0,0);d.scale.set(1,1,1);},G);
  /* restroom door + drinking fountain near the core */
  wcDoorSign(G,-20,Y,-half+14.2,0);
  addWcDoor("dyn:"+(isFood?"B1":floor),-20,-half+17);
  box(1.1,1.5,0.9,matSteel,-13,Y+0.75,-half+15,G,false);
  addFacility("dyn:"+(isFood?"B1":floor),-13,-half+16.8,"飲水機","喝水","喝了一口冰水，舒服");
  /* checkout counter with cashier + shop staff + cleaner */
  buildCheckoutCounter(G,18,Y,4,-Math.PI/2);
  makeCapyNPC(G,20.2,Y,4,Math.PI,0x8c2f39,"收銀員",0x8c2f39);
  addCheckout("dyn:"+(isFood?"B1":floor),15.6,4,
    (isFood?"B1美食區":floor+"F")+"收銀台");
  dynamicColliders.push({x:18,z:4,hw:1.4,hd:3.2});
  [spots[0],spots[Math.min(9,spots.length-1)]].forEach(function(p){
    if(!p)return;
    var lx=cw/2-1.3,lz=-2.75; /* behind the counter, clear of the walkway */
    var wx=p.x+lx*Math.cos(p.facing)+lz*Math.sin(p.facing);
    var wz=p.z-lx*Math.sin(p.facing)+lz*Math.cos(p.facing);
    makeCapyNPC(G,wx,Y,wz,p.facing-Math.PI/2,0x14424a,"店員",null);
  });
  makeCapyNPC(G,-14,Y,10,0.6,0x2e7a6e,"清潔人員",0x2e7a6e);
  /* interactive tables + chairs (state kept for the whole session) */
  var areaKey="dyn:"+(isFood?"B1":floor);
  SEATS=SEATS.filter(function(st){return st.area!==areaKey;});
  tableSpots.slice().sort(function(a,b){
    return Math.hypot(a[0]-6,a[1]-9.5)-Math.hypot(b[0]-6,b[1]-9.5);
  }).slice(0,6).forEach(function(p,i){
    registerTable("dyn"+(isFood?"B1":floor)+"-t"+i,areaKey,p[0],p[1],Y+1.02,G);
    makeChair(G,p[0],Y,p[1]-1.9,0,isRest?0x5e3a2a:0x2e5e4e);
    makeChair(G,p[0],Y,p[1]+1.9,Math.PI,isRest?0x5e3a2a:0x2e5e4e);
    addSeat(areaKey,p[0],p[1]-1.9,Y,Math.PI);
    addSeat(areaKey,p[0],p[1]+1.9,Y,0);
  });
  return {y:Y,bounds:{x:half-0.6,z:half-0.6},spawn:[6,9.5,Math.PI-0.23,0.08],core:[0,-half+16],
    loc:label,sub:"近實景重建 · 進入才載入此層"};
}


function buildGymFloor(){
  var G=dynamicGroup,Y=40,half=34;
  var floorMat=ownMat(new THREE.MeshLambertMaterial({color:0x3a4148}));
  var plate=box(half*2,0.5,half*2,floorMat,0,Y-0.25,0,G,false);plate.receiveShadow=true;
  box(half*2,0.5,half*2,matCeil,0,Y+5.6,0,G,false);
  box(half*2,5.6,0.8,matWallWarm,0,Y+2.8,-half,G,false);
  box(half*2,5.6,0.8,matWallWarm,0,Y+2.8,half,G,false);
  box(0.8,5.6,half*2,matWallWarm,-half,Y+2.8,0,G,false);
  box(0.8,5.6,half*2,matWallWarm,half,Y+2.8,0,G,false);
  var panelSpots=[];
  for(var px=-24;px<=24;px+=8)for(var pz=-24;pz<=24;pz+=8)panelSpots.push([px,pz]);
  instanced(new THREE.BoxGeometry(3.6,0.1,1.4),
    ownMat(new THREE.MeshBasicMaterial({color:0xeaf6ff})),panelSpots,
    function(d,p){d.position.set(p[0],Y+5.3,p[1]);d.rotation.set(0,0,0);d.scale.set(1,1,1);},G);
  var sign=dynSign("WORLD GYM ELITE",16,2.6,"#14181c","#f2c94c","台北101館 · 6F");
  sign.position.set(0,Y+4.4,-half+0.6);G.add(sign);
  /* mirror wall */
  var mirror=new THREE.Mesh(new THREE.PlaneGeometry(44,3.6),
    ownMat(new THREE.MeshLambertMaterial({color:0xbfe0ea,emissive:0x5a7a84,emissiveIntensity:0.5})));
  mirror.position.set(0,Y+2.4,-half+0.55);G.add(mirror);
  /* treadmills */
  for(var tm=0;tm<6;tm++){
    var tx=-22.5+tm*9;
    box(2.2,0.35,5.2,new THREE.MeshStandardMaterial({color:0x23282e,roughness:0.7}),
      tx,Y+0.35,-24,G,false);
    box(2.2,1.5,0.4,new THREE.MeshStandardMaterial({color:0x2c343c,roughness:0.5,metalness:0.4}),
      tx,Y+1.6,-26.4,G,false);
    var scr2=dynSign("跑步機",1.8,0.8,"#10222c","#7ae0c8");
    scr2.position.set(tx,Y+1.9,-26.15);G.add(scr2);
    dynamicColliders.push({x:tx,z:-24,hw:1.4,hd:2.9});
  }
  /* bikes + weight racks + mats */
  for(var bk=0;bk<5;bk++){
    var bx=-20+bk*10;
    cyl(0.75,0.75,0.22,matSteel,bx,Y+0.8,20,G,18).rotation.z=Math.PI/2;
    box(0.5,1.1,1.6,new THREE.MeshStandardMaterial({color:0xc1272d,roughness:0.6}),
      bx,Y+0.9,20,G,false);
    box(0.9,0.18,0.7,matSteel,bx,Y+1.65,19.4,G,false);
    dynamicColliders.push({x:bx,z:20,hw:1,hd:1.2});
  }
  for(var wr=0;wr<3;wr++){
    var wx=24, wz=-14+wr*13;
    box(1.2,2.2,7,matSteel,wx,Y+1.1,wz,G,false);
    for(var db=0;db<5;db++){
      var dumb=new THREE.Mesh(new THREE.SphereGeometry(0.34,12,10),
        new THREE.MeshStandardMaterial({color:0x23282e,roughness:0.6,metalness:0.4}));
      dumb.position.set(wx-0.9,Y+0.7+ (db%2)*0.9,wz-2.6+db*1.3);G.add(dumb);
    }
    dynamicColliders.push({x:wx,z:wz,hw:1.2,hd:3.8});
  }
  [[-14,2],[0,2],[14,2],[-7,10],[7,10]].forEach(function(p){
    box(4.4,0.12,2.2,new THREE.MeshStandardMaterial({color:[0x2e7a6e,0x8c4a5e,0x3a4a8c][Math.abs(p[0])%3],roughness:0.95}),
      p[0],Y+0.08,p[1],G,false);
  });
  /* protein counter + checkout + trainer + WC */
  buildCheckoutCounter(G,18,Y,10,-Math.PI/2);
  makeCapyNPC(G,20.2,Y,10,Math.PI,0x14181c,"收銀員",0xf2c94c);
  addCheckout("dyn:6",15.6,10,"6F收銀台");
  dynamicColliders.push({x:18,z:10,hw:1.4,hd:3.2});
  dynamicInteract.push({x:14.5,z:6,shop:"World Gym Elite",name:"蛋白飲",price:120,kind:"food"});
  var pSign=dynSign("蛋白飲吧",5,1.4,"#14181c","#f2c94c","蛋白飲 · 120水豚台幣");
  pSign.position.set(14.5,Y+3.4,4.6);G.add(pSign);
  makeCapyNPC(G,-8,Y,-8,0.6,0xf2c94c,"健身教練",0x14181c);
  wcDoorSign(G,-20,Y,-half+14.2,0);
  addWcDoor("dyn:6",-20,-half+17);
  var areaKey="dyn:6";
  SEATS=SEATS.filter(function(st){return st.area!==areaKey;});
  registerTable("gym-rest",areaKey,-16,12,Y+1.02,G);
  cyl(1.05,1.05,0.14,matMarble,-16,Y+0.95,12,G,18).castShadow=false;
  cyl(0.12,0.12,0.9,matSteel,-16,Y+0.45,12,G,8).castShadow=false;
  makeChair(G,-16,Y,10.1,0,0x3a4148);
  makeChair(G,-16,Y,13.9,Math.PI,0x3a4148);
  addSeat(areaKey,-16,10.1,Y,Math.PI);
  addSeat(areaKey,-16,13.9,Y,0);
  return {y:Y,bounds:{x:half-0.6,z:half-0.6},spawn:[6,14,Math.PI-0.3,0.05],core:[0,-half+16],
    loc:"6F World Gym Elite",sub:"健身房 · 近實景重建 · 進入才載入"};
}

/* ================= floor menu: every floor, loaded on enter ================= */
function enterFloor(id){
  sitting=null;checkUnpaidLeave();
  closePanels();startPlay();
  if(id==="1"){clearDynamic();currentFloorId=id;teleport(SPOTS[8]);return;}
  if(id==="2"){clearDynamic();currentFloorId=id;teleport(SPOTS[9]);return;}
  if(id==="89"||id==="88"){clearDynamic();currentFloorId="89";teleport(SPOTS[3]);return;}
  if(id==="87"){clearDynamic();currentFloorId=id;teleport(SPOTS[5]);return;}
  if(id==="91"){clearDynamic();currentFloorId=id;teleport(SPOTS[4]);return;}
  var fade=document.getElementById("fade");
  fade.classList.add("on");
  showToast("載入 "+id+" 樓…（只載入這一層）",2600);
  setTimeout(function(){
    clearDynamic();
    stopRobbery(true);
    var info=null,mode="dyn";
    if(id[0]==="B"&&id!=="B1"){info=buildParkingFloor(parseInt(id.slice(1),10));mode="parking";}
    else if(id==="B1")info=buildMallFloor(0);
    else{
      var f=parseInt(id,10);
      if(f>=85)info=buildMallFloor(f);
      else if(f===6)info=buildGymFloor();
      else if(f>=9)info=buildOfficeFloor(f);
      else info=buildMallFloor(f);
    }
    autoColliders(dynamicGroup,dynamicColliders,"auto-dyn");
    realismPass(dynamicGroup);
    detailGroups.forEach(function(g){g.visible=(quality!=="smooth"&&perfLevel<4);});
    player.mode=mode;player.level=0;
    player.x=info.spawn[0];player.z=info.spawn[1];
    player.yaw=info.spawn[2];player.pitch=info.spawn[3];
    player.floorY=info.y;player.bounds=info.bounds;player.corePos=info.core||[0,0];player.vy=0;
    player.groundY=info.y;player.y=info.y;
    currentFloorId=id;currentSpot="floor-"+id;lastZone="dyn";
    setLoc(info.loc,info.sub);
    zoneState="";updateZones(true);
    fade.classList.remove("on");
    showToast("到了 "+info.loc+"，離開後這一層會自動卸載");
    refreshFloorButtons();
  },90);
}
function refreshFloorButtons(){
  document.querySelectorAll(".floorBtn").forEach(function(b){
    b.classList.toggle("here",b.dataset.floor===currentFloorId);
  });
}
(function buildFloorMenu(){
  var host=document.getElementById("floorSections");
  function section(title,ids,labels){
    var h=document.createElement("div");h.className="floorSecTitle";h.textContent=title;
    host.appendChild(h);
    var grid=document.createElement("div");grid.className="floorGrid";
    ids.forEach(function(id,i){
      var b=document.createElement("button");
      b.className="floorBtn";b.dataset.floor=id;
      b.textContent=labels?labels[i]:id;
      b.addEventListener("click",function(){enterFloor(id);});
      grid.appendChild(b);
    });
    host.appendChild(grid);
  }
  section("地下停車場",["B5","B4","B3","B2"],["B5 停車","B4 停車","B3 停車","B2 停車"]);
  section("購物中心 / 美食",["B1","1","2","3","4","5","6"],
    ["B1 美食街","1F 大廳","2F 迴廊","3F 商場","4F 商場","5F 商場","6F World Gym"]);
  var officeIds=[];
  for(var f=9;f<=84;f++)officeIds.push(String(f));
  section("辦公室樓層（9–84F，有名的是真實租戶）",officeIds,
    officeIds.map(function(id){
      var t=OFFICE_TENANTS[parseInt(id,10)]||(window.__approvedTenants&&window.__approvedTenants[id]);
      return id+"F "+(t?(t.indexOf("The ")===0?t:t.split(" ")[0]):"辦公樓層");}));
  section("餐廳與觀景台",["85","86","87","88","89","91"],
    ["85F 餐廳","86F 餐廳","87F 阻尼球","88F 入口","89F 觀景台","91F 戶外"]);
})();

/* ================= human NPCs + crowd =================
   One shared low-poly human builder (forward = +X) for staff, security,
   Taiwan police and the crowd: real proportions, face, hair, neck,
   shoulders, arms/hands, legs/shoes. Geometries and materials are
   cached and shared; only transforms differ per person. */
var humanGeoCache={},humanMatCache={};
function hGeo(key,make){if(!humanGeoCache[key])humanGeoCache[key]=make();return humanGeoCache[key];}
function hMat(color,rough){
  var k=color+"_"+(rough||0.85);
  if(!humanMatCache[k])humanMatCache[k]=new THREE.MeshStandardMaterial(
    {color:color,roughness:rough||0.85,metalness:0.02});
  return humanMatCache[k];
}
function hMesh(geo,mat,x,y,z,parent){
  var m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);
  m.castShadow=true;m.receiveShadow=false;(parent||scene).add(m);return m;
}
var SKIN_TONES=[0xf2c9a4,0xe8b48f,0xd99e73,0xc68652,0xa66a42,0x8d5524];
var HAIR_COLORS=[0x1c1713,0x2e2119,0x4a3220,0x6e4a2a,0x8a8a8a,0x3a3a44];
var CLOTH_COLORS=[0xd84a4a,0x3f6fd8,0xf2c94c,0x4caf7d,0xf2f2f2,0x8a5aa8,0x2b2f36,
  0xe88bb0,0x2e7a6e,0xe67e22,0x5a7a9e,0x9e2b3a];
var PANTS_COLORS=[0x2b3a55,0x23282e,0x5a4a38,0x7a7a7a,0x3a4a3a,0x8a6a8a];
function makeHuman(o){
  o=o||{};
  /* normalize seed: negative seeds (place NPC areas at negative x/z)
     made every colour lookup undefined -> all-white mannequins */
  var seed=Math.abs(Math.round(o.seed||0))%9973;
  var skin=hMat(o.skin||SKIN_TONES[seed%SKIN_TONES.length],0.65);
  var hairM=hMat(o.hair||HAIR_COLORS[(seed*2+1)%HAIR_COLORS.length],0.9);
  var shirt=hMat(o.shirt||CLOTH_COLORS[seed%CLOTH_COLORS.length],0.85);
  var pants=hMat(o.pants||PANTS_COLORS[(seed*3)%PANTS_COLORS.length],0.9);
  var shoeM=hMat(o.shoes||0x2b2b30,0.6);
  var g=new THREE.Group();g.userData.human=true;
  var body=new THREE.Group();g.add(body);
  var sph=hGeo("sph",function(){return new THREE.SphereGeometry(1,14,11);});
  var cylG=hGeo("cyl",function(){return new THREE.CylinderGeometry(1,1,1,10);});
  var cylT=hGeo("cylT",function(){return new THREE.CylinderGeometry(1,0.78,1,12);});
  var boxG=hGeo("box",function(){return new THREE.BoxGeometry(1,1,1);});
  function part(geo,mat,sx,sy,sz,x,y,z,parent){
    var m=hMesh(geo,mat,x,y,z,parent||body);m.scale.set(sx,sy,sz);return m;
  }
  /* legs: hip -> thigh -> knee -> shin -> shoe (feet on y=0) */
  function leg(side){
    var hip=new THREE.Group();hip.position.set(0,0.92,side*0.105);body.add(hip);
    part(cylT,pants,0.095,0.45,0.095,0,-0.215,0,hip);        /* thigh, tapers to knee */
    var knee=new THREE.Group();knee.position.set(0,-0.44,0);hip.add(knee);
    part(cylT,o.skirt?skin:pants,0.07,0.41,0.07,0,-0.195,0,knee); /* shin/calf */
    var foot=new THREE.Group();foot.position.set(0,-0.415,0);knee.add(foot);
    part(boxG,shoeM,0.26,0.08,0.105,0.055,-0.022,0,foot);      /* shoe */
    part(boxG,hMat(0xf2f2f2,0.7),0.27,0.028,0.115,0.055,-0.064,0,foot); /* sole */
    return {hip:hip,knee:knee,foot:foot};
  }
  var legL=leg(1),legR=leg(-1);
  if(o.skirt)part(cylG,shirt,0.21,0.32,0.29,0,0.85,0);
  /* torso: chest + waist as flattened ellipsoids (not a barrel),
     sloped shoulders, pelvis, shirt hem over the waistband */
  part(sph,shirt,0.135,0.24,0.20,0,1.32,0);                  /* chest */
  part(cylT,shirt,0.125,0.34,0.175,0,1.08,0);                /* waist */
  part(sph,shirt,0.13,0.10,0.215,0,1.46,0);                  /* shoulder line */
  part(cylG,shirt,0.135,0.14,0.19,0,0.95,0);                 /* shirt hem */
  part(sph,pants,0.14,0.125,0.20,0,0.92,0);                  /* pelvis */
  if(o.belt||o.role==="police"||o.role==="security"){
    part(cylG,hMat(0x14181c,0.55),0.155,0.085,0.225,0,0.99,0);
    part(boxG,hMat(0xc9a227,0.4),0.04,0.07,0.1,0.145,0.99,0);
    part(boxG,hMat(0x23282e,0.6),0.1,0.16,0.09,0.02,0.91,0.23);
    part(boxG,hMat(0x23282e,0.6),0.1,0.16,0.09,0.02,0.91,-0.23);
  }
  if(o.apron){
    var ap=hMat(o.apron,0.9);
    part(boxG,ap,0.05,0.52,0.35,0.145,1.12,0);
    part(boxG,ap,0.05,0.1,0.38,0.145,1.4,0);
  }
  if(o.vest){
    var vm=hMat(o.vest,0.8);
    part(boxG,vm,0.05,0.5,0.4,0.145,1.22,0);
    part(boxG,vm,0.05,0.5,0.4,-0.145,1.22,0);
    if(o.reflective){
      var rm=hMat(0xd8e84a,0.4);
      part(boxG,rm,0.055,0.07,0.47,0.16,1.32,0);
      part(boxG,rm,0.055,0.07,0.47,0.16,1.1,0);
      part(boxG,rm,0.055,0.07,0.47,-0.16,1.32,0);
      part(boxG,rm,0.055,0.07,0.47,-0.16,1.1,0);
    }
  }
  /* name tag + buttons */
  part(boxG,hMat(0xffffff,0.5),0.03,0.07,0.11,0.155,1.38,0.11);
  part(sph,matGold,0.018,0.018,0.018,0.15,1.3,0);
  part(sph,matGold,0.018,0.018,0.018,0.15,1.18,0);
  if(o.radio){
    part(boxG,hMat(0x14181c,0.5),0.09,0.2,0.07,0.14,1.34,-0.24);
    var ant=part(cylG,hMat(0x14181c,0.5),0.012,0.34,0.012,0.14,1.6,-0.24);
    ant.castShadow=false;
  }
  if(o.backpack)part(boxG,hMat(CLOTH_COLORS[(seed+5)%CLOTH_COLORS.length],0.9),
    0.18,0.44,0.34,-0.24,1.22,0);
  /* arms: shoulder -> upper -> elbow -> forearm -> hand + fingers */
  function arm(side){
    var sh=new THREE.Group();sh.position.set(0,1.44,side*0.225);body.add(sh);
    part(sph,shirt,0.08,0.085,0.08,0,0,0,sh);
    part(cylT,o.shortSleeve?skin:shirt,0.066,0.30,0.066,0,-0.15,0,sh);
    var el=new THREE.Group();el.position.set(0,-0.30,0);sh.add(el);
    part(cylT,skin,0.052,0.27,0.052,0,-0.125,0,el);
    var hand=part(boxG,skin,0.1,0.145,0.038,0.012,-0.32,0,el);
    hand.rotation.z=0.1;
    for(var f=0;f<3;f++)
      part(boxG,skin,0.028,0.07,0.024,0.032,-0.425,(f-1)*0.036,el);
    part(boxG,skin,0.07,0.028,0.028,0.05,-0.34,side*0.042,el); /* thumb */
    sh.rotation.x=side*0.06;
    return {sh:sh,el:el};
  }
  var armL=arm(1),armR=arm(-1);
  if(o.bag){
    var bagM=hMat(o.bag===1?0xf2c94c:0xd84a6e,0.8);
    part(boxG,bagM,0.3,0.38,0.13,0.02,-0.62,0,armR.el);
    part(boxG,hMat(0xffffff,0.7),0.31,0.08,0.14,0.02,-0.46,0,armR.el);
  }
  if(o.cup)part(cylG,hMat(0xffffff,0.6),0.045,0.13,0.045,0.05,-0.42,0,armL.el);
  if(o.phone)part(boxG,hMat(0x14181c,0.4),0.03,0.16,0.09,0.08,-0.44,0,armL.el);
  /* neck + head: total ~1.75m, head ~0.24m = ~7.5 heads (real proportions) */
  part(cylG,skin,0.055,0.14,0.055,0,1.52,0);                 /* neck */
  part(sph,skin,0.09,0.06,0.13,0,1.47,0);                    /* trapezius */
  var headG=new THREE.Group();headG.position.set(0,1.545,0);
  headG.scale.set(0.82,0.82,0.82);body.add(headG);
  part(sph,skin,0.135,0.16,0.125,0,0.1,0,headG);              /* skull/face */
  part(sph,skin,0.09,0.07,0.1,0.045,-0.02,0,headG);          /* jaw/chin */
  [-1,1].forEach(function(s){
    part(sph,hMat(0x201812,0.35),0.018,0.024,0.018,0.125,0.13,s*0.052,headG); /* eye */
    part(boxG,hairM,0.02,0.018,0.055,0.13,0.185,s*0.055,headG);               /* brow */
    part(sph,skin,0.03,0.05,0.02,0,0.09,s*0.13,headG);                        /* ear */
  });
  var nose=part(cylG,skin,0.02,0.07,0.02,0.145,0.07,0,headG);
  nose.rotation.z=Math.PI/2.3;
  part(boxG,hMat(0xa85a5a,0.6),0.02,0.018,0.06,0.13,0.005,0,headG);          /* mouth */
  /* hair variants */
  var hs=o.hairStyle!==undefined?o.hairStyle:seed%5;
  if(o.cap){
    var capM=hMat(o.cap,0.8);
    part(sph,capM,0.145,0.1,0.14,-0.01,0.2,0,headG);
    part(boxG,hMat(0x14181c,0.55),0.17,0.025,0.17,0.15,0.17,0,headG);        /* brim */
    part(sph,matGold,0.03,0.03,0.03,0.12,0.24,0,headG);
  }else if(hs===0){ /* short */
    part(sph,hairM,0.142,0.13,0.135,-0.02,0.16,0,headG);
  }else if(hs===1){ /* long */
    part(sph,hairM,0.145,0.15,0.14,-0.025,0.15,0,headG);
    part(boxG,hairM,0.09,0.42,0.24,-0.12,-0.08,0,headG);
  }else if(hs===2){ /* bun */
    part(sph,hairM,0.142,0.13,0.135,-0.02,0.16,0,headG);
    part(sph,hairM,0.075,0.075,0.075,-0.13,0.26,0,headG);
  }else if(hs===3){ /* ponytail */
    part(sph,hairM,0.142,0.13,0.135,-0.02,0.16,0,headG);
    var tail=part(cylG,hairM,0.045,0.36,0.045,-0.17,0.02,0,headG);
    tail.rotation.z=0.25;
  }else{ /* buzz / bald-ish sides */
    part(sph,hairM,0.138,0.1,0.13,-0.03,0.19,0,headG);
  }
  if(o.label){
    [1,-1].forEach(function(s){
      var tag=signPlane(o.label,0.62,0.26,"rgba(10,18,28,0.92)","#ffffff");
      tag.material.transparent=true;
      tag.position.set(s*0.17,1.34,0);tag.rotation.y=s>0?Math.PI/2:-Math.PI/2;
      body.add(tag);
    });
    var label=signPlane(o.label,1.5,0.44,"rgba(10,24,32,0.88)","#ffe9bb");
    label.material.transparent=true;label.position.set(0,1.94,0);g.add(label);
    g.userData.label=label;
  }
  var sc=o.scale||(0.96+((seed*37)%10)*0.012);
  g.scale.set(sc,sc,sc);
  return {g:g,body:body,head:headG,armL:armL,armR:armR,legL:legL,legR:legR,
    phase:(seed*1.37)%TAU,role:o.role||"crowd",walkPhase:seed*2.1};
}
function animateHuman(p,mode,t,dt){
  var ph=p.phase;
  p.body.rotation.set(0,0,0);p.body.position.set(0,0,0);
  p.head.rotation.x=0;p.head.rotation.z=0;
  if(p.legL.foot){p.legL.foot.rotation.z=0;p.legR.foot.rotation.z=0;}
  var swing=0;
  if(mode==="walk"||mode==="run"){
    var run=mode==="run";
    p.walkPhase+=dt*(run?10.5:7.2);
    var wp=p.walkPhase,sn=Math.sin(wp);
    swing=sn*(run?0.72:0.5);
    p.legL.hip.rotation.z=swing;p.legR.hip.rotation.z=-swing;
    /* knees bend mainly while the leg swings through, near-straight in stance */
    p.legL.knee.rotation.z=-(0.06+Math.max(0,Math.sin(wp-1.9))*(run?1.25:0.75));
    p.legR.knee.rotation.z=-(0.06+Math.max(0,Math.sin(wp-1.9+Math.PI))*(run?1.25:0.75));
    /* ankles: heel-strike roll into toe-off */
    if(p.legL.foot){
      p.legL.foot.rotation.z=-0.32*Math.sin(wp+0.55)-swing*0.35;
      p.legR.foot.rotation.z=0.32*Math.sin(wp+0.55)+swing*0.35;
    }
    /* arms counter-swing with soft elbows, not rigid pendulums */
    p.armL.sh.rotation.z=-swing*0.72;p.armR.sh.rotation.z=swing*0.72;
    p.armL.el.rotation.z=(run?0.85:0.3)+Math.max(0,-swing)*(run?0.5:0.45);
    p.armR.el.rotation.z=(run?0.85:0.3)+Math.max(0,swing)*(run?0.5:0.45);
    /* pelvis sway + shoulder counter-rotation + two soft bobs per cycle */
    p.body.position.z=sn*(run?0.02:0.032);
    p.body.position.y=(run?0.045:0.022)-Math.cos(wp*2)*(run?0.04:0.018);
    p.body.rotation.x=sn*(run?0.03:0.05)+(p.turnLean||0);
    p.body.rotation.y=-sn*(run?0.1:0.13);
    p.body.rotation.z=run?-0.14:-0.035;
    p.head.rotation.y=sn*0.09+Math.sin(t*0.7+ph)*0.1;
    p.head.rotation.z=run?0.1:0.03;
  }else if(mode==="sit"){
    p.legL.hip.rotation.z=1.35;p.legR.hip.rotation.z=1.35;
    p.legL.knee.rotation.z=-1.3;p.legR.knee.rotation.z=-1.3;
    p.armL.sh.rotation.z=0.25;p.armR.sh.rotation.z=0.25;
    p.armL.el.rotation.z=0.7;p.armR.el.rotation.z=0.7+Math.sin(t*1.8+ph)*0.15;
    p.head.rotation.y=Math.sin(t*0.5+ph)*0.3;
  }else if(mode==="scan"){ /* cashier scanning */
    p.legL.hip.rotation.z=0.04;p.legR.hip.rotation.z=-0.04;
    p.legL.knee.rotation.z=-0.05;p.legR.knee.rotation.z=-0.05;
    p.armR.sh.rotation.z=0.55+Math.sin(t*3.1+ph)*0.22;
    p.armR.el.rotation.z=0.55+Math.cos(t*3.1+ph)*0.2;
    p.armL.sh.rotation.z=0.3;p.armL.el.rotation.z=0.8;
    p.head.rotation.y=Math.sin(t*0.9+ph)*0.18;
  }else if(mode==="photo"){
    p.legL.hip.rotation.z=0.05;p.legR.hip.rotation.z=-0.05;
    p.legL.knee.rotation.z=-0.04;p.legR.knee.rotation.z=-0.04;
    p.armL.sh.rotation.z=1.15;p.armR.sh.rotation.z=1.15;
    p.armL.el.rotation.z=0.25;p.armR.el.rotation.z=0.25;
    p.head.rotation.y=Math.sin(t*0.4+ph)*0.1;
  }else if(mode==="phone"){
    p.legL.hip.rotation.z=0.04;p.legR.hip.rotation.z=-0.04;
    p.legL.knee.rotation.z=-0.04;p.legR.knee.rotation.z=-0.04;
    p.armL.sh.rotation.z=0.5;p.armL.el.rotation.z=1.55;
    p.armR.sh.rotation.z=0.45;p.armR.el.rotation.z=1.6+Math.sin(t*2.2+ph)*0.08;
    p.head.rotation.z=0.32;p.head.rotation.y=Math.sin(t*0.8+ph)*0.08;
  }else if(mode==="eat"){
    p.legL.hip.rotation.z=0.04;p.legR.hip.rotation.z=-0.04;
    p.legL.knee.rotation.z=-0.04;p.legR.knee.rotation.z=-0.04;
    p.armL.sh.rotation.z=0.35;p.armL.el.rotation.z=1.9+Math.sin(t*1.6+ph)*0.35;
    p.armR.sh.rotation.z=0.2;p.armR.el.rotation.z=0.9;
    p.head.rotation.z=Math.sin(t*1.6+ph)*0.05;
    p.head.rotation.y=Math.sin(t*0.6+ph)*0.2;
  }else{ /* idle stand: slow weight shift, breathing, look-around with pauses */
    var shift=Math.sin(t*0.45+ph);
    p.legL.hip.rotation.z=0.045+shift*0.025;
    p.legR.hip.rotation.z=-0.045+shift*0.025;
    p.legL.knee.rotation.z=-0.05-Math.max(0,shift)*0.05;
    p.legR.knee.rotation.z=-0.05-Math.max(0,-shift)*0.05;
    p.body.position.z=shift*0.035;
    p.body.rotation.x=shift*0.035;
    p.body.rotation.y=Math.sin(t*0.3+ph)*0.06;
    p.armL.sh.rotation.z=Math.sin(t*1.4+ph)*0.05+0.02;
    p.armR.sh.rotation.z=Math.sin(t*1.4+ph+1.2)*0.05+0.02;
    p.armL.el.rotation.z=0.3+Math.sin(t*1.0+ph)*0.05;
    p.armR.el.rotation.z=0.3+Math.cos(t*1.0+ph)*0.05;
    p.body.position.y=Math.sin(t*1.6+ph)*0.007;
    var look=Math.sin(t*0.5+ph);
    p.head.rotation.y=look*look*look*0.45;
    p.head.rotation.z=Math.sin(t*0.8+ph)*0.03;
  }
}

/* ---- crowd: pooled people, only the player's current area is active ---- */
var crowdPool=[],crowdArea="",crowdTimer=0,mrtFlowT=6;
function crowdAreaKey(){
  if(player.mode==="ground"){
    if(Math.abs(player.x)<74&&Math.abs(player.z)<63)
      return player.level===1?"mall2":"mall1";
    return "plaza";
  }
  if(player.mode==="obs"||player.mode==="deck")return "obs";
  if(player.mode==="mrt")return "mrt";
  if(player.mode==="parking")return "parking";
  if(player.mode==="dyn"){
    var f=currentFloorId;
    if(f==="B1")return "b1";
    if(f==="85"||f==="86")return "rest";
    if(f==="6")return "gym";
    if(f==="3"||f==="4"||f==="5")return "mallDyn";
    return "office";
  }
  return "none";
}
function crowdCount(area){
  var base={plaza:16,mall1:16,mall2:12,b1:20,mallDyn:12,rest:8,gym:6,
    office:5,parking:3,obs:16,mrt:16,none:0}[area]||0;
  var q=(typeof quality!=="undefined")?quality:"smooth";
  var n=Math.round(base*(q==="ultra"?2:(q==="pretty"?1.5:1)));
  var night=(typeof timeIdx!=="undefined"&&TIMES[timeIdx]&&TIMES[timeIdx].id==="night");
  if((area==="plaza"||area==="obs")&&(night||(typeof fwActive!=="undefined"&&fwActive)))n+=6;
  if(typeof perfLevel!=="undefined"&&perfLevel>=2)n=Math.ceil(n/2);
  if(typeof isSoftwareGL!=="undefined"&&isSoftwareGL)n=Math.min(n,8);
  return Math.min(n,34);
}
function crowdLayout(area){
  var Y=player.floorY||0;
  var ring=[],stands=[];
  function R(pts,y){ring=pts.map(function(p){return [p[0],p[1],y];});}
  function S(x,z,y,rot,mode){stands.push({x:x,z:z,y:y,rot:rot,mode:mode});}
  if(area==="mall1"){
    R([[-30,-20],[0,-22],[30,-20],[42,-8],[42,12],[28,20],[8,22],[-12,22],[-30,18],[-42,8],[-42,-10]],0);
    S(-19.5,44,0,-Math.PI/2,"idle");S(19.5,-44,0,Math.PI/2,"idle");
    S(28.6,21.4,0,0,"idle");S(28.6,24,0,0,"idle");S(28.6,26.6,0,0,"idle");
    S(-6,47,0,Math.PI/2,"idle");S(6,47,0,Math.PI/2,"idle");
    S(44,-4,0,0,"idle");S(44,4,0,0,"idle");
    S(12,14,0,2.4,"photo");S(-14,12,0,-2.2,"photo");
    S(-15,0,-0.16,-Math.PI/2,"sit");S(15,0,-0.16,-Math.PI/2,"sit");
    S(24,17,0,-0.6,"eat");S(-24,-12,0,0.8,"eat");
  }else if(area==="mall2"){
    R([[-30,-34],[0,-36],[30,-34],[46,-16],[46,16],[30,34],[0,36],[-30,34],[-46,16],[-46,-16]],8);
    S(-21,44,8,-Math.PI/2,"idle");S(14,-44,8,Math.PI/2,"idle");
    S(28.6,30.4,8,0,"idle");S(28.6,33,8,0,"idle");S(28.6,35.6,8,0,"idle");
    S(-30,36.1,7.72,Math.PI,"sit");S(30,36.1,7.72,Math.PI,"sit");
    S(0,30,8,Math.PI/2,"photo");S(-38,-20,8,0.6,"eat");
  }else if(area==="plaza"){
    R([[95,-60],[130,-30],[135,40],[105,95],[40,120],[-40,115],[-105,80],[-125,0],[-100,-70],[-30,-105],[45,-100]],0);
    S(112,76,0,2.6,"photo");S(96,20,0,Math.PI,"photo");S(-60,128,0,0.4,"idle");
    S(88,-6,0,Math.PI,"idle");S(88,6,0,Math.PI,"idle");
    S(20,96,0,-2.6,"eat");S(-88,-40,0,0.9,"photo");
  }else if(area==="obs"){
    for(var a=0;a<10;a++){var th=a/10*TAU;
      ring.push([Math.cos(th)*17,Math.sin(th)*17,OBS_Y]);}
    S(20,6,OBS_Y,0.3,"photo");S(-6,20,OBS_Y,-1.2,"photo");
    S(19,-10,OBS_Y,-0.5,"idle");S(-19,-8,OBS_Y,2.7,"idle");
    S(10.2,10.2,OBS_Y,0.78,"idle");S(-14,5.1,OBS_Y-0.28,Math.PI/2,"sit");
    S(7.1,-17,OBS_Y-0.28,0,"sit");S(-12,-12,OBS_Y,2.2,"eat");
  }else if(area==="mrt"){
    R([[-45,133.5],[-15,132.5],[15,132.5],[42,133.5],[42,140.5],[15,141.5],[-15,141.5],[-45,140.5]],MRT_Y);
    [-32,-16,0,16,32].forEach(function(dx,i){
      S(dx-1.6,142.7,MRT_Y,-Math.PI/2,i%2?"phone":"idle");
      S(dx+1.6,142.7,MRT_Y,-Math.PI/2,i%2?"idle":"phone");
      S(dx-1.6,141.1,MRT_Y,-Math.PI/2,"idle");
    });
    S(-29.6,131,MRT_Y-0.07,-Math.PI/2,"sit");S(1.6,131,MRT_Y-0.07,-Math.PI/2,"sit");
    S(29.6,131,MRT_Y-0.07,-Math.PI/2,"phone");
    S(-50,136,MRT_Y,0,"idle");S(50,136,MRT_Y,Math.PI,"idle");
    S(-38,129.5,MRT_Y,-Math.PI/2,"phone");S(38,143.4,MRT_Y,-Math.PI/2,"photo");
  }else if(area==="parking"){
    R([[-24,-18],[0,-20],[24,-18],[26,4],[12,16],[-12,16],[-26,4]],Y);
    S(4,-26,Y,Math.PI/2,"idle");S(-8,10,Y,0.5,"idle");
  }else if(area==="office"){
    R([[-14,-8],[0,-10],[14,-8],[16,4],[8,12],[-8,12],[-16,4]],Y);
    S(-4,-14,Y,Math.PI/2,"idle");S(4,-14,Y,Math.PI/2,"idle");
    S(12,-12,Y,0.8,"eat");S(-12,8,Y,-0.5,"photo");
  }else{ /* b1 / mallDyn / rest / gym */
    R([[-20,-12],[0,-14],[20,-12],[24,0],[20,12],[0,14],[-20,12],[-24,0]],Y);
    S(12.8,1.4,Y,0,"idle");S(12.8,4,Y,0,"idle");S(12.8,6.6,Y,0,"idle");
    S(0,-16.5,Y,Math.PI/2,"idle");S(-9,-16.5,Y,Math.PI/2,"idle");
    S(9,8,Y,-0.7,"eat");S(-9,8,Y,0.7,"eat");S(-18,-6,Y,0,"photo");
    S(-4,-17,Y,Math.PI/2,"idle");S(4,-17,Y,Math.PI/2,"idle");
  }
  return {ring:ring,stands:stands};
}
function ensureCrowd(n){
  while(crowdPool.length<n){
    var i=crowdPool.length;
    var child=(i%9===4);
    var p=makeHuman({seed:i*3+1,role:"crowd",
      scale:child?0.62:(0.94+((i*29)%12)*0.014),
      skirt:(i%4===1),shortSleeve:(i%3===0),
      bag:(i%3===0)?(1+(i%2)):0,backpack:(i%5===2),
      cup:(i%6===3),phone:(i%7===5)});
    p.g.visible=false;scene.add(p.g);
    crowdPool.push({p:p,x:0,z:0,y:0,rot:0,idx:0,dir:1,speed:1.4,
      state:"walk",timer:0,tx:0,tz:0,queue:null,child:child});
  }
}
function layoutCrowd(area){
  var lay=crowdLayout(area),n=crowdCount(area);
  ensureCrowd(n);
  crowdPool.forEach(function(a,i){
    if(i>=n){a.p.g.visible=false;a.state="off";return;}
    a.p.g.visible=true;a.queue=null;a.timer=0;
    var pair=(i%8===2||i%8===3);
    a.dir=pair?1:((i%3===0)?-1:1);
    a.speed=(pair?1.25:(0.95+((i*37)%10)*0.06))*(a.child?1.1:1);
    if(i%3===2&&lay.stands.length){ /* standing behaviour, spread out */
      var s=lay.stands[(i*5)%lay.stands.length];
      a.state=s.mode;a.x=s.x;a.z=s.z;a.y=s.y;a.rot=s.rot;
      a.tx=s.x;a.tz=s.z;
    }else{
      a.state="walk";
      a.idx=(pair?Math.floor(i/2)*2:i)%lay.ring.length;
      var pt=lay.ring[a.idx%lay.ring.length];
      var nxt=lay.ring[(a.idx+a.dir+lay.ring.length)%lay.ring.length];
      var f=((i*53)%70)/100;
      a.x=pt[0]+(nxt[0]-pt[0])*f+(pair?(i%2?0.9:-0.9):0);
      a.z=pt[1]+(nxt[1]-pt[1])*f+(pair?(i%2?0.5:-0.5):0);
      a.y=pt[2];a.tx=nxt[0];a.tz=nxt[1];a.ty=nxt[2];
    }
    a.p.g.position.set(a.x,a.y,a.z);a.p.g.rotation.y=a.rot;
  });
  crowdArea=area;
}
var CROWD_SPURS={
  mall1:[[[-19.5,46],[-19.5,52.6],[-16.8,52.6],[-19.5,46]],
         [[6.5,-46],[6.5,-52.6],[9.2,-52.6],[6.5,-46]],
         [[56.5,20],[63,20],[63,23],[56.5,20]]],
  mall2:[[[-7,46],[-7,52.6],[-4.3,52.6],[-7,46]],
         [[14,-46],[14,-52.6],[16.7,-52.6],[14,-46]]]
};
function updateCrowd(dt,t){
  if(!started)return;
  crowdTimer-=dt;
  var area=crowdAreaKey();
  if(area!==crowdArea||crowdTimer<=0){
    crowdTimer=4;
    if(area!==crowdArea||crowdPool.filter(function(a){return a.state!=="off";}).length!==crowdCount(area))
      layoutCrowd(area);
  }
  if(area==="none")return;
  var lay=null;
  if(area==="mrt"){
    mrtFlowT-=dt;
    var trainStopped=(typeof mrtTrain!=="undefined"&&mrtTrain&&
      Math.abs(mrtTrain.position.x)<1);
    if(mrtFlowT<=0&&trainStopped){
      mrtFlowT=20;
      var doors=[-32,-16,0,16,32],assigned=0;
      crowdPool.forEach(function(a,i){
        if(a.state!=="walk"||assigned>=8)return;
        var dx=doors[i%doors.length];
        if(assigned<5){ /* board, then re-enter from the gates */
          a.queue=[[dx,144.9]];a.tx=dx;a.tz=142.9;a.vanish="gate";
        }else{ /* alight and head for the exit escalator */
          a.x=dx;a.z=144.9;a.y=MRT_Y;
          a.queue=[[dx,140],[44,136],[49,134]];a.tx=dx;a.tz=142.5;
          a.vanish="gate";
        }
        assigned++;
      });
    }
  }
  var alarm=(typeof robbery!=="undefined"&&robbery);
  crowdPool.forEach(function(a,i){
    if(a.state==="off")return;
    var mode=a.state;
    if(alarm){
      var pd=Math.hypot(a.x-player.x,a.z-player.z);
      if(pd<15){
        if(i%3===0){ /* flee away, never chase */
          var fx=a.x-player.x,fz=a.z-player.z,fd=Math.max(0.1,Math.hypot(fx,fz));
          a.x+=fx/fd*3.1*dt;a.z+=fz/fd*3.1*dt;
          a.rot=Math.atan2(-fz,fx);mode="run";
          a.p.g.position.set(a.x,a.y,a.z);a.p.g.rotation.y=a.rot;
          animateHuman(a.p,mode,t,dt);return;
        }
        a.rot=Math.atan2(-(player.z-a.z),player.x-a.x); /* stop and watch */
        a.p.g.rotation.y=a.rot;animateHuman(a.p,"idle",t,dt);return;
      }
    }
    if(a.state==="walk"){
      var dx=a.tx-a.x,dz=a.tz-a.z,d=Math.hypot(dx,dz);
      if(d<0.7){
        if(a.queue&&a.queue.length){
          var q=a.queue.shift();a.tx=q[0];a.tz=q[1];
          if(!a.queue.length)a.timer=2.5+((i*31)%40)/10;
        }else if(a.timer>0){
          a.timer-=dt;mode=(i%4===0)?"photo":"idle";
          if(a.timer<=0&&a.vanish){
            a.vanish=null;a.x=-46;a.z=132.5;a.y=(area==="mrt"?MRT_Y:a.y);
            a.tx=-15;a.tz=132.5;
          }
          animateHuman(a.p,mode,t,dt);
          a.p.g.position.set(a.x,a.y,a.z);return;
        }else{
          if(!lay)lay=crowdLayout(area);
          var spurs=CROWD_SPURS[area];
          if(spurs&&i%6===1&&Math.random()<0.5){
            var spur=spurs[i%spurs.length];
            a.queue=spur.slice(1);a.tx=spur[0][0];a.tz=spur[0][1];
          }else{
            a.idx=(a.idx+a.dir+lay.ring.length)%lay.ring.length;
            var nxt=lay.ring[a.idx];
            a.tx=nxt[0]+(((i*41)%10)-5)*0.35;
            a.tz=nxt[1]+(((i*29)%10)-5)*0.35;a.ty=nxt[2];
            if(i%7===2)a.timer=1.5+((i*17)%30)/10;
          }
        }
        dx=a.tx-a.x;dz=a.tz-a.z;d=Math.max(0.01,Math.hypot(dx,dz));
      }
      var vx=dx/d*a.speed,vz=dz/d*a.speed;
      /* avoid player, chasers and each other; yield instead of blocking */
      var px=a.x-player.x,pz=a.z-player.z,pd2=Math.hypot(px,pz);
      if(pd2<2.3&&pd2>0.01){vx+=px/pd2*(2.3-pd2)*2.2;vz+=pz/pd2*(2.3-pd2)*2.2;}
      crowdPool.forEach(function(b){
        if(b===a||b.state==="off")return;
        var bx=a.x-b.x,bz=a.z-b.z,bd=Math.hypot(bx,bz);
        if(bd<1.05&&bd>0.01){vx+=bx/bd*0.9;vz+=bz/bd*0.9;}
      });
      if(typeof security!=="undefined")security.concat(police).forEach(function(c){
        if(!c.g.visible)return;
        var cx=a.x-c.x,cz=a.z-c.z,cd=Math.hypot(cx,cz);
        if(cd<2.6&&cd>0.01){vx+=cx/cd*1.6;vz+=cz/cd*1.6;}
      });
      a.x+=vx*dt;a.z+=vz*dt;
      if(a.ty!==undefined)a.y+=(a.ty-a.y)*Math.min(1,dt*2);
      var targetRot=Math.atan2(-vz,vx);
      var dr=targetRot-a.rot;
      while(dr>Math.PI)dr-=TAU;while(dr<-Math.PI)dr+=TAU;
      a.rot+=dr*Math.min(1,dt*4.2); /* turn like a person, not a turret */
      a.p.turnLean=Math.max(-0.14,Math.min(0.14,dr*0.12));
      mode="walk";
    }
    a.p.g.position.set(a.x,a.y,a.z);
    a.p.g.rotation.y=a.rot;
    animateHuman(a.p,mode,t,dt);
  });
}


/* ================= shopping / food / cartoon robbery ================= */
var wallet={coins:300,satiety:75,bladder:20};
var mallInteract=[];
SHOP_SPOTS_1F.forEach(function(sp,i){var d=REAL_SHOPS["1F"][i];
  mallInteract.push({x:sp.ix,z:sp.iz,level:0,shop:d[0],name:d[1],price:d[2],kind:d[3]});});
SHOP_SPOTS_2F.forEach(function(sp,i){var d=REAL_SHOPS["2F"][i];
  mallInteract.push({x:sp.ix,z:sp.iz,level:1,shop:d[0],name:d[1],price:d[2],kind:d[3]});});
mallInteract.push({x:43,z:13.5,level:0,shop:"觀景台售票處",name:"89樓觀景台門票",price:600,kind:"souvenir"});
(function(){
  var kd=REAL_SHOPS["1F"].slice(SHOP_SPOTS_1F.length)
    .concat(REAL_SHOPS["2F"].slice(SHOP_SPOTS_2F.length));
  SHOP_KIOSKS.forEach(function(k,i){
    var d=kd[i];if(!d)return;
    mallInteract.push({x:k.x-Math.sin(k.rot)*3.2,z:k.z-Math.cos(k.rot)*3.2,
      level:k.level,shop:d[0],name:d[1],price:d[2],kind:d[3]});
  });
})();
var OBS_SHOPS=[
  {x:14,z:14,shop:"TAIPEI 101禮品店",name:"101模型紀念品",price:450,kind:"souvenir"},
  {x:17,z:-7,shop:"觀景台商店",name:"101明信片",price:60,kind:"souvenir"},
  {x:-14,z:-14,shop:"kafeD 咖啡滴",name:"手沖咖啡",price:180,kind:"food"},
  {x:-14,z:14,shop:"迷客夏 MILKSHA",name:"珍珠奶茶",price:75,kind:"food"}
];
function renderWallet(){updateWallet();}
function updateWallet(){
  document.getElementById("wallet").textContent=
    "水豚台幣 "+wallet.coins+" · 飽足 "+Math.round(wallet.satiety)+" · 尿意 "+Math.round(wallet.bladder||0);
}
/* ---- hotbar inventory: everything bought / looted lands here ---- */
var inventory=[{name:"手機",kind:"phone",count:1},{name:"橘子",kind:"food",count:1}];
var hotPage=0,selIdx=-1;
function iconFor(name,kind){
  var rules=[["橘","橘"],["奶茶","飲"],["咖啡","飲"],["紅酒","飲"],["調酒","飲"],
    ["手錶","錶"],["包","包"],["鞋","鞋"],["項鍊","飾"],["戒指","飾"],["手環","飾"],
    ["香水","香"],["唇膏","妝"],["蠟燭","香"],["護手霜","妝"],["線香","香"],
    ["外套","衣"],["西裝","衣"],["Polo","衣"],["洋裝","衣"],["大衣","衣"],
    ["風衣","衣"],["毛衣","衣"],["上衣","衣"],["羽絨","衣"],["襯衫","衣"],
    ["門票","票"],["展覽票","票"],["提燈","燈"],["紀念品","品"],["手機","機"],["iPhone","機"],["耳機","機"],["鋼筆","筆"],
    ["行李箱","箱"],["眼鏡","鏡"],["紀念品","品"],["小物","品"],["蛋糕","食"]];
  for(var i=0;i<rules.length;i++)if(name.indexOf(rules[i][0])>=0)return rules[i][1];
  return kind==="food"?"食":"品";
}
function addItem(name,kind,n){
  for(var i=0;i<inventory.length;i++)
    if(inventory[i].name===name){inventory[i].count+=n;renderHotbar();return i;}
  inventory.push({name:name,kind:kind,count:n});
  renderHotbar();return inventory.length-1;
}
function removeItem(name,n){
  for(var i=0;i<inventory.length;i++)if(inventory[i].name===name){
    inventory[i].count-=n;
    if(inventory[i].count<=0){inventory.splice(i,1);if(selIdx===i)selIdx=-1;
      else if(selIdx>i)selIdx--;}
    renderHotbar();return true;
  }
  return false;
}
function renderHotbar(){
  var host=document.getElementById("hotSlots");
  var pages=Math.max(1,Math.ceil(inventory.length/8));
  if(hotPage>=pages)hotPage=pages-1;
  var html="";
  for(var i=0;i<8;i++){
    var gi=hotPage*8+i,it=inventory[gi];
    if(it){
      html+='<button class="slot'+(it.kind==="food"?" food":"")+(gi===selIdx?" sel":"")+
        '" data-slot="'+gi+'"><span class="key">'+(i+1)+'</span>'+
        '<span class="ic">'+escHtml(iconFor(it.name,it.kind))+'</span>'+
        '<span class="nm">'+escHtml(it.name)+'</span>'+
        (it.count>1?'<span class="ct">x'+it.count+'</span>':"")+"</button>";
    }else{
      html+='<button class="slot empty" data-slot="-1"><span class="key">'+(i+1)+'</span></button>';
    }
  }
  if(pages>1)html+='<button id="hotPage">'+(hotPage+1)+"/"+pages+"頁</button>";
  host.innerHTML=html;
  host.querySelectorAll(".slot").forEach(function(b){
    b.addEventListener("click",function(){
      var gi=parseInt(b.dataset.slot,10);
      if(gi<0||!inventory[gi])return;
      if(gi===selIdx)useSelected();
      else{selIdx=gi;renderHotbar();}
    });
  });
  var pg=document.getElementById("hotPage");
  if(pg)pg.addEventListener("click",function(){
    hotPage=(hotPage+1)%pages;renderHotbar();});
  var label=document.getElementById("hotLabel");
  if(selIdx>=0&&inventory[selIdx]){
    var sel=inventory[selIdx];
    document.getElementById("hotName").textContent=
      sel.name+" x"+sel.count+(sel.kind==="food"||sel.kind==="phone"?"":"（持有中）");
    document.getElementById("hotUse").textContent=sel.kind==="food"?"吃掉":(sel.kind==="phone"?"拿出手機":"查看");
    label.classList.add("show");
  }else label.classList.remove("show");
}
function useSelected(){
  if(selIdx<0||!inventory[selIdx])return;
  var it=inventory[selIdx];
  if(it.kind==="phone"){
    if(window.__openPhone)window.__openPhone();
    else showToast("手機開機中…");
  }else if(it.kind==="food"){
    var drink=/奶茶|咖啡|紅酒|調酒/.test(it.name);
    var gain=drink?26:34;
    wallet.satiety=clamp(wallet.satiety+gain,0,100);
    wallet.bladder=Math.min(100,(wallet.bladder||0)+(drink?14:6));
    if(typeof advOnEat==="function")advOnEat(it.name);
    showToast((drink?"喝了":"吃了")+it.name+"，飽足 +"+gain);
    playTone(520,0.14,"sine",0.06,780);
    removeItem(it.name,1);
    updateWallet();
  }else{
    showToast("拿著「"+it.name+"」欣賞中，放在道具欄裡");
    playTone(880,0.14,"sine",0.05,1180);
  }
  renderHotbar();
}
document.getElementById("hotUse").addEventListener("click",useSelected);
function buyItem(item,rob){
  if(rob){startRobbery(item);return;}
  addToBasket(item);
}
/* ---- chase cast: mall security first, Taiwan police by car later ---- */
function chaserCapy(vestColor,capColor,label,reflective){
  var isPolice=(label==="警察");
  var p=makeHuman({seed:isPolice?7:11,role:isPolice?"police":"security",
    shirt:isPolice?0x16264a:0x3a4148,pants:isPolice?0x101c38:0x23282e,
    vest:isPolice?0x1c3468:0x2b2f36,reflective:true,belt:true,radio:true,
    cap:isPolice?0x101c38:0x23282e,label:label,scale:1.02});
  p.g.visible=false;scene.add(p.g);
  return {g:p.g,p:p,x:0,z:0,rot:0,speed:9};
}
var security=[chaserCapy(0x3a4148,0x23282e,"保全",true),
              chaserCapy(0x3a4148,0x23282e,"保全",true)];
security[0].speed=4.4;security[1].speed=4.7;
var police=[chaserCapy(0x16264a,0x101c38,"警察",true),
            chaserCapy(0x16264a,0x101c38,"警察",true)];
police[0].speed=4.9;police[1].speed=5.2;
/* Taiwan police car: white, blue/red stripes, 警察 doors, light bar */
var policeCar=null,carLights={};
(function buildPoliceCar(){
  var g=new THREE.Group();g.visible=false;scene.add(g);policeCar=g;
  var white=new THREE.MeshStandardMaterial({color:0xf4f6f8,roughness:0.25,metalness:0.35});
  var blue=new THREE.MeshStandardMaterial({color:0x1c4a9e,roughness:0.4,metalness:0.2});
  var red=new THREE.MeshStandardMaterial({color:0xc1272d,roughness:0.4,metalness:0.2});
  var glass=new THREE.MeshStandardMaterial({color:0x16222c,roughness:0.1,metalness:0.5});
  box(7.6,1.15,3.3,white,0,1.05,0,g);                 /* body, forward +x */
  box(4.3,1.05,3.0,glass,-0.25,2.05,0,g);             /* cabin */
  box(4.5,0.22,3.1,white,-0.25,2.66,0,g,false);       /* roof */
  box(1.7,0.62,3.34,blue,2.95,0.98,0,g,false);        /* nose band */
  [-1.68,1.68].forEach(function(zz){
    box(7.62,0.42,0.06,blue,0,1.28,zz,g,false);       /* blue stripe */
    box(7.62,0.2,0.06,red,0,0.92,zz,g,false);         /* red stripe */
    var door=signPlane("警察",2.5,1.05,"rgba(244,246,248,0)","#16264a");
    door.material.transparent=true;
    door.position.set(-0.25,1.62,zz+(zz>0?0.05:-0.05));
    if(zz<0)door.rotation.y=Math.PI;
    g.add(door);
  });
  var hood=signPlane("警察",2.2,0.95,"rgba(244,246,248,0)","#16264a");
  hood.material.transparent=true;hood.rotation.x=-Math.PI/2;hood.rotation.z=-Math.PI/2;
  hood.position.set(2.9,1.65,0);g.add(hood);
  /* light bar: red / blue */
  box(1.7,0.18,2.5,new THREE.MeshStandardMaterial({color:0x23282e,roughness:0.5}),
    -0.25,2.86,0,g,false);
  carLights.red=new THREE.MeshStandardMaterial({color:0xff2a2a,emissive:0xff2020,emissiveIntensity:0.4});
  carLights.blue=new THREE.MeshStandardMaterial({color:0x2a5aff,emissive:0x2050ff,emissiveIntensity:0.4});
  box(1.5,0.34,1.05,carLights.red,-0.25,3.08,-0.66,g,false);
  box(1.5,0.34,1.05,carLights.blue,-0.25,3.08,0.66,g,false);
  carLights.glowR=new THREE.Sprite(new THREE.SpriteMaterial({map:cloudTex,color:0xff4040,
    transparent:true,opacity:0,depthWrite:false}));
  carLights.glowR.scale.set(9,5,1);carLights.glowR.position.set(-0.25,3.2,-0.7);g.add(carLights.glowR);
  carLights.glowB=new THREE.Sprite(new THREE.SpriteMaterial({map:cloudTex,color:0x4060ff,
    transparent:true,opacity:0,depthWrite:false}));
  carLights.glowB.scale.set(9,5,1);carLights.glowB.position.set(-0.25,3.2,0.7);g.add(carLights.glowB);
  [[2.55,1.55],[2.55,-1.55],[-2.55,1.55],[-2.55,-1.55]].forEach(function(p){
    var wheel=cyl(0.62,0.62,0.45,new THREE.MeshStandardMaterial({color:0x14181c,roughness:0.85}),
      p[0],0.62,p[1],g,18);
    wheel.rotation.x=Math.PI/2;
    var hub=cyl(0.3,0.3,0.5,matSteel,p[0],0.62,p[1],g,14);
    hub.rotation.x=Math.PI/2;hub.castShadow=false;
  });
  [-1.05,1.05].forEach(function(zz){
    var hl=new THREE.Mesh(new THREE.SphereGeometry(0.24,12,10),
      new THREE.MeshBasicMaterial({color:0xfff2c8}));
    hl.position.set(3.82,1.1,zz);g.add(hl);
    var tl=new THREE.Mesh(new THREE.SphereGeometry(0.2,12,10),
      new THREE.MeshBasicMaterial({color:0xff3040}));
    tl.position.set(-3.82,1.1,zz);g.add(tl);
  });
})();
function setChaseBanner(text){
  var b=document.getElementById("chaseBanner");
  if(text){b.textContent=text;b.classList.add("show");}
  else b.classList.remove("show");
}
var robbery=null;
/* Security exists only where realistic: Taipei 101 mall/floors,
   observatory, MRT + railway/THSR stations. Ordinary streets,
   homes, farmland and small shops have none — police handle it. */
function hasSecurityHere(){
  if(player.mode==="dyn"||player.mode==="obs"||player.mode==="deck"||
     player.mode==="mrt"||player.mode==="parking"||player.mode==="office"||player.mode==="wc")
    return true;
  if(player.mode==="ground")
    return Math.abs(player.x)<96&&Math.abs(player.z)<86; /* 101 mall+plaza */
  var pid=player.placeId||"";
  return /station/.test(pid);
}
function securityPost(){
  if(player.mode==="mrt")return[-52,136];            /* station office */
  if(player.mode==="dyn"||player.mode==="parking"||player.mode==="office"){
    var core=player.corePos||[0,0];return[core[0]+10,core[1]+8];
  }
  if(player.mode==="obs"||player.mode==="deck")return[14,14];
  if(player.mode==="place")return[16,-18];           /* station security room */
  return[62,-40];                                    /* 101 mall security room */
}
function startRobbery(item,items,cash){
  if(robbery){showToast("警鈴還在響，先跑！");return;}
  var loot=items||[item];
  loot.forEach(function(it){addItem(it.name,it.kind,it.count||1);});
  selIdx=inventory.length-1;
  hotPage=Math.floor(Math.max(0,selIdx)/8);renderHotbar();
  robbery={item:item,items:loot,cash:cash||0,time:75,alarm:0,stage:1,stageT:0,
    carT:-1,carArrived:false,siren:0};
  if(cash)wallet.coins+=cash;
  police.forEach(function(p){p.g.visible=false;});
  if(policeCar)policeCar.visible=false;
  document.body.classList.add("alarm");
  if(hasSecurityHere()){
    /* security waits in the security room; alarm sends them running
       from there, so distance = realistic reaction time */
    var post=securityPost();
    security.forEach(function(p,i){
      p.x=post[0]+(i?2.4:-2.4);p.z=post[1];p.g.visible=true;
    });
    setChaseBanner("警鈴大作 · 保安從保安室趕來");
    showToast("警鈴響了！保安從保安室跑向現場——「"+item.name+"」還沒結帳／歸還前快跑！",5200);
  }else{
    /* no security on ordinary streets / small shops / farmland:
       staff & witnesses call the police directly */
    security.forEach(function(p){p.g.visible=false;});
    robbery.stage=2;
    setChaseBanner("已報警 · 警察出動中");
    showToast("這裡沒有保安，店員／目擊者已直接報警，警車出動中！",5200);
    callPoliceCar();
  }
  updateWallet();
}
function stopRobbery(silent){
  if(typeof heliGroup!=="undefined"&&heliGroup)heliGroup.visible=false;
  if(typeof heliState!=="undefined")heliState=null;
  if(!robbery)return;
  robbery=null;
  security.forEach(function(p){p.g.visible=false;});
  police.forEach(function(p){p.g.visible=false;});
  if(policeCar)policeCar.visible=false;
  document.body.classList.remove("alarm");
  setChaseBanner(null);
  if(!silent)updateWallet();
}
function policeSettlement(byDetained){
  var cash=robbery.cash||0;
  var fine=Math.min(3000,100+Math.round(cash*0.5));
  var lootName=robbery.item.name;
  (robbery.items||[robbery.item]).forEach(function(it){
    removeItem(it.name,it.count||1);});
  if(cash)wallet.coins=Math.max(0,wallet.coins-cash); /* 贓款歸還 */
  stopRobbery();
  showToast((byDetained?"警察到場了！":"被警察攔下了！")+
    "警察開罰單 "+fine+" 水豚台幣，贓物「"+lootName+"」"+
    (cash?"與贓款 "+cash+" 水豚台幣":"")+
    "全數歸還，可刷卡或行動支付繳納罰單（卡通遊戲）",6500);
  if(window.__phPayFine)window.__phPayFine(fine,lootName);
  else wallet.coins=Math.max(0,wallet.coins-fine);
  playTone(392,0.3,"sine",0.06,262);
  updateWallet();
}
function callPoliceCar(){
  if(!robbery||robbery.carT>=0)return;
  robbery.carT=0;
  if(policeCar){
    policeCar.visible=true;
    policeCar.position.set(172,0,-205);
    policeCar.rotation.y=-Math.PI/2; /* heading south along Songzhi Rd */
  }
  setChaseBanner(robbery.stage==="detained"
    ?"已通知警察，等待警車到場":"警察出動中 · 警車前往101入口");
  showToast("保安已通知警察，警車正從松智路開往101入口！",4800);
}
function deployPolice(){
  robbery.carArrived=true;
  var detained=robbery.stage==="detained";
  robbery.stage=detained?"policeToDetained":3;
  setChaseBanner(detained?"警察已抵達，正在走進現場":"警察已抵達 · 警察追捕中");
  showToast("警車停在101入口，警察下車了！",4600);
  police.forEach(function(p,i){
    p.g.visible=true;
    if(player.mode==="ground"){
      p.x=96;p.z=10+i*8;
    }else if(player.mode==="obs"){
      p.x=0;p.z=11+i*3;
    }else if(player.mode==="mrt"){
      p.x=-45;p.z=133+i*3;
    }else{ /* dynamic floor / parking: police ride the elevator up */
      var core=player.corePos||[0,0];
      p.x=core[0]+(i?4:-4);p.z=core[1]+3;
    }
  });
  if(player.mode!=="ground")
    showToast("警車停在101入口，警察搭電梯趕到這一層了！",4600);
}
function moveChaser(p,tx,tz,dt,groundY){
  var dx=tx-p.x,dz=tz-p.z,d=Math.hypot(dx,dz);
  if(d>0.01){
    var step=Math.min(d,p.speed*dt),mx=dx/d*step,mz=dz/d*step;
    if(!collidesAt(p.x+mx,p.z,groundY,0.36,false))p.x+=mx;
    else if(!collidesAt(p.x+mx*0.4,p.z,groundY,0.36,false))p.x+=mx*0.4;
    if(!collidesAt(p.x,p.z+mz,groundY,0.36,false))p.z+=mz;
    else if(!collidesAt(p.x,p.z+mz*0.4,groundY,0.36,false))p.z+=mz*0.4;
    p.rot=Math.atan2(-dz,dx);
  }
  p.g.position.set(p.x,groundY,p.z);
  p.g.rotation.y=p.rot;
  animateHuman(p.p,d>1.9?"run":"idle",perfTime,dt);
  return Math.hypot(player.x-p.x,player.z-p.z);
}

/* Highest-wanted cartoon event: government helicopter lowers/drops a
   big iron ball to block the road (never hits the player, no gore);
   normal offences stay security -> police car -> ticket. */
var heliGroup=null,heliRotor=null,heliBall=null,heliCable=null,heliState=null;
function buildHeli(){
  if(heliGroup)return;
  heliGroup=new THREE.Group();heliGroup.visible=false;scene.add(heliGroup);
  var bodyM=new THREE.MeshStandardMaterial({color:0x2e5e4e,roughness:0.45,metalness:0.3});
  var b=box(5.2,2.0,2.2,bodyM,0,0,0,heliGroup,false);
  box(1.8,1.5,2.0,new THREE.MeshStandardMaterial({color:0x1c2a38,roughness:0.2,metalness:0.4}),2.9,-0.1,0,heliGroup,false);
  box(4.6,0.55,0.55,bodyM,-4.4,0.35,0,heliGroup,false);
  box(0.18,1.5,0.9,bodyM,-6.6,0.8,0,heliGroup,false);
  var sg=signPlane("政府直升機",4.6,1.1,"#17301f","#ffd98a","最高通緝 · 停車受檢");
  sg.position.set(0,0.1,1.16);heliGroup.add(sg);
  heliRotor=new THREE.Group();heliRotor.position.set(0,1.35,0);heliGroup.add(heliRotor);
  box(11,0.09,0.5,new THREE.MeshStandardMaterial({color:0x22282e}),0,0,0,heliRotor,false);
  box(0.5,0.09,11,new THREE.MeshStandardMaterial({color:0x22282e}),0,0,0,heliRotor,false);
  heliCable=cyl(0.045,0.045,7,new THREE.MeshStandardMaterial({color:0x333333}),0,-4.4,0,heliGroup,6);
  heliBall=new THREE.Mesh(new THREE.SphereGeometry(1.7,20,16),
    new THREE.MeshStandardMaterial({color:0x3a4048,roughness:0.35,metalness:0.75}));
  heliBall.position.set(0,-9.4,0);heliGroup.add(heliBall);
  var bs=signPlane("鐵球",1.6,0.8,"#101820","#ffd98a");
  bs.position.set(0,-9.4,1.72);heliGroup.add(bs);
}
function heliTick(dt){
  if(!robbery)return;
  var outdoors=player.mode==="ground"||player.mode==="place";
  var highest=robbery.stage===3&&outdoors&&
    ((robbery.cash||0)>=1500||robbery.stageT>38);
  if(highest&&!heliState){
    buildHeli();
    heliState={t:0,dropped:false,ballY:-9.4,
      tx:player.x-Math.sin(player.yaw)*-7,tz:player.z-Math.cos(player.yaw)*-7};
    heliGroup.visible=true;
    setChaseBanner("最高通緝！政府直升機吊著大鐵球來了");
    showToast("🚁 最高通緝：政府直升機吊著大鐵球出現警告「停車受檢，鐵球只擋路不傷人！」",6400);
    playTone(196,0.5,"sawtooth",0.04,147);
  }
  if(!heliState)return;
  heliState.t+=dt;
  heliRotor.rotation.y+=dt*22;
  var hx=player.x+9,hz=player.z+7,hy=player.groundY+24;
  heliGroup.position.x+=(hx-heliGroup.position.x)*Math.min(1,dt*1.4);
  heliGroup.position.z+=(hz-heliGroup.position.z)*Math.min(1,dt*1.4);
  heliGroup.position.y+=(hy-heliGroup.position.y)*Math.min(1,dt*1.4);
  if(heliGroup.position.lengthSq()<1)heliGroup.position.set(hx+40,hy+16,hz+30);
  if(heliState.t>4&&!heliState.dropped){
    heliState.dropped=true;
    showToast("鐵球砸下來擋住去路了！（卡通效果，沒有人受傷）",5600);
    playTone(98,0.7,"sine",0.09,49);
    heliState.inVehicle=(typeof VEH!=="undefined"&&!!VEH.type);
    heliState.vehType=heliState.inVehicle?VEH.type:null;
    if(heliState.inVehicle){
      if(VEH.mesh)VEH.mesh.scale.y=0.32; /* cartoon-flattened with the car */
      showToast("鐵球連車一起砸扁了！你從車裡爬出來（卡通，沒血腥）",6000);
    }
  }
  if(heliState.dropped){
    heliState.ballY=Math.max(-22.2,heliState.ballY-dt*26);
    heliBall.position.y=heliState.ballY;
    heliCable.visible=false;
    if(heliState.t>6.2){
      var wasInVeh=heliState.inVehicle,vehType=heliState.vehType;
      heliGroup.visible=false;heliState=null;
      if(wasInVeh&&typeof VEH!=="undefined"&&VEH.type){
        vehDismount(true);
        var repair=vehType==="car"?45000:vehType==="scooter"?12000:2500;
        if(phState.vehicles&&phState.vehicles.fuel)phState.vehicles.fuel[vehType]=0;
        phState.pendingFine=(phState.pendingFine||0)+repair;phSave();
        showToast("車輛損壞維修費 "+repair+" 水豚台幣，已加入待繳罰單（錢包 App 繳納）",6400);
      }
      if(Math.random()<0.45){
        /* cartoon death: black screen, respawn at hospital/police */
        var fade=document.getElementById("fade");fade.classList.add("on");
        showToast("被鐵球砸中了…眼前一黑（卡通死亡，不血腥）",5200);
        playTone(147,0.9,"sine",0.08,73);
        var med=3000;
        phState.pendingFine=(phState.pendingFine||0)+med;phSave();
        setTimeout(function(){
          policeSettlement(false);
          if(player.mode==="place")enterPlace("changhua-city","ami");
          else teleport(SPOTS[0]);
          fade.classList.remove("on");
          showToast("在醫院醒來了，警察也在旁邊：醫療費 "+med+
            " 水豚台幣加入待繳，罰單一起結算。下次別惹最高通緝！",7000);
        },2600);
      }else{
        policeSettlement(false);
      }
    }
  }
}

function updateRobbery(dt){
  if(!robbery)return;
  robbery.time-=dt;robbery.alarm-=dt;robbery.stageT+=dt;
  if(typeof heliTick==="function")heliTick(dt);
  if(!robbery)return;
  if(robbery.alarm<=0){
    robbery.alarm=robbery.carT>=0&&!robbery.carArrived?0.42:0.85;
    if(robbery.carT>=0&&!robbery.carArrived){
      playTone(880,0.2,"square",0.022,880);
      setTimeout(function(){playTone(660,0.2,"square",0.022,660);},210);
    }else{
      playTone(880,0.22,"square",0.025,660);
      setTimeout(function(){playTone(660,0.22,"square",0.025,880);},240);
    }
  }
  /* police car drive-in (street -> plaza entrance, never indoors) */
  if(robbery.carT>=0&&!robbery.carArrived&&policeCar){
    robbery.carT+=dt;
    var ct=clamp(robbery.carT/11,0,1),ce=smooth(ct);
    var flash=Math.sin(perfTime*14)>0;
    carLights.red.emissiveIntensity=flash?2.6:0.25;
    carLights.blue.emissiveIntensity=flash?0.25:2.6;
    carLights.glowR.opacity=flash?0.75:0.05;
    carLights.glowB.opacity=flash?0.05:0.75;
    if(ce<0.62){ /* south on Songzhi Rd */
      var k=ce/0.62;
      policeCar.position.set(172,0,lerp(-205,14,k));
      policeCar.rotation.y=-Math.PI/2;
    }else{ /* turn west into the plaza entrance */
      var k2=(ce-0.62)/0.38;
      policeCar.position.set(lerp(172,99,k2),0,lerp(14,14,k2));
      policeCar.rotation.y=lerp(-Math.PI/2,Math.PI,Math.min(1,k2*1.6));
    }
    if(ct>=1)deployPolice();
  }else if(policeCar&&policeCar.visible){
    var flash2=Math.sin(perfTime*14)>0;
    carLights.red.emissiveIntensity=flash2?2.2:0.3;
    carLights.blue.emissiveIntensity=flash2?0.3:2.2;
    carLights.glowR.opacity=flash2?0.6:0.05;
    carLights.glowB.opacity=flash2?0.05:0.6;
  }
  var detained=robbery.stage==="detained"||robbery.stage==="policeToDetained";
  if(typeof advHideTick==="function"&&advHideTick(dt))return;
  /* stage 1: security chase; escape to elevator lobby/core wins */
  if(robbery.stage===1){
    var escaped=(player.mode==="ground"&&player.x>44&&Math.abs(player.z)<22)||
      (player.mode==="dyn"&&player.corePos&&
        Math.hypot(player.x-player.corePos[0],player.z-player.corePos[1])<6)||
      robbery.time<=0;
    if(escaped){
      var loot=robbery.item.name,keptCash=robbery.cash||0;
      stopRobbery();
      wallet.coins+=20;
      if(typeof advEvent==="function")advEvent("escape");
      showToast("成功甩掉保安！「"+loot+"」"+(keptCash?"與 "+keptCash+" 水豚台幣":"")+"保住了（卡通遊戲）",5200);
      playTone(784,0.2,"sine",0.06,1175);
      updateWallet();return;
    }
    var outsideMall=player.mode==="ground"&&
      (Math.abs(player.x)>80||Math.abs(player.z)>69);
    if(outsideMall||robbery.stageT>25){
      robbery.stage=2;
      callPoliceCar();
      if(outsideMall)showToast("你逃出商場了，保安通知警察開警車來！",4600);
    }
  }
  if(robbery.stage===3&&robbery.time<=0){
    var loot2=robbery.item.name,keptCash2=robbery.cash||0;
    stopRobbery();
    wallet.coins+=20;
    if(typeof advEvent==="function")advEvent("escapePolice");
    showToast("連警察都甩掉了！「"+loot2+"」"+(keptCash2?"與 "+keptCash2+" 水豚台幣":"")+"保住了（卡通遊戲）",5200);
    updateWallet();return;
  }
  /* security movement */
  for(var i=0;i<security.length;i++){
    var sp=security[i];
    if(detained){
      var guardX=player.x+(i?2.2:-2.2),guardZ=player.z+1.2;
      moveChaser(sp,guardX,guardZ,dt,player.groundY);
      sp.rot=Math.atan2(-(player.z-sp.z),player.x-sp.x);
      sp.g.rotation.y=sp.rot;
    }else{
      var sd=moveChaser(sp,player.x,player.z,dt,player.groundY);
      if(sd<1.7&&robbery.stage!==3){
        robbery.stage="detained";
        setChaseBanner("已被保安攔下 · 已通知警察，等待警車到場");
        showToast("保安攔下你了：「我們不能開罰單，已通知警察，請在這裡等警車到場。」",6000);
        playTone(523,0.25,"sine",0.05,392);
        callPoliceCar();
        return;
      }
    }
  }
  /* police movement (stage 3 chase / walk to detained player) */
  if(robbery.stage===3||robbery.stage==="policeToDetained"){
    for(var j=0;j<police.length;j++){
      var pp=police[j],tx=player.x,tz=player.z;
      if(player.mode==="ground"){
        var policeOutside=Math.abs(pp.x)>76||Math.abs(pp.z)>65;
        var playerInside=Math.abs(player.x)<74&&Math.abs(player.z)<63;
        if(policeOutside&&playerInside){tx=70;tz=0;}       /* via east entrance */
        else if(!policeOutside&&!playerInside){tx=82;tz=0;}
      }
      var pd=moveChaser(pp,tx,tz,dt,player.groundY);
      if(pd<2.1){
        policeSettlement(robbery.stage==="policeToDetained");
        return;
      }
    }
  }
}
updateWallet();renderHotbar();

/* ================= shopping basket & cashier ================= */
var basket=[],checkoutBusy=false,pendingUnpaid=null,wasInMall=false;
function basketCount(){return basket.reduce(function(a,b){return a+b.count;},0);}
function basketTotal(){return basket.reduce(function(a,b){return a+b.price*b.count;},0);}
function renderBasket(){
  document.getElementById("basketCount").textContent=basketCount();
  var host=document.getElementById("basketList");
  if(!basket.length){
    host.innerHTML='<div class="basketRow"><div class="bn">購物籃是空的<span>走到櫃位前，把商品放進來</span></div></div>';
  }else{
    host.innerHTML=basket.map(function(it,i){
      return '<div class="basketRow"><div class="bn">'+escHtml(it.name)+
        '<span>'+escHtml(it.shop)+' · '+it.price+'水豚台幣</span></div>'+
        '<button class="qtyBtn" data-bq="-1" data-bi="'+i+'">−</button>'+
        '<b>x'+it.count+'</b>'+
        '<button class="qtyBtn" data-bq="1" data-bi="'+i+'">+</button></div>';
    }).join("");
    host.querySelectorAll(".qtyBtn").forEach(function(b){
      b.addEventListener("click",function(){
        var i=parseInt(b.dataset.bi,10),d=parseInt(b.dataset.bq,10);
        basket[i].count+=d;
        if(basket[i].count<=0)basket.splice(i,1);
        renderBasket();
      });
    });
  }
  document.getElementById("basketTotal").textContent=
    basket.length?("總計 "+basketTotal()+" 水豚台幣 · 請到收銀台結帳"):"";
}
document.getElementById("basketBtn").addEventListener("click",function(){
  startPlay();renderBasket();openPanel("basketPanel");});
function addToBasket(item){
  if(typeof advOnBasket==="function")advOnBasket(item);
  for(var i=0;i<basket.length;i++)
    if(basket[i].name===item.name&&basket[i].shop===item.shop){
      basket[i].count++;renderBasket();
      showToast("「"+item.name+"」放進購物籃（共 "+basketCount()+" 件），到收銀台結帳");
      playTone(880,0.12,"sine",0.05,1180);return;
    }
  basket.push({name:item.name,kind:item.kind,price:item.price,shop:item.shop||"",count:1});
  renderBasket();
  showToast("「"+item.name+"」放進購物籃（共 "+basketCount()+" 件），到收銀台結帳");
  playTone(880,0.12,"sine",0.05,1180);
}
function checkout(){
  if(checkoutBusy)return;
  if(!basket.length){showToast("收銀員：購物籃是空的喔，先去拿商品吧");return;}
  var total=basketTotal();
  if(wallet.coins<total){
    showToast("收銀員：總共 "+total+" 水豚台幣，你還差 "+(total-wallet.coins)+"，可以先移除一些商品",5200);
    playTone(220,0.2,"sine",0.05,160);
    renderBasket();openPanel("basketPanel");return;
  }
  checkoutBusy=true;
  var items=basket.slice(),i=0;
  showToast("收銀員開始掃描…");
  function scan(){
    if(i<items.length){
      var it=items[i++];
      showToast("嗶！"+it.name+" x"+it.count+" · "+(it.price*it.count)+"水豚台幣",1100);
      playTone(1568,0.09,"sine",0.05,1568);
      setTimeout(scan,520);
    }else{
      wallet.coins-=total;
      if(typeof advOnCheckout==="function")advOnCheckout(items,total);
      items.forEach(function(it){addItem(it.name,it.kind,it.count);});
      basket=[];renderBasket();updateWallet();checkoutBusy=false;
      document.getElementById("receiptList").innerHTML=items.map(function(it){
        return '<div class="basketRow"><div class="bn">'+escHtml(it.name)+
          '<span>'+escHtml(it.shop)+'</span></div><b>'+it.price+' x '+it.count+'</b></div>';
      }).join("");
      document.getElementById("basketTotal2").textContent=
        "總計 "+total+" 水豚台幣 · 付款成功 · 餘額 "+wallet.coins;
      openPanel("receiptPanel");
      playTone(1046,0.18,"sine",0.06,1568);
    }
  }
  setTimeout(scan,420);
}
function checkUnpaidLeave(){
  if(basket.length&&!robbery){
    pendingUnpaid=basket.slice();
    basket=[];renderBasket();
  }
}
/* human staff NPCs (stand at their post; never follow the player) */
var npcAnim=[];
function makeCapyNPC(parent,x,y,z,rotY,vestColor,role,capColor){
  var seed=Math.abs(Math.round(x*3+z*7))%40;
  var o={seed:seed,role:"staff",shirt:vestColor,pants:0x2b2f36,label:role};
  if(role==="收銀員"){o.apron=0x8c2f39;o.cap=capColor;o.shirt=0xf2ece2;}
  else if(role==="店員"){o.apron=vestColor;o.shirt=0xf2ece2;}
  else if(role==="清潔人員"){o.cap=capColor;o.shirt=0x2e7a6e;o.apron=0x1f5a50;}
  else if(role==="保全"){o.role="security";o.vest=0x2b2f36;o.reflective=true;
    o.belt=true;o.radio=true;o.cap=capColor||0x1c2c4e;o.shirt=0x3a4148;}
  else if(role==="站務員"){o.cap=capColor;o.vest=0xc1272d;o.shirt=0xf2ece2;}
  else if(role==="健身教練"){o.shortSleeve=true;o.shirt=0xf2c94c;o.cap=capColor;}
  else if(capColor)o.cap=capColor;
  var p=makeHuman(o);
  p.g.position.set(x,y,z);p.g.rotation.y=rotY;parent.add(p.g);
  npcAnim.push({g:p.g,p:p,head:p.head,phase:p.phase,y:y,role:role});
  return p.g;
}
var CHECKOUTS=[];
function addCheckout(area,x,z,label){
  CHECKOUTS=CHECKOUTS.filter(function(c){return c.area!==area;});
  CHECKOUTS.push({area:area,x:x,z:z,label:label||"收銀台"});
}
function buildCheckoutCounter(parent,x,y,z,rotY){
  var g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=rotY;parent.add(g);
  box(5.6,1.25,1.7,matBronze,0,0.62,0,g,false);
  box(6,0.16,2,matMarble,0,1.32,0,g,false);
  box(0.9,0.75,0.7,new THREE.MeshStandardMaterial({color:0x23282e,roughness:0.4,metalness:0.4}),
    -1.7,1.78,-0.2,g,false);
  var scr=signPlane("收銀台",2.2,0.85,"#10222c","#7ae0c8","CASHIER");
  scr.position.set(-1.7,2.55,-0.2);g.add(scr);
  var sign=signPlane("收銀台 CASHIER",5.4,1.4,"#8c2f39","#ffffff","購物籃在這裡結帳");
  sign.position.set(0,3.6,-0.6);g.add(sign);
  cyl(0.05,0.05,1.7,matSteel,-2.4,2.7,-0.6,g,6).castShadow=false;
  cyl(0.05,0.05,1.7,matSteel,2.4,2.7,-0.6,g,6).castShadow=false;
  /* basket stack beside the counter */
  for(var i=0;i<3;i++)
    box(1.15,0.42,0.85,new THREE.MeshStandardMaterial({color:0xc1272d,roughness:0.7}),
      3.6,0.25+i*0.4,0.3,g,false);
  return g;
}

/* ================= pedestrians ================= */
var walkers=[];
(function makeWalkers(){return; /* crowd system replaces lane walkers */
  var skin=new THREE.MeshStandardMaterial({color:0xe8b48f,roughness:0.7});
  var palette=[0xd84a4a,0x3f6fd8,0xf2c94c,0x4caf7d,0xf2f2f2,0x8a5aa8,0x2b2f36,0xe88bb0];
  for(var i=0;i<18;i++){
    var g=new THREE.Group();
    var shirt=new THREE.MeshStandardMaterial({color:palette[i%palette.length],roughness:0.85});
    var pants=new THREE.MeshStandardMaterial({color:palette[(i+3)%palette.length],roughness:0.9});
    var torso=cyl(0.24,0.3,0.72,shirt,0,1.12,0,g,10);
    var head=new THREE.Mesh(new THREE.SphereGeometry(0.21,14,12),skin);
    head.position.y=1.72;head.castShadow=true;g.add(head);
    var cap=new THREE.Mesh(new THREE.SphereGeometry(0.23,14,8,0,TAU,0,Math.PI/2.4),
      new THREE.MeshStandardMaterial({color:palette[(i+5)%palette.length],roughness:0.8}));
    cap.position.y=1.76;g.add(cap);
    var legL=box(0.17,0.78,0.19,pants,-0.13,0.4,0,g);
    var legR=box(0.17,0.78,0.19,pants,0.13,0.4,0,g);
    legL.geometry.translate(0,-0.32,0);legL.position.y=0.72;
    legR.geometry=legL.geometry;legR.position.y=0.72;
    var armL=box(0.13,0.62,0.14,shirt,-0.38,1.18,0,g);
    var armR=box(0.13,0.62,0.14,shirt,0.38,1.18,0,g);
    armL.geometry.translate(0,-0.24,0);armL.position.y=1.42;
    armR.geometry=armL.geometry;armR.position.y=1.42;
    (i<12?walkerGroup:interiorGroup).add(g);
    var lane=i%4;
    walkers.push({g:g,legL:legL,legR:legR,armL:armL,armR:armR,
      lane:(i<12?lane:4+(i%2)),t:rr(-130,130),speed:rr(1.1,1.9)*(i%2?1:-1),phase:rr(0,TAU)});
  }
})();
function updateWalkers(dt,time){
  for(var i=0;i<walkers.length;i++){
    var w=walkers[i];w.t+=w.speed*dt;
    if(w.t>138)w.t=-138;if(w.t<-138)w.t=138;
    var x,z,rot;
    if(w.lane===0){x=w.t;z=128;rot=w.speed>0?Math.PI/2:-Math.PI/2;}
    else if(w.lane===1){x=w.t;z=-128;rot=w.speed>0?Math.PI/2:-Math.PI/2;}
    else if(w.lane===2){x=128;z=w.t;rot=w.speed>0?0:Math.PI;}
    else if(w.lane===4){x=w.t*0.24;z=18;rot=w.speed>0?Math.PI/2:-Math.PI/2;}
    else if(w.lane===5){x=-18;z=w.t*0.16;rot=w.speed>0?0:Math.PI;}
    else{x=-128;z=w.t;rot=w.speed>0?0:Math.PI;}
    w.g.position.set(x,Math.abs(Math.sin(time*5.4+w.phase))*0.045,z);
    w.g.rotation.y=rot;
    var sw=Math.sin(time*5.4+w.phase)*0.55;
    w.legL.rotation.x=sw;w.legR.rotation.x=-sw;
    w.armL.rotation.x=-sw*0.8;w.armR.rotation.x=sw*0.8;
  }
}

/* ================= MRT Taipei 101 / World Trade Center =================
   Tamsui-Xinyi (red) line. Entrance on the Xinyi Rd side of the plaza
   (south-west of the tower, Exit 4/5 side); platform box below it. */
var MRT_Y=-12,mrtGroup=new THREE.Group(),mrtTrain=null,mrtAnim=null;
mrtGroup.visible=false;scene.add(mrtGroup);
var MRT_ENTRANCE={x:-72,z:140};
(function buildMrtEntrance(){
  var g=new THREE.Group();g.position.set(MRT_ENTRANCE.x,0,MRT_ENTRANCE.z);scene.add(g);
  var red=new THREE.MeshStandardMaterial({color:0xc1272d,roughness:0.4,metalness:0.2});
  var dark=new THREE.MeshStandardMaterial({color:0x23282e,roughness:0.35,metalness:0.5});
  /* stairwell box descending */
  box(16,0.5,10,matConcrete,0,0.25,0,g,false);
  box(13,3.2,7.4,new THREE.MeshStandardMaterial({color:0x10161c,roughness:0.9}),0,-1.2,0,g,false);
  for(var st=0;st<6;st++)
    box(11,0.42,1.15,matSteel,0,-0.4-st*0.52,-2.6+st*1.05,g,false);
  /* glass canopy + red line band */
  var canopy=box(17.5,0.45,11.5,new THREE.MeshStandardMaterial({color:0x9fd4d8,
    roughness:0.08,metalness:0.3,transparent:true,opacity:0.55}),0,5.6,0,g);
  canopy.rotation.x=0.06;
  box(17.5,0.8,0.4,red,0,5.05,5.55,g,false);
  box(17.5,0.8,0.4,red,0,5.05,-5.55,g,false);
  [[-8,-5],[8,-5],[-8,5],[8,5]].forEach(function(p){
    cyl(0.22,0.22,5.6,matSteel,p[0],2.8,p[1],g,10);});
  /* totem sign */
  box(1.5,6.4,0.5,dark,10.5,3.2,4.5,g);
  var totem=signPlane("捷運",1.4,1.4,"#c1272d","#ffffff");
  totem.position.set(10.5,5.2,4.78);g.add(totem);
  var totem2=signPlane("台北101/世貿站",1.4,3.4,"#ffffff","#c1272d");
  totem2.position.set(10.5,2.9,4.78);g.add(totem2);
  var main=signPlane("台北101／世貿站",13,2.3,"#c1272d","#ffffff",
    "淡水信義線 TAMSUI-XINYI LINE · 出口4/5");
  main.position.set(0,4.1,5.85);g.add(main);
  var main2=signPlane("台北101／世貿站",13,2.3,"#c1272d","#ffffff",
    "往象山 · 往淡水");
  main2.position.set(0,4.1,-5.85);main2.rotation.y=Math.PI;g.add(main2);
  addCollider(MRT_ENTRANCE.x-8.6,MRT_ENTRANCE.z,0.7,5.4);
  addCollider(MRT_ENTRANCE.x+8.6,MRT_ENTRANCE.z,0.7,5.4);
  addCollider(MRT_ENTRANCE.x,MRT_ENTRANCE.z-5.4,8.6,0.7);
})();
(function buildMrtPlatform(){
  var G=mrtGroup,Y=MRT_Y;
  var wallMat=new THREE.MeshStandardMaterial({color:0xe8e2d4,roughness:0.7});
  var redMat=new THREE.MeshStandardMaterial({color:0xc1272d,roughness:0.45,metalness:0.15});
  var floorMat=new THREE.MeshStandardMaterial({map:texPave,roughness:0.35,metalness:0.05});
  var floor=new THREE.Mesh(new THREE.PlaneGeometry(124,20),floorMat);
  floor.rotation.x=-Math.PI/2;floor.position.set(0,Y+0.02,136);floor.receiveShadow=true;G.add(floor);
  box(124,0.6,30,new THREE.MeshStandardMaterial({color:0xd8d2c2,roughness:0.9}),0,Y+7.6,140,G,false);
  box(124,7.6,0.8,wallMat,0,Y+3.8,126.2,G,false);          /* concourse wall */
  box(124,1.1,0.3,redMat,0,Y+5.6,126.7,G,false);           /* red line band */
  box(0.8,7.6,30,wallMat,-62,Y+3.8,140,G,false);
  box(0.8,7.6,30,wallMat,62,Y+3.8,140,G,false);
  box(124,8.6,0.8,new THREE.MeshStandardMaterial({color:0x2c3138,roughness:0.95}),0,Y+3.4,155.4,G,false);
  /* track bed + rails */
  box(124,0.4,9,new THREE.MeshStandardMaterial({color:0x3a3e44,roughness:1}),0,Y-1.35,150.5,G,false);
  [148.6,150.1].forEach(function(rz){
    box(124,0.16,0.22,matSteel,0,Y-1.05,rz,G,false);});
  for(var sl=-58;sl<=58;sl+=4)
    box(1.1,0.14,3.4,new THREE.MeshStandardMaterial({color:0x4a4238,roughness:1}),sl,Y-1.18,149.35,G,false);
  /* platform edge + yellow line + screen doors */
  box(124,1.15,0.7,matConcrete,0,Y-0.55,146.2,G,false);
  box(124,0.06,0.55,new THREE.MeshBasicMaterial({color:0xf2c94c}),0,Y+0.06,145.2,G,false);
  var doorGlass=new THREE.MeshStandardMaterial({color:0xbfe0e2,roughness:0.08,metalness:0.3,
    transparent:true,opacity:0.34,side:THREE.DoubleSide});
  shopGlassMats.push(doorGlass);
  for(var dx=-56;dx<=56;dx+=8){
    box(7.4,3.1,0.18,doorGlass,dx,Y+1.75,146,G,false);
    box(0.35,3.4,0.4,matSteel,dx-3.9,Y+1.7,146,G,false);
    box(7.4,0.5,0.3,redMat,dx,Y+3.55,146,G,false);
  }
  /* hanging signs */
  function hangSign(text,sub,x,z,rotY,bg){
    var sg=signPlane(text,11,2.0,bg||"#c1272d","#ffffff",sub);
    sg.position.set(x,Y+5.3,z);sg.rotation.y=rotY||0;G.add(sg);
    cyl(0.05,0.05,1.6,matSteel,x-4,Y+6.9,z,G,6).castShadow=false;
    cyl(0.05,0.05,1.6,matSteel,x+4,Y+6.9,z,G,6).castShadow=false;
    return sg;
  }
  hangSign("台北101／世貿站","TAIPEI 101 / WORLD TRADE CENTER",0,137,0);
  hangSign("往象山","TO XIANGSHAN · 淡水信義線",-34,137,0,"#23282e");
  hangSign("往淡水","TO TAMSUI · 淡水信義線",34,137,Math.PI,"#23282e");
  hangSign("出口4 往台北101購物中心","EXIT 4 · 出口5 松智路",44,132,0,"#2e5e3a");
  /* line map strip on wall */
  var mapSign=mrtLineSign();
  mapSign.position.set(-24,Y+3.85,126.75);G.add(mapSign);
  var adSign=signPlane("台北101",16,3.4,"#14424a","#ffe9bb","89樓觀景台 · B1美食街 · 購物中心");
  adSign.position.set(26,Y+3.4,126.75);G.add(adSign);
  /* columns, benches, gates, ticket machines */
  for(var cx=-48;cx<=48;cx+=16){
    cyl(0.55,0.62,7.4,wallMat,cx,Y+3.7,134,G,14).castShadow=false;
    cyl(0.72,0.72,0.5,redMat,cx,Y+4.6,134,G,14).castShadow=false;
  }
  [[-28,131],[0,131],[28,131]].forEach(function(p){
    box(6,0.5,1.4,new THREE.MeshStandardMaterial({color:0x8a6a48,roughness:0.8}),p[0],Y+0.62,p[1],G,false);
    box(6,0.9,0.3,new THREE.MeshStandardMaterial({color:0x8a6a48,roughness:0.8}),p[0],Y+1.15,p[1]-0.6,G,false);
  });
  for(var gt=0;gt<5;gt++){
    box(0.7,1.15,3.2,matSteel,-52+gt*3.4,Y+0.58,130,G,false);
    var gateLamp=new THREE.Mesh(new THREE.SphereGeometry(0.14,10,8),
      new THREE.MeshBasicMaterial({color:0x3fd97e}));
    gateLamp.position.set(-52+gt*3.4,Y+1.3,128.8);G.add(gateLamp);
  }
  var gateSign=signPlane("驗票閘門",8,1.6,"#23282e","#ffffff","悠遊卡 EASYCARD");
  gateSign.position.set(-45,Y+3.4,128.6);G.add(gateSign);
  [[52,129],[55.5,129]].forEach(function(p){
    box(1.7,2.5,0.9,new THREE.MeshStandardMaterial({color:0x3a4a5e,roughness:0.5,metalness:0.4}),
      p[0],Y+1.25,p[1],G,false);
    var scr=signPlane("售票機",1.4,0.9,"#10222c","#7ae0c8","TICKETS");
    scr.position.set(p[0],Y+1.85,p[1]+0.48);G.add(scr);
  });
  /* escalator up (exit) at east end */
  for(var es=0;es<7;es++)
    box(5,0.42,1.15,matSteel,50,Y+0.4+es*0.85,138.5-es*1.05,G,false);
  box(0.35,1.3,9,doorGlass,47.2,Y+3.4,135.4,G,false);
  box(0.35,1.3,9,doorGlass,52.8,Y+3.4,135.4,G,false);
  var exitSign=signPlane("出口 EXIT",6,1.6,"#2e5e3a","#ffffff","往地面 · 台北101廣場");
  exitSign.position.set(50,Y+6.2,132.5);G.add(exitSign);
  /* ceiling light strips */
  var stripMat=new THREE.MeshBasicMaterial({color:0xfff3d0});
  for(var lx=-52;lx<=52;lx+=13)box(8,0.14,1.1,stripMat,lx,Y+7.25,138,G,false);
  /* ---- red-line train (arrives and stops at the platform) ---- */
  mrtTrain=new THREE.Group();mrtTrain.userData.moving=true;G.add(mrtTrain);
  var bodyMat=new THREE.MeshStandardMaterial({color:0xe8ecee,roughness:0.28,metalness:0.55});
  var winMat=new THREE.MeshStandardMaterial({color:0x16222c,roughness:0.12,metalness:0.4});
  for(var car=0;car<3;car++){
    var cx2=(car-1)*31;
    box(29,3.6,3.1,bodyMat,cx2,Y+1.55,149.4,mrtTrain,false);
    box(29,0.85,3.16,redMat,cx2,Y+0.55,149.4,mrtTrain,false);
    box(28.6,1.15,3.16,winMat,cx2,Y+2.45,149.4,mrtTrain,false);
    box(28,0.5,2.7,darkRoof(),cx2,Y+3.6,149.4,mrtTrain,false);
    for(var dr=0;dr<4;dr++){
      var doorX=cx2-10.5+dr*7;
      box(2.5,3.0,0.14,matSteel,doorX,Y+1.45,147.8,mrtTrain,false);
      box(0.1,3.0,0.18,winMat,doorX,Y+1.45,147.78,mrtTrain,false);
      box(1.9,1.0,0.16,winMat,doorX,Y+2.35,147.76,mrtTrain,false);
    }
    [-11,11].forEach(function(off){
      box(4.6,0.9,2.5,new THREE.MeshStandardMaterial({color:0x23282e,roughness:0.8}),
        cx2+off,Y-0.65,149.4,mrtTrain,false);});
  }
  function darkRoof(){return new THREE.MeshStandardMaterial({color:0x9aa4aa,roughness:0.5,metalness:0.4});}
  var dest=signPlane("象山",4.6,1.3,"#141414","#ff8c42","淡水信義線");
  dest.position.set(46.2,Y+2.9,149.4);dest.rotation.y=Math.PI/2;mrtTrain.add(dest);
  var dest2=signPlane("淡水",4.6,1.3,"#141414","#ff8c42","淡水信義線");
  dest2.position.set(-46.2,Y+2.9,149.4);dest2.rotation.y=-Math.PI/2;mrtTrain.add(dest2);
  [-1,1].forEach(function(sd){
    var hl=new THREE.Mesh(new THREE.SphereGeometry(0.24,12,10),
      new THREE.MeshBasicMaterial({color:0xfff2c8}));
    hl.position.set(46.1,Y+1.1,149.4+sd*0.95);mrtTrain.add(hl);
  });
  mrtTrain.position.x=0;
})();
function enterMrt(){
  sitting=null;checkUnpaidLeave();
  closePanels();startPlay();
  var fade=document.getElementById("fade");fade.classList.add("on");
  setTimeout(function(){
    clearDynamic();currentFloorId=null;stopRobbery(true);
    player.mode="mrt";player.level=0;
    player.x=18;player.z=138;player.yaw=Math.PI-0.35;player.pitch=0.02;player.vy=0;
    player.floorY=MRT_Y;player.bounds={x:56,z:0};
    player.groundY=MRT_Y;player.y=MRT_Y;
    currentSpot="mrt";zoneState="";updateZones(true);
    setLoc("台北101／世貿站","淡水信義線 · 月台層");
    mrtAnim={t:0};
    if(mrtTrain)mrtTrain.position.x=-120;
    fade.classList.remove("on");
    showToast("列車進站中…往象山方向。走到車門前可以搭捷運",4200);
    playTone(880,0.3,"sine",0.05,660);
    refreshSpotButtons();
  },380);
}
function exitMrt(){
  sitting=null;checkUnpaidLeave();
  closePanels();
  var fade=document.getElementById("fade");fade.classList.add("on");
  setTimeout(function(){
    player.mode="ground";player.level=0;
    player.x=MRT_ENTRANCE.x;player.z=MRT_ENTRANCE.z+11;
    player.yaw=0.35;player.pitch=0.3;player.vy=0;
    player.groundY=0;player.y=0;currentSpot="plaza";
    zoneState="";updateZones(true);
    setLoc("台北101廣場","信義區 · 松智路側");
    fade.classList.remove("on");
    showToast("回到地面，101就在前面");
    refreshSpotButtons();
  },380);
}

/* ================= chairs & tables (sit / place items) ================= */
var SEATS=[],TABLES={},sitting=null;
function currentArea(){
  if(player.mode==="ground")return player.level===1?"mall2":"mall1";
  if(player.mode==="obs")return "obs";
  if(player.mode==="mrt")return "mrt";
  if(player.mode==="dyn"||player.mode==="parking")return "dyn:"+currentFloorId;
  return player.mode;
}
function makeChair(parent,x,y,z,rotY,color){
  var g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=rotY;parent.add(g);
  var mat=new THREE.MeshStandardMaterial({color:color||0x7a4a52,roughness:0.85});
  box(0.95,0.16,0.9,mat,0,0.58,0,g,false);
  box(0.95,1.05,0.16,mat,0,1.18,-0.42,g,false);
  [[-0.38,-0.34],[0.38,-0.34],[-0.38,0.34],[0.38,0.34]].forEach(function(p){
    cyl(0.05,0.05,0.55,matSteel,p[0],0.28,p[1],g,8).castShadow=false;});
  return g;
}
function addSeat(area,x,z,groundY,yaw){
  SEATS.push({area:area,x:x,z:z,y:groundY,yaw:yaw});
}
function itemMesh(name,kind){
  var g=new THREE.Group();
  var icon=iconFor(name,kind);
  var hash=0;for(var i=0;i<name.length;i++)hash=(hash*31+name.charCodeAt(i))%997;
  var col=[0xf2c94c,0xd84a4a,0x7ac74f,0xf28c28,0x8c2f39,0x14424a,0xb8862e][hash%7];
  var mat=new THREE.MeshStandardMaterial({color:col,roughness:0.55,metalness:0.15});
  if(name.indexOf("橘子")>=0){
    var o=new THREE.Mesh(new THREE.SphereGeometry(0.24,14,12),
      new THREE.MeshStandardMaterial({color:0xf28c28,roughness:0.6}));
    o.position.y=0.24;g.add(o);
    var leaf=new THREE.Mesh(new THREE.SphereGeometry(0.11,8,6),matLeaf2);
    leaf.scale.set(1.4,0.35,0.7);leaf.position.set(0.05,0.48,0);g.add(leaf);
  }else if(icon==="飲"){
    cyl(0.17,0.13,0.5,new THREE.MeshStandardMaterial({color:0xf6efdd,roughness:0.5}),0,0.25,0,g,12).castShadow=false;
    cyl(0.035,0.035,0.55,new THREE.MeshStandardMaterial({color:0xd84a4a,roughness:0.5}),0.07,0.62,0,g,8).castShadow=false;
  }else if(kind==="food"){
    cyl(0.42,0.34,0.09,matWhite,0,0.05,0,g,16).castShadow=false;
    var food=new THREE.Mesh(new THREE.SphereGeometry(0.3,14,10),mat);
    food.scale.y=0.6;food.position.y=0.24;g.add(food);
  }else if(icon==="包"){
    box(0.55,0.6,0.3,mat,0,0.3,0,g,false);
    var handle=new THREE.Mesh(new THREE.TorusGeometry(0.2,0.045,8,18,Math.PI),matGold);
    handle.position.y=0.6;g.add(handle);
  }else if(icon==="錶"){
    var watch=new THREE.Mesh(new THREE.TorusGeometry(0.24,0.07,10,24),matGold);
    watch.rotation.x=Math.PI/2;watch.position.y=0.1;g.add(watch);
    cyl(0.17,0.17,0.08,new THREE.MeshStandardMaterial({color:0x16222c,roughness:0.2,metalness:0.5}),0,0.12,0,g,16).castShadow=false;
  }else if(icon==="品"){
    var mini=new THREE.Mesh(loftGeo(0.2,0.26,0.85,0.16),mat101);
    mini.position.y=0.02;g.add(mini);
  }else{
    box(0.5,0.55,0.38,mat,0,0.28,0,g,false);
    box(0.54,0.1,0.42,matGold,0,0.58,0,g,false);
  }
  return g;
}
var TABLE_SPOTS=[[0,0],[-0.58,0.32],[0.58,0.32],[-0.58,-0.36],[0.58,-0.36],[0,0.6]];
function registerTable(id,area,x,z,topY,parent,spots){
  var t=TABLES[id];
  if(!t){t=TABLES[id]={id:id,items:[]};}
  t.area=area;t.x=x;t.z=z;t.topY=topY;t.spots=spots||TABLE_SPOTS;
  t.group=new THREE.Group();t.group.position.set(x,topY,z);parent.add(t.group);
  renderTableItems(t);
  return t;
}
function renderTableItems(t){
  if(!t.group)return;
  while(t.group.children.length){
    var c=t.group.children[0];t.group.remove(c);
    c.traverse(function(o){if(o.geometry)o.geometry.dispose();});
  }
  t.items.forEach(function(it,i){
    var sp=t.spots[i%t.spots.length];
    var m=itemMesh(it.name,it.kind);
    m.position.set(sp[0],0.02,sp[1]);
    m.rotation.y=i*0.7;
    t.group.add(m);
  });
}
function nearSeat(){
  var area=currentArea(),best=null,bd=3.4;
  SEATS.forEach(function(st){
    if(st.area!==area)return;
    var d=Math.hypot(player.x-st.x,player.z-st.z);
    if(d<bd){bd=d;best=st;}
  });
  return best;
}
function nearTable(){
  var area=currentArea(),best=null,bd=sitting?5.2:4.4;
  Object.keys(TABLES).forEach(function(id){
    var t=TABLES[id];
    if(t.area!==area||!t.group||!t.group.parent)return;
    var d=Math.hypot(player.x-t.x,player.z-t.z);
    if(d<bd){bd=d;best=t;}
  });
  return best;
}
function sitDown(seat){
  sitting={seat:seat,px:player.x,pz:player.z};
  player.x=seat.x;player.z=seat.z;player.yaw=seat.yaw;player.pitch=-0.04;
  player.vy=0;
  showToast("坐下了，可以轉頭看四周；按「站起來」或移動鍵起身");
  playTone(392,0.14,"sine",0.05,523);
}
function standUp(){
  if(!sitting)return;
  var seat=sitting.seat;
  player.x=sitting.px;player.z=sitting.pz;
  /* if the old spot is somehow inside furniture, step out in front */
  if(Math.hypot(player.x-seat.x,player.z-seat.z)<0.8){
    player.x=seat.x-Math.sin(seat.yaw)*1.5;
    player.z=seat.z-Math.cos(seat.yaw)*1.5;
  }
  sitting=null;
  clampPlayer();
  player.groundY=modeGroundY();player.y=player.groundY;player.vy=0;
  showToast("站起來了");
}
function placeOnTable(t){
  if(selIdx<0||!inventory[selIdx]){
    showToast("先點下方道具欄，選一個物品再放上桌");return;}
  if(t.items.length>=t.spots.length){
    showToast("這張桌子放滿了（最多 "+t.spots.length+" 件）");return;}
  var it=inventory[selIdx],name=it.name,kind=it.kind;
  removeItem(name,1);
  t.items.push({name:name,kind:kind});
  renderTableItems(t);renderHotbar();
  showToast("把「"+name+"」放到桌上了（桌上 "+t.items.length+" 件）");
  playTone(660,0.12,"sine",0.05,880);
}
function takeFromTable(t){
  if(!t.items.length){showToast("桌上沒有東西");return;}
  var it=t.items.pop();
  renderTableItems(t);
  selIdx=addItem(it.name,it.kind,1);
  hotPage=Math.floor(selIdx/8);renderHotbar();
  showToast("把「"+it.name+"」拿回道具欄");
  playTone(880,0.12,"sine",0.05,660);
}
/* static seats/tables: mall benches + cafe tables, 89F rest, MRT benches */
(function buildStaticSeats(){
  /* mall atrium benches (existing) as seats, facing out */
  [[-15,0,-Math.PI/2],[15,0,Math.PI/2],[0,-17,0],[0,17,Math.PI]].forEach(function(b){
    addSeat("mall1",b[0]-1.1,b[1],0,b[2]);
    addSeat("mall1",b[0]+1.1,b[1],0,b[2]);
  });
  /* mall cafe tables (existing round tables) + chairs */
  [[-30,-38],[-18,-38],[30,-38],[42,-38],[-30,38],[30,38]].forEach(function(p,i){
    registerTable("mall-cafe"+i,"mall1",p[0],p[1],1.02,interiorGroup);
    makeChair(interiorGroup,p[0],0,p[1]-1.9,0,0x2e5e4e);
    makeChair(interiorGroup,p[0],0,p[1]+1.9,Math.PI,0x2e5e4e);
    addSeat("mall1",p[0],p[1]-1.9,0,Math.PI);
    addSeat("mall1",p[0],p[1]+1.9,0,0);
  });
  /* 2F balcony rest chairs + tables */
  [[-30,38],[30,38],[-30,-38],[30,-38]].forEach(function(p,i){
    cyl(1.05,1.05,0.14,matMarble,p[0],8.95,p[1],interiorGroup,18).castShadow=false;
    cyl(0.12,0.12,0.9,matSteel,p[0],8.45,p[1],interiorGroup,8).castShadow=false;
    registerTable("mall2-rest"+i,"mall2",p[0],p[1],9.02,interiorGroup);
    makeChair(interiorGroup,p[0],8,p[1]-1.9,0,0x8c4a5e);
    makeChair(interiorGroup,p[0],8,p[1]+1.9,Math.PI,0x8c4a5e);
    addSeat("mall2",p[0],p[1]-1.9,8,Math.PI);
    addSeat("mall2",p[0],p[1]+1.9,8,0);
  });
  /* 89F rest area */
  [[-16,7],[9,-17]].forEach(function(p,i){
    cyl(1.1,1.1,0.14,matMarble,p[0],OBS_Y+0.95,p[1],scene,18).castShadow=false;
    cyl(0.12,0.12,0.9,matSteel,p[0],OBS_Y+0.45,p[1],scene,8).castShadow=false;
    registerTable("obs-rest"+i,"obs",p[0],p[1],OBS_Y+1.02,scene);
    makeChair(scene,p[0]-1.9,OBS_Y,p[1],Math.PI/2,0x3a4a5e);
    makeChair(scene,p[0]+1.9,OBS_Y,p[1],-Math.PI/2,0x3a4a5e);
    addSeat("obs",p[0]-1.9,p[1],OBS_Y,Math.PI/2);
    addSeat("obs",p[0]+1.9,p[1],OBS_Y,-Math.PI/2);
  });
  /* MRT platform benches */
  [[-28,131],[0,131],[28,131]].forEach(function(p){
    addSeat("mrt",p[0]-1.6,p[1],MRT_Y,Math.PI);
    addSeat("mrt",p[0]+1.6,p[1],MRT_Y,Math.PI);
  });
})();

(function buildStaticStaff(){
  /* mall 1F checkout + staff */
  buildCheckoutCounter(interiorGroup,34,0,24,-Math.PI/2);
  makeCapyNPC(interiorGroup,36.2,0,24,Math.PI,0x8c2f39,"收銀員",0x8c2f39);
  addCheckout("mall1",31.8,24,"1F收銀台");
  addCollider(34,24,1.4,3.2);
  makeCapyNPC(interiorGroup,-24,0,-17.6,-Math.PI/2,0x14424a,"服務台",null);
  makeCapyNPC(interiorGroup,10,0,52,Math.PI,0x24406e,"保全",0x1c2c4e);
  var cleaner=makeCapyNPC(interiorGroup,12,0,-12,0.8,0x2e7a6e,"清潔人員",0x2e7a6e);
  var mop=cyl(0.035,0.035,1.5,matSteel,0.42,0.72,0.38,cleaner,8);
  mop.rotation.z=0.5;mop.castShadow=false;
  box(0.42,0.3,0.42,new THREE.MeshStandardMaterial({color:0xf2c94c,roughness:0.7}),
    0.72,0.15,0.38,cleaner,false);
  makeCapyNPC(interiorGroup,-16.4,0,55.6,Math.PI/2,0x2b2f36,"店員",null); /* Apple, behind counter */
  makeCapyNPC(interiorGroup,-22.6,0,-55.6,-Math.PI/2,0x123524,"店員",null);
  /* mall 2F checkout + staff */
  buildCheckoutCounter(interiorGroup,34,8,33,-Math.PI/2);
  makeCapyNPC(interiorGroup,36.2,8,33,Math.PI,0x8c2f39,"收銀員",0x8c2f39);
  addCheckout("mall2",31.8,33,"2F收銀台");
  makeCapyNPC(interiorGroup,-17.3,8,-55.6,-Math.PI/2,0x0abab5,"店員",null);
  /* 89F cashier at souvenir counter */
  makeCapyNPC(scene,16.2,OBS_Y,16.2,Math.PI*0.75,0x8c2f39,"收銀員",0x8c2f39);
  addCheckout("obs",12.6,12.6,"89F收銀台");
  makeCapyNPC(scene,-16.2,OBS_Y,-16.2,-Math.PI/4,0x4a3220,"店員",null);
  /* MRT station staff */
  makeCapyNPC(mrtGroup,-45,MRT_Y,133.6,Math.PI,0xc1272d,"站務員",0xc1272d);
})();

/* ================= restrooms & public facilities ================= */
var WC_Y=-30,WC_CZ=-320,wcGroup=new THREE.Group(),wcReturn=null;
wcGroup.visible=false;scene.add(wcGroup);
var WC_DOORS=[],FACILITIES=[],WC_STALLS=[],WC_FIXTURES=[],WC_NPCS=[];
var wcBusy=false,wcNeedsFlush=false,wcHandsDirty=false,wcLastStall=null;
function addWcDoor(area,x,z){WC_DOORS=WC_DOORS.filter(function(d){return d.area!==area;});
  WC_DOORS.push({area:area,x:x,z:z});}
function addFacility(area,x,z,label,btn,msg){
  FACILITIES.push({area:area,x:x,z:z,label:label,btn:btn,msg:msg});}
function wcDoorSign(parent,x,y,z,rotY,text){
  /* Real restroom entrance set into a tiled wall: door frame, two solid
     door leaves with handles/kick plates, men/women/accessible signs.
     No glowing slab, no translucent portal panel. */
  var g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=rotY;parent.add(g);
  var tile=new THREE.MeshStandardMaterial({color:0xdfe9e6,roughness:0.35});
  var frame=new THREE.MeshStandardMaterial({color:0x8a6a48,roughness:0.6});
  var leafM=new THREE.MeshStandardMaterial({color:0x3e6b7a,roughness:0.55});
  var leafW=new THREE.MeshStandardMaterial({color:0x8a4a63,roughness:0.55});
  box(5.6,5.9,0.35,tile,0,2.95,-0.18,g,false);               /* tiled wall */
  box(5.6,0.5,0.42,frame,0,5.15,0,g,false);                  /* header */
  [-2.65,0,2.65].forEach(function(px){
    box(0.3,5.0,0.42,frame,px,2.5,0,g,false);});             /* frame posts */
  [[-1.33,leafM,"男廁 MEN","#1c4a7a"],[1.33,leafW,"女廁 WOMEN","#a83a5e"]]
  .forEach(function(d){
    box(2.35,4.7,0.14,d[1],d[0],2.42,0.06,g,false);          /* door leaf */
    box(2.0,3.6,0.05,d[1],d[0],2.62,0.15,g,false);           /* recessed panel */
    box(2.35,0.55,0.06,matSteel,d[0],0.36,0.15,g,false);     /* kick plate */
    var hd=cyl(0.045,0.045,0.85,matSteel,d[0]+(d[0]<0?0.92:-0.92),2.45,0.3,g,8);
    hd.castShadow=false;                                     /* pull handle */
    [-0.8,0.8].forEach(function(hy){
      box(0.16,0.4,0.08,matSteel,d[0]+(d[0]<0?-1.12:1.12),2.45+hy*1.6,0.14,g,false);});
    var ps=signPlane(d[2],1.9,0.62,d[3],"#ffffff");
    ps.position.set(d[0],4.35,0.2);g.add(ps);                /* pictogram sign */
  });
  var acc=signPlane("無障礙 · 親子",2.2,0.6,"#2e7a4e","#ffffff");
  acc.position.set(0,5.62,0.25);g.add(acc);
  var sg=signPlane(text||"洗手間 WC",3.6,1.0,"#14424a","#ffffff","男廁 · 女廁 · 無障礙親子廁所");
  sg.position.set(0,6.45,0.2);g.add(sg);
  return g;
}
(function buildRestroom(){
  var G=wcGroup,Y=WC_Y,CZ=WC_CZ;
  var tileMat=new THREE.MeshStandardMaterial({color:0xe8f0ee,roughness:0.35});
  var wallMat=new THREE.MeshStandardMaterial({color:0xd8e4e0,roughness:0.7});
  var tileCv=document.createElement("canvas");tileCv.width=tileCv.height=256;
  var tg=tileCv.getContext("2d");tg.fillStyle="#e6efec";tg.fillRect(0,0,256,256);
  tg.strokeStyle="#b9cbc6";tg.lineWidth=4;
  for(var ti=0;ti<=4;ti++){tg.beginPath();tg.moveTo(ti*64,0);tg.lineTo(ti*64,256);tg.stroke();
    tg.beginPath();tg.moveTo(0,ti*64);tg.lineTo(256,ti*64);tg.stroke();}
  var tileTex=new THREE.CanvasTexture(tileCv);
  tileTex.wrapS=tileTex.wrapT=THREE.RepeatWrapping;tileTex.repeat.set(10,6);
  tileTex.colorSpace=THREE.SRGBColorSpace;
  var floor=new THREE.Mesh(new THREE.PlaneGeometry(30,18),
    new THREE.MeshStandardMaterial({map:tileTex,roughness:0.3}));
  floor.rotation.x=-Math.PI/2;floor.position.set(0,Y+0.02,CZ);G.add(floor);
  box(30,0.5,18,new THREE.MeshStandardMaterial({color:0xf2ecdd,roughness:0.9}),0,Y+6.4,CZ,G,false);
  box(30,6.4,0.7,wallMat,0,Y+3.2,CZ-9,G,false);
  box(30,6.4,0.7,wallMat,0,Y+3.2,CZ+9,G,false);
  box(0.7,6.4,18,wallMat,-15,Y+3.2,CZ,G,false);
  box(0.7,6.4,18,wallMat,15,Y+3.2,CZ,G,false);
  var strip=new THREE.MeshBasicMaterial({color:0xfff6e0});
  [-9,0,9].forEach(function(x){box(6,0.14,1.1,strip,x,Y+6.1,CZ,G,false);});
  /* three zones: men / accessible-family / women */
  var zones=[{x:-9.5,label:"男廁 MEN",color:"#1c4a7a"},
             {x:0,label:"無障礙 · 親子廁所",color:"#2e7a4e"},
             {x:9.5,label:"女廁 WOMEN",color:"#a83a5e"}];
  zones.forEach(function(zn){
    var sg=signPlane(zn.label,6.4,1.6,zn.color,"#ffffff");
    sg.position.set(zn.x,Y+5.2,CZ-8.55);G.add(sg);
    box(0.35,4.6,7,tileMat,zn.x-4.6,Y+2.3,CZ-4.8,G,false);
  });
  function toilet(x,z){
    var g=new THREE.Group();g.position.set(x,Y,z);G.add(g);
    box(0.95,1.15,0.45,matWhite,0,0.95,-0.55,g,false);
    var bowl=cyl(0.42,0.3,0.62,matWhite,0,0.42,0.05,g,14);bowl.castShadow=false;
    var seat=new THREE.Mesh(new THREE.TorusGeometry(0.4,0.09,10,22),matWhite);
    seat.rotation.x=Math.PI/2;seat.position.set(0,0.76,0.05);g.add(seat);
    cyl(0.09,0.09,0.1,matSteel,0,1.58,-0.55,g,10).castShadow=false;
    return g;
  }
  function stall(x,z,zone){
    box(0.14,3.4,2.6,tileMat,x-1.25,Y+1.7,z,G,false);
    box(0.14,3.4,2.6,tileMat,x+1.25,Y+1.7,z,G,false);
    /* hinged stall door: opens/closes for real, lock indicator flips
       green (free) / red (in use), floor gap + handle + kick plate */
    var doorM=new THREE.MeshStandardMaterial({color:0x7fa8b5,roughness:0.5});
    var hinge=new THREE.Group();hinge.userData.noCol=true;hinge.position.set(x-1.18,Y,z+1.3);G.add(hinge);
    box(2.36,2.9,0.1,doorM,1.18,1.95,0,hinge,false);
    box(2.36,0.18,0.12,matSteel,1.18,0.62,0,hinge,false);
    var knob=cyl(0.07,0.07,0.16,matSteel,2.13,1.95,0.12,hinge,10);
    knob.rotation.x=Math.PI/2;knob.castShadow=false;
    var indMat=new THREE.MeshStandardMaterial({color:0x2e7a4e,roughness:0.5});
    box(0.34,0.16,0.06,indMat,2.13,2.3,0.08,hinge,false);
    /* toilet-paper dispenser + roll inside the stall */
    box(0.42,0.5,0.18,matSteel,x+1.05,Y+1.55,z-0.5,G,false);
    var roll=cyl(0.13,0.13,0.3,matWhite,x+1.0,Y+1.28,z-0.5,G,12);
    roll.rotation.z=Math.PI/2;roll.castShadow=false;
    toilet(x,z-0.35);
    hinge.rotation.y=-1.9; /* free stall: door stands open, walk in */
    var rec={x:x,z:z,zone:zone,door:hinge,indMat:indMat,occupied:false,doorTarget:-1.9};
    WC_STALLS.push(rec);
    WC_FIXTURES.push({kind:"toilet",zone:zone,x:x,z:z-0.35,stall:rec,
      label:(zone==="men"?"男廁隔間":zone==="women"?"女廁隔間":"無障礙 · 親子廁所隔間")});
    return rec;
  }
  /* men: stalls + urinals */
  stall(-12.2,CZ-6.2,"men");stall(-9.5,CZ-6.2,"men");
  [-6.6,-5.2].forEach(function(x){
    var u=cyl(0.34,0.22,0.95,matWhite,x,Y+1.05,CZ-8.2,G,12);u.castShadow=false;
    box(0.8,1.5,0.24,tileMat,x,Y+1.5,CZ-8.55,G,false);
    box(0.08,1.9,0.9,tileMat,x+0.55,Y+1.6,CZ-8.05,G,false); /* divider */
    WC_FIXTURES.push({kind:"urinal",zone:"men",x:x,z:CZ-8.2,stall:null,label:"男廁小便斗"});
  });
  /* accessible/family: big stall + baby changing table + grab bars */
  stall(-1.2,CZ-6.2,"family");
  box(2.6,0.18,1.2,new THREE.MeshStandardMaterial({color:0xf2c9d8,roughness:0.7}),
    2.6,Y+1.5,CZ-7.6,G,false);
  var babySign=signPlane("尿布台",2.2,0.9,"#a83a5e","#ffffff");
  babySign.position.set(2.6,Y+2.9,CZ-8.55);G.add(babySign);
  [-2.6,0.2].forEach(function(x){
    var bar=cyl(0.05,0.05,1.7,matSteel,x,Y+1.35,CZ-6.9,G,8);
    bar.rotation.x=Math.PI/2;bar.castShadow=false;
  });
  /* women: stalls */
  stall(6.8,CZ-6.2,"women");stall(9.5,CZ-6.2,"women");stall(12.2,CZ-6.2,"women");
  /* sinks + mirrors + dryer + paper + trash (shared counter) */
  box(24,1.05,1.5,matMarble,0,Y+0.55,CZ+7.6,G,false);
  for(var sk=-10;sk<=10;sk+=4){
    var basin=cyl(0.52,0.4,0.28,matWhite,sk,Y+1.18,CZ+7.6,G,16);basin.castShadow=false;
    cyl(0.05,0.05,0.55,matSteel,sk,Y+1.5,CZ+8.15,G,8).castShadow=false;
    box(0.5,0.1,0.12,matSteel,sk,Y+1.78,CZ+7.95,G,false);
    var mirror=new THREE.Mesh(new THREE.PlaneGeometry(2.6,2.2),
      new THREE.MeshStandardMaterial({color:0xcfe4ea,roughness:0.05,metalness:0.85}));
    mirror.position.set(sk,Y+3.1,CZ+8.58);mirror.rotation.y=Math.PI;G.add(mirror);
  }
  [-13,13].forEach(function(x){
    box(0.9,1.5,0.6,new THREE.MeshStandardMaterial({color:0xe8ecee,roughness:0.4,metalness:0.4}),
      x,Y+2.1,CZ+8.2,G,false);
    var dry=signPlane("烘手機",1.1,0.6,"#14424a","#ffffff");
    dry.position.set(x,Y+3.2,CZ+8.55);dry.rotation.y=Math.PI;G.add(dry);
    cyl(0.5,0.42,1.15,new THREE.MeshStandardMaterial({color:0x5a6a74,roughness:0.6,metalness:0.4}),
      x,Y+0.58,CZ+5.6,G,14).castShadow=false;
  });
  var paper=signPlane("擦手紙",1.6,0.8,"#ffffff","#14424a");
  paper.position.set(0,Y+3.4,CZ+8.58);paper.rotation.y=Math.PI;G.add(paper);
  /* exit door + facilities in the lobby corner */
  var exitSign=signPlane("出口 EXIT",4.6,1.5,"#2e5e3a","#ffffff","回商場");
  exitSign.position.set(13.8,Y+5.2,CZ);exitSign.rotation.y=-Math.PI/2;G.add(exitSign);
  box(0.24,4.8,3.2,new THREE.MeshStandardMaterial({color:0x3e6b7a,roughness:0.55}),
    14.6,Y+2.4,CZ,G,false);                                   /* solid exit door */
  box(0.1,0.16,2.4,matSteel,14.42,Y+2.2,CZ,G,false);         /* push bar */
  box(0.08,0.6,3.2,matSteel,14.45,Y+0.35,CZ,G,false);        /* kick plate */
  /* drinking fountain + lockers + nursing room sign */
  box(1.1,1.5,0.9,matSteel,-13.8,Y+0.75,CZ+2,G,false);
  var drinkSign=signPlane("飲水機",1.7,0.85,"#1c4a7a","#ffffff");
  drinkSign.position.set(-14.55,Y+2.5,CZ+2);drinkSign.rotation.y=Math.PI/2;G.add(drinkSign);
  for(var lk=0;lk<4;lk++)
    box(1.15,2.6,0.8,new THREE.MeshStandardMaterial({color:0x7a8a94,roughness:0.5,metalness:0.5}),
      -13.9,Y+1.3,CZ-3.4+lk*1.3,G,false);
  var lockSign=signPlane("寄物櫃",2.6,0.95,"#23282e","#ffffff","LOCKERS");
  lockSign.position.set(-14.55,Y+3.5,CZ-1.4);lockSign.rotation.y=Math.PI/2;G.add(lockSign);
  var nurseSign=signPlane("哺乳室",3.2,1.2,"#a83a5e","#ffffff","親子友善空間");
  nurseSign.position.set(-9,Y+4.4,CZ+8.58);nurseSign.rotation.y=Math.PI;G.add(nurseSign);
})();

/* NPC restroom users: queue at the women's stalls, wash at the sinks,
   one cycles queue -> stall (door shut, red indicator) -> flush ->
   wash hands -> exit, so the restroom feels alive and occupied. */
(function buildWcNpcs(){
  function addNpc(x,z,ry,seed,skirt){
    var p=makeHuman({seed:seed,skirt:!!skirt,shortSleeve:seed%2===0,bag:seed%3===0});
    p.g.userData.human=true;
    p.g.position.set(x,WC_Y,z);p.g.rotation.y=ry;wcGroup.add(p.g);
    var n={p:p,x:x,z:z,ry:ry,state:"idle",t:Math.random()*4,tx:x,tz:z,stall:null};
    WC_NPCS.push(n);return n;
  }
  addNpc(9.5,WC_CZ-2.6,-Math.PI/2,41,true);        /* queue front (women) */
  addNpc(9.5,WC_CZ-0.9,-Math.PI/2,42,true);        /* queue second */
  addNpc(-6,WC_CZ+6.2,Math.PI/2,43,false);         /* washing hands (men side sink) */
  addNpc(3.4,WC_CZ+2.2,-Math.PI/2,44,true);        /* waiting near family room */
  WC_NPCS[0].state="queueWait";WC_NPCS[0].t=5;
})();
function wcSetOccupied(stall,on){
  if(!stall)return;stall.occupied=on;
  stall.doorTarget=on?0:-1.9;
  stall.indMat.color.setHex(on?0xc1272d:0x2e7a4e);
}
function wcNpcUpdate(dt,t){
  if(player.mode!=="wc")return;
  WC_STALLS.forEach(function(st){
    st.door.rotation.y+=(st.doorTarget-st.door.rotation.y)*Math.min(1,dt*5);
  });
  WC_NPCS.forEach(function(n,idx){
    n.t-=dt;
    var moving=false;
    if(n.state==="walk"){
      var dx=n.tx-n.x,dz=n.tz-n.z,d=Math.hypot(dx,dz);
      if(d<0.18){n.state=n.next||"idle";n.t=n.nextT||3;
        if(n.state==="inStall"&&n.stall)wcSetOccupied(n.stall,true);}
      else{n.x+=dx/d*dt*1.25;n.z+=dz/d*dt*1.25;moving=true;
        n.ry=Math.atan2(-dz,dx);}
    }else if(n.state==="queueWait"&&n.t<=0){
      var free=null;
      WC_STALLS.forEach(function(st){if(st.zone==="women"&&!st.occupied&&!free)free=st;});
      if(free){n.stall=free;free.occupied=true; /* reserve; door stays open until inside */
        n.tx=free.x;n.tz=free.z+2.3;n.state="walk";n.next="enterStall";n.nextT=0.4;}
      else n.t=2;
    }else if(n.state==="enterStall"&&n.t<=0){
      n.tx=n.stall.x;n.tz=n.stall.z-0.1;n.state="walk";n.next="inStall";n.nextT=6;
    }else if(n.state==="inStall"&&n.t<=0){
      if(player.mode==="wc"){playTone(300,0.3,"sine",0.03,150);}
      wcSetOccupied(n.stall,false);n.stall=null;
      n.tx=6;n.tz=WC_CZ+6.2;n.state="walk";n.next="wash";n.nextT=3.5;
    }else if(n.state==="wash"&&n.t<=0){
      n.tx=12.6;n.tz=WC_CZ;n.state="walk";n.next="leave";n.nextT=0.5;
    }else if(n.state==="leave"&&n.t<=0){
      n.x=9.5;n.z=WC_CZ-0.9;n.tx=9.5;n.tz=WC_CZ-2.6;
      n.state="walk";n.next="queueWait";n.nextT=7;
    }
    n.p.g.position.set(n.x,WC_Y,n.z);
    n.p.g.rotation.y=n.ry;
    var mode=moving?"walk":(n.state==="wash"||idx===2?"scan":"idle");
    if(n.state==="inStall")mode="sit";
    animateHuman(n.p,mode,t,dt);
    if(n.state==="inStall")n.p.g.position.y=WC_Y-0.55;
  });
}
/* ---- actually using the toilet ---- */
function wcNearestFixture(){
  var best=null,bd=3.0;
  WC_FIXTURES.forEach(function(f){
    var d=Math.hypot(player.x-f.x,player.z-f.z);
    if(d<bd){bd=d;best=f;}
  });
  return best;
}
function useToilet(f){
  if(wcBusy||!f)return;
  if(f.stall&&f.stall.occupied){
    showToast("這間有人使用中（門上是紅色），換一間或排隊等一下",4200);return;}
  wcBusy=true;wcLastStall=f.stall||null;
  if(f.stall){
    wcSetOccupied(f.stall,true); /* door swings shut + red indicator */
    player.yaw=Math.PI;player.pitch=-0.06; /* sit facing the closed door */
  }else{
    player.yaw=0;player.pitch=-0.12;
  }
  player.velX=0;player.velZ=0;
  showToast(f.kind==="urinal"?"使用小便斗中…":"關上隔間門，坐下來上廁所中…",3400);
  playTone(520,0.12,"sine",0.04,660);
  setTimeout(function(){playTone(340,0.5,"sine",0.035,210);},900);
  setTimeout(function(){
    wallet.bladder=0;wcNeedsFlush=true;wcHandsDirty=true;wcBusy=false;
    updateWallet();
    showToast("舒服多了，尿意歸零。記得按「沖水」，再去洗手",4600);
    playTone(784,0.16,"sine",0.05,1046);
    updatePrompt();
  },3200);
}
function flushToilet(){
  if(wcBusy)return;
  showToast("嘩啦——沖水完成，乾乾淨淨");
  playTone(320,0.35,"sine",0.05,140);
  setTimeout(function(){playTone(520,0.2,"sine",0.04,760);},320);
  wcNeedsFlush=false;
  if(wcLastStall){wcSetOccupied(wcLastStall,false);wcLastStall=null;}
  updatePrompt();
}
function washHands(){
  if(wcBusy)return;
  wcBusy=true;
  player.yaw=Math.PI; /* face the mirror/sinks */
  showToast("洗手、抹肥皂、沖乾淨…烘手機呼呼吹乾",3400);
  playTone(740,0.25,"sine",0.04,980);
  setTimeout(function(){playTone(980,0.3,"sine",0.035,1240);},700);
  setTimeout(function(){
    wcBusy=false;wcHandsDirty=false;
    showToast("手洗乾淨了，可以離開洗手間");
    updatePrompt();
  },2200);
}
function enterWc(){
  closePanels();startPlay();
  wcReturn={mode:player.mode,x:player.x,z:player.z,yaw:player.yaw,pitch:player.pitch,
    level:player.level,floorY:player.floorY,bounds:player.bounds,placeId:player.placeId||null,
    loc:locNameEl.textContent,sub:locSubEl.textContent,spot:currentSpot};
  var fade=document.getElementById("fade");fade.classList.add("on");
  setTimeout(function(){
    sitting=null;
    player.mode="wc";player.x=11;player.z=WC_CZ;player.yaw=Math.PI/2;player.pitch=0.02;
    player.vy=0;player.floorY=WC_Y;player.groundY=WC_Y;player.y=WC_Y;
    zoneState="";updateZones(true);
    setLoc("洗手間","男廁 · 女廁 · 無障礙親子廁所");
    fade.classList.remove("on");
    showToast("進到洗手間了：男廁／女廁／無障礙親子廁所分開。走到隔間或小便斗前按「上廁所」，再沖水、洗手",5600);
  },340);
}
function exitWc(){
  closePanels();
  var fade=document.getElementById("fade");fade.classList.add("on");
  setTimeout(function(){
    var r=wcReturn||{mode:"ground",x:0,z:40,yaw:0,pitch:0.1,level:0,floorY:0,
      loc:"台北101購物中心",sub:"一樓中庭 · 近實景重建",spot:"mall"};
    player.mode=r.mode;player.x=r.x;player.z=r.z;player.yaw=r.yaw;player.pitch=r.pitch;
    player.level=r.level;player.floorY=r.floorY;player.bounds=r.bounds;player.vy=0;
    if(r.placeId)player.placeId=r.placeId;
    player.groundY=modeGroundY();player.y=player.groundY;
    currentSpot=r.spot;zoneState="";updateZones(true);
    setLoc(r.loc,r.sub);
    fade.classList.remove("on");
    showToast(wcHandsDirty?"回到外面了（下次記得洗手喔）":"回到外面了");
  },340);
}
/* static WC doors + facilities */
(function buildStaticFacilities(){
  wcDoorSign(interiorGroup,57.5,0,-26,-Math.PI/2);
  addWcDoor("mall1",54.5,-26);
  wcDoorSign(interiorGroup,57.5,8,-26,-Math.PI/2);
  addWcDoor("mall2",54.5,-26);
  wcDoorSign(scene,-7.7,OBS_Y,0,-Math.PI/2,"洗手間 WC");
  addWcDoor("obs",-10.6,0);
  /* ATM (Taipei Fubon Bank is a real 1F tenant) + drinking fountain + lockers */
  box(1.6,2.7,1.0,new THREE.MeshStandardMaterial({color:0x14424a,roughness:0.45,metalness:0.4}),
    52,1.35,20,interiorGroup,false);
  var atmSign=signPlane("ATM",1.5,0.9,"#0e7a5e","#ffffff","台北富邦銀行");
  atmSign.position.set(51.15,2.2,20);atmSign.rotation.y=-Math.PI/2;interiorGroup.add(atmSign);
  addFacility("mall1",50.5,20,"ATM · 台北富邦銀行","查看","ATM只能查餘額、領錢、存款、轉帳，不能申請帳號；開戶請去銀行分行櫃檯、郵局櫃檯，或用手機申請數位帳戶");

  /* Real branch near 101: 星展銀行市府分行, 松智路1號1樓 (east side of
     Songzhi Rd, NE of the tower). Account opening / credit card / loans
     happen at this branch counter -- a normal ATM cannot open accounts. */
  (function buildBankBranch(){
    /* Enterable branch: doorway in the west glass front, counter
       desks inside; the interact prompt sits at the indoor counter. */
    var bx=218,bz=-70;
    var wallMat=new THREE.MeshStandardMaterial({color:0x9fb0ba,roughness:0.6,metalness:0.25});
    box(36,32,58,wallMat,bx,28,bz,scene);            /* tower above branch */
    box(36,0.3,58,matWhite,bx,0.15,bz,scene,false);  /* branch floor */
    box(1,12,58,wallMat,bx+18,6,bz,scene);           /* back wall */
    box(36,12,1,wallMat,bx,6,bz-29,scene);
    box(36,12,1,wallMat,bx,6,bz+29,scene);
    /* west glass front with a 16m doorway gap in the middle */
    box(1,12,21,matGlassDark,bx-18,6,bz-18.5,scene,false);
    box(1,12,21,matGlassDark,bx-18,6,bz+18.5,scene,false);
    box(1,4,16,matGlassDark,bx-18,10,bz,scene,false);
    box(1.2,1.1,46,new THREE.MeshStandardMaterial({color:0x1d4e89,roughness:0.5}),bx-19,7.6,bz,scene,false);
    var bSign=signPlane("星展銀行 市府分行",26,4.2,"#123a6d","#ffffff","松智路1號 · 分行櫃檯開戶");
    bSign.position.set(bx-19.7,10.5,bz);bSign.rotation.y=-Math.PI/2;scene.add(bSign);
    var cSign=signPlane("櫃檯開戶 · 信用卡 · 貸款",18,2.6,"#ffffff","#123a6d","走進分行到櫃檯辦理 · ATM只能領錢／存款／轉帳／查餘額");
    cSign.position.set(bx-19.7,5.6,bz+18.5);cSign.rotation.y=-Math.PI/2;scene.add(cSign);
    var inSign=signPlane("分行櫃檯",14,2.4,"#123a6d","#ffffff","開戶 · 信用卡 · 貸款");
    inSign.position.set(bx+12,4.6,bz);inSign.rotation.y=-Math.PI/2;scene.add(inSign);
    for(var ci=-1;ci<=1;ci++){
      box(2.4,1.15,8,matWhite,bx+9,0.58,bz+ci*12,scene,false);
      box(2.8,0.12,8.4,new THREE.MeshStandardMaterial({color:0x1d4e89,roughness:0.5}),
        bx+9,1.2,bz+ci*12,scene,false);
    }
    addCollider(bx+18,bz,1,29);addCollider(bx,bz-29,18,1);addCollider(bx,bz+29,18,1);
    addCollider(bx-18,bz-18.5,1,10.5);addCollider(bx-18,bz+18.5,1,10.5);
    addCollider(bx+9,bz,1.6,20);
  })();
  box(1.1,1.5,0.9,matSteel,-20,0.75,-20,interiorGroup,false);
  var drink2=signPlane("飲水機",1.7,0.85,"#1c4a7a","#ffffff");
  drink2.position.set(-20,2.4,-20.5);drink2.rotation.y=Math.PI;interiorGroup.add(drink2);
  addFacility("mall1",-20,-18.4,"飲水機","喝水","喝了一口冰水，舒服");
  for(var lk2=0;lk2<4;lk2++)
    box(1.15,2.6,0.8,new THREE.MeshStandardMaterial({color:0x7a8a94,roughness:0.5,metalness:0.5}),
      -56,1.3,10+lk2*1.3,interiorGroup,false);
  var lock2=signPlane("寄物櫃",2.6,0.95,"#23282e","#ffffff","LOCKERS");
  lock2.position.set(-55.3,3.5,11.9);lock2.rotation.y=Math.PI/2;interiorGroup.add(lock2);
  addFacility("mall1",-54,11.9,"寄物櫃","查看","寄物櫃還有空位，投幣功能敬請期待");
  var nurse2=signPlane("哺乳室 · 親子廁所",4.6,1.4,"#a83a5e","#ffffff","往洗手間方向");
  nurse2.position.set(56.5,4.6,-18);nurse2.rotation.y=-Math.PI/2;interiorGroup.add(nurse2);
})();

/* ================= player ================= */
var player={x:128,z:118,y:0,vy:0,yaw:0.82,pitch:0.52,mode:"ground",groundY:0,onGround:true,level:0,floorY:0,bounds:{x:57,z:43}};
var started=false,elevating=false;
var keys={},joyVec={x:0,y:0},runHeld=false;
var MODES={
  ground:{name:"台北101廣場",sub:"信義區 · 松智路側"},
  obs:{name:"89樓觀景台",sub:"室內觀景台 · 高382公尺"},
  deck:{name:"91樓戶外平台",sub:"戶外觀景台 · 風很大"},
  damper:{name:"風阻尼球",sub:"87樓 · 660公噸金色鋼球"},
  xiang:{name:"象山觀景台",sub:"六巨石 · 看101的經典角度"}
};
function groundHeightAt(x,z){
  /* escalators: south pair x[-5,5] z44->26, north pair x[14,23] z-44->-26 */
  if(x>=-5&&x<=5&&z>=24&&z<=45){
    if(z<27)player.level=1; if(z>42)player.level=0;
    return clamp((44-z)/18,0,1)*8;
  }
  if(x>=14&&x<=23&&z>=-45&&z<=-24){
    if(z>-27)player.level=1; if(z<-42)player.level=0;
    return clamp((z+44)/18,0,1)*8;
  }
  if(player.level===1){
    var inOuter=Math.abs(x)<=66&&Math.abs(z)<=61;
    var inVoid=Math.abs(x)<38&&Math.abs(z)<27;
    var onLanding=(Math.abs(x)<=5&&z>=19&&z<27)||(x>=14&&x<=23&&z<=-19&&z>-27);
    if((inOuter&&!inVoid)||onLanding)return 8;
  }
  return 0;
}
function modeGroundY(){
  if(player.mode==="obs")return OBS_Y;
  if(player.mode==="deck")return DECK_Y;
  if(player.mode==="damper")return DAMPER_Y;
  if(player.mode==="xiang")return xiang.h+1.55;
  if(player.mode==="place"&&typeof placeGroundY==="function")return placeGroundY();
  if(player.mode==="parking"||player.mode==="dyn"||player.mode==="mrt"||player.mode==="wc"||player.mode==="train")return player.floorY;
  return groundHeightAt(player.x,player.z);
}
/* ================= collision engine: no wall-clipping =================
   Swept sub-stepped axis-separated movement (max 0.18m per sub-step,
   bisection to the contact point) so walking, running, bikes,
   scooters and cars can never tunnel through a thin wall in one
   frame. Colliders are AABBs {x,z,hw,hd} with optional y0/y1 so a
   counter, bench or platform slab only blocks bodies it actually
   intersects: step/jump onto low furniture and land on it, upstairs
   furniture never blocks downstairs. Manual colliders (no y range)
   always block. autoColliders() registers every solid mesh of a
   built scene, so new buildings/furniture/vehicles are solid by
   default instead of relying on hand-placed boxes. */
var _colCache={list:null,len:-1,hash:null,big:null};
function colList(){
  if(player.mode==="place"&&typeof placeState!=="undefined"&&placeState)
    return placeState.colliders;
  if(player.mode==="parking"||player.mode==="dyn")return dynamicColliders;
  if(player.mode==="train"&&typeof rideState!=="undefined"&&rideState)
    return rideState.colliders||[];
  return colliders;
}
function colHash(list){
  if(_colCache.list===list&&_colCache.len===list.length)return _colCache;
  var hash={},big=[],CELL=10;
  for(var i=0;i<list.length;i++){
    var c=list[i];
    if(c.hw>55||c.hd>55){big.push(c);continue;}
    var x1=Math.floor((c.x-c.hw-1.4)/CELL),x2=Math.floor((c.x+c.hw+1.4)/CELL);
    var z1=Math.floor((c.z-c.hd-1.4)/CELL),z2=Math.floor((c.z+c.hd+1.4)/CELL);
    for(var gx=x1;gx<=x2;gx++)for(var gz=z1;gz<=z2;gz++){
      var k=gx+","+gz;
      if(!hash[k])hash[k]=[];
      hash[k].push(c);
    }
  }
  _colCache={list:list,len:list.length,hash:hash,big:big};
  return _colCache;
}
function colYActive(c,feetY){
  if(c.off)return false;
  if(c.y1==null)return true;
  return c.y1>feetY+0.45&&c.y0<feetY+1.62;
}
function playerRadius(){
  if(typeof VEH!=="undefined"&&VEH&&VEH.type)
    return VEH.type==="car"?1.0:(VEH.type==="scooter"?0.55:0.45);
  return player.mode==="ground"?0.45:0.4;
}
function movingVehicleHit(x,z,feetY,r){
  /* traffic / police / township cars are solid and push the player */
  var lists=[];
  if(player.mode==="ground"&&feetY<2.2){
    if(typeof cars!=="undefined")lists.push(cars);
    if(typeof policeCar!=="undefined"&&policeCar&&policeCar.visible)
      lists.push([{g:policeCar}]);
  }
  if(player.mode==="place"&&typeof placeState!=="undefined"&&placeState&&
     placeState.cars)lists.push(placeState.cars);
  for(var li=0;li<lists.length;li++){
    var arr=lists[li];
    for(var i=0;i<arr.length;i++){
      var g=arr[i].g;if(!g)continue;
      var rot=g.rotation.y||0;
      var hw=Math.abs(Math.cos(rot))*2.25+Math.abs(Math.sin(rot))*0.95;
      var hd=Math.abs(Math.sin(rot))*2.25+Math.abs(Math.cos(rot))*0.95;
      if(Math.abs(x-g.position.x)<hw+r&&Math.abs(z-g.position.z)<hd+r)
        return {x:g.position.x,z:g.position.z,hw:hw,hd:hd,moving:true};
    }
  }
  return null;
}
function collidesAt(x,z,feetY,r,soft){
  var list=colList(),h=colHash(list);
  var cell=h.hash[Math.floor(x/10)+","+Math.floor(z/10)]||[];
  var i,c;
  for(i=0;i<cell.length;i++){c=cell[i];
    if(colYActive(c,feetY)&&Math.abs(x-c.x)<c.hw+r&&Math.abs(z-c.z)<c.hd+r)
      return c;}
  for(i=0;i<h.big.length;i++){c=h.big[i];
    if(colYActive(c,feetY)&&Math.abs(x-c.x)<c.hw+r&&Math.abs(z-c.z)<c.hd+r)
      return c;}
  var mv=movingVehicleHit(x,z,feetY,r);
  if(mv)return mv;
  if(soft&&player.mode==="place"&&typeof placeState!=="undefined"&&placeState){
    var npcs=placeState.npcs||[];
    for(i=0;i<npcs.length;i++){
      var g=npcs[i].p&&npcs[i].p.g;if(!g)continue;
      if(Math.abs(g.position.y-feetY)>1.6)continue;
      var dx=x-g.position.x,dz=z-g.position.z;
      if(dx*dx+dz*dz<(r+0.34)*(r+0.34))
        return {x:g.position.x,z:g.position.z,hw:0.34,hd:0.34,npc:true};
    }
  }
  return null;
}
function supportHeightAt(x,z,feetY){
  /* highest solid top the feet can land/step on (bench, counter,
     platform slab, car roof) within a step of the current feet */
  var list=colList(),h=colHash(list),best=-Infinity;
  var cell=h.hash[Math.floor(x/10)+","+Math.floor(z/10)]||[];
  function scan(arr){
    for(var i=0;i<arr.length;i++){
      var c=arr[i];
      if(c.off||c.y1==null)continue;
      if(c.y1>feetY+0.55||c.y1<feetY-2.2)continue;
      if(Math.abs(x-c.x)<=c.hw+0.16&&Math.abs(z-c.z)<=c.hd+0.16&&c.y1>best)
        best=c.y1;
    }
  }
  scan(cell);scan(h.big);
  return best;
}
function colBoundsClamp(){
  if(player.mode==="obs"||player.mode==="deck"||player.mode==="damper"){
    var rMax=player.mode==="obs"?23.6:(player.mode==="deck"?23.4:22.2);
    var rMin=player.mode==="obs"?8.6:(player.mode==="damper"?10.6:0);
    var d=Math.sqrt(player.x*player.x+player.z*player.z);
    if(d>rMax){player.x*=rMax/d;player.z*=rMax/d;}
    if(rMin>0&&d<rMin&&d>0.001){player.x*=rMin/d;player.z*=rMin/d;}
    if(rMin>0&&d<=0.001){player.x=rMin;player.z=0;}
    return true;
  }
  if(player.mode==="parking"||player.mode==="dyn"){
    var lim=player.bounds;
    player.x=clamp(player.x,-lim.x,lim.x);
    player.z=clamp(player.z,-lim.z,lim.z);
  }else if(player.mode==="place"&&typeof placeState!=="undefined"&&placeState){
    var pb=placeState.bounds;
    player.x=clamp(player.x,pb.x1,pb.x2);
    player.z=clamp(player.z,pb.z1,pb.z2);
  }else if(player.mode==="train"&&typeof rideState!=="undefined"&&rideState){
    player.x=clamp(player.x,rideState.x1+0.7,rideState.x2-0.7);
    player.z=clamp(player.z,rideState.CZ-rideState.W/2+0.55,
      rideState.CZ+rideState.W/2-0.55);
  }else if(player.mode==="wc"){
    player.x=clamp(player.x,-13.8,13.8);
    player.z=clamp(player.z,WC_CZ-7.8,WC_CZ+7.2);
  }else if(player.mode==="mrt"){
    player.x=clamp(player.x,-56,56);
    player.z=clamp(player.z,129.5,144.6);
  }else if(player.mode==="xiang"){
    var dx=player.x-xiang.x,dz=player.z-xiang.z;
    var dd=Math.sqrt(dx*dx+dz*dz);
    if(dd>14.6){player.x=xiang.x+dx/dd*14.6;player.z=xiang.z+dz/dd*14.6;}
    return true;
  }else{
    player.x=clamp(player.x,-860,860);
    player.z=clamp(player.z,-800,860);
  }
  return false;
}
function depenetrate(){
  /* spawn/teleport/save-load safety: if the body somehow starts
     inside a solid, leave by the nearest face, never stay in a wall */
  var r=playerRadius();
  for(var iter=0;iter<5;iter++){
    var c=collidesAt(player.x,player.z,player.y,r,false);
    if(!c)return;
    var ox=(c.hw+r)-Math.abs(player.x-c.x);
    var oz=(c.hd+r)-Math.abs(player.z-c.z);
    if(ox<oz)player.x=c.x+(player.x>=c.x?c.hw+r+0.01:-(c.hw+r+0.01));
    else player.z=c.z+(player.z>=c.z?c.hd+r+0.01:-(c.hd+r+0.01));
    colBoundsClamp();
  }
}
function clampPlayer(){
  if(colBoundsClamp())return;
  if(player.mode==="wc"&&typeof WC_STALLS!=="undefined"){
    WC_STALLS.forEach(function(st){
      if(st.occupied&&Math.abs(player.z-(st.z+1.3))<0.4&&
         Math.abs(player.x-st.x)<1.25)
        player.z=(st.z+1.3)+(player.z>=st.z+1.3?0.4:-0.4);
    });
  }
  depenetrate();
}
function movePlayerBy(dx,dz){
  if(!dx&&!dz)return;
  var steps=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dz))/0.18));
  var sx=dx/steps,sz=dz/steps,r=playerRadius();
  for(var i=0;i<steps;i++){
    if(sx){
      var nx=player.x+sx;
      if(collidesAt(nx,player.z,player.y,r,true)){
        var lo=0,hi=1;
        for(var b=0;b<7;b++){
          var mid=(lo+hi)/2;
          if(collidesAt(player.x+sx*mid,player.z,player.y,r,true))hi=mid;
          else lo=mid;
        }
        player.x+=sx*lo;player.velX=0;
      }else player.x=nx;
    }
    if(sz){
      var nz=player.z+sz;
      if(collidesAt(player.x,nz,player.y,r,true)){
        var lo2=0,hi2=1;
        for(var b2=0;b2<7;b2++){
          var mid2=(lo2+hi2)/2;
          if(collidesAt(player.x,player.z+sz*mid2,player.y,r,true))hi2=mid2;
          else lo2=mid2;
        }
        player.z+=sz*lo2;player.velZ=0;
      }else player.z=nz;
    }
    colBoundsClamp();
  }
}
function autoColliders(root,list,tag){
  /* register every solid mesh under root as a Y-aware AABB collider.
     Skips planes/signs, thin floor slabs, tiny props, transparent
     ghosts, humans, moving vehicles/trains and tagged doors. */
  if(!root||!list)return 0;
  root.updateWorldMatrix(true,true);
  var seen={},added=0;
  list.forEach(function(c){
    seen[Math.round(c.x*2)+","+Math.round(c.z*2)+","+
      Math.round(c.hw*2)+","+Math.round(c.hd*2)+","+
      Math.round(c.y0||0)+","+Math.round(c.y1||0)]=1;
  });
  var bb=new THREE.Box3(),sz=new THREE.Vector3(),ct=new THREE.Vector3();
  root.traverse(function(o){
    if(!o.isMesh||o.isInstancedMesh||o.visible===false)return;
    var gt=o.geometry&&o.geometry.type;
    if(gt!=="BoxGeometry"&&gt!=="CylinderGeometry"&&
       gt!=="SphereGeometry"&&gt!=="ConeGeometry")return;
    var a=o;
    while(a&&a!==root.parent){
      if(a.userData&&(a.userData.noCol||a.userData.human||a.userData.moving))
        return;
      a=a.parent;
    }
    var m=o.material;
    if(m&&m.transparent&&m.opacity<0.12)return;
    bb.setFromObject(o);bb.getSize(sz);bb.getCenter(ct);
    if(!isFinite(sz.x+sz.y+sz.z))return;
    if(sz.y<0.14)return;                       /* floor/road slab */
    if(sz.x>220||sz.z>220)return;              /* sky / ground plane */
    if(Math.max(sz.x,sz.z)<0.16&&sz.y<1.4)return; /* tiny prop */
    if(gt==="SphereGeometry"&&sz.y>7)return;   /* cloud / canopy blob */
    var hw=Math.max(sz.x/2,0.05),hd=Math.max(sz.z/2,0.05);
    if(gt==="SphereGeometry"){hw*=0.5;hd*=0.5;} /* tree canopy -> trunk */
    var y0=bb.min.y,y1=bb.max.y;
    var key=Math.round(ct.x*2)+","+Math.round(ct.z*2)+","+
      Math.round(hw*2)+","+Math.round(hd*2)+","+
      Math.round(y0)+","+Math.round(y1);
    if(seen[key])return;
    seen[key]=1;
    list.push({x:ct.x,z:ct.z,hw:hw,hd:hd,y0:y0,y1:y1,
      tag:tag||"auto",off:false});
    added++;
  });
  return added;
}
window.__colTest={collidesAt:collidesAt,autoColliders:autoColliders,
  move:movePlayerBy,count:function(){return colList().length;},
  player:player};

function updatePlayer(dt){
  if(elevating)return;
  var fwd=0,str=0;
  if(keys["KeyW"]||keys["ArrowUp"])fwd+=1;
  if(keys["KeyS"]||keys["ArrowDown"])fwd-=1;
  if(keys["KeyD"]||keys["ArrowRight"])str+=1;
  if(keys["KeyA"]||keys["ArrowLeft"])str-=1;
  fwd+=-joyVec.y;str+=joyVec.x;
  var mag=Math.sqrt(fwd*fwd+str*str);
  if(robbery&&(robbery.stage==="detained"||robbery.stage==="policeToDetained")){
    camera.position.set(player.x,player.groundY+1.68,player.z);
    camera.rotation.set(player.pitch,player.yaw,0);
    return;
  }
  if(typeof wcBusy!=="undefined"&&wcBusy){
    camera.position.set(player.x,player.groundY+1.14,player.z);
    camera.rotation.set(player.pitch,player.yaw,0);
    return;
  }
  if(sitting){
    if(mag>0.45)standUp();
    else{
      camera.position.set(player.x,player.groundY+1.14,player.z);
      camera.rotation.set(player.pitch,player.yaw,0);
      return;
    }
  }
  if(mag>1){fwd/=mag;str/=mag;mag=1;}
  var running=runHeld||keys["ShiftLeft"]||keys["ShiftRight"];
  /* realistic speeds (m/s): walk ~5km/h, run 12-18km/h with fatigue,
     bike ~20km/h, scooter ~50km/h, car ~60km/h urban */
  if(running&&mag>0.3)player.runT=(player.runT||0)+dt;
  else player.runT=Math.max(0,(player.runT||0)-dt*1.6);
  var runSpeed=player.runT>12?4.0:4.8;
  var speed=(running?runSpeed:1.5)*mag*(wallet.satiety<15?0.92:1); /* hungry = slightly slower, never stuck */
  if(window.__vehSpeed)speed=window.__vehSpeed*mag;
  else if(player.mode!=="ground")speed=Math.min(speed,running?3.4:1.4);
  var sinY=Math.sin(player.yaw),cosY=Math.cos(player.yaw);
  /* forward on ground = (-sinYaw,-cosYaw); right = (cosYaw,-sinYaw) */
  var vx=(-sinY*fwd+cosY*str)*speed;
  var vz=(-cosY*fwd-sinY*str)*speed;
  /* smoothed acceleration: less twitchy joystick, weightier run */
  var accel=1-Math.exp(-dt*(window.__vehSpeed?2.0:(mag>0.08?9:12)));
  player.velX=(player.velX||0)+(vx-(player.velX||0))*accel;
  player.velZ=(player.velZ||0)+(vz-(player.velZ||0))*accel;
  movePlayerBy(player.velX*dt,player.velZ*dt);
  clampPlayer();
  player.groundY=modeGroundY();
  var _sup=supportHeightAt(player.x,player.z,Math.max(player.y,player.groundY));
  if(_sup>player.groundY)player.groundY=_sup;
  if(player.y>player.groundY+0.55||player.vy>0){
    player.vy-=26*dt;player.y+=player.vy*dt;
    if(player.y<=player.groundY){if(player.vy<-4.5)player.landDip=0.15;
      player.y=player.groundY;player.vy=0;player.onGround=true;}
  }else{player.y=player.groundY;player.vy=0;player.onGround=true;}
  if(player.onGround&&player.y<1)player.level=0;
  var bob=(mag>0.08&&player.onGround)?Math.sin(perfTime* (running?11:8))*0.045*mag:0;
  player.landDip=Math.max(0,(player.landDip||0)-dt*0.55);
  var crouch=(typeof advState!=="undefined"&&advState.hiding)?0.58:0;
  camera.position.set(player.x,player.y+1.68+bob-player.landDip-crouch,player.z);
  camera.rotation.set(player.pitch,player.yaw,0);
  var baseFov=camera.aspect<1?78:70;
  var wantFov=baseFov+((running&&mag>0.5&&player.onGround)?5.5:0);
  if(Math.abs(camera.fov-wantFov)>0.05){
    camera.fov+=(wantFov-camera.fov)*(1-Math.exp(-dt*6));
    camera.updateProjectionMatrix();
  }
}
function jump(){
  if(elevating||!player.onGround)return;
  player.vy=8.6;player.onGround=false;player.y+=0.02;
  playTone(320,0.09,"sine",0.05,520);
}

/* ================= spots / teleport ================= */
var SPOTS=[
  {id:"plaza",name:"101廣場",desc:"站在塔下往上看",mode:"ground",x:128,z:118,yaw:0.82,pitch:0.52,loc:"台北101廣場",sub:"信義區 · 松智路側"},
  {id:"xinyi",name:"信義路全景",desc:"從信義路看整座101",mode:"ground",x:36,z:-452,yaw:3.08,pitch:0.34,loc:"信義路五段",sub:"101完整入鏡的角度"},
  {id:"xiang",name:"象山觀景台",desc:"六巨石旁的經典夜景點",mode:"xiang",x:xiang.x+6,z:xiang.z+8,yaw:0.72,pitch:0.1,loc:"象山觀景台",sub:"六巨石 · 看101的經典角度"},
  {id:"obs",name:"89樓觀景台",desc:"360度看台北盆地",mode:"obs",x:-20.5,z:-11.5,yaw:1.06,pitch:-0.5,loc:"89樓觀景台",sub:"室內觀景台 · 高382公尺"},
  {id:"deck",name:"91樓戶外平台",desc:"站在雲旁邊吹風",mode:"deck",x:13,z:15,yaw:2.4,pitch:-0.3,loc:"91樓戶外平台",sub:"戶外觀景台 · 風很大"},
  {id:"damper",name:"風阻尼球",desc:"660公噸的金色鋼球",mode:"damper",x:0,z:17.5,yaw:0,pitch:0.12,loc:"風阻尼球",sub:"87樓 · 660公噸金色鋼球"},
  {id:"memorial",name:"國父紀念館",desc:"從紀念館廣場看101",mode:"ground",x:-470,z:-330,yaw:-0.98,pitch:0.3,loc:"國父紀念館",sub:"廣場 · 101在東南方"},
  {id:"love",name:"LOVE裝置藝術",desc:"信義區打卡地標",mode:"ground",x:128,z:104,yaw:1.15,pitch:0.28,loc:"LOVE裝置藝術",sub:"101購物中心旁"},
  {id:"mall",name:"購物中心大廳",desc:"挑高中庭與店面櫥窗",mode:"ground",x:-21,z:21,yaw:-0.93,pitch:0.14,loc:"台北101購物中心",sub:"一樓中庭 · 近實景重建"},
  {id:"mall2",name:"購物中心二樓",desc:"搭扶梯上來的迴廊",mode:"ground",x:-24,z:36,level:1,yaw:0.5,pitch:-0.05,loc:"購物中心二樓",sub:"中庭迴廊 · 近實景重建"},
  {id:"parking",name:"B2地下停車場",desc:"車道、停車格與繳費機",mode:"parking",x:0,z:31,yaw:0,pitch:0.02,loc:"B2地下停車場",sub:"近實景重建 · 代表性停車層"},
  {id:"office",name:"50F辦公樓層",desc:"辦公桌、會議室與市景",mode:"office",x:8,z:8,yaw:-0.85,pitch:-0.02,loc:"50F辦公樓層",sub:"代表性辦公區 · 近實景重建"},
  {id:"mrt",name:"捷運台北101／世貿站",desc:"淡水信義線月台，搭乘敬請期待",mode:"mrt",x:18,z:138,yaw:2.79,pitch:0.02,loc:"台北101／世貿站",sub:"淡水信義線 · 月台層"},
  {id:"wc",name:"洗手間（商場1F）",desc:"男廁、女廁、無障礙親子廁所",mode:"ground",x:49,z:-26,yaw:-1.57,pitch:0.02,loc:"台北101購物中心",sub:"一樓 · 洗手間入口"}
];
var currentSpot="plaza";
var locNameEl=document.getElementById("locName"),locSubEl=document.getElementById("locSub");
function setLoc(name,sub){locNameEl.textContent=name;locSubEl.textContent=sub;}
function teleport(spot,quiet){
  if(player.mode==="place"&&typeof exitPlaceWorld==="function")exitPlaceWorld();
  sitting=null;checkUnpaidLeave();
  clearDynamic();currentFloorId=null;stopRobbery(true);
  var fade=document.getElementById("fade");
  fade.classList.add("on");
  setTimeout(function(){
    player.mode=spot.mode;player.x=spot.x;player.z=spot.z;player.level=spot.level||0;
    player.yaw=spot.yaw;player.pitch=spot.pitch;player.vy=0;
    player.groundY=modeGroundY();player.y=player.groundY;
    currentSpot=spot.id;
    zoneState="";updateZones(true);
    setLoc(spot.loc,spot.sub);
    fade.classList.remove("on");
    if(!quiet)showToast("到了："+spot.name);
    refreshSpotButtons();
  },quiet?0:400);
}

/* ================= elevator ride ================= */
var elevEl=document.getElementById("elevator");
var elevFloorEl=document.getElementById("elevFloor");
var elevSpeedEl=document.getElementById("elevSpeed");
var elevFillEl=document.getElementById("elevFill");
var elevAnim=null;
function rideElevator(up){
  if(elevating)return;
  elevating=true;
  elevEl.classList.add("show");
  var from=up?5:89,to=up?89:5,dur=up?6500:5600,t0=performance.now();
  elevAnim={from:from,to:to,dur:dur,t0:t0,up:up,skip:false};
  playTone(880,0.16,"sine",0.06);
  setTimeout(function(){playTone(660,0.2,"sine",0.05);},220);
}
elevEl.addEventListener("pointerdown",function(){
  if(elevAnim)elevAnim.t0=performance.now()-elevAnim.dur*0.94;
});
function updateElevator(now){
  if(!elevAnim)return;
  var t=clamp((now-elevAnim.t0)/elevAnim.dur,0,1);
  var e=t<0.16?smooth(t/0.16)*0.16:(t>0.84?0.84+smooth((t-0.84)/0.16)*0.16:t);
  var floor=lerp(elevAnim.from,elevAnim.to,e);
  elevFloorEl.innerHTML=Math.round(floor)+"<small> 樓</small>";
  var speed=Math.round(1010*Math.sin(Math.min(1,t*1.15)*Math.PI*0.5)*(t>0.86?(1-t)/0.14:1));
  elevSpeedEl.textContent=speed.toLocaleString()+" 公尺／分";
  elevFillEl.style.width=(t*100)+"%";
  if(t>=1){
    var up=elevAnim.up;elevAnim=null;
    playTone(1046,0.35,"sine",0.07);
    setTimeout(function(){
      elevEl.classList.remove("show");elevating=false;
      if(up){
        teleport(SPOTS[3],true);
        showToast("89樓觀景台到了，慢慢逛");
      }else{
        teleport({id:"mall",name:"購物中心大廳",mode:"ground",x:44,z:0,yaw:Math.PI/2,pitch:0.1,
          loc:"觀景台電梯大廳",sub:"台北101購物中心一樓"},true);
        showToast("回到1樓，往前就是購物中心中庭");
      }
    },650);
  }
}

/* ================= interact prompt ================= */
var promptEl=document.getElementById("prompt");
var promptTextEl=document.getElementById("promptText");
var promptAction=null,promptItem=null,promptAction2=null,promptAction3=null;
var promptSeat=null,promptTable=null;
function updatePrompt(){
  var act=null,label="",btn="";
  if(!elevating&&started&&player.mode==="place"&&typeof placePrompt==="function"){
    var pit=placePrompt();
    if(pit){act="placeAct";promptItem=pit;label=pit.label;btn=pit.btn;}
  }
  if(!elevating&&started&&!act){
    if(player.mode==="ground"){
      var dLobby=Math.hypot(player.x-50,player.z-0);
      var dEast=Math.hypot(player.x-84,player.z-0);
      var dLove=Math.hypot(player.x-112,player.z-86);
      if(dLobby<15){act="up";label="觀景台電梯 · 售票處旁";btn="搭電梯上89樓";}
      else if(dEast<13){act="enter";label="台北101購物中心入口";btn="走進大廳";}
      else if(Math.hypot(player.x-MRT_ENTRANCE.x,player.z-(MRT_ENTRANCE.z+7))<12){
        act="mrtEnter";label="捷運台北101／世貿站 · 淡水信義線";btn="進站下月台";}
      else if(dLove<13){act="love";label="LOVE裝置藝術";btn="看小知識";}
      if(!act&&Math.abs(player.x)<74&&Math.abs(player.z)<63){
        var bestD=5.2;
        for(var si=0;si<mallInteract.length;si++){
          var it=mallInteract[si];
          var dd=Math.hypot(player.x-it.x,player.z-it.z);
          if(it.level===player.level&&dd<bestD){
            bestD=dd;act="shop";promptItem=it;
            label=it.shop+" · "+it.name;
            btn="放進購物籃 "+it.price+" 水豚台幣";
          }
        }
      }
    }else if(player.mode==="obs"){
      for(var oi=0;oi<OBS_SHOPS.length;oi++){
        var oit=OBS_SHOPS[oi];
        if(Math.hypot(player.x-oit.x,player.z-oit.z)<7.5){
          act="shop";promptItem=oit;
          label=oit.shop+" · "+oit.name;
          btn="放進購物籃 "+oit.price+" 水豚台幣";
          break;
        }
      }
      var dCore=Math.hypot(player.x,player.z);
      var dDisp=Math.hypot(player.x-11.5,player.z+11.5);
      if(!act&&dDisp<8.5){act="damperGo";label="風阻尼器展示區";btn="去看660公噸鋼球";}
      else if(!act&&dCore<13.5){act="down";label="觀景台電梯";btn="搭電梯回1樓";}
    }else if(player.mode==="mrt"){
      if(Math.hypot(player.x-50,player.z-136)<9){
        act="mrtExit";label="出口4/5 · 往台北101廣場";btn="搭扶梯回地面";}
      else if(player.z>141.5){
        act="mrtRide";label="淡水信義線列車 · 往象山";btn="搭捷運";}
    }else if(player.mode==="damper"){
      act="damperBack";label="風阻尼球 · 660公噸";btn="回89樓觀景台";
    }else if(player.mode==="xiang"){
      act="xiangInfo";label="象山 · 六巨石";btn="看小知識";
    }else if(player.mode==="parking"){
      if(Math.hypot(player.x,player.z+33)<13){act="floors";label="停車場電梯廳";btn="選樓層";}
      else if(Math.hypot(player.x-11.5,player.z+36.5)<6){act="pay";label="停車繳費機";btn="看小知識";}
    }else if(player.mode==="dyn"){
      var bestD2=5.2;
      for(var di=0;di<dynamicInteract.length;di++){
        var dit=dynamicInteract[di];
        var dd2=Math.hypot(player.x-dit.x,player.z-dit.z);
        if(dd2<bestD2){
          bestD2=dd2;act="shop";promptItem=dit;
          label=dit.shop+" · "+dit.name;
          btn="放進購物籃 "+dit.price+" 水豚台幣";
        }
      }
      if(!act&&player.corePos&&Math.hypot(player.x-player.corePos[0],player.z-player.corePos[1])<11){
        act="floors";label="電梯廳";btn="選樓層";
      }
    }
  }
  /* checkout / restroom / facilities (close range wins) */
  if(started&&!elevating&&!sitting){
    var areaNow=currentArea();
    if(player.mode==="train"&&typeof ridePrompt==="function"){
      var rp=ridePrompt();
      if(rp){act=rp.act;label=rp.label;btn=rp.btn;}
    }else if(player.mode==="wc"){
      var wfix=wcNearestFixture();
      if(wcBusy){act=null;}
      else if(wfix&&wcNeedsFlush){
        act="flush";label=wfix.label+" · 用完了";btn="沖水";promptItem=wfix;}
      else if(wfix){
        promptItem=wfix;
        var insideStall=wfix.stall&&Math.abs(player.x-wfix.stall.x)<1.15&&
          player.z<wfix.stall.z+1.15;
        if(wfix.stall&&!insideStall){
          act="wcStallDoor";
          label=wfix.label+(wfix.stall.occupied?"（有人使用中，門上紅色）":"（門開著）")+
            " · 尿意 "+Math.round(wallet.bladder||0);
          btn=wfix.stall.occupied?"等一下":"走進隔間";
        }else{
          act="wcUse";
          label=wfix.label+" · 尿意 "+Math.round(wallet.bladder||0);
          btn=wfix.kind==="urinal"?"上廁所（小便斗）":"關門上廁所";
        }}
      else if(player.z>WC_CZ+4.6){
        act="wash";label="洗手台 · 鏡子 · 烘手機"+(wcHandsDirty?"（上完廁所要洗手）":"");btn="洗手";}
      else if(Math.hypot(player.x-13,player.z-WC_CZ)<5){
        act="wcExit";label="洗手間出口";btn="離開洗手間";}
    }else{
      for(var ci2=0;ci2<CHECKOUTS.length;ci2++){
        var co=CHECKOUTS[ci2];
        if(co.area===areaNow&&Math.hypot(player.x-co.x,player.z-co.z)<5.2){
          act="checkout";
          label=co.label+" · 收銀員"+(basket.length?"（籃內 "+basketCount()+" 件）":"");
          btn=basket.length?("結帳 "+basketTotal()+" 水豚台幣"):"打招呼";
          break;
        }
      }
      if(!act)for(var wi=0;wi<WC_DOORS.length;wi++){
        var wd=WC_DOORS[wi];
        if(wd.area===areaNow&&Math.hypot(player.x-wd.x,player.z-wd.z)<4.6){
          act="wcEnter";label="洗手間 · 男廁/女廁/無障礙親子廁所";btn="進洗手間";
          break;
        }
      }
      if(!act)for(var fi=0;fi<FACILITIES.length;fi++){
        var fa=FACILITIES[fi];
        if(fa.area===areaNow&&Math.hypot(player.x-fa.x,player.z-fa.z)<4.2){
          act="facility";promptItem=fa;label=fa.label;btn=fa.btn;
          break;
        }
      }
    }
  }
  /* chairs & tables (sit / place / take), sitting state first */
  promptAction2=null;promptAction3=null;promptSeat=null;promptTable=null;
  var btn2="",btn3="";
  if(started&&!elevating){
    var tbl=nearTable();
    if(sitting){
      act="stand";label="坐在椅子上休息";btn="站起來";
      if(tbl){
        promptTable=tbl;
        if(selIdx>=0&&inventory[selIdx]){promptAction2="place";btn2="放到桌上";}
        if(tbl.items.length){promptAction3="take";btn3="拿回物品";}
      }
    }else if(!act||act==="xiangInfo"){
      var seat=nearSeat();
      if(seat){
        act="seat";promptSeat=seat;label="椅子 · 坐下來休息";btn="坐下";
        if(tbl){
          promptTable=tbl;
          if(selIdx>=0&&inventory[selIdx]){promptAction2="place";btn2="放到桌上";}
          if(tbl.items.length){promptAction3="take";btn3="拿回物品";}
        }
      }else if(tbl&&(selIdx>=0&&inventory[selIdx]||tbl.items.length)){
        promptTable=tbl;
        label="桌子"+(tbl.items.length?"（桌上有 "+tbl.items.length+" 件）":"");
        if(selIdx>=0&&inventory[selIdx]){act="place";btn="放到桌上";}
        else{act="take";btn="拿回物品";}
        if(act==="place"&&tbl.items.length){promptAction3="take";btn3="拿回物品";}
      }
    }
  }
  if(act){
    promptAction=act;
    promptTextEl.textContent=label;
    document.getElementById("promptBtn").textContent=btn;
    var b2=document.getElementById("promptBtn2");
    if(act==="shop"){b2.textContent="拿走";b2.style.display="";}
    else if(promptAction2){b2.textContent=btn2;b2.style.display="";}
    else b2.style.display="none";
    var b3=document.getElementById("promptBtn3");
    if(promptAction3){b3.textContent=btn3;b3.style.display="";}
    else b3.style.display="none";
    promptEl.classList.add("show");
  }else{
    promptAction=null;promptEl.classList.remove("show");
  }
}
var lastZone="";
function updateZoneLabel(){
  if(player.mode!=="ground"||elevating)return;
  var x=player.x,z=player.z,zone=null,name="",sub="";
  if(Math.abs(x)<74&&Math.abs(z)<63){
    if(player.level===1){zone="mall2";name="購物中心二樓";sub="中庭迴廊 · 近實景重建";}
    else if(x>36&&Math.abs(z)<22){zone="lobby";name="觀景台電梯大廳";sub="台北101購物中心一樓";}
    else if(x<-36&&Math.abs(z)<22){zone="office";name="辦公大樓大廳";sub="台北101一樓";}
    else{zone="mall";name="台北101購物中心";sub="一樓中庭 · 近實景重建";}
  }else if(Math.abs(x)<178&&Math.abs(z)<178){
    zone="plaza";name="台北101廣場";sub="信義區 · 松智路側";
  }
  if(zone&&zone!==lastZone){lastZone=zone;setLoc(name,sub);}
  if(!zone)lastZone="";
}
function doPrompt(){
  if(!promptAction)return;
  if(promptAction==="up")rideElevator(true);
  else if(promptAction==="down")rideElevator(false);
  else if(promptAction==="enter")teleport(SPOTS[8]);
  else if(promptAction==="damperGo")teleport(SPOTS[5]);
  else if(promptAction==="damperBack")teleport(SPOTS[3]);
  else if(promptAction==="floors")openPanel("floorPanel");
  else if(promptAction==="mrtEnter")enterMrt();
  else if(promptAction==="mrtExit")exitMrt();
  else if(promptAction==="mrtRide"){
    openTravelPanel([{to:"taipei-main-station",toName:"台北車站",
      label:"捷運 台北101／世貿 → 台北車站",fare:30,system:"mrt",
      systemLabel:"台北捷運淡水信義線",spawn:"mrt"}]);
    showToast("買票後在月台上車往台北車站",4200);
  }
  else if(promptAction==="shop"&&promptItem)buyItem(promptItem,false);
  else if(promptAction==="seat"&&promptSeat)sitDown(promptSeat);
  else if(promptAction==="stand")standUp();
  else if(promptAction==="checkout")checkout();
  else if(promptAction==="wcEnter")enterWc();
  else if(promptAction==="wcExit")exitWc();
  else if(promptAction==="wcStallDoor"&&promptItem){
    if(promptItem.stall.occupied)showToast("這間有人使用中，換一間或排隊等一下",4200);
    else showToast("門開著，走進隔間裡，再按「關門上廁所」",4200);
  }
  else if(promptAction&&promptAction.indexOf("train")===0&&typeof trainDoAction==="function")trainDoAction(promptAction);
  else if(promptAction==="wcUse"&&promptItem)useToilet(promptItem);
  else if(promptAction==="flush")flushToilet();
  else if(promptAction==="wash")washHands();
  else if(promptAction==="facility"&&promptItem){
    showToast(promptItem.msg);playTone(880,0.14,"sine",0.05,1180);
  }
  else if(promptAction==="placeAct"&&promptItem&&promptItem.fn)promptItem.fn();
  else if(promptAction==="place"&&promptTable)placeOnTable(promptTable);
  else if(promptAction==="take"&&promptTable)takeFromTable(promptTable);
  else openPanel("infoPanel");
}
document.getElementById("promptBtn").addEventListener("click",doPrompt);
document.getElementById("promptBtn2").addEventListener("click",function(){
  if(promptAction==="shop"&&promptItem)buyItem(promptItem,true);
  else if(promptAction2==="place"&&promptTable)placeOnTable(promptTable);
});
document.getElementById("promptBtn3").addEventListener("click",function(){
  if(promptAction3==="take"&&promptTable)takeFromTable(promptTable);
});
document.getElementById("openFloorsBtn").addEventListener("click",function(){
  openPanel("floorPanel");
});

/* ================= time of day ================= */
var TIMES=[
  {id:"day",label:"白天",next:"黃昏",
   top:0x2f6fd0,mid:0x8fc7ec,bot:0xe6f2f0,fog:0xcfe4ee,fogNear:800,fogFar:3600,
   sunPos:[650,980,380],sunColor:0xfff1d8,sunI:2.7,hemiI:0.85,fillI:0.35,
   exposure:1.06,stars:0,cloud:0.85,cloudTint:0xffffff,
   win101:0,cityWin:0,edge:0.05,interior:0.5,beacon:0.12,beaconGlow:0,lamp:0.05,lampGlow:0,carLight:0.15},
  {id:"dusk",label:"黃昏",next:"夜晚",
   top:0x2e4a78,mid:0x9a7f86,bot:0xd9a678,fog:0x7d746e,fogNear:1700,fogFar:4600,
   sunPos:[-980,190,420],sunColor:0xffa04e,sunI:2.3,hemiI:0.66,fillI:0.3,
   exposure:1.1,stars:0.12,cloud:0.7,cloudTint:0xffd9b8,
   win101:0.55,cityWin:0.5,edge:0.85,interior:0.95,beacon:1.6,beaconGlow:0.4,lamp:1.1,lampGlow:0.35,carLight:1.2},
  {id:"night",label:"夜晚",next:"白天",
   top:0x0a1834,mid:0x1a3260,bot:0x2c4470,fog:0x16263f,fogNear:520,fogFar:2700,
   sunPos:[-420,760,-520],sunColor:0xaac4ee,sunI:0.6,hemiI:0.44,fillI:0.16,
   exposure:1.05,stars:0.7,cloud:0.32,cloudTint:0x8fa3c4,
   win101:0.55,cityWin:0.85,edge:2.3,interior:1.35,beacon:2.6,beaconGlow:0.75,lamp:1.6,lampGlow:0.55,carLight:1.8}
];
var timeIdx=1;var timeManual=false;
/* sky follows real Asia/Taipei time until the player taps the time button */
function realTimeIdx(){
  try{
    var n=new Date(new Date().toLocaleString("en-US",{timeZone:"Asia/Taipei"}));
    var h=n.getHours()+n.getMinutes()/60;
    if(h>=6.2&&h<16.6)return 0;          /* day */
    if(h>=16.6&&h<18.8)return 1;         /* dusk */
    return 2;                            /* night */
  }catch(e){return 2;}
}
var curTime=JSON.parse(JSON.stringify(TIMES[1]));
function applyTime(p){
  skyUni.topColor.value.setHex(p.top);skyUni.midColor.value.setHex(p.mid);
  skyUni.botColor.value.setHex(p.bot);
  skyUni.sunDir.value.set(p.sunPos[0],p.sunPos[1],p.sunPos[2]).normalize();
  skyUni.sunColor.value.setHex(p.sunColor);
  skyUni.sunI.value=p.id==="night"?0.25:1;
  var ultra=(typeof quality!=="undefined"&&quality==="ultra");
  scene.fog.color.setHex(p.fog);
  scene.fog.near=p.fogNear*(ultra?0.82:1);scene.fog.far=p.fogFar*(ultra?0.92:1);
  sun.position.set(p.sunPos[0],p.sunPos[1],p.sunPos[2]);
  sun.color.setHex(p.sunColor);sun.intensity=p.sunI*(ultra?1.06:1);
  hemi.intensity=p.hemiI*(ultra?1.1:1);fill.intensity=p.fillI*(ultra?1.6:1);
  renderer.toneMappingExposure=p.exposure*(ultra?1.045:1);
  starMat.opacity=p.stars;
  cloudMat.opacity=p.cloud;cloudMat.color.setHex(p.cloudTint);
  mat101.emissiveIntensity=p.win101;
  for(var gi=0;gi<interiorGlowMats.length;gi++)
    interiorGlowMats[gi].emissiveIntensity=p.interior||0.6;
  roadGlowMat.opacity=(p.cityWin||0)*(ultra?0.62:0.42);
  if(window.__streetDots)window.__streetDots.material.opacity=(p.cityWin||0)*(ultra?1:0.9);
  for(var i=0;i<cityMats.length;i++)cityMats[i].emissiveIntensity=p.cityWin*(ultra?1.2:0.85);
  matEdge.emissiveIntensity=p.edge;
  beaconMat.emissiveIntensity=p.beacon;
  beaconGlow.material.opacity=p.beaconGlow;
  lampGlowMat.emissiveIntensity=p.lamp;
  for(var j=0;j<lampGlows.length;j++)lampGlows[j].material.opacity=p.lampGlow;
  for(var k=0;k<cars.length;k++)cars[k].g.userData.hl.emissiveIntensity=p.carLight;
}
var timeAnim=null;
function setTime(idx,instant){
  timeIdx=idx;
  var target=TIMES[idx];
  document.getElementById("timeBtn").textContent=target.next;
  if(instant){curTime=JSON.parse(JSON.stringify(target));applyTime(curTime);return;}
  timeAnim={from:JSON.parse(JSON.stringify(curTime)),to:target,t0:performance.now(),dur:1800};
  if(target.id==="night")
    showToast("今晚是"+todayLight.n+"，101亮"+({0:"紫",1:"紅",2:"橙",3:"黃",4:"綠",5:"藍",6:"靛"}[taipeiDay])+"色燈");
  else if(target.id==="dusk")showToast("黃昏了，101的燈慢慢亮起來");
  else showToast("白天的101，綠色玻璃很亮");
}
function lerpColorHex(a,b,t){
  var ca=new THREE.Color(a),cb=new THREE.Color(b);
  return ca.lerp(cb,t).getHex();
}
function updateTimeAnim(now){
  if(!timeAnim)return;
  var t=clamp((now-timeAnim.t0)/timeAnim.dur,0,1),e=smooth(t);
  var f=timeAnim.from,to=timeAnim.to,p=curTime;
  ["top","mid","bot","fog","sunColor","cloudTint"].forEach(function(k){p[k]=lerpColorHex(f[k],to[k],e);});
  ["fogNear","fogFar","sunI","hemiI","fillI","exposure","stars","cloud",
   "win101","cityWin","edge","beacon","beaconGlow","lamp","lampGlow","carLight","interior"]
   .forEach(function(k){p[k]=lerp(f[k],to[k],e);});
  for(var i=0;i<3;i++)p.sunPos[i]=lerp(f.sunPos[i],to.sunPos[i],e);
  p.id=e>0.5?to.id:f.id;
  applyTime(p);
  if(t>=1){curTime=JSON.parse(JSON.stringify(to));applyTime(curTime);timeAnim=null;}
}

/* ================= audio (synthesized, gentle) ================= */
var audioCtx=null,soundOn=true,windGain=null;
function initAudio(){
  if(audioCtx||!soundOn)return;
  try{
    audioCtx=new (window.AudioContext||window.webkitAudioContext)();
    var len=audioCtx.sampleRate*2,buf=audioCtx.createBuffer(1,len,audioCtx.sampleRate);
    var d=buf.getChannelData(0),last=0;
    for(var i=0;i<len;i++){var w=Math.random()*2-1;last=(last+0.02*w)/1.02;d[i]=last*3.2;}
    var src=audioCtx.createBufferSource();src.buffer=buf;src.loop=true;
    var filt=audioCtx.createBiquadFilter();filt.type="lowpass";filt.frequency.value=420;
    windGain=audioCtx.createGain();windGain.gain.value=0.05;
    src.connect(filt);filt.connect(windGain);windGain.connect(audioCtx.destination);
    src.start();
  }catch(e){}
}
function playTone(freq,dur,type,vol,slideTo){
  if(!audioCtx||!soundOn)return;
  try{
    var o=audioCtx.createOscillator(),g=audioCtx.createGain();
    o.type=type||"sine";o.frequency.setValueAtTime(freq,audioCtx.currentTime);
    if(slideTo)o.frequency.exponentialRampToValueAtTime(slideTo,audioCtx.currentTime+dur);
    g.gain.setValueAtTime(vol||0.05,audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001,audioCtx.currentTime+dur);
    o.connect(g);g.connect(audioCtx.destination);
    o.start();o.stop(audioCtx.currentTime+dur+0.02);
  }catch(e){}
}
var nextChirp=4;
function updateAmbient(dt){
  if(!audioCtx||!soundOn)return;
  var high=(player.mode==="obs"||player.mode==="deck");
  if(windGain)windGain.gain.value=lerp(windGain.gain.value,high?0.13:0.045,dt*2);
  nextChirp-=dt;
  if(nextChirp<0){
    nextChirp=rr(3,9);
    if(TIMES[timeIdx].id!=="night"&&player.mode==="ground"){
      var base=rr(2400,3400);
      playTone(base,0.12,"sine",0.016,base*1.35);
      setTimeout(function(){playTone(base*1.12,0.1,"sine",0.013,base*0.9);},170);
    }
  }
}

/* ================= input ================= */
var isTouch=false;
window.addEventListener("touchstart",function(){
  if(!isTouch){isTouch=true;document.body.classList.add("touch");}
},{passive:true});
if(window.matchMedia&&window.matchMedia("(pointer:coarse)").matches){
  isTouch=true;document.body.classList.add("touch");
}
function startPlay(){
  if(started)return;started=true;
  document.body.classList.add("playing");
  if(navigator.maxTouchPoints>0)document.body.classList.add("touch");
  if(pendingSoftwareToast){
    pendingSoftwareToast=false;
    setTimeout(function(){
      showToast("偵測到軟體渲染（GPU加速未開啟），已自動用最低畫質。建議開啟瀏覽器GPU加速，或改用手機玩",7000);
    },600);
  }
  document.getElementById("startCard").classList.add("gone");
  initAudio();
  if(audioCtx&&audioCtx.state==="suspended")audioCtx.resume();
  showToast("拖曳畫面看風景 · 左上任務追蹤指路 · 點「任務」選路線，集印章拿獎勵",4600);
}
document.getElementById("startBtn").addEventListener("click",startPlay);

/* look-drag on canvas */
var lookPointer=null,lastLX=0,lastLY=0;
canvas.addEventListener("pointerdown",function(e){
  startPlay();
  lookPointer=e.pointerId;lastLX=e.clientX;lastLY=e.clientY;
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener("pointermove",function(e){
  if(e.pointerId!==lookPointer)return;
  var dx=e.clientX-lastLX,dy=e.clientY-lastLY;
  lastLX=e.clientX;lastLY=e.clientY;
  if(landMode){var lt=dx;dx=dy;dy=-lt;}
  player.yaw-=dx*0.0034;
  player.pitch=clamp(player.pitch-dy*0.0034,-1.35,1.45);
});
function endLook(e){if(e.pointerId===lookPointer)lookPointer=null;}
canvas.addEventListener("pointerup",endLook);
canvas.addEventListener("pointercancel",endLook);

/* joystick */
var joyBase=document.getElementById("joyBase"),joyKnob=document.getElementById("joyKnob");
var joyPointer=null;
function joyMove(e){
  var r=joyBase.getBoundingClientRect();
  var cx=r.left+r.width/2,cy=r.top+r.height/2;
  var dx=e.clientX-cx,dy=e.clientY-cy;
  if(landMode){var lt2=dx;dx=dy;dy=-lt2;}
  var max=r.width/2-8,d=Math.hypot(dx,dy);
  if(d>max){dx*=max/d;dy*=max/d;}
  joyVec.x=dx/max;joyVec.y=dy/max;
  joyKnob.style.transform="translate(calc(-50% + "+dx+"px),calc(-50% + "+dy+"px))";
}
joyBase.addEventListener("pointerdown",function(e){
  startPlay();joyPointer=e.pointerId;joyBase.setPointerCapture(e.pointerId);joyMove(e);
  e.preventDefault();
});
joyBase.addEventListener("pointermove",function(e){if(e.pointerId===joyPointer)joyMove(e);});
function joyEnd(e){
  if(e.pointerId!==joyPointer)return;joyPointer=null;joyVec.x=0;joyVec.y=0;
  joyKnob.style.transform="translate(-50%,-50%)";
}
joyBase.addEventListener("pointerup",joyEnd);
joyBase.addEventListener("pointercancel",joyEnd);

/* buttons */
var jumpBtn=document.getElementById("jumpBtn"),runBtn=document.getElementById("runBtn");
jumpBtn.addEventListener("pointerdown",function(e){e.preventDefault();startPlay();jump();});
runBtn.addEventListener("pointerdown",function(e){e.preventDefault();startPlay();runHeld=true;runBtn.classList.add("held");});
["pointerup","pointercancel","pointerleave"].forEach(function(ev){
  runBtn.addEventListener(ev,function(){runHeld=false;runBtn.classList.remove("held");});
});
window.addEventListener("keydown",function(e){
  if(e.code==="Space"){e.preventDefault();startPlay();if(!e.repeat)jump();}
  keys[e.code]=true;
  if(["KeyW","KeyA","KeyS","KeyD"].indexOf(e.code)>=0)startPlay();
  if(e.code==="KeyE")doPrompt();
  if(e.code==="KeyF")togglePhoto();
  if(e.code.indexOf("Digit")===0){
    var slotN=parseInt(e.code.slice(5),10)-1;
    var gi2=hotPage*8+slotN;
    if(slotN>=0&&slotN<8&&inventory[gi2]){selIdx=gi2;renderHotbar();startPlay();}
  }
  if(e.code==="Enter")useSelected();
});
window.addEventListener("keyup",function(e){keys[e.code]=false;});

/* ================= HUD wiring ================= */
var toastTimer=null;
function showToast(msg,dur){
  msg=tr(msg);
  var t=document.getElementById("toast");
  t.textContent=msg;t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer=setTimeout(function(){t.classList.remove("show");},dur||3400);
}
/* Drag-scroll for payment / phone / panels. In rotated landscape the
   content's vertical axis is the phone's horizontal axis, so native
   pan-y swipes feel broken ("要用旁邊一條才比較好滑"): map the finger
   delta onto the content axis ourselves. Buttons still tap normally;
   a real drag suppresses the click that follows. */
(function(){
  var SEL="#payCard,#phoneBody,.panel,#menuPanel,.acctPanel,#contribPanel";
  var drag=null;
  document.addEventListener("pointerdown",function(e){
    var el=e.target.closest?e.target.closest(SEL):null;
    if(!el)return;
    if(e.target.closest("input,textarea,select"))return;
    drag={el:el,id:e.pointerId,x:e.clientX,y:e.clientY,
      top:el.scrollTop,moved:false};
  },true);
  document.addEventListener("pointermove",function(e){
    if(!drag||e.pointerId!==drag.id)return;
    var dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    var along=(typeof landMode!=="undefined"&&landMode)?dx:-dy;
    if(!drag.moved&&Math.abs(along)<7)return;
    drag.moved=true;
    drag.el.scrollTop=drag.top+along;
    e.preventDefault();
  },{passive:false});
  function end(e){
    if(!drag||e.pointerId!==drag.id)return;
    if(drag.moved){
      var suppress=function(ev){ev.stopPropagation();ev.preventDefault();
        document.removeEventListener("click",suppress,true);};
      document.addEventListener("click",suppress,true);
      setTimeout(function(){
        document.removeEventListener("click",suppress,true);},350);
    }
    drag=null;
  }
  document.addEventListener("pointerup",end,true);
  document.addEventListener("pointercancel",end,true);
})();
function openPanel(id){
  document.querySelectorAll(".panel").forEach(function(p){p.classList.remove("show");});
  document.getElementById(id).classList.add("show");
}
function closePanels(){
  document.querySelectorAll(".panel").forEach(function(p){p.classList.remove("show");});
}
document.querySelectorAll("[data-close]").forEach(function(b){
  b.addEventListener("click",closePanels);
});
var spotGrid=document.getElementById("spotGrid");
SPOTS.forEach(function(spot){
  var b=document.createElement("button");
  b.className="spotBtn";b.dataset.spot=spot.id;
  b.innerHTML="<b>"+spot.name+"</b><span>"+spot.desc+"</span>";
  b.addEventListener("click",function(){
    startPlay();closePanels();
    if(spot.id==="parking")enterFloor("B2");
    else if(spot.id==="office")enterFloor("50");
    else if(spot.id==="mrt")enterMrt();
    else teleport(spot);
  });
  spotGrid.appendChild(b);
});
function refreshSpotButtons(){
  document.querySelectorAll(".spotBtn").forEach(function(b){
    b.classList.toggle("here",b.dataset.spot===currentSpot);
  });
}
document.getElementById("landBtn").addEventListener("click",function(){
  landMode=!landMode;
  document.body.classList.toggle("land",landMode);
  if(landMode&&!document.body.dataset.qtUser){
    document.body.classList.add("qt-mini");
    if(typeof syncQtToggle==="function")syncQtToggle();
  }
  this.textContent=landMode?"直向":"橫向";
  this.classList.toggle("on",landMode);
  resize();
  requestAnimationFrame(resize);
  setTimeout(resize,120);
  showToast(landMode?"已轉成橫向，把手機橫過來拿，風景更大":"已轉回直向");
});
document.getElementById("spotsBtn").addEventListener("click",function(){startPlay();openPanel("spotsPanel");});
document.getElementById("infoBtn").addEventListener("click",function(){startPlay();openPanel("infoPanel");});
document.getElementById("timeBtn").addEventListener("click",function(){
  startPlay();timeManual=true;setTime((timeIdx+1)%3);
});
function togglePhoto(){
  document.body.classList.toggle("photo");
  if(typeof advEvent==="function")advEvent("photoMode");
  if(document.body.classList.contains("photo"))closePanels();
}
document.getElementById("photoBtn").addEventListener("click",function(){startPlay();togglePhoto();});
document.getElementById("photoExit").addEventListener("click",togglePhoto);
document.getElementById("soundBtn").addEventListener("click",function(){
  soundOn=!soundOn;
  this.textContent=soundOn?"聲音開":"聲音關";
  if(soundOn){initAudio();if(audioCtx)audioCtx.resume();}
  else if(audioCtx)audioCtx.suspend();
});
document.getElementById("lightFact").textContent=
  "塔身燈光每天換顏色：週一紅、週二橙、週三黃、週四綠、週五藍、週六靛、週日紫。今天是"+
  todayLight.n+"，晚上會亮"+({0:"紫",1:"紅",2:"橙",3:"黃",4:"綠",5:"藍",6:"靛"}[taipeiDay])+"色。切到夜晚看看。";

/* compass strip: 北 東 南 西 repeated */
(function(){
  var strip=document.getElementById("compassStrip"),html="";
  var dirs=["<b>北</b>","東北","<b>東</b>","東南","<b>南</b>","西南","<b>西</b>","西北"];
  for(var r=0;r<3;r++)for(var i=0;i<8;i++)html+="<span>"+dirs[i]+"</span>";
  strip.innerHTML=html;
})();

/* ===== real-world coordinates (approximate, from game place) =====
   Anchors are the real lat/lng of each place; game metres east/north
   offset from the anchor (township/city maps are compressed, so a
   scale factor maps them back). Never the player's real location. */
var GEO_ANCHORS={
 "taipei101":{lat:25.033976,lng:121.564530,addr:"台北市信義區信義路五段7號",scale:1},
 "taipei-main-station":{lat:25.047670,lng:121.516984,addr:"台北市中正區北平西路3號",scale:1},
 "thsr-taichung-station":{lat:24.111719,lng:120.615925,addr:"台中市烏日區站區二路8號",scale:1},
 "thsr-changhua-station":{lat:23.873944,lng:120.574639,addr:"彰化縣田中鎮站區路二段99號",scale:1},
 "changhua-station":{lat:24.081771,lng:120.538447,addr:"彰化縣彰化市三民路1號",scale:1},
 "huatan-station":{lat:24.024944,lng:120.537389,addr:"彰化縣花壇鄉中正路370號",scale:1},
 "changhua-city":{lat:24.081771,lng:120.538447,addr:"彰化市（彰化站周邊）",scale:3.2},
 "huatan-township":{lat:24.024944,lng:120.537389,addr:"彰化縣花壇鄉",scale:3.0}
};
function geoAnchor(){
  var id=player.placeId||"taipei101";
  if(GEO_ANCHORS[id])return GEO_ANCHORS[id];
  if(id.indexOf("tc-mrt-")===0&&typeof TC_MRT_STATIONS!=="undefined"){
    /* Green Line: interpolate verified endpoints via City Hall */
    var idx=0;
    TC_MRT_STATIONS.forEach(function(st,i){if(st.id===id)idx=i;});
    var pts=[[0,24.185280,120.709440],[9,24.162222,120.649444],
             [17,24.111719,120.615925]];
    var a=pts[0],b=pts[2];
    if(idx<=9){a=pts[0];b=pts[1];}else{a=pts[1];b=pts[2];}
    var t=(idx-a[0])/(b[0]-a[0]);
    return {lat:a[1]+(b[1]-a[1])*t,lng:a[2]+(b[2]-a[2])*t,
      addr:"台中捷運綠線（近似）",scale:1};
  }
  return GEO_ANCHORS.taipei101;
}
function playerGeo(){
  var a=geoAnchor(),x=player.x,z=player.z;
  if(player.mode==="mrt"){x=player.x;z=player.z-40;}
  if(player.mode==="wc"){x=player.x;z=player.z-WC_CZ;}
  if(player.mode==="train"&&typeof rideState!=="undefined"&&rideState){
    return {lat:a.lat,lng:a.lng,addr:"列車上 · "+a.addr,approx:true};
  }
  var east=x*a.scale,north=-z*a.scale;
  var lat=a.lat+north/111320;
  var lng=a.lng+east/(111320*Math.cos(a.lat*Math.PI/180));
  return {lat:lat,lng:lng,addr:a.addr,approx:true};
}
function geoText(){
  var g=playerGeo();
  return "📍 "+g.lat.toFixed(5)+", "+g.lng.toFixed(5)+"（現實近似座標）";
}
var _geoTimer=0;
function updateGeoHud(dt){
  _geoTimer-=dt;if(_geoTimer>0)return;_geoTimer=0.25;
  var el=document.getElementById("geoHud");
  if(!el){
    var box=document.getElementById("locBox");if(!box)return;
    el=document.createElement("div");el.id="geoHud";
    el.style.cssText="font-size:10.5px;opacity:.92;margin-top:2px;"+
      "letter-spacing:.02em;font-variant-numeric:tabular-nums;"+
      "white-space:normal;max-width:min(62vw,250px);line-height:1.35";
    var sub=document.getElementById("locSub");
    if(sub&&sub.nextSibling)box.insertBefore(el,sub.nextSibling);
    else box.appendChild(el);
  }
  var t=geoText();
  if(el.textContent!==t)el.textContent=t;
}
window.__geo={playerGeo:playerGeo,geoText:geoText};

function updateCompass(){
  /* yaw 0 = facing north (-Z); heading deg clockwise from north */
  var heading=((-player.yaw)*180/Math.PI)%360;
  if(heading<0)heading+=360;
  var pxPerDeg=42/45;
  var offset=84-(heading*pxPerDeg)-42*8;
  document.getElementById("compassStrip").style.transform="translateX("+offset+"px)";
}

/* ================= ultra realistic mode =================
   Procedural only: PMREM environment reflections, finer canvas
   textures (101 glass / marble / asphalt / city windows), interior
   point lights, fake contact AO, fog + colour grade, shop displays. */
var ultraEnvTex=null,ultraTexCache={},ultraLights=null,ultraAO=null,ultraFollow=null;
function ultraTexture(key,make){
  if(!ultraTexCache[key])ultraTexCache[key]=make();
  return ultraTexCache[key];
}
function makeUltraEnv(){
  var c=document.createElement("canvas");c.width=512;c.height=256;
  var g=c.getContext("2d");
  var grad=g.createLinearGradient(0,0,0,256);
  grad.addColorStop(0,"#7fb2e0");grad.addColorStop(0.45,"#cfe4ee");
  grad.addColorStop(0.55,"#e8e2d2");grad.addColorStop(1,"#5a6058");
  g.fillStyle=grad;g.fillRect(0,0,512,256);
  var sunG=g.createRadialGradient(360,62,2,360,62,70);
  sunG.addColorStop(0,"rgba(255,250,230,1)");sunG.addColorStop(0.25,"rgba(255,230,180,.75)");
  sunG.addColorStop(1,"rgba(255,230,180,0)");
  g.fillStyle=sunG;g.fillRect(0,0,512,256);
  for(var i=0;i<26;i++){ /* city blocks on the horizon for reflections */
    g.fillStyle="rgba(70,84,96,"+(0.35+rand()*0.4)+")";
    var bw=rr(14,44),bh=rr(18,58);
    g.fillRect(rand()*512,140-bh,bw,bh);
  }
  var tex=new THREE.CanvasTexture(c);
  tex.mapping=THREE.EquirectangularReflectionMapping;
  tex.colorSpace=THREE.SRGBColorSpace;
  var pmrem=new THREE.PMREMGenerator(renderer);
  var env=pmrem.fromEquirectangular(tex).texture;
  tex.dispose();pmrem.dispose();
  return env;
}
function buildUltraExtras(){
  if(ultraLights)return;
  ultraLights=new THREE.Group();ultraLights.visible=false;scene.add(ultraLights);
  var atrium=new THREE.PointLight(0xffe2b0,2600,120,1.9);
  atrium.position.set(0,19,0);ultraLights.add(atrium);
  var atrium2=new THREE.PointLight(0xfff0d0,1100,80,1.9);
  atrium2.position.set(0,10,34);ultraLights.add(atrium2);
  var obs=new THREE.PointLight(0xffe9c9,900,70,1.9);
  obs.position.set(0,OBS_Y+10.5,0);ultraLights.add(obs);
  ultraFollow=new THREE.PointLight(0xfff0d8,700,55,1.9);
  ultraFollow.visible=false;scene.add(ultraFollow);
  /* fake contact AO blobs under mall furniture */
  ultraAO=new THREE.Group();ultraAO.visible=false;interiorGroup.add(ultraAO);
  var aoTex=(function(){
    var c=document.createElement("canvas");c.width=c.height=128;
    var g=c.getContext("2d");
    var gr=g.createRadialGradient(64,64,8,64,64,62);
    gr.addColorStop(0,"rgba(20,16,10,.5)");gr.addColorStop(0.7,"rgba(20,16,10,.22)");
    gr.addColorStop(1,"rgba(20,16,10,0)");
    g.fillStyle=gr;g.fillRect(0,0,128,128);
    return new THREE.CanvasTexture(c);
  })();
  var aoMat=new THREE.MeshBasicMaterial({map:aoTex,transparent:true,depthWrite:false});
  function blob(x,z,w,d,y){
    var m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),aoMat);
    m.rotation.x=-Math.PI/2;m.position.set(x,y||0.16,z);m.renderOrder=2;ultraAO.add(m);
  }
  blob(0,0,19,19);
  [[-24,-15],[24,-15],[-24,15],[24,15]].forEach(function(p){blob(p[0],p[1],8.5,6.5);});
  [[-15,0],[15,0],[0,-17],[0,17]].forEach(function(p){blob(p[0],p[1],6.5,3.4);});
  [[-38,-27],[38,-27],[-38,27],[38,27],[-38,0],[38,0],[0,-27],[-19,27],[19,-27]]
    .forEach(function(p){blob(p[0],p[1],4.6,4.6);});
  blob(47,13.5,6,15);blob(-47,0,6.5,15.5);
  for(var bx=-48;bx<=48;bx+=16){blob(bx,-45.5,15,5);blob(bx,45.5,15,5);}
}
var cityMatOrig=null;
function applyUltra(on){
  buildUltraExtras();
  document.body.classList.toggle("ultra",on);
  if(on&&!ultraEnvTex)ultraEnvTex=makeUltraEnv();
  scene.environment=on?ultraEnvTex:null;
  if("environmentIntensity" in scene)
    scene.environmentIntensity=on?((typeof quality!=="undefined"&&quality==="ultra")?0.55:0.32):1;
  ultraLights.visible=on;ultraAO.visible=on;
  if(!on&&ultraFollow)ultraFollow.visible=false;
  ultraShopGroups.forEach(function(g){g.visible=on;});
  shopGlassMats.forEach(function(m){
    m.opacity=on?0.08:0.16;m.roughness=on?0.05:0.1;m.envMapIntensity=on?1.5:1;});
  /* 101 glass facade: finer panes, mullions, reflection streaks */
  mat101.map=on?ultraTexture("glass101",function(){
    return makeTex(512,512,function(g,w,h){
      var grad=g.createLinearGradient(0,0,w,h);
      grad.addColorStop(0,"#4aa89a");grad.addColorStop(.5,"#2e857c");grad.addColorStop(1,"#22655f");
      g.fillStyle=grad;g.fillRect(0,0,w,h);
      for(var y=0;y<h;y+=32)for(var x=0;x<w;x+=32){
        var v=rand();
        g.fillStyle=v<0.16?"rgba(220,255,248,.30)":(v<0.5?"rgba(255,255,255,.10)":"rgba(8,36,38,.16)");
        g.fillRect(x+2,y+2,28,28);
        g.fillStyle="rgba(255,255,255,.16)";g.fillRect(x+3,y+3,26,5);
      }
      g.strokeStyle="rgba(10,40,42,.9)";g.lineWidth=3;
      for(var x2=0;x2<=w;x2+=32){g.beginPath();g.moveTo(x2,0);g.lineTo(x2,h);g.stroke();}
      for(var y2=0;y2<=h;y2+=32){g.beginPath();g.moveTo(0,y2);g.lineTo(w,y2);g.stroke();}
      g.fillStyle="rgba(10,40,42,.55)";
      for(var y3=0;y3<=h;y3+=128)g.fillRect(0,y3-4,w,8); /* floor slab bands */
      g.save();g.translate(w/2,h/2);g.rotate(-0.5);
      var streak=g.createLinearGradient(-w,0,w,0);
      streak.addColorStop(0.42,"rgba(255,255,255,0)");
      streak.addColorStop(0.5,"rgba(255,255,255,.20)");
      streak.addColorStop(0.58,"rgba(255,255,255,0)");
      g.fillStyle=streak;g.fillRect(-w,-h,w*2,h*2);g.restore();
    },4,3);
  }):tex101;
  mat101.roughness=on?0.16:0.34;mat101.metalness=on?0.28:0.12;
  mat101.envMapIntensity=on?1.25:1;mat101.needsUpdate=true;
  /* marble floor: polished stone */
  matMarble.map=on?ultraTexture("marble",function(){
    return makeTex(512,512,function(g,w,h){
      g.fillStyle="#ece4d2";g.fillRect(0,0,w,h);
      for(var y=0;y<4;y++)for(var x=0;x<4;x++){
        if((x+y)%2===0){g.fillStyle="#e0d4ba";g.fillRect(x*128,y*128,128,128);}
        var sheen=g.createLinearGradient(x*128,y*128,x*128+128,y*128+128);
        sheen.addColorStop(0,"rgba(255,255,255,.20)");sheen.addColorStop(.5,"rgba(255,255,255,0)");
        sheen.addColorStop(1,"rgba(120,105,80,.10)");
        g.fillStyle=sheen;g.fillRect(x*128,y*128,128,128);
      }
      for(var i=0;i<190;i++){
        g.strokeStyle="rgba(140,124,96,"+(0.10+rand()*0.28)+")";
        g.lineWidth=rand()<0.12?2:1;g.beginPath();
        var sx=rand()*w,sy=rand()*h;g.moveTo(sx,sy);
        g.bezierCurveTo(sx+rr(-60,60),sy+rr(-20,20),sx+rr(-90,90),sy+rr(-30,30),
          sx+rr(-130,130),sy+rr(-44,44));g.stroke();
      }
      g.strokeStyle="rgba(110,96,72,.75)";g.lineWidth=3;
      for(var t=0;t<=4;t++){g.beginPath();g.moveTo(t*128,0);g.lineTo(t*128,h);g.stroke();
        g.beginPath();g.moveTo(0,t*128);g.lineTo(w,t*128);g.stroke();}
    },26,22);
  }):texMarble;
  matMarble.roughness=on?0.1:0.32;matMarble.envMapIntensity=on?1.1:1;
  matMarble.needsUpdate=true;
  /* metals & glass */
  matGold.roughness=on?0.2:0.38;matGold.metalness=on?0.9:0.55;matGold.envMapIntensity=on?1.4:1;
  matSteel.roughness=on?0.18:0.38;matSteel.metalness=on?0.92:0.55;matSteel.envMapIntensity=on?1.3:1;
  matBronze.roughness=on?0.28:0.45;matBronze.metalness=on?0.85:0.55;matBronze.envMapIntensity=on?1.2:1;
  matGlassDark.roughness=on?0.07:0.22;matGlassDark.metalness=on?0.45:0.3;
  matGlassDark.envMapIntensity=on?1.6:1;
  /* asphalt detail */
  matRoad.map=on?ultraTexture("road",function(){
    return makeTex(256,256,function(g,w,h){
      g.fillStyle="#383c42";g.fillRect(0,0,w,h);
      for(var i=0;i<9000;i++){
        g.fillStyle="rgba("+(140+rand()*90|0)+","+(145+rand()*90|0)+","+(150+rand()*90|0)+","+(rand()*0.16)+")";
        g.fillRect(rand()*w,rand()*h,2,2);
      }
      for(var j=0;j<14;j++){
        g.strokeStyle="rgba(16,18,20,.5)";g.lineWidth=1;g.beginPath();
        var cx=rand()*w,cy=rand()*h;g.moveTo(cx,cy);
        g.lineTo(cx+rr(-50,50),cy+rr(-16,16));g.stroke();
      }
      g.fillStyle="rgba(255,255,255,.05)";g.fillRect(0,0,w,26);g.fillRect(0,h-26,w,26);
    },24,24);
  }):texRoad;
  matRoad.needsUpdate=true;
  /* city windows: finer lit-window texture for the 89F view */
  if(!cityMatOrig)cityMatOrig=cityMats.map(function(m){return m.map;});
  cityMats.forEach(function(m,i){
    m.map=on?ultraTexture("city"+i,function(){
      var bases=["#8fa3ad","#a89a86","#6f8a96","#b5b0a4"];
      return makeTex(256,512,function(g,w,h){
        g.fillStyle=bases[i];g.fillRect(0,0,w,h);
        for(var y=8;y<h-10;y+=18)for(var x=8;x<w-10;x+=18){
          var lit=rand();
          g.fillStyle=lit<0.42?"rgba(205,232,245,.95)":(lit<0.55?"rgba(255,226,170,.9)":"rgba(22,36,48,.82)");
          g.fillRect(x,y,12,12);
          g.fillStyle="rgba(255,255,255,.28)";g.fillRect(x,y,12,3);
        }
        g.fillStyle="rgba(0,0,0,.20)";g.fillRect(0,0,5,h);g.fillRect(w-5,0,5,h);
        g.fillStyle="rgba(0,0,0,.14)";
        for(var fy=0;fy<h;fy+=72)g.fillRect(0,fy,w,4);
      },1,1);
    }):cityMatOrig[i];
    m.needsUpdate=true;
  });
  applyTime(curTime);
}

/* ================= performance: quality, zones, auto-degrade ================= */
var quality="smooth";           /* default: smooth, kind to iPhone 16e */
try{
  var savedQ=localStorage.getItem("taipei101-quality");
  if(["smooth","balanced","pretty","ultra"].indexOf(savedQ)>=0)quality=savedQ;
}catch(e){}
var perfLevel=0,cloudLimit=24,fpsEma=1/60,perfTimer=0,perfToastShown=false;
var fwScale=1;
/* Dynamic resolution: render close to the device pixel ratio so text
   and signs stay sharp (iPhone 16e DPR is 3; the old smooth cap of
   1.3 upscaled ~2.3x and looked low-res). A pixel budget keeps big
   desktop windows sane. When frames drop we first shed crowd /
   traffic / shadows / reflections / particles, and only then nudge
   resolution down in small steps; it recovers when fps is stable. */
var dynScale=1,resCap=0; /* resCap 0=auto, else max pixel ratio */
try{resCap=parseFloat(localStorage.getItem("taipei101-rescap")||"0")||0;}catch(e){}
function qualityLabel(){
  var base=quality==="ultra"?"畫質：超真實":(quality==="pretty"?"畫質：精緻":
    (quality==="balanced"?"畫質：平衡":"畫質：流暢"));
  if(perfLevel>=2)base+="（保護中）";
  return base;
}
function basePixelRatio(){
  var dpr=window.devicePixelRatio||1;
  if(isSoftwareGL)return quality==="smooth"?0.9:1;
  var cap=quality==="smooth"?2.5:(quality==="balanced"?3:(quality==="pretty"?3:3.25));
  if(resCap>0)cap=Math.min(cap,resCap);
  var budget=quality==="smooth"?2800000:(quality==="balanced"?3600000:
    (quality==="pretty"?5000000:6500000));
  var w=Math.max(320,window.innerWidth||390),h=Math.max(320,window.innerHeight||844);
  var byBudget=Math.sqrt(budget/(w*h));
  return Math.max(1,Math.min(dpr,cap,byBudget));
}
function applyPixelRatio(){
  renderer.setPixelRatio(Math.max(isSoftwareGL?0.7:1.15,basePixelRatio()*dynScale));
  resize();
}
function applyQuality(){
  perfLevel=0;perfTimer=0;dynScale=1;
  document.body.classList.remove("ultra-protect");
  try{localStorage.setItem("taipei101-quality",quality);}catch(e){}
  applyPixelRatio();
  var ultra=quality==="ultra";
  applyUltra(ultra||quality==="pretty");
  renderer.shadowMap.type=ultra?THREE.PCFSoftShadowMap:THREE.PCFShadowMap;
  scene.traverse(function(o){
    if(o.material)o.material.needsUpdate=true;});
  sun.castShadow=!isSoftwareGL;
  fill.visible=!isSoftwareGL;
  fwScale=isSoftwareGL?0.35:1;
  var size=(quality==="pretty"||quality==="ultra")&&!isSoftwareGL?2048:1024;
  if(sun.shadow.mapSize.x!==size){
    sun.shadow.mapSize.set(size,size);
    if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}
  }
  cloudLimit=isSoftwareGL?0:(quality==="smooth"?18:clouds.length);
  for(var dg=0;dg<detailGroups.length;dg++)
    detailGroups[dg].visible=(quality!=="smooth");
  document.getElementById("qualityBtn").textContent=qualityLabel();
  updateZones(true);
}
function autoDegrade(dtRaw){
  if(dtRaw>0&&dtRaw<0.5)fpsEma=fpsEma*0.95+dtRaw*0.05;
  perfTimer+=dtRaw;
  if(perfTimer<2.6)return;
  perfTimer=0;
  if(isSoftwareGL)return;
  var ultra=quality==="ultra";
  /* stable frames: recover resolution first, then shed levels */
  if(fpsEma<0.019){
    if(dynScale<1){dynScale=Math.min(1,dynScale+0.09);applyPixelRatio();return;}
    if(perfLevel>0){perfLevel--;applyQualitySoft();return;}
    return;
  }
  if(fpsEma<0.027)return; /* ~37fps+: hold */
  /* dropping frames: shed effects/crowd/shadows BEFORE resolution */
  if(perfLevel<4){
    perfLevel++;
    if(perfLevel===1){ /* particles / clouds / detail */
      cloudLimit=Math.min(cloudLimit,12);fwScale=Math.min(fwScale,0.6);
      for(var dg=0;dg<detailGroups.length;dg++)detailGroups[dg].visible=false;
    }else if(perfLevel===2){ /* shadow size + crowd thinning */
      if(sun.shadow.mapSize.x!==1024){
        sun.shadow.mapSize.set(1024,1024);
        if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}
      }
      if(ultra)document.body.classList.add("ultra-protect");
      if(typeof placeState!=="undefined"&&placeState&&placeState.npcs)
        placeState.npcs.forEach(function(n,i){n.p.g.visible=(i%2===0);});
    }else if(perfLevel===3){ /* shadows + reflections off */
      sun.castShadow=false;cloudLimit=Math.min(cloudLimit,8);
      scene.environment=null;
      ultraShopGroups.forEach(function(g){g.visible=false;});
      if(ultraLights)ultraLights.visible=false;
    }else{ /* last resort: small resolution step, still >=1.15 ratio */
      dynScale=Math.max(0.62,dynScale-0.16);applyPixelRatio();
      fill.visible=false;fwScale=Math.min(fwScale,0.4);
    }
    document.getElementById("qualityBtn").textContent=qualityLabel();
    updateZones(true);
    if(!perfToastShown){
      perfToastShown=true;
      showToast("自動調整保持流暢：先減少人潮/陰影/特效，解析度盡量維持清晰",6000);
    }
    return;
  }
  /* already shed everything: nudge resolution down a little more */
  if(dynScale>0.55){dynScale=Math.max(0.55,dynScale-0.1);applyPixelRatio();}
}
function applyQualitySoft(){
  /* restore one shed level without resetting dynScale */
  var keepDyn=dynScale,keepPerf=perfLevel;
  applyQuality();dynScale=keepDyn;perfLevel=keepPerf;applyPixelRatio();
  document.getElementById("qualityBtn").textContent=qualityLabel();
}
window.__qualityBridge={
  get:function(){return {quality:quality,perfLevel:perfLevel,dynScale:dynScale,
    pixelRatio:renderer.getPixelRatio(),dpr:window.devicePixelRatio||1,resCap:resCap,
    fps:Math.round(1/Math.max(0.001,fpsEma))};},
  cycleResCap:function(){
    var opts=[0,2,2.5,3,1.5];
    var i=opts.indexOf(resCap);resCap=opts[(i+1)%opts.length];
    try{localStorage.setItem("taipei101-rescap",String(resCap));}catch(e){}
    dynScale=1;applyPixelRatio();
    showToast("解析度上限："+(resCap===0?"自動（接近裝置像素比）":resCap+"x")+
      "，目前渲染 "+renderer.getPixelRatio().toFixed(2)+"x",4200);
    return resCap;
  },
  resCapLabel:function(){return "解析度上限："+(resCap===0?"自動":resCap+"x");}
};
/* interior / exterior zone visibility: never render everything at once */
var zoneState="",playerInside=false;
function updateZones(force){
  var inside=player.mode==="ground"&&Math.abs(player.x)<74&&Math.abs(player.z)<63;
  playerInside=inside||player.mode==="parking"||player.mode==="dyn"||player.mode==="mrt"||player.mode==="wc"||player.mode==="train";
  var nearMall=player.mode==="ground"&&Math.hypot(player.x,player.z)<270;
  var ext=(player.mode==="ground"&&!inside)||player.mode==="obs"||
          player.mode==="deck"||player.mode==="xiang"||
          (player.mode==="dyn"&&player.floorY>30);
  var key=(inside?"in":"out")+(nearMall?"N":"F")+player.mode+cloudLimit;
  if(!force&&key===zoneState)return;
  zoneState=key;
  interiorGroup.visible=nearMall;
  cityGroup.visible=ext;
  farGroup.visible=ext;
  mountainGroup.visible=ext;
  treeGroup.visible=ext;
  carGroup.visible=ext;
  walkerGroup.visible=ext;
  tower.visible=player.mode!=="place"&&player.mode!=="damper"&&player.mode!=="parking"&&player.mode!=="obs"&&player.mode!=="deck"&&player.mode!=="mrt"&&player.mode!=="wc"&&player.mode!=="train"&&!(player.mode==="dyn"&&player.floorY>30);
  dynamicGroup.visible=player.mode==="parking"||player.mode==="dyn";
  mrtGroup.visible=player.mode==="mrt";
  wcGroup.visible=player.mode==="wc";
  for(var i=0;i<clouds.length;i++)clouds[i].visible=ext&&i<cloudLimit;
}

/* ================= Taipei 101 New Year fireworks ================= */
var FW_MAX=5600;
var fwPos=new Float32Array(FW_MAX*3),fwCol=new Float32Array(FW_MAX*3);
var fwSize=new Float32Array(FW_MAX),fwAlpha=new Float32Array(FW_MAX);
var fwVel=new Float32Array(FW_MAX*3),fwLife=new Float32Array(FW_MAX);
var fwMaxLife=new Float32Array(FW_MAX),fwGrav=new Float32Array(FW_MAX);
var fwKind=new Uint8Array(FW_MAX); /* 0 spark 1 rocket 2 trail */
var fwHead=0,fwActive=false,fwTime=0,fwLaunchTimer=0,fwFlash=0,fwSoundTimer=0;
var fwGeo=new THREE.BufferGeometry();
fwGeo.setAttribute("position",new THREE.BufferAttribute(fwPos,3));
var fwColOut=new Float32Array(FW_MAX*3);
fwGeo.setAttribute("color",new THREE.BufferAttribute(fwColOut,3));
var fwMat=new THREE.PointsMaterial({size:4.2,sizeAttenuation:true,vertexColors:true,color:0xffffff,transparent:true,opacity:0.95,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:false,fog:false});
var fwPoints=new THREE.Points(fwGeo,fwMat);
fwPoints.frustumCulled=false;fwPoints.visible=false;fwPoints.renderOrder=20;scene.add(fwPoints);
var FW_COLORS=[[1,0.35,0.3],[1,0.72,0.25],[1,0.9,0.4],[0.4,1,0.55],[0.35,0.75,1],
  [0.65,0.5,1],[1,0.45,0.8],[0.5,1,0.95],[1,1,0.92]];
function fwSpawn(x,y,z,vx,vy,vz,life,r,g,b,size,grav,kind){
  var i=fwHead;fwHead=(fwHead+1)%FW_MAX;
  fwPos[i*3]=x;fwPos[i*3+1]=y;fwPos[i*3+2]=z;
  fwVel[i*3]=vx;fwVel[i*3+1]=vy;fwVel[i*3+2]=vz;
  fwCol[i*3]=r;fwCol[i*3+1]=g;fwCol[i*3+2]=b;
  fwLife[i]=life;fwMaxLife[i]=life;fwSize[i]=size;fwGrav[i]=grav;fwKind[i]=kind;
  fwAlpha[i]=1;
}
function fwBurst(x,y,z,big){
  var scale=Math.max(0.55,(quality==="ultra"?1.15:(quality==="pretty"?1:0.7))*(perfLevel>=2?0.8:1)*fwScale);
  var n=Math.round((big?170:105)*scale);
  var col=FW_COLORS[Math.floor(Math.random()*FW_COLORS.length)];
  var col2=FW_COLORS[Math.floor(Math.random()*FW_COLORS.length)];
  var shape=Math.random();
  var speed=big?rr(26,34):rr(17,25);
  for(var i=0;i<n;i++){
    var th=Math.random()*TAU,ph=Math.acos(rr(-1,1));
    var vx,vy,vz;
    if(shape<0.22){ /* ring */
      var tilt=rr(0,TAU);
      vx=Math.cos(th)*speed;vy=Math.sin(th)*speed*Math.cos(tilt);
      vz=Math.sin(th)*speed*Math.sin(tilt);
    }else{
      var sp=speed*rr(0.55,1.05);
      vx=Math.sin(ph)*Math.cos(th)*sp;vy=Math.cos(ph)*sp;vz=Math.sin(ph)*Math.sin(th)*sp;
    }
    var c=Math.random()<0.72?col:col2;
    var willow=shape>0.78;
    fwSpawn(x,y,z,vx,vy+(willow?4:0),vz,rr(1.4,2.6),c[0],c[1],c[2],
      rr(2.8,5.0),willow?7.5:4.2,0);
  }
  /* white core flash */
  for(var f=0;f<10;f++)
    fwSpawn(x,y,z,rr(-3,3),rr(-3,3),rr(-3,3),0.32,1,0.98,0.9,rr(4,7),0,2);
  fwFlash=Math.min(0.5,fwFlash+(big?0.34:0.2));
  fwBoom(big);
}
function fwLaunch(){
  var fromSpire=Math.random()<0.24;
  var y=fromSpire?rr(462,500):rr(140,398);
  var a=Math.random()*TAU;
  var rad=fromSpire?10:54;
  var x=Math.cos(a)*rad,z=Math.sin(a)*rad;
  var col=FW_COLORS[Math.floor(Math.random()*FW_COLORS.length)];
  fwSpawn(x,y,z,Math.cos(a)*rr(14,24),rr(16,30),Math.sin(a)*rr(14,24),
    rr(0.75,1.25),col[0],col[1],col[2],5.2,2.2,1);
}
function fwBoom(big){
  if(!audioCtx||!soundOn)return;
  var now=performance.now();
  if(now-fwSoundTimer<130)return;
  fwSoundTimer=now;
  try{
    var dur=big?0.85:0.55,len=audioCtx.sampleRate*dur;
    var buf=audioCtx.createBuffer(1,len,audioCtx.sampleRate);
    var d=buf.getChannelData(0);
    for(var i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.2);
    var src=audioCtx.createBufferSource();src.buffer=buf;
    var filt=audioCtx.createBiquadFilter();filt.type="lowpass";
    filt.frequency.value=big?320:520;
    var g=audioCtx.createGain();g.gain.value=big?0.16:0.09;
    src.connect(filt);filt.connect(g);g.connect(audioCtx.destination);src.start();
  }catch(e){}
}
var fwBtn=document.getElementById("fireworksBtn");
function setFireworks(on){
  fwActive=on;fwTime=0;fwLaunchTimer=0;
  fwPoints.visible=on;
  fwBtn.textContent=on?"停煙火":"放煙火";
  fwBtn.classList.toggle("on",on);
  if(on){
    if(typeof advEvent==="function")advEvent("fireworks");
    if(TIMES[timeIdx].id!=="night"){timeManual=true;setTime(2);}
    showToast("台北101跨年煙火秀開始");
    for(var i=0;i<9;i++)fwLaunch();
    fwBurst(72,270,72,true);fwBurst(-78,330,30,true);fwBurst(30,190,-78,false);
  }else{
    matEdge.emissive.setHex(todayLight.c);
    beaconMat.emissive.setHex(todayLight.c);
    showToast("煙火秀結束，新年快樂");
  }
}
fwBtn.addEventListener("click",function(){startPlay();setFireworks(!fwActive);});
function updateFireworks(dt){
  fwFlash=Math.max(0,fwFlash-dt*1.7);
  hemi.intensity=curTime.hemiI+fwFlash+(playerInside?1.15:0);
  if(fwActive){
    fwTime+=dt;
    var finale=fwTime>38;
    fwLaunchTimer-=dt;
    var interval=(quality==="pretty"?0.34:0.58)*(finale?0.38:1)/Math.max(0.35,fwScale);
    if(fwLaunchTimer<=0){fwLaunchTimer=interval;fwLaunch();if(finale)fwLaunch();}
    if(fwTime>46){setFireworks(false);}
    /* tower lights cycle during the show */
    var hue=(fwTime*0.14)%1;
    matEdge.emissive.setHSL(hue,0.92,0.62);
    matEdge.emissiveIntensity=2.6;
    beaconMat.emissive.setHSL((hue+0.5)%1,0.92,0.65);
    beaconGlow.material.color.setHSL((hue+0.5)%1,0.92,0.65);
  }
  if(!fwPoints.visible)return;
  for(var i=0;i<FW_MAX;i++){
    if(fwLife[i]<=0){fwAlpha[i]=0;continue;}
    fwLife[i]-=dt;
    if(fwLife[i]<=0){
      fwAlpha[i]=0;
      if(fwKind[i]===1)
        fwBurst(fwPos[i*3],fwPos[i*3+1],fwPos[i*3+2],fwPos[i*3+1]>440);
      continue;
    }
    var drag=fwKind[i]===0?Math.pow(0.42,dt):Math.pow(0.8,dt);
    fwVel[i*3]*=drag;fwVel[i*3+2]*=drag;
    fwVel[i*3+1]=fwVel[i*3+1]*drag-fwGrav[i]*dt;
    fwPos[i*3]+=fwVel[i*3]*dt;
    fwPos[i*3+1]+=fwVel[i*3+1]*dt;
    fwPos[i*3+2]+=fwVel[i*3+2]*dt;
    var lifeT=fwLife[i]/fwMaxLife[i];
    fwAlpha[i]=fwKind[i]===2?lifeT*0.55:Math.min(1,lifeT*2.2);
    /* trails: sparks and rockets shed fading embers */
    if(fwKind[i]!==2&&Math.random()<0.34){
      fwSpawn(fwPos[i*3],fwPos[i*3+1],fwPos[i*3+2],
        rr(-0.7,0.7),rr(-1.4,-0.2),rr(-0.7,0.7),rr(0.35,0.8),
        fwCol[i*3],fwCol[i*3+1],fwCol[i*3+2],fwSize[i]*0.55,1.2,2);
    }
  }
  for(var j=0;j<FW_MAX;j++){
    if(fwLife[j]<=0){fwPos[j*3+1]=-9999;continue;}
    var a=Math.max(0.25,fwAlpha[j]);
    fwColOut[j*3]=fwCol[j*3]*a*0.9;fwColOut[j*3+1]=fwCol[j*3+1]*a*0.9;fwColOut[j*3+2]=fwCol[j*3+2]*a*0.9;
  }
  fwGeo.attributes.position.needsUpdate=true;
  fwGeo.attributes.color.needsUpdate=true;
}
document.getElementById("qualityBtn").addEventListener("click",function(){
  startPlay();
  quality=quality==="smooth"?"balanced":(quality==="balanced"?"pretty":
    (quality==="pretty"?"ultra":"smooth"));
  perfToastShown=false;
  applyQuality();
  showToast(quality==="ultra"
    ?(isSoftwareGL?"超真實模式：反射、材質、燈光與市景全開（軟體渲染仍限制解析度保護裝置）"
                 :"超真實模式：玻璃反射、細緻材質、燈光陰影與89樓市景全開，太熱會自動保護")
    :(quality==="pretty"?"精緻畫質：解析度與陰影拉高"
    :(quality==="balanced"?"平衡畫質：接近裝置解析度，人潮與特效適中"
    :"流暢畫質：高解析度保持清晰，先減少人潮/陰影/特效，手機不易發熱")),isSoftwareGL?5500:4200);
});
/* apply saved quality/resolution once at boot (sharp from first frame) */
try{applyQuality();}catch(e){}

scene.traverse(function(o){if(o.isInstancedMesh)o.frustumCulled=false;});
/* every solid mesh in the Taipei base scene (101 interior, MRT, WC,
   city buildings, furniture, parked vehicles) becomes a collider;
   balcony rails only exist at 2F height */
balconyColliders.forEach(function(c){
  colliders.push({x:c.x,z:c.z,hw:c.hw,hd:c.hd,y0:8,y1:9.25,tag:"balcony",off:false});
});
autoColliders(scene,colliders,"auto-base");
/* realistic art direction: mute cartoon saturation toward real
   building/vehicle/clothing colours, once per material */
var _realMats={};
function realismPass(root){
  if(!root)return;
  root.traverse(function(o){
    if(!o.isMesh||!o.material)return;
    (Array.isArray(o.material)?o.material:[o.material]).forEach(function(m){
      if(!m.color||_realMats[m.uuid])return;
      _realMats[m.uuid]=1;
      if(m.map)return;
      m.color.offsetHSL(0,-0.055,-0.008);
    });
  });
}
realismPass(scene);
/* ================= main loop ================= */
var perfTime=0,lastNow=performance.now(),promptTick=0;
var reduceMotion=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var lastRenderAt=0;
function frame(now){
  requestAnimationFrame(frame);
  if((isSoftwareGL||perfLevel>=3)&&now-lastRenderAt<33)return;
  lastRenderAt=now;
  try{
    var dtRaw=(now-lastNow)/1000;
    var dt=Math.min(0.05,dtRaw);lastNow=now;
    autoDegrade(dtRaw);
    perfTime+=dt;
    updateTimeAnim(now);
    updateElevator(now);
    if(!started&&!reduceMotion){
      /* gentle idle sway behind the start card */
      camera.position.set(player.x,1.68+Math.sin(perfTime*0.5)*0.06,player.z);
      camera.rotation.set(player.pitch+Math.sin(perfTime*0.32)*0.022,
                          player.yaw+Math.sin(perfTime*0.21)*0.045,0);
    }else{
      updatePlayer(dt);
    }
    updateCars(dt);
    updateCrowd(dt,perfTime);
    /* damper slow sway, windsock flutter, fountain shimmer */
    if(damperBall){
      damperBall.position.x=Math.sin(perfTime*0.55)*0.55;
      damperBall.position.z=Math.cos(perfTime*0.42)*0.45;
    }
    if(window.__windsock){
      window.__windsock.rotation.y=Math.sin(perfTime*1.3)*0.35;
      window.__windsock.rotation.z=Math.PI/2.25+Math.sin(perfTime*2.6)*0.09;
    }
    if(window.__stepTex)window.__stepTex.offset.y-=dt*0.55;
    if(window.__fountainWater)
      window.__fountainWater.position.y=0.95+Math.sin(perfTime*2.2)*0.035;
    for(var i=0;i<clouds.length;i++){
      clouds[i].position.x+=clouds[i].userData.v*dt;
      if(clouds[i].position.x>2900)clouds[i].position.x=-2900;
    }
    /* beacon pulse at night */
    if(curTime.beaconGlow>0.02)
      beaconGlow.material.opacity=curTime.beaconGlow*(0.72+0.28*Math.sin(perfTime*2.4));
    if(ultraFollow){
      var followOn=quality==="ultra"&&perfLevel<4&&
        (player.mode==="dyn"||player.mode==="parking"||player.mode==="mrt"||player.mode==="wc");
      ultraFollow.visible=followOn;
      if(followOn)ultraFollow.position.set(player.x,player.groundY+6.5,player.z);
    }
    updateCompass();updateGeoHud(Math.min(0.3,dtRaw));
    updateFireworks(Math.min(0.3,dtRaw));
    updateRobbery(dt);
    if(typeof updateAdventure==="function")updateAdventure(Math.min(0.3,dtRaw));
    if(pendingUnpaid&&started&&!elevating&&!robbery){
      var pu=pendingUnpaid;pendingUnpaid=null;
      startRobbery(pu[0],pu);
      showToast("警鈴大作！帶著未結帳商品離開，保安追來了——快跑到電梯廳！",5600);
    }
    if(player.mode==="ground"){
      var inMallNow=Math.abs(player.x)<74&&Math.abs(player.z)<63;
      if(wasInMall&&!inMallNow&&basket.length&&!robbery&&started){
        var pu2=basket.slice();basket=[];renderBasket();
        startRobbery(pu2[0],pu2);
        showToast("警鈴大作！未結帳就走出購物中心，保安追出來了！",5600);
      }
      wasInMall=inMallNow;
    }
    for(var ni=0;ni<npcAnim.length;ni++){
      var npc=npcAnim[ni];
      if(!npc.g.parent)continue;
      npc.g.position.y=npc.y;
      animateHuman(npc.p,npc.role==="收銀員"?"scan":"idle",perfTime,dt);
      if(npc.g.userData.label)
        npc.g.userData.label.rotation.y=-npc.g.rotation.y+player.yaw+Math.PI;
    }
    if(mrtAnim&&mrtTrain){
      mrtAnim.t+=dt;
      var mt=clamp(mrtAnim.t/4.2,0,1);
      mrtTrain.position.x=-120*(1-smooth(mt));
      if(mt>=1){mrtAnim=null;mrtTrain.position.x=0;
        if(player.mode==="mrt")showToast("列車到站，往象山方向。走到車門前按「搭捷運」",4200);}
    }
    if(started&&wallet.satiety>0){
      /* ~1 satiety per 40s: a full bar lasts about an hour of play */
      wallet.satiety=Math.max(0,wallet.satiety-dt*0.025);
      if(Math.floor(perfTime*2)!==Math.floor((perfTime-dt)*2))updateWallet();
    }
    if(typeof wcNpcUpdate==="function")wcNpcUpdate(dt,perfTime);
    if(typeof trainUpdate==="function")trainUpdate(dt,perfTime);
    if(typeof cctvScanTick==="function")cctvScanTick(dt);
    if(started&&player.mode!=="wc"){
      wallet.bladder=Math.min(100,(wallet.bladder||0)+dt*0.05);
      if(wallet.bladder>=70&&perfTime>(window.__bladderHintAt||0)){
        window.__bladderHintAt=perfTime+90;
        showToast(wallet.bladder>=90?
          "尿意 "+Math.round(wallet.bladder)+"，快憋不住了：找洗手間（商場1F/2F、89樓、車站都有）上廁所":
          "有點想上廁所了（尿意 "+Math.round(wallet.bladder)+"）：商場1F/2F、89樓和車站都有洗手間",5600);
        updateWallet();
      }
    }
    if(started&&wallet.satiety<=15&&perfTime>(window.__hungerHintAt||0)){
      window.__hungerHintAt=perfTime+90;
      showToast("肚子餓了（飽足 "+Math.round(wallet.satiety)+"）：吃道具欄裡的食物，或到車站販賣機／商店買吃的。餓了還是可以正常走路",5600);
    }
    promptTick+=dt;
    if(promptTick>0.18){promptTick=0;updatePrompt();
      if(typeof advPrompt==="function")advPrompt();
      updateZoneLabel();updateZones();}
    updateAmbient(dt);
    if(typeof placeUpdate==="function")placeUpdate(dt,perfTime);
    if(typeof mpUpdate==="function")mpUpdate(dt,perfTime);
    if(typeof capyUpdate==="function")capyUpdate(dt,perfTime);
    renderer.render(scene,camera);
  }catch(err){
    var b=document.getElementById("errBox");
    if(b&&!window.__errDismissed){
      b.style.display="block";
      b.textContent="畫面出了點問題，請重新整理再試一次。("+err.message+")（點一下關閉）";
      b.onclick=function(){window.__errDismissed=true;b.style.display="none";};
    }
  }
}


/* ================= adventure upgrade: quests / stamps / NPC talk /
   mini-games / hiding / photo scoring / minimap / atmosphere ========
   Layered on the existing game: every quest is selectable and
   replayable (progress never gates play), targets get a golden beacon
   + minimap marker, and all checks poll the live game state or the
   event hooks patched into basket / checkout / eating / fireworks. */
var advState={
  active:"food",step:0,timer:null,flags:{},hiding:false,hideT:0,hideNeed:6,
  hideX:0,hideZ:0,searchX:0,searchZ:0,talk:null,talkIdx:0,lastPhoto:null,
  perfectLocs:{},trainPhase:"dwell",trainTimer:16,prevMode:"ground",
  stamps:{},badges:{},visited:{},foods:{},orangesGot:{},
  stats:{talks:0,photos:0,checkouts:0,escapes:0,hides:0,oranges:0,quests:0}
};
try{
  var advSaved=JSON.parse(localStorage.getItem("taipei101-adv-v1")||"null");
  if(advSaved){
    advState.stamps=advSaved.stamps||{};advState.badges=advSaved.badges||{};
    advState.visited=advSaved.visited||{};advState.foods=advSaved.foods||{};
    advState.orangesGot=advSaved.orangesGot||{};
    if(advSaved.stats)advState.stats=advSaved.stats;
  }
}catch(e){}
function advSave(){
  try{localStorage.setItem("taipei101-adv-v1",JSON.stringify({
    stamps:advState.stamps,badges:advState.badges,visited:advState.visited,
    foods:advState.foods,orangesGot:advState.orangesGot,stats:advState.stats}));}catch(e){}
}
function advArea(){
  if(player.mode==="place")return player.placeId||"place";
  if(player.mode==="ground"){
    if(Math.abs(player.x)<74&&Math.abs(player.z)<63)
      return player.level===1?"mall2":"mall1";
    return "plaza";
  }
  if(player.mode==="dyn"){
    if(currentFloorId==="B1")return "b1";
    if(currentFloorId==="50")return "office50";
    return "dyn:"+currentFloorId;
  }
  if(player.mode==="parking")return "parking";
  return player.mode; /* obs deck damper mrt xiang wc */
}
function advAreaMatch(want){
  var a=advArea();
  if(want==="love")return a==="plaza";
  if(want==="officeAny")
    return player.mode==="dyn"&&parseInt(currentFloorId,10)>=9;
  if(want==="mall")return a==="mall1"||a==="mall2";
  return a===want;
}
function advNear(x,z,r){return Math.hypot(player.x-x,player.z-z)<r;}
function advFlag(name){advState.flags[name]=true;}
function advPop(title,sub){
  var el=document.getElementById("stampPop");
  el.innerHTML=title+(sub?'<div style="font-size:13px;letter-spacing:.04em">'+sub+"</div>":"");
  el.classList.remove("show");void el.offsetWidth;el.classList.add("show");
  setTimeout(function(){el.classList.remove("show");},2600);
}
function advReward(coins,msg){
  wallet.coins+=coins;updateWallet();
  playTone(784,0.18,"sine",0.06,1175);
  setTimeout(function(){playTone(1046,0.24,"sine",0.06,1568);},160);
  if(msg)showToast(msg,5200);
}

/* ---------- quests ---------- */
var ADV_QUESTS=[
 {id:"food",title:"美食巡禮",badge:"美食家",reward:240,
  desc:"去B1美食街挑一樣好吃的，結帳後坐下來慢慢吃。",
  steps:[
   {text:"前往B1美食街（景點或選樓層都能到）",target:{area:"b1",x:6,z:9.5,label:"B1美食街"},
    check:function(){return advArea()==="b1";}},
   {text:"把1件食物放進購物籃（鼎泰豐小籠包很受歡迎）",flag:"basketFood",
    target:{area:"b1",x:-29.7,z:-17.6,label:"鼎泰豐"}} ,
   {text:"帶購物籃到B1收銀台結帳",flag:"checkoutFood",
    target:{area:"b1",x:15.6,z:4,label:"B1收銀台"}},
   {text:"打開道具欄，吃掉剛買的食物",flag:"eat",target:null}
  ]},
 {id:"shopTimed",title:"限時購物挑戰",badge:"購物快手",reward:300,timed:180,
  desc:"180秒內買齊3件不同商品並結帳，剩越久獎勵越多。",
  steps:[
   {text:"把3件不同商品放進購物籃",flag:"basket3",
    target:{area:"mall1",x:-19.5,z:46.2,label:"1F櫃位區"}},
   {text:"到收銀台結帳（3件不同商品）",flag:"checkout3",
    target:{area:"mall1",x:31.8,z:24,label:"1F收銀台"}}
  ]},
 {id:"photo",title:"拍照打卡之旅",badge:"攝影師",reward:270,
  desc:"用拍照模式（右上「拍照」）在三個經典角度按下快門，構圖對準還有額外獎勵。",
  steps:[
   {text:"在LOVE裝置藝術前拍照",flag:"photo:love",
    target:{area:"love",x:112,z:86,label:"LOVE裝置藝術"}},
   {text:"到89樓觀景台，靠窗拍台北市景",flag:"photo:obs",
    target:{area:"obs",x:-20.5,z:-11.5,label:"89樓觀景台"}},
   {text:"夜晚或煙火時，在廣場／象山／89樓拍夜景",flag:"photo:night",
    target:{area:"plaza",x:128,z:118,label:"101廣場"}}
  ]},
 {id:"findShops",title:"找櫃位大挑戰",badge:"101通",reward:270,
  desc:"靠小地圖與光柱，找到三個真實櫃位的位置。",
  steps:[
   {text:"找到1F的 Apple Taipei 101",target:{area:"mall1",x:-19.5,z:46.2,label:"Apple Taipei 101"},
    check:function(){return advArea()==="mall1"&&advNear(-19.5,46.2,8);}},
   {text:"找到B1的鼎泰豐",target:{area:"b1",x:-29.7,z:-17.6,label:"鼎泰豐"},
    check:function(){return advArea()==="b1"&&advNear(-29.7,-17.6,8);}},
   {text:"找到89樓的TAIPEI 101禮品店",target:{area:"obs",x:14,z:14,label:"89F禮品店"},
    check:function(){return advArea()==="obs"&&advNear(14,14,9);}}
  ]},
 {id:"summit",title:"登高望遠",badge:"登頂者",reward:300,
  desc:"搭觀景台電梯上89樓，看風阻尼球，再上91樓戶外平台吹風。",
  steps:[
   {text:"到89樓觀景台（1F電梯大廳搭電梯，或選樓層）",
    target:{area:"obs",x:-20.5,z:-11.5,label:"89樓觀景台"},
    check:function(){return player.mode==="obs";}},
   {text:"去看87樓660公噸風阻尼球",target:{area:"damper",x:0,z:17.5,label:"風阻尼球"},
    check:function(){return player.mode==="damper";}},
   {text:"上91樓戶外平台",target:{area:"deck",x:13,z:15,label:"91樓戶外平台"},
    check:function(){return player.mode==="deck";}}
  ]},
 {id:"mrt",title:"捷運站探索",badge:"捷運達人",reward:240,
  desc:"下到台北101／世貿站月台，等列車進站，和站務員聊聊。",
  steps:[
   {text:"進入捷運台北101／世貿站月台",target:{area:"mrt",x:18,z:138,label:"捷運月台"},
    check:function(){return player.mode==="mrt";}},
   {text:"在月台等一班往象山的列車進站",flag:"trainArrived",
    target:{area:"mrt",x:0,z:140,label:"月台候車區"}},
   {text:"和站務員對話（月台西側）",flag:"talk:station",
    target:{area:"mrt",x:-45,z:136,label:"站務員"}},
   {text:"走到車門前按「搭捷運」看看",flag:"mrtRide",
    target:{area:"mrt",x:0,z:143,label:"列車車門"}}
  ]},
 {id:"delivery",title:"辦公樓層送文件",badge:"可靠信差",reward:330,
  desc:"服務台有份文件要送到50F會議室，送達後回來回報。",
  steps:[
   {text:"到1F服務台領文件（和服務台人員對話）",flag:"talk:service",
    target:{area:"mall1",x:-24,z:-14,label:"1F服務台"}},
   {text:"送到50F辦公樓層的會議室（選樓層50F）",
    target:{area:"office50",x:-19,z:19,label:"50F會議室"},
    check:function(){return advArea()==="office50"&&advNear(-19,19,8);}},
   {text:"回1F服務台回報送達",flag:"talk:service",
    target:{area:"mall1",x:-24,z:-14,label:"1F服務台"}}
  ]},
 {id:"findCar",title:"停車場找車",badge:"找車高手",reward:270,
  desc:"車停在B2某個角落。追蹤器只給感應強弱，越靠近訊號越強。",
  steps:[
   {text:"前往B2地下停車場",target:{area:"parking",x:0,z:31,label:"B2停車場"},
    check:function(){return player.mode==="parking";}},
   {text:"靠感應找到閃燈的車（西南區）",hiddenTarget:true,
    target:{area:"parking",x:-34,z:20,label:"你的車"},
    check:function(){return player.mode==="parking"&&advNear(-34,20,6.5);}}
  ]}
];
function advQuest(){ 
  for(var i=0;i<ADV_QUESTS.length;i++)if(ADV_QUESTS[i].id===advState.active)return ADV_QUESTS[i];
  return ADV_QUESTS[0];
}
function advStep(){return advQuest().steps[advState.step]||null;}
function advStartQuest(id,quiet){
  advState.active=id;advState.step=0;advState.flags={};
  var q=advQuest();
  advState.timer=q.timed?q.timed:null;
  if(!quiet)showToast("任務開始："+q.title+" — "+q.steps[0].text,4800);
  advRenderTracker();advRenderPanel();
}
function advCompleteQuest(){
  var q=advQuest();
  var bonus=0;
  if(q.timed&&advState.timer)bonus=Math.round(advState.timer*0.5);
  advState.badges[q.id]=true;advState.stats.quests++;
  advState.timer=null;advSave();
  advPop("任務完成 · "+q.title,"徽章「"+q.badge+"」+ "+(q.reward+bonus)+" 水豚台幣");
  advReward(q.reward+bonus,"任務完成："+q.title+"！得到徽章「"+q.badge+"」與 "+(q.reward+bonus)+" 水豚台幣。點「任務」挑下一條路線");
  advState.step=0;advState.flags={};
  advRenderTracker();advRenderPanel();
}
function advAdvance(){
  var q=advQuest();
  advState.step++;
  if(advState.step>=q.steps.length){advCompleteQuest();return;}
  var st=advStep();
  if(st&&st.flag)delete advState.flags[st.flag];
  showToast("任務進度 "+advState.step+"/"+q.steps.length+"："+st.text,4600);
  playTone(659,0.16,"sine",0.05,988);
  advRenderTracker();advRenderPanel();
}
function advCheckQuest(){
  if(!started||elevating)return;
  var st=advStep();if(!st)return;
  var done=st.flag?!!advState.flags[st.flag]:(st.check&&st.check());
  if(done)advAdvance();
}
/* event hooks patched into the base game */
function advOnBasket(item){
  if(item.kind==="food")advFlag("basketFood");
  var names={};basket.forEach(function(b){names[b.name]=1;});
  names[item.name]=1;
  if(Object.keys(names).length>=3)advFlag("basket3");
}
function advOnCheckout(items,total){
  advState.stats.checkouts++;
  var names={},food=false;
  items.forEach(function(it){names[it.name]=1;if(it.kind==="food")food=true;});
  if(food)advFlag("checkoutFood");
  if(Object.keys(names).length>=3)advFlag("checkout3");
  advSave();
}
function advOnEat(name){
  advFlag("eat");advState.foods[name]=true;advSave();
}
function advEvent(kind){
  if(kind==="escape"||kind==="escapePolice"){
    advState.stats.escapes++;advSave();
  }
  if(kind==="fireworks")advMaybeNightStamp();
}

/* ---------- stamps & achievements ---------- */
var ADV_STAMPS=[
 {id:"love",name:"LOVE打卡",icon:"愛",check:function(){return advArea()==="plaza"&&advNear(112,-86,17);}},
 {id:"atrium",name:"中庭噴泉",icon:"泉",check:function(){return advArea()==="mall1"&&advNear(0,0,12);}},
 {id:"b1",name:"B1美食街",icon:"食",check:function(){return advArea()==="b1";}},
 {id:"mrt",name:"捷運月台",icon:"捷",check:function(){return player.mode==="mrt";}},
 {id:"obs",name:"89觀景台",icon:"景",check:function(){return player.mode==="obs";}},
 {id:"damper",name:"風阻尼球",icon:"球",check:function(){return player.mode==="damper";}},
 {id:"xiang",name:"象山觀景",icon:"山",check:function(){return player.mode==="xiang";}},
 {id:"night",name:"夜晚燈光",icon:"夜",check:function(){
   return (TIMES[timeIdx].id==="night"||fwActive)&&
     (advArea()==="plaza"||player.mode==="obs"||player.mode==="deck"||player.mode==="xiang");}}
];
function advMaybeNightStamp(){/* polled in updateAdventure */}
function advCheckStamps(){
  if(!started)return;
  ADV_STAMPS.forEach(function(st){
    if(advState.stamps[st.id])return;
    if(st.check()){
      advState.stamps[st.id]=true;advSave();
      advPop("景點印章 · "+st.name,"收集 "+Object.keys(advState.stamps).length+"/8 · +15 水豚台幣");
      advReward(15,null);advRenderTracker();advRenderPanel();
    }
  });
}
var ADV_ACH=[
 {id:"q1",name:"初試身手",desc:"完成1條任務",check:function(){return advState.stats.quests>=1;}},
 {id:"q3",name:"任務達人",desc:"完成3條任務",check:function(){return advState.stats.quests>=3;}},
 {id:"s4",name:"印章收藏家",desc:"收集4枚景點印章",check:function(){return Object.keys(advState.stamps).length>=4;}},
 {id:"s8",name:"101全制霸",desc:"收集全部8枚印章",check:function(){return Object.keys(advState.stamps).length>=8;}},
 {id:"food3",name:"美食圖鑑",desc:"吃過3種不同食物",check:function(){return Object.keys(advState.foods).length>=3;}},
 {id:"floors5",name:"樓層探險家",desc:"到過5個不同區域／樓層",check:function(){return Object.keys(advState.visited).length>=5;}},
 {id:"talk5",name:"人緣很好",desc:"和NPC對話5次",check:function(){return advState.stats.talks>=5;}},
 {id:"photoP",name:"完美構圖",desc:"拍出一張完美構圖照片",check:function(){return Object.keys(advState.perfectLocs).length>=1;}},
 {id:"escape",name:"甩掉保安",desc:"追捕中成功逃脫1次",check:function(){return advState.stats.escapes>=1;}},
 {id:"hide",name:"躲貓貓高手",desc:"躲藏成功甩掉追捕",check:function(){return advState.stats.hides>=1;}},
 {id:"orange3",name:"橘子獵人",desc:"找到3顆隱藏橘子",check:function(){return advState.stats.oranges>=3;}},
 {id:"checkout3",name:"常客",desc:"完成3次結帳",check:function(){return advState.stats.checkouts>=3;}}
];

/* ---------- NPC dialogue ---------- */
var ADV_TALKS=[
 {id:"service",name:"服務台人員",role:"台北101服務台",area:"mall1",x:-24,z:-14,r:6.5,lines:[
   "您好，歡迎來到台北101！需要找櫃位、寄物，還是想上89樓看風景？",
   "B1美食街、1到5樓購物中心、89樓觀景台都很受歡迎。點右上「景點」可以直接前往各樓層。",
   "對了，任務中心有幾條路線可以玩，完成有水豚台幣和徽章喔。"]},
 {id:"apple",name:"Apple店員",role:"Apple Taipei 101",area:"mall1",x:-19.5,z:46.2,r:6.5,lines:[
   "歡迎光臨！iPhone在櫃位上，拿了放購物籃，到收銀台結帳就可以帶回家。",
   "小提醒：沒結帳就走出商場，警鈴會響，保安會追出來喔。真的想玩追捕，可以試著躲進植栽後面甩掉他們。"]},
 {id:"cleaner",name:"清潔人員",role:"商場清潔",area:"mall1",x:12,z:-12,r:5.5,lines:[
   "中庭的大理石每天都要擦得亮亮的，倒映著櫥窗燈光最漂亮了。",
   "噴泉旁邊那座金色水豚雕像，頭上頂著橘子，是大家的打卡點。"]},
 {id:"worker",name:"上班族",role:"辦公大樓租戶",area:"mall1",x:-44,z:6,r:7,lines:[
   "我在樓上上班，午休最喜歡去B1買小籠包，再到中庭坐一下。",
   "辦公樓層有真實租戶名字，查不到的會標「待貢獻」——知道的話可以點「貢獻資料」補上。"]},
 {id:"loveVisitor",name:"遊客",role:"來打卡的旅客",area:"plaza",x:104,z:-74,r:7.5,lines:[
   "LOVE裝置藝術配上101，怎麼拍都好看！用拍照模式把兩者一起框進去試試。",
   "黃昏的時候塔身燈光慢慢亮起來，是我最喜歡的時刻。"]},
 {id:"performer",name:"街頭藝人",role:"廣場表演者",area:"plaza",x:96,z:104,r:7.5,lines:[
   "（彈著吉他）信義區的風，吹過101的窗……",
   "晚上放煙火的時候，整個廣場都會抬頭看。按右邊「放煙火」就能看跨年煙火秀。"]},
 {id:"station",name:"站務員",role:"台北101／世貿站",area:"mrt",x:-45,z:136,r:6.5,lines:[
   "您好，這裡是淡水信義線台北101／世貿站，往象山方向在這一側月台。",
   "列車會定時進站、停靠、離站（遊戲時間）。搭乘功能還在施工，敬請期待；先在月台逛逛吧。",
   "出口4往台北101購物中心，出口5往松智路。"]},
 {id:"obsVisitor",name:"觀景台遊客",role:"89樓旅客",area:"obs",x:-19,z:8,r:7,lines:[
   "從89樓看出去，整個台北盆地都在腳下，象山那邊的景色也超美。",
   "87樓的風阻尼球有660公噸，颱風天會反方向擺動保護大樓，值得去看。"]},
 {id:"trainer",name:"健身教練",role:"World Gym Elite · 6F",area:"dyn:6",x:-8,z:-8,r:6.5,lines:[
   "運動完記得補蛋白飲，櫃台有賣，放購物籃結帳就好。",
   "快跑按住「快跑」或Shift，跳躍按「跳」或空白鍵，體力不夠就吃點東西補飽足。"]},
 {id:"reception",name:"接待人員",role:"辦公樓層接待",area:"officeAny",x:0,z:9,r:6.5,lines:[
   "您好，訪客請先在接待櫃台登記。會議室在樓層角落，玻璃隔間那間就是。",
   "這一層的租戶名稱如果是「待貢獻」，表示還沒確認真實公司，歡迎用貢獻資料補上。"]}
];
/* extra static NPCs for the new talk spots (never follow, never block doors) */
makeCapyNPC(scene,104,0,96,2.4,0xd84a6e,"遊客",0xf2c94c);
makeCapyNPC(scene,96,0,104,-0.6,0x3a6e8c,"街頭藝人",0x2b2f36);
makeCapyNPC(interiorGroup,-44,0,6,Math.PI/2,0x2c3e5e,"上班族",null);
makeCapyNPC(scene,-19,OBS_Y,8,1.2,0x7ac7b8,"遊客",0xffffff);
function advOpenTalk(spot){
  advState.talk=spot;advState.talkIdx=0;
  advState.stats.talks++;advSave();
  advFlag("talk:"+spot.id);
  document.getElementById("talkName").textContent=spot.name;
  document.getElementById("talkRole").textContent=spot.role;
  document.getElementById("talkAvatar").textContent=spot.name.charAt(0);
  document.getElementById("talkText").textContent=spot.lines[0];
  document.getElementById("talkNext").textContent=
    spot.lines.length>1?"下一句":"知道了";
  document.getElementById("talkPanel").classList.add("show");
  playTone(660,0.12,"sine",0.045,880);
  advCheckQuest();
}
function advCloseTalk(){
  advState.talk=null;
  document.getElementById("talkPanel").classList.remove("show");
}
document.getElementById("talkNext").addEventListener("click",function(){
  var t=advState.talk;if(!t)return;
  advState.talkIdx++;
  if(advState.talkIdx>=t.lines.length){advCloseTalk();return;}
  document.getElementById("talkText").textContent=t.lines[advState.talkIdx];
  this.textContent=advState.talkIdx>=t.lines.length-1?"知道了":"下一句";
  playTone(660,0.1,"sine",0.04,880);
});
document.getElementById("talkHint").addEventListener("click",function(){
  var q=advQuest(),st=advStep();
  document.getElementById("talkText").textContent=st?
    ("你現在的任務是「"+q.title+"」："+st.text+
     (st.target?"。金色光柱和小地圖上的金點會指路，任務面板也能直接前往目標區域。":"")):
    "點右上「任務」挑一條路線吧，集印章也有獎勵喔。";
});
document.getElementById("talkClose").addEventListener("click",advCloseTalk);

/* ---------- hidden oranges ---------- */
var ADV_ORANGES=[
 {id:"o1",area:"love",x:104,z:99,y:1.3},
 {id:"o2",area:"mall1",x:-24,z:-15,y:1.5},
 {id:"o3",area:"mrt",x:-52,z:140,y:MRT_Y+1.4},
 {id:"o4",area:"obs",x:-20,z:0,y:OBS_Y+1.5},
 {id:"o5",area:"deck",x:0,z:-20,y:DECK_Y+1.5},
 {id:"o6",area:"xiang",x:xiang.x-8,z:xiang.z+4,y:xiang.h+2.9}
];
var advOrangeMeshes={};
ADV_ORANGES.forEach(function(o){
  var g=new THREE.Group();g.position.set(o.x,o.y,o.z);
  var fruit=new THREE.Mesh(new THREE.SphereGeometry(0.42,16,12),
    new THREE.MeshStandardMaterial({color:0xf28c28,roughness:0.55,
      emissive:0x7a3c00,emissiveIntensity:0.55}));
  g.add(fruit);
  var leaf=new THREE.Mesh(new THREE.SphereGeometry(0.2,10,8),
    new THREE.MeshStandardMaterial({color:0x3f9e4d,roughness:0.7}));
  leaf.scale.set(1.5,0.35,0.7);leaf.position.set(0.18,0.46,0);leaf.rotation.z=0.5;g.add(leaf);
  var glow=new THREE.Sprite(new THREE.SpriteMaterial({map:cloudTex,color:0xffb35c,
    transparent:true,opacity:0.55,depthWrite:false}));
  glow.scale.set(2.6,2.6,1);g.add(glow);
  g.visible=false;scene.add(g);
  advOrangeMeshes[o.id]=g;
});
function advCollectOrange(o){
  advState.orangesGot[o.id]=true;advState.stats.oranges++;advSave();
  addItem("橘子","food",1);
  wallet.satiety=clamp(wallet.satiety+10,0,100);updateWallet();
  advPop("隱藏橘子 "+advState.stats.oranges+"/6","橘子放進道具欄 · 飽足+10 · +10 水豚台幣");
  advReward(10,null);
  advOrangeMeshes[o.id].visible=false;
  advRenderPanel();
}

/* ---------- hiding from the chase ---------- */
var ADV_HIDES=[
 {area:"mall1",x:-15,z:0,label:"中庭植栽後"},{area:"mall1",x:15,z:0,label:"中庭植栽後"},
 {area:"mall1",x:0,z:-17,label:"中庭長椅後"},{area:"mall1",x:0,z:17,label:"中庭長椅後"},
 {area:"love",x:112,z:86,label:"LOVE裝置藝術後"},
 {area:"mrt",x:0,z:134,label:"月台柱子後"},
 {area:"obs",x:10,z:0,label:"觀景台核心柱後"},
 {area:"b1",x:0,z:0,label:"美食街座位區"},
 {area:"parking",x:-32,z:-10,label:"停車場柱子後"}
];
function advStartHide(spot){
  advState.hiding=true;advState.hideT=0;
  advState.hideNeed=(robbery&&robbery.stage===3)?9:6;
  advState.hideX=player.x;advState.hideZ=player.z;
  advState.searchX=player.x;advState.searchZ=player.z;
  setChaseBanner("躲藏中 · 不要移動，撐過 "+advState.hideNeed+" 秒");
  showToast("躲進"+spot.label+"了……屏住呼吸，不要移動！",4200);
  playTone(392,0.2,"sine",0.05,330);
}
function advCancelHide(msg){
  if(!advState.hiding)return;
  advState.hiding=false;
  if(robbery)setChaseBanner(robbery.stage===3?"警察追捕中":"保安追捕中 · 站住！");
  if(msg)showToast(msg,4200);
}
function advHideTick(dt){
  if(!advState.hiding||!robbery)return false;
  advState.hideT+=dt;
  var left=Math.ceil(advState.hideNeed-advState.hideT);
  setChaseBanner("躲藏中 · 不要移動，還剩 "+Math.max(0,left)+" 秒");
  /* chasers search around the last-seen spot, not the player */
  var caught=false;
  var lists=[security];
  if(robbery.stage===3)lists.push(police);
  lists.forEach(function(list){
    list.forEach(function(p,i){
      if(!p.g.visible)return;
      var ang=perfTime*0.55+i*2.6;
      var wx=advState.searchX+Math.cos(ang)*11;
      var wz=advState.searchZ+Math.sin(ang)*11;
      var d=moveChaser(p,wx,wz,dt,player.groundY);
      if(d<1.5)caught=true;
    });
  });
  if(caught){
    advCancelHide("被發現了！快跑！");
    return false;
  }
  if(advState.hideT>=advState.hideNeed){
    advState.hiding=false;
    advState.stats.hides++;advState.stats.escapes++;advSave();
    var loot=robbery.item.name;
    stopRobbery();
    advPop("躲藏成功","甩掉追捕 · +30 水豚台幣");
    advReward(30,"躲藏成功！追捕的人找不到你，「"+loot+"」保住了，還得到30水豚台幣（遊戲模式）");
    advRenderPanel();
    return true;
  }
  return true; /* skip normal chase movement while hidden */
}

/* ---------- prompt override: hide > orange > talk ---------- */
function advShowPrompt(label,btn,action,item){
  promptAction=action;promptItem=item||null;
  promptTextEl.textContent=label;
  document.getElementById("promptBtn").textContent=btn;
  document.getElementById("promptBtn2").style.display="none";
  document.getElementById("promptBtn3").style.display="none";
  promptEl.classList.add("show");
}
function advPrompt(){
  if(!started||elevating||advState.talk)return;
  if(robbery&&(robbery.stage===1||robbery.stage===3)&&!advState.hiding){
    for(var hi=0;hi<ADV_HIDES.length;hi++){
      var hs=ADV_HIDES[hi];
      if(advAreaMatch(hs.area)&&advNear(hs.x,hs.z,6.5)){
        advShowPrompt("躲藏點 · "+hs.label,"躲起來","advHide",hs);return;
      }
    }
  }
  var base=promptAction;
  if(base&&base!=="seat"&&base!=="love"&&base!=="xiangInfo")return;
  for(var oi=0;oi<ADV_ORANGES.length;oi++){
    var o=ADV_ORANGES[oi];
    if(!advState.orangesGot[o.id]&&advAreaMatch(o.area)&&advNear(o.x,o.z,4.8)){
      advShowPrompt("隱藏橘子 · 閃閃發光","撿起來","advOrange",o);return;
    }
  }
  for(var ti=0;ti<ADV_TALKS.length;ti++){
    var t=ADV_TALKS[ti];
    if(advAreaMatch(t.area)&&advNear(t.x,t.z,t.r)){
      advShowPrompt(t.name+" · "+t.role,"對話","advTalk",t);return;
    }
  }
}
var advOrigDoPrompt=doPrompt;
doPrompt=function(){
  if(promptAction==="advTalk"&&promptItem){advOpenTalk(promptItem);return;}
  if(promptAction==="advOrange"&&promptItem){advCollectOrange(promptItem);return;}
  if(promptAction==="advHide"&&promptItem){advStartHide(promptItem);return;}
  advOrigDoPrompt();
};

/* ---------- photo shutter + composition scoring ---------- */
function advPhotoLoc(){
  var a=advArea();
  if(a==="plaza"&&advNear(112,-86,26))return "love";
  if(player.mode==="obs")return "obs";
  if(player.mode==="deck")return "deck";
  if(player.mode==="xiang")return "xiang";
  if(a==="plaza")return "plaza";
  if(a==="mall1"||a==="mall2")return "mall";
  if(player.mode==="mrt")return "mrt";
  return a;
}
function advFacingScore(tx,tz){
  var dx=tx-player.x,dz=tz-player.z;
  var want=Math.atan2(-dx,-dz);
  var diff=Math.abs(((want-player.yaw+Math.PI*3)%(Math.PI*2))-Math.PI);
  return diff;
}
document.getElementById("shutterBtn").addEventListener("click",function(){
  var flash=document.getElementById("photoFlash");
  flash.classList.remove("go");void flash.offsetWidth;flash.classList.add("go");
  playTone(1568,0.07,"square",0.04,1568);
  setTimeout(function(){playTone(1046,0.09,"square",0.035,1046);},90);
  advState.stats.photos++;
  var loc=advPhotoLoc(),perfect=false,label="照片拍好了";
  if(loc==="love"){advFlag("photo:love");label="LOVE打卡照";
    perfect=advFacingScore(112,86)<0.45;}
  else if(loc==="obs"){advFlag("photo:obs");label="89樓市景照";
    var r=Math.hypot(player.x,player.z);
    var fx=-Math.sin(player.yaw),fz=-Math.cos(player.yaw);
    perfect=r>13&&(fx*player.x+fz*player.z)/(r||1)>0.65;}
  else if(loc==="xiang"){label="象山看101照";
    perfect=advFacingScore(0,0)<0.4;}
  else if(loc==="plaza"){label="101廣場照";
    perfect=advFacingScore(0,0)<0.4&&player.pitch>0.12;}
  else if(loc==="deck"){label="91樓戶外照";perfect=true;}
  else if(loc==="mall"){label="購物中心照";}
  else if(loc==="mrt"){label="捷運月台照";}
  if(TIMES[timeIdx].id==="night"||fwActive){
    if(loc==="plaza"||loc==="love"||loc==="obs"||loc==="deck"||loc==="xiang")
      advFlag("photo:night");
  }
  var hint=document.getElementById("photoHint");
  if(perfect&&!advState.perfectLocs[loc]){
    advState.perfectLocs[loc]=true;
    wallet.coins+=20;updateWallet();
    hint.textContent="完美構圖！"+label+" · +20 水豚台幣（離開拍照看任務進度）";
  }else{
    hint.textContent=(perfect?"完美構圖！":"拍好了：")+label+"（離開拍照看任務進度）";
  }
  setTimeout(function(){
    hint.textContent="把主角放在交叉點附近，按快門";},3600);
  /* thumbnail for the quest panel (session only) */
  try{
    renderer.render(scene,camera);
    var src=canvas,tmp=document.createElement("canvas");
    tmp.width=360;tmp.height=Math.max(120,Math.round(360*src.height/src.width));
    tmp.getContext("2d").drawImage(src,0,0,tmp.width,tmp.height);
    advState.lastPhoto=tmp.toDataURL("image/jpeg",0.62);
  }catch(e){}
  advSave();advCheckQuest();advRenderPanel();
});

/* ---------- quest panel + tracker + minimap ---------- */
function advGotoArea(area){
  closePanels();startPlay();
  if(area==="b1")enterFloor("B1");
  else if(area==="parking")enterFloor("B2");
  else if(area==="office50")enterFloor("50");
  else if(area==="mrt")enterMrt();
  else if(area==="obs")teleport(SPOTS[3]);
  else if(area==="deck")teleport(SPOTS[4]);
  else if(area==="damper")teleport(SPOTS[5]);
  else if(area==="xiang")teleport(SPOTS[2]);
  else if(area==="mall1")teleport(SPOTS[8]);
  else if(area==="mall2")teleport(SPOTS[9]);
  else if(area==="love")teleport(SPOTS[7]);
  else teleport(SPOTS[0]);
}
function advRenderPanel(){
  var host=document.getElementById("questBody");
  if(!host)return;
  var q=advQuest(),st=advStep();
  var html="";
  ADV_QUESTS.forEach(function(qq){
    var isActive=qq.id===advState.active;
    html+='<div class="qCard'+(isActive?" active":"")+(advState.badges[qq.id]?" done":"")+'">'+
      "<h3>"+qq.title+(advState.badges[qq.id]?'<span class="badge">徽章 · '+qq.badge+"</span>":
        '<span class="badge">獎勵 '+qq.reward+" 水豚台幣</span>")+"</h3>"+
      "<p>"+qq.desc+"</p>";
    if(isActive){
      html+='<ol class="qSteps">';
      qq.steps.forEach(function(s,i){
        html+='<li class="'+(i<advState.step?"ok":(i===advState.step?"now":""))+'">'+
          (i<advState.step?"✓ ":"› ")+s.text+"</li>";
      });
      html+="</ol>";
      if(st&&st.target)
        html+='<button class="qGo" data-goto="'+st.target.area+'">前往：'+st.target.label+"區域</button> ";
      html+='<button class="qGo" data-quest="'+qq.id+'">重新開始這條任務</button>';
    }else{
      html+='<button class="qGo" data-quest="'+qq.id+'">開始這條任務</button>';
    }
    html+="</div>";
  });
  html+='<div class="qSec">景點印章 '+Object.keys(advState.stamps).length+'/8</div><div class="stampGrid">';
  ADV_STAMPS.forEach(function(s){
    html+='<div class="stamp'+(advState.stamps[s.id]?" got":"")+'"><span class="si">'+
      s.icon+"</span>"+s.name+"</div>";
  });
  html+="</div>";
  html+='<div class="qSec">成就徽章</div><div class="achGrid">';
  ADV_ACH.forEach(function(a){
    html+='<div class="ach'+(a.check()?" got":"")+'"><b>'+(a.check()?"★ ":"☆ ")+a.name+
      "</b>"+a.desc+"</div>";
  });
  html+="</div>";
  var foods=Object.keys(advState.foods);
  html+='<div class="qSec">本次散步紀錄</div><div class="qStats">'+
    "完成任務 "+advState.stats.quests+" 條 · 結帳 "+advState.stats.checkouts+" 次 · 對話 "+
    advState.stats.talks+" 次<br>拍照 "+advState.stats.photos+" 張 · 隱藏橘子 "+
    advState.stats.oranges+"/6 · 逃脫 "+advState.stats.escapes+" 次（躲藏成功 "+
    advState.stats.hides+" 次）<br>到過區域 "+Object.keys(advState.visited).length+
    " 個 · 美食圖鑑 "+foods.length+" 種"+(foods.length?"（"+foods.map(escHtml).join("、")+"）":"")+"</div>";
  if(advState.lastPhoto)
    html+='<div class="qSec">最近拍的照片</div><img id="lastPhoto" alt="最近拍的照片" src="'+
      advState.lastPhoto+'">';
  html+='<button class="qReset" id="advReset">重置印章／成就進度</button>';
  host.innerHTML=html;
  host.querySelectorAll("[data-quest]").forEach(function(b){
    b.addEventListener("click",function(){
      advStartQuest(b.dataset.quest);closePanels();
    });
  });
  host.querySelectorAll("[data-goto]").forEach(function(b){
    b.addEventListener("click",function(){advGotoArea(b.dataset.goto);});
  });
  var reset=document.getElementById("advReset");
  if(reset)reset.addEventListener("click",function(){
    advState.stamps={};advState.badges={};advState.visited={};advState.foods={};
    advState.orangesGot={};advState.perfectLocs={};
    advState.stats={talks:0,photos:0,checkouts:0,escapes:0,hides:0,oranges:0,quests:0};
    ADV_ORANGES.forEach(function(o){advOrangeMeshes[o.id].visible=false;});
    advSave();advRenderPanel();advRenderTracker();
    showToast("進度已重置，重新開始收集吧");
  });
}
function advRenderTracker(){
  var q=advQuest(),st=advStep();
  document.getElementById("qtTitle").textContent="任務 · "+q.title;
  document.getElementById("qtStep").textContent=st?st.text:"任務完成";
  document.getElementById("qtStamps").textContent=
    "印章 "+Object.keys(advState.stamps).length+"/8";
  document.getElementById("qtDist").textContent=
    st&&st.target?("前往："+st.target.label):"";
}
function advOpenQuests(){
  startPlay();advRenderPanel();openPanel("questPanel");
}
document.getElementById("questBtn").addEventListener("click",advOpenQuests);
document.getElementById("questTracker").addEventListener("click",advOpenQuests);
function syncQtToggle(){
  var btn=document.getElementById("qtToggle");if(!btn)return;
  var mini=document.body.classList.contains("qt-mini");
  btn.textContent=mini?"展開":"收合";
  btn.setAttribute("aria-expanded",mini?"false":"true");
}
/* tracker collapse toggle (landscape HUD space is tight): shrinks the
   tracker to title + direction, hiding step text and the minimap */
(function(){
  var head=document.getElementById("qtHead");
  if(!head||document.getElementById("qtToggle"))return;
  var btn=document.createElement("button");
  btn.id="qtToggle";btn.type="button";btn.textContent="收合";
  btn.setAttribute("aria-label","收合或展開任務追蹤器");
  btn.setAttribute("aria-expanded","true");
  btn.addEventListener("click",function(e){
    e.stopPropagation();
    document.body.dataset.qtUser="1";
    document.body.classList.toggle("qt-mini");
    syncQtToggle();
  });
  head.appendChild(btn);
  syncQtToggle();
})();
document.getElementById("startQuestBtn").addEventListener("click",function(){
  advRenderPanel();openPanel("questPanel");
});
window.addEventListener("keydown",function(e){
  var t=e.target;
  if(t&&t.closest&&t.closest("input,textarea,select"))return;
  if(e.code==="KeyQ")advOpenQuests();
  if(e.code==="Escape"){advCloseTalk();closePanels();}
});
function advDrawMinimap(){
  var cv=document.getElementById("miniMap");if(!cv)return;
  var g=cv.getContext("2d"),W=cv.width,H=cv.height;
  g.clearRect(0,0,W,H);
  g.fillStyle="rgba(12,34,44,.92)";g.fillRect(0,0,W,H);
  var a=advArea(),bounds;
  if(player.mode==="mrt")bounds={x0:-64,x1:64,z0:124,z1:158,label:"捷運月台"};
  else if(player.mode==="obs"||player.mode==="deck"||player.mode==="damper")
    bounds={x0:-30,x1:30,z0:-30,z1:30,label:player.mode==="obs"?"89F":(player.mode==="deck"?"91F":"87F")};
  else if(player.mode==="dyn"||player.mode==="parking")
    bounds={x0:-player.bounds.x-4,x1:player.bounds.x+4,
      z0:-player.bounds.z-4,z1:player.bounds.z+4,label:currentFloorId||""};
  else if(player.mode==="xiang")
    bounds={x0:xiang.x-90,x1:xiang.x+90,z0:xiang.z-90,z1:xiang.z+90,label:"象山"};
  else bounds={x0:-195,x1:195,z0:-195,z1:195,label:a==="mall1"?"1F":(a==="mall2"?"2F":"廣場")};
  function mx(x){return (x-bounds.x0)/(bounds.x1-bounds.x0)*W;}
  function mz(z){return (z-bounds.z0)/(bounds.z1-bounds.z0)*H;}
  g.strokeStyle="rgba(255,255,255,.28)";g.lineWidth=1;
  if(player.mode==="ground"){
    g.fillStyle="rgba(46,140,128,.4)";
    g.fillRect(mx(-75),mz(-64),mx(75)-mx(-75),mz(64)-mz(-64));
    g.fillStyle="#ffd98a";g.fillRect(mx(-14),mz(-14),mx(14)-mx(-14),mz(14)-mz(-14));
    g.fillStyle="#ff6b6b";g.beginPath();g.arc(mx(112),mz(86),3.4,0,TAU);g.fill();
    g.fillStyle="#7ae0c8";g.beginPath();g.arc(mx(MRT_ENTRANCE.x),mz(MRT_ENTRANCE.z),3.4,0,TAU);g.fill();
    g.fillStyle="rgba(255,255,255,.75)";g.font="700 9px sans-serif";
    g.fillText("101",mx(0)-8,mz(0)+3);g.fillText("LOVE",mx(112)-11,mz(86)-6);
    g.fillText("捷運",mx(MRT_ENTRANCE.x)-10,mz(MRT_ENTRANCE.z)-6);
  }else if(player.mode==="obs"||player.mode==="deck"||player.mode==="damper"){
    g.beginPath();g.arc(mx(0),mz(0),(mx(25)-mx(0)),0,TAU);
    g.strokeStyle="rgba(255,217,138,.7)";g.stroke();
    g.fillStyle="rgba(255,217,138,.35)";
    g.beginPath();g.arc(mx(0),mz(0),(mx(8.6)-mx(0)),0,TAU);g.fill();
  }else{
    g.strokeRect(mx(bounds.x0+4),mz(bounds.z0+4),
      mx(bounds.x1-4)-mx(bounds.x0+4),mz(bounds.z1-4)-mz(bounds.z0+4));
    if(player.corePos){
      g.fillStyle="rgba(255,217,138,.8)";
      g.fillRect(mx(player.corePos[0])-4,mz(player.corePos[1])-4,8,8);
    }
  }
  ADV_ORANGES.forEach(function(o){
    if(advState.orangesGot[o.id]||!advAreaMatch(o.area))return;
    g.fillStyle="#ffb35c";g.beginPath();g.arc(mx(o.x),mz(o.z),3,0,TAU);g.fill();
  });
  var st=advStep();
  if(st&&st.target&&!st.hiddenTarget&&advAreaMatch(st.target.area)){
    var pulse=3.6+Math.sin(perfTime*5)*1.1;
    g.fillStyle="#ffd98a";g.beginPath();
    g.arc(mx(st.target.x),mz(st.target.z),pulse,0,TAU);g.fill();
    g.strokeStyle="#fff2d0";g.beginPath();
    g.arc(mx(st.target.x),mz(st.target.z),pulse+3,0,TAU);g.stroke();
  }
  /* player arrow */
  var px=mx(player.x),pz=mz(player.z);
  var fx=-Math.sin(player.yaw),fz=-Math.cos(player.yaw);
  g.save();g.translate(px,pz);g.rotate(Math.atan2(fz,fx));
  g.fillStyle="#ffffff";g.beginPath();
  g.moveTo(7,0);g.lineTo(-5,-4.4);g.lineTo(-2.6,0);g.lineTo(-5,4.4);
  g.closePath();g.fill();g.restore();
  g.fillStyle="rgba(255,255,255,.85)";g.font="800 10px sans-serif";
  g.fillText(bounds.label,6,13);
  g.fillText("北↑",W-26,13);
}

/* ---------- atmosphere & visual polish ---------- */
/* golden quest beacon */
var advBeacon=new THREE.Group();
var advBeaconMat=new THREE.MeshBasicMaterial({color:0xffd98a,transparent:true,
  opacity:0.3,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
var advBeaconCol=new THREE.Mesh(new THREE.CylinderGeometry(1.7,2.3,30,18,1,true),advBeaconMat);
advBeaconCol.position.y=15;advBeacon.add(advBeaconCol);
var advBeaconRing=new THREE.Mesh(new THREE.TorusGeometry(2.6,0.16,8,36),
  new THREE.MeshBasicMaterial({color:0xffe9bb,transparent:true,opacity:0.9,
    blending:THREE.AdditiveBlending,depthWrite:false}));
advBeaconRing.rotation.x=Math.PI/2;advBeaconRing.position.y=0.35;advBeacon.add(advBeaconRing);
advBeacon.visible=false;scene.add(advBeacon);
/* interaction highlight ring */
var advRing=new THREE.Mesh(new THREE.TorusGeometry(1.5,0.09,8,32),
  new THREE.MeshBasicMaterial({color:0x7ae0c8,transparent:true,opacity:0.85,
    blending:THREE.AdditiveBlending,depthWrite:false}));
advRing.rotation.x=Math.PI/2;advRing.visible=false;scene.add(advRing);
/* atrium string lights */
(function(){
  var spots=[];
  for(var row=-2;row<=2;row++){
    for(var i=0;i<=22;i++){
      var t=i/22,x=-52+t*104;
      var sag=Math.sin(t*Math.PI)*3.2;
      spots.push([x,17.5-sag,row*17+(row%2?3:-3)]);
    }
  }
  var inst=new THREE.InstancedMesh(new THREE.SphereGeometry(0.17,8,6),
    new THREE.MeshBasicMaterial({color:0xffe2a8}),spots.length);
  var dummy=new THREE.Object3D();
  spots.forEach(function(p,i){
    dummy.position.set(p[0],p[1],p[2]);dummy.updateMatrix();
    inst.setMatrixAt(i,dummy.matrix);
  });
  interiorGroup.add(inst);
  var lineMat=new THREE.LineBasicMaterial({color:0x8a6a48,transparent:true,opacity:0.6});
  for(var r2=-2;r2<=2;r2++){
    var pts=[];
    for(var j=0;j<=22;j++){
      var t2=j/22;
      pts.push(new THREE.Vector3(-52+t2*104,17.65-Math.sin(t2*Math.PI)*3.2,
        r2*17+(r2%2?3:-3)));
    }
    interiorGroup.add(new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(pts),lineMat));
  }
})();
/* glossy sheen strips on the mall marble, in front of shop windows */
(function(){
  var c=document.createElement("canvas");c.width=64;c.height=128;
  var g=c.getContext("2d");
  var grad=g.createLinearGradient(0,0,0,128);
  grad.addColorStop(0,"rgba(255,226,170,.55)");
  grad.addColorStop(1,"rgba(255,226,170,0)");
  g.fillStyle=grad;g.fillRect(0,0,64,128);
  var tex=new THREE.CanvasTexture(c);
  var mat=new THREE.MeshBasicMaterial({map:tex,transparent:true,opacity:0.5,
    blending:THREE.AdditiveBlending,depthWrite:false});
  window.__sheenMat=mat;
  [[0,-41,0],[0,41,Math.PI]].forEach(function(p){
    var m=new THREE.Mesh(new THREE.PlaneGeometry(112,9),mat);
    m.rotation.x=-Math.PI/2;m.rotation.z=p[2];
    m.position.set(p[0],0.17,p[1]);m.renderOrder=2;interiorGroup.add(m);
  });
  [[-52,0],[52,0]].forEach(function(p){
    var m=new THREE.Mesh(new THREE.PlaneGeometry(9,80),mat);
    m.rotation.x=-Math.PI/2;m.position.set(p[0],0.17,p[1]);
    m.renderOrder=2;interiorGroup.add(m);
  });
})();
/* plaza flower planters */
(function(){
  var flowerCols=[0xd84a6e,0xf2c94c,0xff8c42,0xc86ee0,0xffffff];
  var spots=[[88,64],[128,64],[88,128],[60,96],[-88,64],[-88,128],[104,20],[-104,20]];
  var flowerSpots=[];
  spots.forEach(function(p){
    box(7,1.0,2.2,matConcrete,p[0],0.5,p[1],scene);
    box(6.6,0.5,1.8,new THREE.MeshStandardMaterial({color:0x3f7a44,roughness:0.95}),
      p[0],1.15,p[1],scene,false);
    addCollider(p[0],p[1],3.7,1.3);
    for(var i=0;i<16;i++)
      flowerSpots.push([p[0]-3+ (i%8)*0.85,1.55,p[1]-0.55+Math.floor(i/8)*1.1]);
  });
  var inst=new THREE.InstancedMesh(new THREE.SphereGeometry(0.24,8,6),
    new THREE.MeshLambertMaterial({color:0xffffff}),flowerSpots.length);
  var dummy=new THREE.Object3D();
  flowerSpots.forEach(function(p,i){
    dummy.position.set(p[0],p[1],p[2]);dummy.updateMatrix();
    inst.setMatrixAt(i,dummy.matrix);
    inst.setColorAt(i,new THREE.Color(flowerCols[i%flowerCols.length]));
  });
  scene.add(inst);
})();
/* drifting dust in the atrium + fireflies on the plaza */
function advMakeParticles(n,box3,color,size){
  var pos=new Float32Array(n*3),seed=new Float32Array(n);
  for(var i=0;i<n;i++){
    pos[i*3]=box3[0]+Math.random()*(box3[3]-box3[0]);
    pos[i*3+1]=box3[1]+Math.random()*(box3[4]-box3[1]);
    pos[i*3+2]=box3[2]+Math.random()*(box3[5]-box3[2]);
    seed[i]=Math.random()*TAU;
  }
  var geo=new THREE.BufferGeometry();
  geo.setAttribute("position",new THREE.BufferAttribute(pos,3));
  var mat=new THREE.PointsMaterial({map:cloudTex,color:color,size:size,
    transparent:true,opacity:0.5,depthWrite:false,
    blending:THREE.AdditiveBlending,sizeAttenuation:true});
  var pts=new THREE.Points(geo,mat);
  pts.frustumCulled=false;
  return {pts:pts,pos:pos,seed:seed,box:box3,mat:mat};
}
var advDust=advMakeParticles(170,[-46,1.5,-34,46,16,34],0xffe2b0,0.55);
interiorGroup.add(advDust.pts);
var advFlies=advMakeParticles(130,[-150,0.6,-40,170,7,170],0xbff2c8,0.9);
scene.add(advFlies.pts);
/* fountain jets: atrium statue fountain + plaza fountain */
function advMakeJets(cx,cy,cz,radius,n){
  var pos=new Float32Array(n*3),vel=new Float32Array(n*3),life=new Float32Array(n);
  function reset(i){
    var a=Math.random()*TAU,rr2=Math.random()*radius;
    pos[i*3]=cx+Math.cos(a)*rr2;pos[i*3+1]=cy;pos[i*3+2]=cz+Math.sin(a)*rr2;
    vel[i*3]=Math.cos(a)*rr2*0.55;vel[i*3+1]=4.6+Math.random()*2.4;
    vel[i*3+2]=Math.sin(a)*rr2*0.55;
    life[i]=0.9+Math.random()*0.5;
  }
  for(var i=0;i<n;i++){reset(i);life[i]*=Math.random();}
  var geo=new THREE.BufferGeometry();
  geo.setAttribute("position",new THREE.BufferAttribute(pos,3));
  var pts=new THREE.Points(geo,new THREE.PointsMaterial({map:cloudTex,
    color:0xbfe8f2,size:0.5,transparent:true,opacity:0.65,depthWrite:false,
    blending:THREE.AdditiveBlending}));
  pts.frustumCulled=false;
  return {pts:pts,pos:pos,vel:vel,life:life,reset:reset,n:n};
}
var advJetsAtrium=advMakeJets(0,2.6,0,1.6,110);
interiorGroup.add(advJetsAtrium.pts);
var advJetsPlaza=advMakeJets(96,1.4,118,2.6,130);
scene.add(advJetsPlaza.pts);
function advUpdateJets(j,dt){
  for(var i=0;i<j.n;i++){
    j.life[i]-=dt;
    if(j.life[i]<=0){j.reset(i);continue;}
    j.vel[i*3+1]-=9.8*dt;
    j.pos[i*3]+=j.vel[i*3]*dt;
    j.pos[i*3+1]+=j.vel[i*3+1]*dt;
    j.pos[i*3+2]+=j.vel[i*3+2]*dt;
  }
  j.pts.geometry.attributes.position.needsUpdate=true;
}
/* searchlight beams for night / fireworks */
var advBeams=[];
[[96,96],[-96,96],[96,-96],[-96,-96]].forEach(function(p,i){
  var grp=new THREE.Group();grp.position.set(p[0],0,p[1]);
  var cone=new THREE.Mesh(new THREE.ConeGeometry(13,430,18,1,true),
    new THREE.MeshBasicMaterial({color:i%2?0x9fd4ff:0xffe2a8,transparent:true,
      opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,
      side:THREE.DoubleSide,fog:false}));
  cone.position.y=215;cone.rotation.x=Math.PI; /* apex at base */
  var tilt=new THREE.Group();tilt.add(cone);tilt.rotation.z=0.42;
  grp.add(tilt);scene.add(grp);
  advBeams.push({grp:grp,mat:cone.material,phase:i*1.7});
});

/* ---------- per-frame adventure update ---------- */
var advTick=0,advMapTick=0;
function updateAdventure(dt){
  /* visited areas */
  if(started){
    var vk=player.mode==="dyn"||player.mode==="parking"?
      (currentFloorId||player.mode):advArea();
    if(!advState.visited[vk]){advState.visited[vk]=true;advSave();}
  }
  /* quest timer */
  if(advState.timer!==null&&started&&!elevating){
    advState.timer-=dt;
    if(advState.timer<=0){
      showToast("限時購物時間到！重新計時，再挑戰一次",4800);
      playTone(330,0.3,"sine",0.06,220);
      advStartQuest(advState.active,true);
    }
  }
  /* hiding cancels on movement */
  if(advState.hiding){
    var moving=Math.hypot(joyVec.x,joyVec.y)>0.35||
      keys["KeyW"]||keys["KeyA"]||keys["KeyS"]||keys["KeyD"]||
      Math.hypot(player.x-advState.hideX,player.z-advState.hideZ)>2.6;
    if(moving)advCancelHide("你動了，躲藏取消——快跑！");
    if(!robbery)advState.hiding=false;
  }
  /* MRT train cycle: dwell -> depart -> wait -> arrive */
  if(player.mode==="mrt"&&mrtTrain){
    if(advState.prevMode!=="mrt"){
      advState.trainPhase="arrive";
    }
    if(advState.trainPhase==="arrive"){
      if(!mrtAnim&&Math.abs(mrtTrain.position.x)<1){
        advState.trainPhase="dwell";advState.trainTimer=18;
        advFlag("trainArrived");
        playTone(880,0.18,"sine",0.05);
        setTimeout(function(){playTone(660,0.22,"sine",0.05);},200);
        advCheckQuest();
      }
    }else if(advState.trainPhase==="dwell"){
      advState.trainTimer-=dt;
      if(advState.trainTimer<=0){
        advState.trainPhase="depart";
        showToast("列車離站，往象山。下一班不久後進站",4200);
        playTone(740,0.16,"sine",0.045,980);
      }
    }else if(advState.trainPhase==="depart"){
      mrtTrain.position.x+=dt*42;
      if(mrtTrain.position.x>160){
        mrtTrain.position.x=-160;
        advState.trainPhase="wait";advState.trainTimer=7;
      }
    }else if(advState.trainPhase==="wait"){
      advState.trainTimer-=dt;
      if(advState.trainTimer<=0){
        advState.trainPhase="arrive";
        mrtTrain.position.x=-120;mrtAnim={t:0};
        showToast("列車進站中…往象山方向，請站在黃線後",4200);
      }
    }
  }
  advState.prevMode=player.mode;
  if(document.getElementById("mrtPanel").classList.contains("show"))
    advFlag("mrtRide");
  /* throttled checks */
  advTick+=dt;
  if(advTick>0.25){
    advTick=0;
    advCheckQuest();advCheckStamps();
    /* tracker distance / arrow */
    var st=advStep();
    var distEl=document.getElementById("qtDist");
    var arrowEl=document.getElementById("qtArrow");
    document.getElementById("qtTimer").textContent=
      advState.timer!==null?("剩 "+Math.max(0,Math.ceil(advState.timer))+" 秒"):"";
    if(st&&st.target){
      if(advAreaMatch(st.target.area)){
        var d=Math.hypot(player.x-st.target.x,player.z-st.target.z);
        if(st.hiddenTarget){
          var bars=d<10?"●●●●":(d<22?"●●●○":(d<40?"●●○○":"●○○○"));
          distEl.textContent="感應 "+bars;
          arrowEl.style.opacity="0.25";
        }else{
          distEl.textContent=st.target.label+" · "+Math.round(d)+"m";
          var want=Math.atan2(-(st.target.x-player.x),-(st.target.z-player.z));
          var diff=((want-player.yaw+Math.PI*3)%(Math.PI*2))-Math.PI;
          arrowEl.style.opacity="1";
          arrowEl.style.transform="rotate("+Math.round(diff*180/Math.PI-90)+"deg)";
        }
      }else{
        distEl.textContent="前往："+st.target.label;
        arrowEl.style.opacity="0.25";
      }
    }else{
      distEl.textContent="";arrowEl.style.opacity="0.25";
    }
  }
  advMapTick+=dt;
  if(advMapTick>0.28){advMapTick=0;if(started)advDrawMinimap();}
  /* beacon + ring + oranges visibility */
  var st2=advStep();
  var showBeacon=started&&st2&&st2.target&&!st2.hiddenTarget&&
    advAreaMatch(st2.target.area);
  advBeacon.visible=!!showBeacon;
  if(showBeacon){
    advBeacon.position.set(st2.target.x,player.groundY,st2.target.z);
    var pulse=1+Math.sin(perfTime*3.4)*0.14;
    advBeaconRing.scale.set(pulse,pulse,1);
    advBeaconMat.opacity=0.24+0.1*Math.sin(perfTime*3.4);
  }
  var ringTarget=null;
  if(promptAction==="shop"&&promptItem)ringTarget=promptItem;
  else if(promptAction==="advTalk"||promptAction==="advOrange"||
    promptAction==="advHide")ringTarget=promptItem;
  advRing.visible=!!(started&&ringTarget);
  if(ringTarget){
    advRing.position.set(ringTarget.x,player.groundY+0.22,ringTarget.z);
    var rp=1+Math.sin(perfTime*5)*0.12;
    advRing.scale.set(rp,rp,1);
  }
  ADV_ORANGES.forEach(function(o){
    var m=advOrangeMeshes[o.id];
    m.visible=started&&!advState.orangesGot[o.id]&&advAreaMatch(o.area);
    if(m.visible){
      m.position.y=o.y+Math.sin(perfTime*2.2+o.x)*0.16;
      m.rotation.y=perfTime*1.6;
    }
  });
  /* particles / jets / beams (quality-aware) */
  var fxOn=perfLevel<3;
  advDust.pts.visible=fxOn&&interiorGroup.visible;
  advFlies.pts.visible=fxOn&&player.mode==="ground"&&
    TIMES[timeIdx].id!=="day";
  if(advDust.pts.visible){
    for(var di=0;di<advDust.seed.length;di++){
      advDust.pos[di*3+1]+=Math.sin(perfTime*0.6+advDust.seed[di])*dt*0.22;
      advDust.pos[di*3]+=dt*0.35;
      if(advDust.pos[di*3]>46)advDust.pos[di*3]=-46;
    }
    advDust.pts.geometry.attributes.position.needsUpdate=true;
    advDust.mat.opacity=0.32+0.2*(curTime.interior||0.6);
  }
  if(advFlies.pts.visible){
    for(var fi=0;fi<advFlies.seed.length;fi++){
      advFlies.pos[fi*3]+=Math.sin(perfTime*0.9+advFlies.seed[fi])*dt*1.6;
      advFlies.pos[fi*3+1]+=Math.cos(perfTime*1.3+advFlies.seed[fi]*2)*dt*0.7;
      advFlies.pos[fi*3+2]+=Math.cos(perfTime*0.7+advFlies.seed[fi])*dt*1.6;
      if(advFlies.pos[fi*3+1]<0.4)advFlies.pos[fi*3+1]=0.4;
      if(advFlies.pos[fi*3+1]>8)advFlies.pos[fi*3+1]=8;
    }
    advFlies.pts.geometry.attributes.position.needsUpdate=true;
    advFlies.mat.opacity=TIMES[timeIdx].id==="night"?0.75:0.4;
  }
  advJetsAtrium.pts.visible=fxOn&&interiorGroup.visible;
  advJetsPlaza.pts.visible=fxOn&&player.mode==="ground";
  if(advJetsAtrium.pts.visible)advUpdateJets(advJetsAtrium,dt);
  if(advJetsPlaza.pts.visible)advUpdateJets(advJetsPlaza,dt);
  var beamTarget=fwActive?0.15:(TIMES[timeIdx].id==="night"?0.09:0);
  if(quality==="smooth")beamTarget*=0.7;
  advBeams.forEach(function(b){
    b.grp.rotation.y=perfTime*0.16+b.phase;
    b.mat.opacity+=(beamTarget-b.mat.opacity)*Math.min(1,dt*2);
    b.grp.visible=b.mat.opacity>0.008&&player.mode!=="mrt"&&
      player.mode!=="parking"&&player.mode!=="wc";
  });
  if(window.__sheenMat)
    window.__sheenMat.opacity=0.28+0.34*(curTime.interior||0.6);
  /* gentle tower edge breathing at night (fireworks take over) */
  if(!fwActive&&TIMES[timeIdx].id==="night")
    matEdge.emissiveIntensity=curTime.edge*(0.92+0.08*Math.sin(perfTime*1.8));
}
advRenderTracker();
advRenderPanel();
advDrawMinimap();



/* ================= phone / jobs / card & mobile pay =================
   Layered on the existing game like the adventure upgrade:
   - The player starts with a phone in the hotbar (also HUD「手機」/ P).
     Apps: 工作 / 錢包銀行 / 訊息 / 地圖 / 相機 / 任務 / 貢獻資料 / 設定.
   - Jobs are accepted in the 工作 app, then actually walked to: the
     quest tracker, minimap and golden beacon point at the current
     step, and the interact prompt does the work at the location.
     Salary lands in the phone bank account with a notification.
   - Checkout / parking fee / police fine can be paid with cash
     (wallet.coins), card (tap/insert animation + game PIN) or mobile
     pay (QR / tap + Face ID). Card & mobile pay debit the bank
     balance; the ATM (1F 台北富邦銀行) withdraws/deposits cash.
     Everything is in-game virtual money — no real card or bank. */
var phState={bank:0,post:0,capycash:0,debt:0,grant10k:false,payBind:null,
  accounts:{bank:false,post:false,card:false,capypay:false,capycash:false,twqr:false},txns:[],msgs:[],unread:0,battery:96,
  jobs:{done:0,earned:0,ratingSum:0,ratingCount:0,byType:{}},
  creditScore:620,loans:[],docs:[],installedApps:null,
  card:{limit:0,used:0,bill:0,nextStatementAt:0,billDueAt:0,overdueApplied:false,paidOnTime:false},
  pendingFine:0,seq:1,houses:{},furnitureStorage:[],trespass:0,deliveries:[],bookmarks:[],vehicles:{owned:{},fuel:{}},cctv:{cams:[],events:[]}};
try{
  var phSaved=JSON.parse(localStorage.getItem("taipei101-phone-v1")||"null");
  if(phSaved){
    if(typeof phSaved.bank==="number")phState.bank=phSaved.bank;
    if(typeof phSaved.cash==="number")wallet.coins=phSaved.cash;
    phState.txns=phSaved.txns||[];phState.msgs=phSaved.msgs||[];
    phState.unread=phSaved.unread||0;phState.seq=phSaved.seq||1;
    phState.pendingFine=phSaved.pendingFine||0;
    phState.capycash=phSaved.capycash||0;phState.grant10k=!!phSaved.grant10k;
    phState.debt=Math.max(0,phSaved.debt||0);
    phState.payBind=phSaved.payBind||null;
    if(typeof phSaved.post==="number")phState.post=phSaved.post;
    if(phSaved.accounts){
      ["bank","post","card","capypay","capycash","twqr"].forEach(function(k){
        phState.accounts[k]=!!phSaved.accounts[k];});
    }else{
      /* legacy save from before account flags existed: that player
         already had bank/postal accounts (and any e-pay they used) */
      phState.accounts.bank=true;phState.accounts.post=true;
      if(phSaved.payBind||phSaved.capycash>0){
        phState.accounts.card=true;phState.accounts.capypay=true;
        phState.accounts.twqr=true;phState.accounts.capycash=true;
      }
    }
    phState.houses=phSaved.houses||{};
    phState.furnitureStorage=phSaved.furnitureStorage||[];
    phState.trespass=phSaved.trespass||0;
    phState.deliveries=phSaved.deliveries||[];
    phState.bookmarks=phSaved.bookmarks||[];
    if(phSaved.vehicles)phState.vehicles=phSaved.vehicles;
    if(typeof phSaved.creditScore==="number")phState.creditScore=phSaved.creditScore;
    if(Array.isArray(phSaved.loans))phState.loans=phSaved.loans;
    if(phSaved.card)phState.card=Object.assign(phState.card,phSaved.card);
    if(phSaved.cctv)phState.cctv=phSaved.cctv;
    if(Array.isArray(phSaved.docs))phState.docs=phSaved.docs;
    if(Array.isArray(phSaved.installedApps))phState.installedApps=phSaved.installedApps;
    if(phSaved.jobs)phState.jobs=phSaved.jobs;
    if(phSaved.lang&&LANGS.some(function(l){return l[0]===phSaved.lang;}))curLang=phSaved.lang;
  }
}catch(e){}
if(!phState.msgs.length){
  phState.msgs=[
   {from:"水豚人力銀行",text:"歡迎使用手機！點「工作」App接案：外送、補貨、收銀、導覽、拍照都能賺水豚台幣，薪水會直接入帳到錢包。",t:Date.now(),read:false},
   {from:"水豚政府 · 普發一萬",text:"預設沒有銀行、郵局和電子支付帳號。先去101旁星展銀行市府分行櫃檯（松智路1號）或彰化／花壇郵局櫃檯開戶，也可用手機申請數位帳戶，再用手機錢包或郵局普發櫃檯領取普發一萬 10,000 水豚台幣存入帳號，每人只領一次。信用卡、Capy Pay、TWQR 開戶後才能申請綁定，Capycash 去 C-ELEVEN 商店申請。",t:Date.now(),read:false}];
  phState.unread=2;
}
function phSave(){
  try{localStorage.setItem("taipei101-phone-v1",JSON.stringify({
    bank:phState.bank,cash:wallet.coins,txns:phState.txns.slice(0,60),
    msgs:phState.msgs.slice(0,40),unread:phState.unread,seq:phState.seq,
    pendingFine:phState.pendingFine,jobs:phState.jobs,capycash:phState.capycash,
    grant10k:phState.grant10k,payBind:phState.payBind,post:phState.post,debt:phState.debt,
    accounts:phState.accounts,houses:phState.houses,
    creditScore:phState.creditScore,loans:phState.loans,card:phState.card,
    furnitureStorage:phState.furnitureStorage,trespass:phState.trespass,
    deliveries:phState.deliveries,bookmarks:phState.bookmarks,vehicles:phState.vehicles,cctv:phState.cctv,docs:phState.docs,installedApps:phState.installedApps,lang:curLang}));}catch(e){}
}
function phEsc(s){return String(s).replace(/[&<>"']/g,function(c){
  return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function phTime(t){
  try{return new Intl.DateTimeFormat("zh-TW",{timeZone:"Asia/Taipei",
    hour:"2-digit",minute:"2-digit",hour12:false}).format(new Date(t));}
  catch(e){var d=new Date(t);return d.getHours()+":"+("0"+d.getMinutes()).slice(-2);}
}
function phTxn(type,label,amount,method){
  var txn={id:"TX"+(phState.seq++),type:type,label:label,amount:amount,
    method:method||"",t:Date.now(),bankAfter:phState.bank,cashAfter:wallet.coins};
  phState.txns.unshift(txn);
  if(phState.txns.length>60)phState.txns.length=60;
  phSave();updateWallet();
  return txn;
}
function phMethodOpen(m){
  if(m==="cash")return true;
  if(m==="card")return !!phState.accounts.card;
  if(m==="mobile")return !!phState.accounts.capypay;
  if(m==="capycash")return !!phState.accounts.capycash;
  if(m==="twqr")return !!phState.accounts.twqr;
  return true;
}
function phApplyAccount(kind,where){
  var names={bank:"銀行帳號 •••• 2310",post:"郵局帳號 •••• 3708",
    card:"信用卡",capypay:"Capy Pay 電子支付",
    capycash:"Capycash 電子錢包",twqr:"TWQR 電子支付"};
  if(phState.accounts[kind]){showToast(names[kind]+"已經開通了");return false;}
  if(kind==="card"&&!phState.accounts.bank){
    showToast("預設沒有銀行帳號：先在銀行分行櫃檯開戶或申請手機數位帳戶，才能申請信用卡",6200);return false;}
  if(kind==="card"&&phState.creditScore<600){
    showToast("信用分數 "+phState.creditScore+" 不足 600，信用卡申請未通過。準時還款可提升信用",6800);return false;}
  if((kind==="capypay"||kind==="twqr")&&!phState.accounts.bank&&!phState.accounts.post){
    showToast("預設沒有帳號：先去銀行或郵局申請開戶，再綁定電子支付",6200);return false;}
  phState.accounts[kind]=true;
  if(kind==="card"){
    var sc=phState.creditScore;
    phState.card.limit=sc>=750?200000:(sc>=700?100000:(sc>=650?60000:30000));
    phState.card.used=0;phState.card.bill=0;
    phState.card.nextStatementAt=Date.now()+30*24*3600*1000;
    phState.card.billDueAt=0;phState.card.overdueApplied=false;
    phState.card.paidOnTime=false;
  }
  if(kind==="capypay"||kind==="twqr")
    phState.payBind=phState.accounts.bank
      ?{type:"bank",label:"水豚銀行帳號 •••• 2310"}
      :{type:"post",label:"郵局帳號 •••• 3708"};
  phSave();updateWallet();
  var verb=(kind==="bank"||kind==="post")?"開戶成功":"開通綁定";
  var extra=((kind==="bank"||kind==="post")&&!phGrantClaimed())
    ?"現在可以用手機錢包或郵局普發櫃檯領取普發一萬存入帳號。"
    :"之後結帳就能用了。";
  phNotify("申請成功",names[kind]+"已在"+where+verb+"。"+extra,"wallet");
  showToast("✅ "+names[kind]+verb+"（"+where+"申請）",5200);
  playTone(1046,0.16,"sine",0.05,1568);
  return true;
}
var phNotifyTimer=null;
/* 普發一萬: never auto-granted. A new player has no bank/postal/e-pay
   account at all: first open one at a bank branch counter, a post-office counter, or as a mobile digital account (never at an ATM),
   then claim the 10,000 once via the phone wallet or the post-office
   普發櫃檯, deposited into that account. Evidence of having claimed =
   grant flag OR a grant transaction, so an old save that already
   received it is never paid twice, and an unclaimed save (new or old)
   just sees the claim flow. */
function phGrantEvidence(txns,flag){
  if(flag)return true;
  return (txns||[]).some(function(t){
    return t&&t.type==="grant"&&t.amount>=10000;});
}
function phRenameCurrency(){
  /* old saves may carry the pre-rename currency name in text fields */
  var changed=false;
  function fix(o,k){
    if(o&&typeof o[k]==="string"&&o[k].indexOf("水豚幣")>=0){
      o[k]=o[k].split("水豚幣").join("水豚台幣");changed=true;}
  }
  phState.txns.forEach(function(t){fix(t,"label");fix(t,"method");});
  phState.msgs.forEach(function(m){fix(m,"text");fix(m,"from");});
  return changed;
}
function phGrantClaimed(){
  return phGrantEvidence(phState.txns,phState.grant10k);
}
function phGrantAmount(){
  return (window.__accountState&&window.__accountState.role==="admin")
    ?10000000:10000;
}
function phClaimGrant(dest,where){
  if(phGrantClaimed()){
    phState.grant10k=true;phSave();
    showToast("普發一萬已經領過了，每人只領一次",5600);return false;
  }
  if(dest!=="bank"&&dest!=="post")
    dest=phState.accounts.bank?"bank":"post";
  if(!phState.accounts[dest]){
    showToast("預設沒有帳號：先去銀行或郵局申請開戶，再領普發存入帳號",6400);
    return false;
  }
  /* Logged in: the server verifies owner/admin (10,000,000) vs normal
     player (10,000), repays debt, and writes the ledger. Guests claim
     the normal 10,000 locally. */
  if(window.__accountState&&window.__grantBridge){
    phSave();
    window.__grantBridge.claim(dest).then(function(r){
      if(!r){showToast("領取失敗，請先登入帳號再試",6200);return;}
      if(!r.ok){showToast(r.error||"領取失敗",6400);return;}
      var label2=dest==="bank"?"銀行帳號 •••• 2310":"郵局帳號 •••• 3708";
      phNotify(r.ownerGrant?"普發一千萬入帳":"普發一萬入帳",
        "已領取 "+r.amount.toLocaleString("en-US")+" 水豚台幣"+
        (r.debtPaid>0?("，先扣欠款 "+r.debtPaid+"，實際入帳 "+r.net):"")+
        "，存入"+label2+"，餘額 "+r.balance+" 水豚台幣。","wallet");
      showToast("✅ 普發 "+r.amount.toLocaleString("en-US")+" 已存入"+label2+
        (r.debtPaid>0?("（扣欠款 "+r.debtPaid+"，入帳 "+r.net+"）"):""),6800);
      playTone(1046,0.18,"sine",0.06,1568);
      updateWallet();
      if(phOpen)renderPhone();
    }).catch(function(){showToast("領取失敗，請稍後再試",6200);});
    return true;
  }
  var debt=Math.max(0,phState.debt||0);
  var net=10000-debt;
  phState[dest]+=net;phState.grant10k=true;phState.debt=0;
  var label=dest==="bank"?"銀行帳號 •••• 2310":"郵局帳號 •••• 3708";
  phTxn("grant","普發一萬",10000,(where||"手機")+"領取 · 存入"+label);
  if(debt>0)phTxn("debt","欠款扣除（之前花掉的錢）",-debt,"普發一萬抵扣");
  phNotify("普發一萬入帳","已在"+(where||"手機")+"領取普發一萬 10,000 水豚台幣"+
    (debt>0?("，先扣欠款 "+debt+"，實際入帳 "+net):"")+
    "，存入"+label+"，餘額 "+phState[dest]+" 水豚台幣。","wallet");
  showToast("✅ 普發一萬已存入"+label+(debt>0?("（扣欠款 "+debt+"，入帳 "+net+"）"):""),6200);
  playTone(1046,0.18,"sine",0.06,1568);
  phSave();updateWallet();
  if(phOpen)renderPhone();
  return true;
}
(function(){
  if(phGrantClaimed())phState.grant10k=true;
  if(phRenameCurrency())phSave();
})();
/* ===== credit score, loans, credit-card billing =====
   Score 300-850 (new player 620, no history). On-time repayment +5/+8,
   overdue loan -30, overdue card bill -40; score gates card/loan
   approval and limits. Loans: 房貸/信貸/車貸 with annual rate, term,
   amortized monthly payment, due every 30 days (early repay allowed),
   overdue penalty interest (rate+5%)/12 per overdue period. */
var PH_LOAN_DEFS={
  credit:{name:"信貸",rate:8.88,minScore:600},
  car:{name:"車貸",rate:4.5,minScore:620},
  house:{name:"房貸",rate:2.2,minScore:650}
};
function phCredit(delta,why){
  var before=phState.creditScore;
  phState.creditScore=Math.max(300,Math.min(850,before+delta));
  if(phState.creditScore!==before)
    phNotify("信用分數"+(delta>0?"上升":"下降"),
      why+"，信用分數 "+before+" → "+phState.creditScore+"。","wallet");
}
function phLoanMonthly(principal,ratePct,months){
  var r=ratePct/100/12;
  return Math.ceil(principal*r/(1-Math.pow(1+r,-months)));
}
function phApplyLoan(kind,amount,months,dest,where){
  var def=PH_LOAN_DEFS[kind];if(!def)return false;
  if(!phState.accounts[dest]){
    showToast("預設沒有"+(dest==="bank"?"銀行":"郵局")+"帳號：先申請開戶才能貸款",6200);return false;}
  if(phState.creditScore<def.minScore){
    showToast("信用分數 "+phState.creditScore+" 不足 "+def.minScore+"，"+def.name+"申請未通過",6800);return false;}
  if(kind==="car"&&!Object.keys((phState.vehicles&&phState.vehicles.owned)||{}).length){
    showToast("車貸需要先擁有車輛（買車後再申請）",6200);return false;}
  if(kind==="house"&&!Object.keys(phState.houses||{}).some(function(id){
      return phState.houses[id]&&phState.houses[id].owned;})){
    showToast("房貸需要先擁有房屋作擔保（買房後再申請）",6200);return false;}
  var monthly=phLoanMonthly(amount,def.rate,months);
  var loan={id:"L"+Date.now(),kind:kind,label:def.name,principal:amount,
    balance:amount,rate:def.rate,months:months,monthly:monthly,
    paidMonths:0,dest:dest,nextDueAt:Date.now()+30*24*3600*1000,
    overduePeriods:0};
  phState.loans.push(loan);
  phState[dest]+=amount;
  phTxn("loan",def.name+"撥款（"+where+"）",amount,
    dest==="bank"?"銀行帳號":"郵局帳號");
  phCredit(-10,"新申請"+def.name);
  phNotify(def.name+"核准撥款",amount.toLocaleString("en-US")+
    " 水豚台幣已存入"+(dest==="bank"?"銀行":"郵局")+"帳號，年利率 "+def.rate+
    "%，"+months+" 期，每月還款 "+monthly.toLocaleString("en-US")+"。","wallet");
  showToast("✅ "+def.name+"撥款 "+amount.toLocaleString("en-US")+
    "，每月還 "+monthly.toLocaleString("en-US"),6800);
  playTone(1046,0.18,"sine",0.06,1568);
  phSave();updateWallet();
  return true;
}
function phRepayLoan(id){
  var loan=null;
  phState.loans.forEach(function(l){if(l.id===id)loan=l;});
  if(!loan||loan.balance<=0)return;
  var amt=Math.min(loan.monthly,loan.balance);
  if(phState[loan.dest]<amt){
    showToast((loan.dest==="bank"?"銀行":"郵局")+"餘額不足還款 "+amt+
      "，先存錢或領普發（逾期會罰息並降信用）",6800);return;}
  var onTime=Date.now()<=loan.nextDueAt;
  phState[loan.dest]-=amt;
  loan.balance-=amt;loan.paidMonths++;
  loan.nextDueAt=Math.max(loan.nextDueAt,Date.now())+30*24*3600*1000;
  phTxn("loan",loan.label+"每月還款",-amt,loan.dest==="bank"?"銀行扣款":"郵局扣款");
  if(onTime)phCredit(5,loan.label+"準時還款");
  if(loan.balance<=0){
    phState.loans=phState.loans.filter(function(l){return l.id!==id;});
    phNotify(loan.label+"已清償","恭喜，"+loan.label+"全部還清。","wallet");
  }
  showToast("✅ "+loan.label+"還款 "+amt+"，剩餘 "+loan.balance,6200);
  playTone(1046,0.16,"sine",0.05,1568);
  phSave();updateWallet();
  if(phOpen)renderPhone();
}
function phCheckLoans(){
  var now=Date.now(),changed=false;
  phState.loans.forEach(function(loan){
    while(loan.balance>0&&now>loan.nextDueAt){
      var penalty=Math.ceil(loan.balance*(loan.rate+5)/100/12);
      loan.balance+=penalty;loan.overduePeriods++;
      loan.nextDueAt+=30*24*3600*1000;changed=true;
      phTxn("loan",loan.label+"逾期罰息",-penalty,"逾期");
      phCredit(-30,loan.label+"逾期未還款");
      phNotify(loan.label+"逾期","已加逾期罰息 "+penalty+
        "，欠款餘額 "+loan.balance+"，信用下降。請到手機錢包還款。","wallet");
    }
  });
  if(changed)phSave();
}
function phCheckCard(){
  if(!phState.accounts.card)return;
  var c=phState.card,now=Date.now(),changed=false;
  while(c.nextStatementAt&&now>=c.nextStatementAt){
    c.bill=c.used;
    c.billDueAt=c.nextStatementAt+15*24*3600*1000;
    c.nextStatementAt+=30*24*3600*1000;
    c.overdueApplied=false;c.paidOnTime=false;changed=true;
    if(c.bill>0)phNotify("信用卡帳單","本期帳單 "+c.bill+
      " 水豚台幣，繳款日 "+new Date(c.billDueAt).toLocaleDateString("zh-TW")+
      "，到手機錢包繳款。","wallet");
  }
  if(c.bill>0&&c.billDueAt&&now>c.billDueAt&&!c.overdueApplied){
    var interest=Math.ceil(c.bill*0.15/12);
    c.used+=interest;c.bill+=interest;c.overdueApplied=true;changed=true;
    phTxn("card","信用卡循環利息",-interest,"逾期未繳");
    phCredit(-40,"信用卡帳單逾期");
    phNotify("信用卡逾期","已加循環利息 "+interest+"（年利率15%），帳單 "+
      c.bill+"，信用下降。","wallet");
  }
  if(changed)phSave();
}
function phPayCardBill(full){
  var c=phState.card;
  if(c.bill<=0&&c.used<=0){showToast("信用卡目前沒有帳單要繳");return;}
  var amt=full?Math.max(c.bill,c.used):Math.max(100,Math.ceil(Math.max(c.bill,1)*0.1));
  amt=Math.min(amt,Math.max(c.bill,c.used));
  if(!phState.accounts.bank){showToast("先申請銀行帳號開戶才能繳卡費",6200);return;}
  if(phState.bank<amt){
    showToast("銀行餘額不足繳卡費 "+amt+"，先存錢或領普發",6200);return;}
  phState.bank-=amt;
  c.used=Math.max(0,c.used-amt);
  c.bill=Math.max(0,c.bill-amt);
  phTxn("card","繳信用卡帳單",-amt,"銀行扣款");
  if(c.bill<=0&&!c.paidOnTime&&(!c.billDueAt||Date.now()<=c.billDueAt)){
    c.paidOnTime=true;phCredit(8,"信用卡準時繳清帳單");
  }
  showToast("✅ 已繳信用卡 "+amt+"，已用額度剩 "+c.used,6200);
  playTone(1046,0.16,"sine",0.05,1568);
  phSave();updateWallet();
  if(phOpen)renderPhone();
}
function phNotify(title,body,app){
  phState.msgs.unshift({from:title,text:body,t:Date.now(),read:false,app:app||""});
  if(phState.msgs.length>40)phState.msgs.length=40;
  phState.unread++;phSave();phBadge();
  var el=document.getElementById("phNotify");
  if(el){
    el.innerHTML="<b>"+phEsc(title)+"</b><span>"+phEsc(body)+"</span>";
    el.classList.add("show");
    clearTimeout(phNotifyTimer);
    phNotifyTimer=setTimeout(function(){el.classList.remove("show");},4200);
  }
  playTone(1175,0.12,"sine",0.045,1568);
  if(phOpen&&phApp==="home")renderPhone();
}
function phBadge(){
  var b=document.getElementById("phoneBadge");
  if(b){b.textContent=phState.unread>9?"9+":phState.unread;
    b.style.display=phState.unread?"flex":"none";}
}
/* HUD wallet now shows cash + bank */
updateWallet=function(){
  document.getElementById("wallet").textContent=
    "現金"+wallet.coins+" "+(phState.accounts.bank?("銀行"+phState.bank):"銀行未開戶")+
    " 飽足"+Math.round(wallet.satiety)+" 尿意"+Math.round(wallet.bladder||0);
};
/* quest/stamp rewards are cash income in the ledger (no notify spam) */
var phOrigAdvReward=advReward;
advReward=function(coins,msg){
  phOrigAdvReward(coins,msg);
  if(coins>0)phTxn("reward","任務／成就獎勵",coins,"現金");
};
/* NPCs mention phone work */
ADV_TALKS.forEach(function(t){
  if(t.id==="service")t.lines.push("想賺水豚台幣的話，拿出手機點「工作」App就能接案，薪水直接入帳錢包喔。");
  if(t.id==="apple")t.lines.push("結帳可以用刷卡或手機行動支付，靠近感應區、Face ID確認就好，不用帶現金。");
  if(t.id==="station")t.lines.push("手機「工作」App裡有捷運站指引的案子，幫旅客指路也能賺錢。");
  if(t.id==="cleaner")t.lines.push("清潔巡檢的案子在手機「工作」App裡，跟著金色光柱走就能完成。");
});

/* ---------- jobs ---------- */
var PH_JOBS=[
 {id:"delivery",icon:"送",title:"外送餐點",place:"B1鼎泰豐 → 50F辦公室",est:4,reward:360,
  desc:"到B1鼎泰豐取餐，送到50F辦公樓層會議室給上班族。",
  steps:[
   {text:"到B1鼎泰豐櫃位取餐",area:"b1",x:-29.7,z:-17.6,label:"B1鼎泰豐",action:"取餐",
    npc:"鼎泰豐店員：餐點好了，小籠包趁熱送到50F喔！"},
   {text:"送到50F辦公樓層會議室",area:"office50",x:-19,z:19,label:"50F會議室",action:"送達餐點",
    npc:"上班族：太好了，午餐到了！給你五星好評。"}]},
 {id:"restock",icon:"補",title:"店員補貨",place:"1F Apple → 2F櫃位 → 服務台",est:4,reward:270,
  desc:"幫Apple櫃位搬貨到2F，再回1F服務台回報。",
  steps:[
   {text:"到1F Apple櫃位領補貨箱",area:"mall1",x:-19.5,z:46.2,label:"Apple櫃位",action:"領補貨箱",
    npc:"Apple店員：這箱配件麻煩送到2F櫃位，謝謝！"},
   {text:"把補貨箱送到2F櫃位區",area:"mall2",x:-24,z:36,label:"2F櫃位區",action:"上架補貨",
    npc:"2F店員：收到，架上補滿了！"},
   {text:"回1F服務台回報完成",area:"mall1",x:-24,z:-14,label:"1F服務台",action:"回報完成",
    npc:"服務台人員：補貨完成，辛苦了！"}]},
 {id:"cashier",icon:"銀",title:"收銀支援",place:"1F收銀台 → B1收銀台",est:3,reward:300,
  desc:"尖峰時間支援收銀：先在1F掃描結帳，再到B1幫忙。",
  steps:[
   {text:"到1F收銀台支援掃描結帳",area:"mall1",x:31.8,z:24,label:"1F收銀台",action:"支援收銀",
    npc:"收銀員：謝謝支援！客人刷卡和行動支付都很快。"},
   {text:"到B1美食街收銀台幫忙",area:"b1",x:15.6,z:4,label:"B1收銀台",action:"支援收銀",
    npc:"B1收銀員：午餐尖峰過了，謝謝你！"}]},
 {id:"guide",icon:"導",title:"服務台導覽",place:"1F服務台 → LOVE裝置藝術",est:4,reward:255,
  desc:"帶遊客從服務台走到LOVE裝置藝術打卡，再回來回報。",
  steps:[
   {text:"到1F服務台接遊客",area:"mall1",x:-24,z:-14,label:"1F服務台",action:"接遊客",
    npc:"服務台人員：這位遊客想去LOVE裝置藝術拍照，麻煩你帶路。"},
   {text:"帶遊客到LOVE裝置藝術",area:"love",x:112,z:86,label:"LOVE裝置藝術",action:"幫遊客拍照",
    npc:"遊客：拍到了！101和LOVE同框，太讚了！"},
   {text:"回1F服務台回報",area:"mall1",x:-24,z:-14,label:"1F服務台",action:"回報完成",
    npc:"服務台人員：導覽完成，遊客很滿意！"}]},
 {id:"mrtguide",icon:"捷",title:"捷運站指引",place:"台北101／世貿站月台",est:3,reward:240,
  desc:"在月台幫旅客指路：站務員處報到、出口指引、月台巡視。",
  steps:[
   {text:"到月台找站務員報到",area:"mrt",x:-45,z:136,label:"站務員",action:"報到",
    npc:"站務員：今天旅客多，出口和月台方向就拜託你指引了。"},
   {text:"到出口4/5方向指引旅客",area:"mrt",x:50,z:136,label:"出口4/5",action:"指引旅客",
    npc:"旅客：原來出口4往101，謝謝你！"},
   {text:"回月台中段巡視等車旅客",area:"mrt",x:0,z:140,label:"月台中段",action:"月台巡視",
    npc:"站務員：巡視完成，月台秩序很好。"}]},
 {id:"photojob",icon:"拍",title:"拍照接案",place:"LOVE → 89F觀景台 → 廣場",est:5,reward:390,
  desc:"幫客人拍三張打卡照：LOVE、89樓市景、廣場街頭藝人。",
  steps:[
   {text:"在LOVE裝置藝術前拍照",area:"love",x:112,z:86,label:"LOVE裝置藝術",action:"拿手機拍照",photo:true,
    npc:"客人：這張構圖超棒！"},
   {text:"到89F觀景台靠窗拍市景",area:"obs",x:-20.5,z:-11.5,label:"89F觀景台",action:"拿手機拍照",photo:true,
    npc:"客人：台北盆地一覽無遺，值得！"},
   {text:"回廣場拍街頭藝人",area:"plaza",x:96,z:104,label:"廣場街頭藝人",action:"拿手機拍照",photo:true,
    npc:"街頭藝人：（彈吉他）謝謝你把我拍得這麼帥！"}]},
 {id:"clean",icon:"潔",title:"清潔巡檢",place:"中庭噴泉 → 洗手間 → B1美食街",est:4,reward:225,
  desc:"巡檢中庭噴泉、1F洗手間入口和B1美食街座位區。",
  steps:[
   {text:"巡檢中庭噴泉周邊",area:"mall1",x:0,z:0,label:"中庭噴泉",action:"巡檢清潔",
    npc:"清潔人員：噴泉邊擦乾淨了，大理石亮晶晶。"},
   {text:"巡檢1F洗手間入口",area:"mall1",x:49,z:-26,label:"洗手間入口",action:"巡檢清潔",
    npc:"清潔人員：洗手間入口整潔，補好衛生紙了。"},
   {text:"巡檢B1美食街座位區",area:"b1",x:0,z:0,label:"B1座位區",action:"巡檢清潔",
    npc:"美食街店員：座位區乾淨了，謝謝！"}]},
 {id:"findcarjob",icon:"車",title:"停車場找車協助",place:"B2停車場",est:4,reward:285,
  desc:"陪車主在B2找車，再帶他到繳費機繳費。",
  steps:[
   {text:"到B2停車場入口接車主",area:"parking",x:0,z:31,label:"B2入口",action:"接車主",
    npc:"車主：我的車停在西南區，可是我找不到……"},
   {text:"陪車主到西南區車位找車",area:"parking",x:-34,z:20,label:"西南區車位",action:"找到車了",
    npc:"車主：找到了！就是這台，太感謝了！"},
   {text:"帶車主到停車繳費機",area:"parking",x:11.5,z:-36.5,label:"停車繳費機",action:"協助繳費",
    npc:"車主：繳費完成，可以開車回家了。"}]},
 {id:"courier",icon:"件",title:"辦公文件快遞",place:"1F服務台 → 50F會議室 → 辦公大廳",est:4,reward:330,
  desc:"從服務台領文件送到50F會議室，再回辦公大廳簽收回報。",
  steps:[
   {text:"到1F服務台領文件",area:"mall1",x:-24,z:-14,label:"1F服務台",action:"領文件",
    npc:"服務台人員：這份文件麻煩送到50F會議室，急件喔。"},
   {text:"送到50F辦公樓層會議室",area:"office50",x:-19,z:19,label:"50F會議室",action:"交付文件",
    npc:"接待人員：文件收到了，會議正好要開始。"},
   {text:"回1F辦公大廳簽收回報",area:"mall1",x:-44,z:6,label:"辦公大廳",action:"簽收回報",
    npc:"上班族：快遞效率真高，下次還找你！"}]}
];
var phJob=null; /* {def,step,deadline,startedAt} */
var phWorking=null; /* {t,dur,x,z} */
PH_JOBS.push(
 {id:"docTaipeiMain",icon:"文",title:"送文件到台北車站",place:"101服務台 → 台北車站服務台",est:8,reward:660,
  desc:"把文件從101送到台北車站旅客服務台（可搭捷運：月台買票往台北車站）。",
  steps:[
   {text:"到1F服務台領文件",area:"mall1",x:-24,z:-14,label:"1F服務台",action:"領文件",
    npc:"服務台人員：文件要送到台北車站服務台，搭捷運最快。"},
   {text:"送到台北車站旅客服務台",area:"taipei-main-station",x:0,z:33,label:"台北車站服務台",action:"送達文件",
    npc:"台北車站服務台：文件收到了，謝謝你跑一趟！"}]},
 {id:"guestHuatan",icon:"家",title:"接旅客回花壇",place:"彰化火車站 → 花壇火車站 → 茉莉花壇夢想館",est:9,reward:780,
  desc:"到彰化站接旅客，陪他搭台鐵回花壇，再帶去茉莉花壇夢想館。",
  steps:[
   {text:"到彰化火車站大廳接旅客",area:"changhua-station",x:0,z:26,label:"彰化站大廳",action:"接旅客",
    npc:"旅客：我要去花壇看茉莉花，麻煩你帶路！"},
   {text:"陪旅客抵達花壇火車站",area:"huatan-station",x:0,z:26,label:"花壇站大廳",action:"抵達花壇",
    npc:"旅客：到花壇了！空氣都是茉莉花香。"},
   {text:"帶旅客到茉莉花壇夢想館",area:"huatan-township",x:-46,z:44,label:"茉莉花壇夢想館",action:"導覽夢想館",
    npc:"旅客：舊穀倉變夢想館，花壇真的很用心！"}]},
 {id:"stationPhoto",icon:"站",title:"車站拍照打卡",place:"高鐵台中站 → 高鐵彰化站（田中）→ 花壇站",est:10,reward:900,
  desc:"依序到三個車站大廳拍照打卡（搭高鐵/台鐵或用地點選單快速前往）。",
  steps:[
   {text:"在高鐵台中站大廳拍照",area:"thsr-taichung-station",x:0,z:26,label:"高鐵台中站",action:"拿手機拍照",photo:true,
    npc:"站務員：三鐵共站，拍起來很有氣勢吧！"},
   {text:"在高鐵彰化站（田中）大廳拍照",area:"thsr-changhua-station",x:0,z:26,label:"高鐵彰化站（田中）",action:"拿手機拍照",photo:true,
    npc:"旅客：田中的高鐵站，終於來打卡了。"},
   {text:"在花壇火車站前拍照",area:"huatan-station",x:0,z:56,label:"花壇火車站",action:"拿手機拍照",photo:true,
    npc:"花壇鄉親：歡迎回家！"}]}
);
PH_JOBS.push(
 {id:"amiDelivery",icon:"美",title:"阿美素食外送",place:"阿美素食（陳稜路231號）→ 彰化市公所（光復路74號）",est:6,reward:480,
  desc:"到阿美素食取餐，送到彰化市公所。地址都在手機地圖上。",
  steps:[
   {text:"到阿美素食櫃台取餐（陳稜路231號）",area:"changhua-city",x:-64,z:54,label:"阿美素食",action:"取餐",
    npc:"阿美素食店員：素圓和豆包好了，趁熱送到市公所喔！"},
   {text:"送到彰化市公所（光復路74號）",area:"changhua-city",x:56,z:58,label:"彰化市公所",action:"送達餐點",
    npc:"市公所人員：阿美素食到了，謝謝你！"}]},
 {id:"amiHelper",icon:"店",title:"阿美素食店員協助",place:"阿美素食店內",est:5,reward:390,
  desc:"幫忙煮麵攤台備餐、整理座位、招呼外帶客人。",
  steps:[
   {text:"到煮麵攤台協助備餐",area:"changhua-city",x:-68,z:71,label:"煮麵攤台",action:"協助備餐",
    npc:"店員：青菜先燙好，湯頭免費續加喔。"},
   {text:"整理店內座位",area:"changhua-city",x:-73,z:62,label:"店內座位",action:"整理座位",
    npc:"店員：粉紅椅子排整齊，客人坐得舒服。"},
   {text:"招呼外帶客人（豆包買十送一）",area:"changhua-city",x:-73,z:54,label:"外帶櫃台",action:"打包外帶",
    npc:"客人：豆包買十送一，謝謝！"}]}
);
PH_JOBS.push(
 {id:"grandTour",icon:"旅",title:"跨區任務鏈：101到阿美素食",place:"台北101 → 台北車站 → 高鐵台中 → 彰化 → 花壇 → 阿美素食",est:20,reward:3600,
  desc:"完整旅程：101出發、搭捷運到台北車站、高鐵到台中、台鐵到彰化與花壇，最後到阿美素食吃招牌手工香菇素圓。",
  steps:[
   {text:"在台北101廣場集合出發",area:"ground",x:0,z:60,label:"台北101廣場",action:"出發",npc:"導遊：今天從101一路玩回花壇家鄉！"},
   {text:"到台北車站大廳",area:"taipei-main-station",x:0,z:30,label:"台北車站",action:"報到",npc:"站務員：高鐵月台在西側，祝旅途愉快。"},
   {text:"到高鐵台中站大廳",area:"thsr-taichung-station",x:0,z:26,label:"高鐵台中站",action:"報到",npc:"旅客：三鐵共站，轉乘很方便。"},
   {text:"到彰化火車站前",area:"changhua-station",x:0,z:56,label:"彰化火車站",action:"報到",npc:"彰化鄉親：歡迎來彰化，扇形車庫在附近喔。"},
   {text:"回到家鄉花壇火車站",area:"huatan-station",x:0,z:56,label:"花壇火車站",action:"報到",npc:"花壇鄉親：歡迎回家！茉莉花壇夢想館就在旁邊。"},
   {text:"到阿美素食（陳稜路231號）吃素圓",area:"changhua-city",x:-64,z:54,label:"阿美素食",action:"完成旅程",npc:"阿美素食店員：招牌手工香菇素圓來了，本店只收現金喔！"}]},
 {id:"amiQuest",icon:"圓",title:"阿美素食專屬任務",place:"阿美素食（陳稜路231號）",est:8,reward:1200,
  desc:"幫忙招呼客人、打包外帶豆包，再送一份素圓到彰化火車站。",
  steps:[
   {text:"到阿美素食櫃台報到",area:"changhua-city",x:-64,z:54,label:"阿美素食",action:"報到",npc:"店員：今天客人多，麻煩你幫忙！"},
   {text:"打包外帶豆包(10)",area:"changhua-city",x:-73,z:54,label:"外帶櫃台",action:"打包",npc:"客人：豆包外帶，謝謝！"},
   {text:"送素圓到彰化火車站",area:"changhua-station",x:0,z:56,label:"彰化火車站",action:"送達",npc:"站務員：阿美素食的素圓，太幸福了！"}]}
);
function phJobDef(id){for(var i=0;i<PH_JOBS.length;i++)if(PH_JOBS[i].id===id)return PH_JOBS[i];return null;}
function phGotoArea(area){
  closePhone();closePanels();startPlay();
  if(area==="dyn:6")enterFloor("6");
  else if(area==="atm")teleport({id:"atm",name:"ATM · 台北富邦銀行",mode:"ground",
    x:46.5,z:20,yaw:-Math.PI/2,pitch:0.02,loc:"觀景台電梯大廳",sub:"ATM · 台北富邦銀行"});
  else if(area==="bank")teleport({id:"bank",name:"星展銀行市府分行",mode:"ground",
    x:193,z:-70,yaw:-Math.PI/2,pitch:0.02,loc:"星展銀行市府分行",sub:"松智路1號 · 分行櫃檯"});
  else if(area==="checkout1f")teleport({id:"checkout1f",name:"1F收銀台",mode:"ground",
    x:27.5,z:24,yaw:-Math.PI/2,pitch:0.02,loc:"台北101購物中心",sub:"一樓 · 收銀台"});
  else advGotoArea(area);
}
function phAcceptJob(id){
  if(phJob){showToast("先完成或取消目前的工作：「"+phJob.def.title+"」",4200);return;}
  var def=phJobDef(id);if(!def)return;
  phJob={def:def,step:0,startedAt:Date.now(),deadline:def.est*75};
  closePhone();startPlay();
  showToast("接單成功："+def.title+" — "+def.steps[0].text+"（跟著金色光柱走）",5200);
  phNotify("工作接單",def.title+"："+def.steps[0].text+"，報酬 "+def.reward+" 水豚台幣。","jobs");
  playTone(880,0.14,"sine",0.05,1175);
}
function phCancelJob(reason){
  if(!phJob)return;
  var title=phJob.def.title;phJob=null;phWorking=null;
  document.getElementById("workWrap").classList.remove("show");
  advRenderTracker();
  showToast(reason||("已取消工作「"+title+"」，可以重新接別的案子"),4600);
  phNotify("工作取消",title+" 已取消，不扣錢，隨時可以重新接案。","jobs");
  if(phOpen)renderPhone();
}
function phJobStep(){return phJob?phJob.def.steps[phJob.step]:null;}
function phDoJobStep(){
  var st=phJobStep();if(!st||phWorking)return;
  phWorking={t:0,dur:2.2,x:player.x,z:player.z};
  var w=document.getElementById("workWrap");
  document.getElementById("workLabel").textContent=st.action+"中…";
  document.getElementById("workFill").style.width="0%";
  w.classList.add("show");
  if(st.photo){
    var flash=document.getElementById("photoFlash");
    flash.classList.remove("go");void flash.offsetWidth;flash.classList.add("go");
    advState.stats.photos++;advSave();
  }
  playTone(660,0.12,"sine",0.04,880);
}
function phFinishJobStep(){
  var st=phJobStep();if(!st)return;
  showToast(st.npc,5200);
  phJob.step++;
  if(phJob.step>=phJob.def.steps.length){phCompleteJob();return;}
  var nx=phJobStep();
  setTimeout(function(){showToast("工作進度 "+phJob.step+"/"+phJob.def.steps.length+"："+nx.text,4600);},900);
  playTone(784,0.16,"sine",0.05,1175);
}
function phCompleteJob(){
  var def=phJob.def;
  var remain=Math.max(0,phJob.deadline-(Date.now()-phJob.startedAt)/1000);
  var frac=remain/phJob.deadline;
  var stars=frac>0.55?5:(frac>0.35?4:(frac>0.15?3:2));
  var tip=Math.round(def.reward*(stars-3)*0.1);
  if(tip<0)tip=0;
  var pay=def.reward+tip;
  phJob=null;
  advRenderTracker();
  var salaryToBank=!!phState.accounts.bank;
  if(salaryToBank)phState.bank+=pay;else wallet.coins+=pay;
  phState.jobs.done++;phState.jobs.earned+=pay;
  phState.jobs.ratingSum+=stars;phState.jobs.ratingCount++;
  phState.jobs.byType[def.id]=(phState.jobs.byType[def.id]||0)+1;
  phTxn("salary","薪水入帳 · "+def.title,pay,salaryToBank?"銀行轉帳":"現金（尚未開戶）");
  advPop("工作完成 · "+def.title,"★".repeat(stars)+" 薪水 +"+pay+" 水豚台幣入帳");
  phNotify("薪水入帳","「"+def.title+"」完成，評分 "+"★".repeat(stars)+
    "，薪水 "+pay+" 水豚台幣已"+(salaryToBank
      ?("入帳銀行帳號（餘額 "+phState.bank+"）")
      :("付現金（現金 "+wallet.coins+"；去銀行或郵局開戶後就能領普發一萬）"))+"。","wallet");
  showToast("工作完成！薪水 "+pay+" 水豚台幣入帳手機錢包，點「手機」看交易紀錄",5600);
  playTone(1046,0.2,"sine",0.06,1568);
  setTimeout(function(){playTone(1318,0.24,"sine",0.05,1760);},180);
  if(phOpen)renderPhone();
}
function phJobAchievements(){
  var j=phState.jobs;
  var avg=j.ratingCount?(j.ratingSum/j.ratingCount):0;
  return [
   {name:"初次上工",desc:"完成1份工作",got:j.done>=1},
   {name:"打工達人",desc:"完成5份工作",got:j.done>=5},
   {name:"101員工",desc:"完成10份工作",got:j.done>=10},
   {name:"小有積蓄",desc:"工作累計賺500水豚台幣",got:j.earned>=500},
   {name:"賺錢高手",desc:"工作累計賺1500水豚台幣",got:j.earned>=1500},
   {name:"五星好評",desc:"平均評分4.5星以上",got:j.ratingCount>=2&&avg>=4.5}];
}

/* ---------- phone UI ---------- */
var phOpen=false,phApp="home",phCallState="";
var PH_BASIC_APPS=["phone","msgs","map","camera","settings","appstore"];
var PH_APPS=[
 {id:"phone",icon:"電",name:"電話",color:"#22a06b",desc:"撥打遊戲內電話",size:"內建"},
 {id:"msgs",icon:"訊",name:"訊息",color:"#3f8cff",desc:"通知與訊息",size:"內建"},
 {id:"map",icon:"圖",name:"地圖",color:"#4caf7d",desc:"搜尋、導航、座標、銀行郵局標記",size:"內建"},
 {id:"camera",icon:"相",name:"相機",color:"#5a5a6e",desc:"拍照模式",size:"內建"},
 {id:"settings",icon:"設",name:"設定",color:"#6e7a86",desc:"帳號、電量與操作",size:"內建"},
 {id:"appstore",icon:"A",name:"App Store",color:"#0a84ff",desc:"下載或刪除 App",size:"內建"},
 {id:"jobs",icon:"工",name:"工作",color:"#e8734a",desc:"接案賺水豚台幣：外送、補貨、收銀、導覽",size:"48 MB"},
 {id:"wallet",icon:"錢",name:"錢包/銀行",color:"#1f9d7a",desc:"銀行郵局帳號、普發、貸款、信用卡、電子支付",size:"36 MB"},
 {id:"houses",icon:"房",name:"房仲/我的家",color:"#b45309",desc:"買房、家具、配送與我的家",size:"52 MB"},
 {id:"browser",icon:"網",name:"瀏覽器",color:"#2563eb",desc:"遊戲網站、買 .capy 網址架網站、開現實網址",size:"64 MB"},
 {id:"capychat",icon:"聊",name:"Capy Chat",color:"#06b6d4",desc:"好友群、傳位置、Capy Pay 轉帳",size:"28 MB"},
 {id:"weather",icon:"天",name:"天氣",color:"#f59e0b",desc:"現實天氣同步",size:"18 MB"},
 {id:"cctv",icon:"監",name:"監視器",color:"#374151",desc:"綁定自己房子/店面/車輛監視器即時掃描",size:"44 MB"},
 {id:"tasks",icon:"任",name:"任務",color:"#b8862e",desc:"任務中心與景點印章",size:"22 MB"},
 {id:"contrib",icon:"貢",name:"貢獻資料",color:"#8a5aa8",desc:"投稿待貢獻櫃位與辦公室名稱",size:"16 MB"}];
function phInstalledApps(){
  if(!Array.isArray(phState.installedApps))
    phState.installedApps=PH_BASIC_APPS.slice();
  PH_BASIC_APPS.forEach(function(id){
    if(phState.installedApps.indexOf(id)<0)phState.installedApps.push(id);});
  return phState.installedApps;
}
function phAppInstalled(id){
  return PH_BASIC_APPS.indexOf(id)>=0||phInstalledApps().indexOf(id)>=0;
}
function phAppDef(id){
  for(var i=0;i<PH_APPS.length;i++)if(PH_APPS[i].id===id)return PH_APPS[i];
  return null;
}
function phStatus(){
  document.getElementById("phClock").textContent=phTime(Date.now());
  document.getElementById("phBattery").textContent=
    "▮".repeat(Math.max(1,Math.round(phState.battery/25)))+" "+Math.round(phState.battery)+"%";
}
function openPhone(app){
  startPlay();closePanels();
  app=app||"home";
  if(app!=="home"&&phAppDef(app)&&!phAppInstalled(app)){
    showToast("尚未安裝「"+phAppDef(app).name+"」App，先到 App Store 下載安裝（免費）",5600);
    app="appstore";
  }
  phOpen=true;phApp=app;
  document.getElementById("phoneWrap").classList.add("show");
  Object.keys(keys).forEach(function(k){keys[k]=false;});
  joyVec.x=0;joyVec.y=0;
  selIdx=inventory.findIndex(function(it){return it.kind==="phone";});
  renderHotbar();renderPhone();
  playTone(880,0.08,"sine",0.03,1175);
}
function closePhone(){
  phOpen=false;
  document.getElementById("phoneWrap").classList.remove("show");
}
window.__openPhone=function(){openPhone("home");};
function phAppHead(title){
  return '<div class="phHead"><button class="phBack" data-ph="home" aria-label="回手機主畫面">‹ 主畫面</button>'+
    "<b>"+title+"</b><button class=\"phBack\" data-ph=\"close\" aria-label=\"收起手機\">收起</button></div>";
}
function phTxnRows(limit){
  if(!phState.txns.length)return '<div class="phEmpty">還沒有交易紀錄。去接工作賺錢，或買點東西吧！</div>';
  return phState.txns.slice(0,limit||30).map(function(t){
    var pos=t.amount>=0;
    var refundBtn=(t.type==="purchase"&&!t.refunded&&pos===false)?
      '<button class="phMini" data-refund="'+t.id+'">申請退款</button>':"";
    if(t.refunded)refundBtn='<span class="phTag">已退款</span>';
    return '<div class="phTxn"><div class="phTxnMain"><b>'+phEsc(t.label)+"</b>"+
      "<span>"+phTime(t.t)+(t.method?" · "+phEsc(t.method):"")+" · "+t.id+"</span></div>"+
      '<div class="phAmt '+(pos?"pos":"neg")+'">'+(pos?"+":"")+t.amount+"</div>"+refundBtn+"</div>";
  }).join("");
}
function renderPhone(){
  if(!phOpen)return;
  phStatus();phBadge();
  var body=document.getElementById("phoneBody");
  var html="";
  if(phApp==="home"){
    var avg=phState.jobs.ratingCount?(phState.jobs.ratingSum/phState.jobs.ratingCount).toFixed(1):"—";
    html='<div class="phHomeTop"><div class="phHello">水豚手機</div>'+
      '<div class="phBalanceCard"><span>'+(phState.accounts.bank?"銀行餘額":"銀行帳號")+'</span><b>'+
      (phState.accounts.bank?(phState.bank+" 水豚台幣"):"尚未開戶")+'</b>'+
      "<span>現金 "+wallet.coins+" · 工作 "+phState.jobs.done+" 份 · 評分 ★"+avg+"</span></div></div>";
    if(!phGrantClaimed())
      html+='<button class="phFineNow" data-ph="wallet"><b>普發一萬尚未領取</b><span>'+
        ((phState.accounts.bank||phState.accounts.post)
          ?"點錢包領取 10,000 存入帳號，或去郵局普發櫃檯領"
          :"預設沒有帳號：先去銀行或郵局申請開戶，再領 10,000 存入帳號")+
        "</span></button>";
    if(phJob){
      var st=phJobStep();
      html+='<button class="phJobNow" data-ph="jobs"><b>工作中：'+phJob.def.title+"</b>"+
        "<span>"+st.text+" · 報酬 "+phJob.def.reward+" 水豚台幣</span></button>";
    }else{
      html+='<button class="phJobNow" data-ph="jobs"><b>接工作賺錢</b>'+
        "<span>外送、補貨、收銀、導覽、拍照…薪水入帳錢包</span></button>";
    }
    if(phState.pendingFine>0)
      html+='<button class="phFineNow" data-ph="wallet"><b>待繳罰單 '+phState.pendingFine+
        ' 水豚台幣</b><span>點錢包用刷卡或行動支付繳納</span></button>';
    if(capy.active){
      html+='<div class="phCard"><h3>🦫 水豚陪伴中</h3><p>'+
        (capy.holder==="me"?(capy.mode==="held"?"你抱著牠":"牠跟著你"):
          "牠在別人那邊，走近可以抱走餵食")+
        " · 開心值 "+capy.happiness+'</p><div class="phRow wrap">'+
        '<button class="phBtn" data-ph="capyTake">'+
        (capy.holder==="me"&&capy.mode==="held"?"放下水豚":"抱走水豚")+'</button>'+
        '<button class="phBtn" data-ph="capyFeed">餵橘子</button>'+
        '<button class="phBtn" data-ph="capySoak">泡湯</button>'+
        '<button class="phBtn" data-ph="capyPhoto">拍照</button>'+
        (capyIsOwner()?'<button class="phBtn ghost" data-ph="capyDismiss">收回水豚</button>':"")+
        "</div></div>";
    }else if(capyIsOwner()){
      html+='<div class="phCard"><h3>🦫 召喚水豚（擁有者專屬）</h3><p>'+
        "召喚後水豚會跟隨陪伴，別人也可以抱走餵食、泡湯、拍照。</p>"+
        '<button class="phBtn" data-ph="capySummon">召喚水豚</button></div>';
    }
    html+='<div class="phGrid">'+PH_APPS.filter(function(a){return phAppInstalled(a.id);}).map(function(a){
      var badge=(a.id==="msgs"&&phState.unread)?'<span class="phAppBadge">'+phState.unread+"</span>":"";
      return '<button class="phApp" data-ph="'+a.id+'"><span class="phAppIcon" style="background:'+
        a.color+'">'+a.icon+badge+"</span>"+a.name+"</button>";
    }).join("")+"</div>";
    html+='<p class="phMeta">預設只裝基本 App；工作、錢包、瀏覽器、房仲、監視器等到 App Store 下載安裝，可刪除。</p>';
    html+='<div class="phSec">最新通知</div>'+phState.msgs.slice(0,3).map(function(m){
      return '<div class="phMsg"><b>'+phEsc(m.from)+"</b><span>"+phEsc(m.text)+"</span></div>";
    }).join("");
  }
  else if(phApp==="phone"){
    html=phAppHead("電話");
    html+='<div class="phCard"><h3>撥號</h3>'+
      '<input id="phDialNum" type="tel" aria-label="電話號碼" placeholder="輸入號碼，例如 0912-345-678" '+
      'style="width:100%;padding:12px;border-radius:12px;border:1px solid #ccc;font-size:17px;margin:4px 0">'+
      '<div class="phRow"><button class="phBtn" data-ph="dialCall">撥打</button>'+
      '<button class="phBtn ghost" data-ph="dialHang">掛斷</button></div>'+
      '<p id="phCallState">'+escHtml(phCallState||"遊戲內電話，不會真的撥出。")+'</p></div>'+
      '<div class="phSec">常用聯絡人</div>'+
      [["阿美素食（自家店）","遊戲內分機 231"],["星展銀行市府分行櫃檯","遊戲內分機 101"],
       ["花壇郵局櫃檯","遊戲內分機 316"],["水豚人力銀行","遊戲內分機 888"]]
      .map(function(c){
        return '<div class="phPoiRow"><div class="phPoiMain"><b>'+c[0]+
          '</b><span>'+c[1]+'</span></div>'+
          '<button class="phMini" data-call="'+c[0]+"|"+c[1]+'">撥打</button></div>';
      }).join("");
  }
  else if(phApp==="appstore"){
    html=phAppHead("App Store");
    html+='<div class="phCard"><h3>App Store</h3><p>預設只裝基本 App：電話、訊息、地圖、相機、設定、App Store。'+
      '其他 App 在這裡免費下載安裝，不用也可以刪除（資料會保留）。</p></div>'+
      '<div class="phSec">可下載 App</div>'+
      PH_APPS.filter(function(a){return PH_BASIC_APPS.indexOf(a.id)<0;}).map(function(a){
        var inst=phAppInstalled(a.id);
        return '<div class="phPoiRow"><span class="phAppIcon" style="background:'+a.color+
          ';width:52px;height:52px;font-size:22px;flex:none">'+a.icon+'</span>'+
          '<div class="phPoiMain"><b>'+a.name+'</b><span>'+a.desc+" · "+a.size+'</span></div>'+
          (inst
            ?'<button class="phMini" data-ph="'+a.id+'">開啟</button>'+
             '<button class="phMini" data-appremove="'+a.id+'">刪除</button>'
            :'<button class="phMini" data-appinstall="'+a.id+'">下載安裝</button>')+
          '</div>';
      }).join("")+
      '<div class="phSec">基本 App（內建，不可刪除）</div>'+
      PH_APPS.filter(function(a){return PH_BASIC_APPS.indexOf(a.id)>=0;}).map(function(a){
        return '<div class="phPoiRow"><span class="phAppIcon" style="background:'+a.color+
          ';width:52px;height:52px;font-size:22px;flex:none">'+a.icon+'</span>'+
          '<div class="phPoiMain"><b>'+a.name+'</b><span>'+a.desc+'</span></div>'+
          '<button class="phMini" data-ph="'+a.id+'">開啟</button></div>';
      }).join("");
  }
  else if(phApp==="jobs"){
    html=phAppHead("工作 · 接案賺錢");
    var j=phState.jobs;
    var avg2=j.ratingCount?(j.ratingSum/j.ratingCount).toFixed(1):"—";
    html+='<div class="phStats">已完成 <b>'+j.done+'</b> 份 · 累計收入 <b>'+j.earned+
      '</b> 水豚台幣 · 平均評分 <b>★'+avg2+"</b> · 銀行餘額 <b>"+phState.bank+"</b></div>";
    if(phJob){
      var st2=phJobStep();
      var left=Math.max(0,Math.ceil(phJob.deadline-(Date.now()-phJob.startedAt)/1000));
      html+='<div class="phCard active"><h3>進行中：'+phJob.def.title+"</h3>"+
        "<p>步驟 "+(phJob.step+1)+"/"+phJob.def.steps.length+"："+st2.text+"</p>"+
        "<p>剩餘時間約 "+Math.floor(left/60)+" 分 "+(left%60)+" 秒 · 報酬 "+phJob.def.reward+
        " 幣（快完成有小費）</p>"+
        '<div class="phRow"><button class="phBtn" data-goto="'+st2.area+'">前往：'+st2.label+
        '區域</button><button class="phBtn ghost" data-ph="cancelJob">取消工作</button></div></div>';
    }
    html+=PH_JOBS.map(function(def){
      var done=phState.jobs.byType[def.id]||0;
      var steps=def.steps.map(function(s,i){return (i+1)+". "+s.text;}).join("<br>");
      return '<div class="phCard"><h3><span class="phJobIcon">'+def.icon+"</span>"+def.title+
        '<span class="phPay">'+def.reward+" 水豚台幣</span></h3>"+
        "<p>"+def.desc+"</p><p class=\"phMeta\">地點："+def.place+" · 預估 "+def.est+
        " 分鐘 · 已完成 "+done+" 次</p><p class=\"phSteps\">"+steps+"</p>"+
        '<button class="phBtn" data-accept="'+def.id+'"'+(phJob?" disabled":"")+">"+
        (phJob?"先完成目前工作":"接單")+"</button></div>";
    }).join("");
    html+='<div class="phSec">工作成就</div><div class="achGrid">'+
      phJobAchievements().map(function(a){
        return '<div class="ach'+(a.got?" got":"")+'"><b>'+(a.got?"★ ":"☆ ")+a.name+"</b>"+a.desc+"</div>";
      }).join("")+"</div>";
  }
  else if(phApp==="wallet"){
    html=phAppHead("錢包 / 水豚銀行");
    html+='<div class="phBankCard"><span>水豚銀行</span><b>'+
      (phState.accounts.bank?"•••• 2310":"尚未開戶")+'</b>'+
      "<span>"+(phState.accounts.bank?("銀行餘額 "+phState.bank+" 水豚台幣")
        :"預設沒有銀行、郵局和電子支付帳號")+"</span>"+
      "<span>現金 "+wallet.coins+" 水豚台幣</span></div>";
    if(phGrantClaimed()){
      html+='<div class="phCard"><h3>普發一萬</h3><p>✅ 已領取 10,000 水豚台幣存入帳號（每人只領一次）。</p></div>';
    }else if(!phState.accounts.bank&&!phState.accounts.post){
      html+='<div class="phCard"><h3>普發一萬 · 領取流程</h3><p>'+
        "1️⃣ 先申請開戶：101旁星展銀行市府分行櫃檯（松智路1號）開銀行帳號、彰化／花壇郵局櫃檯開郵局帳號，或用手機申請數位帳戶。<br>"+
        "2️⃣ 開戶後用手機在這裡領取，或去郵局普發櫃檯領，10,000 水豚台幣直接存入帳號，只領一次。"+
        (phState.debt>0?("<br>⚠️ 欠款 <b>"+phState.debt+"</b> 水豚台幣（之前花掉的錢），領取時先扣除，實際入帳 <b>"+(10000-phState.debt)+"</b>。"):"")+"</p>"+
        '<div class="phRow"><button class="phBtn" data-goto="bank">前往星展銀行市府分行櫃檯開戶</button>'+
        '<button class="phBtn ghost" data-ph="applyDigitalBank">手機申請數位帳戶</button></div></div>';
    }else{
      html+='<div class="phCard"><h3>'+(phGrantAmount()>10000?"普發一千萬（擁有者）":"普發一萬")+' · 尚未領取</h3><p>'+
        "用手機領取存入帳號，或去郵局普發櫃檯領。"+phGrantAmount().toLocaleString("en-US")+" 水豚台幣，只領一次。"+
        (phState.debt>0?("<br>⚠️ 欠款 <b>"+phState.debt+"</b> 水豚台幣（之前花掉的錢），領取時先扣除，實際入帳 <b>"+(phGrantAmount()-phState.debt)+"</b>。"):"")+"</p>"+
        '<div class="phRow">'+
        (phState.accounts.bank?'<button class="phBtn" data-ph="claimBank">手機領取 · 存入銀行帳號</button>':"")+
        (phState.accounts.post?'<button class="phBtn" data-ph="claimPost">手機領取 · 存入郵局帳號</button>':"")+
        "</div></div>";
    }
    if(phState.pendingFine>0)
      html+='<div class="phCard"><h3>待繳警察罰單</h3><p>金額 '+phState.pendingFine+
        ' 水豚台幣，可用現金、刷卡或行動支付繳納。</p>'+
        '<button class="phBtn" data-ph="payFine">繳納罰單</button></div>';
    html+='<div class="phCard"><h3>ATM 提款 / 存款 / 轉帳 / 查餘額</h3><p>正常ATM不能申請帳號。'+
      '開戶要去銀行分行櫃檯、郵局櫃檯，或用手機申請數位帳戶；'+
      '1F台北富邦銀行 ATM（觀景台電梯大廳旁）只能查餘額、領現金、存現金和轉帳。</p>'+
      '<div class="phRow"><button class="phBtn" data-goto="atm">前往1F ATM</button>'+
      '<button class="phBtn ghost" data-goto="bank">前往分行櫃檯開戶</button></div></div>';
    html+='<div class="phCard"><h3>我的帳號</h3><p>'+
      '🏦 銀行帳號：'+(phState.accounts.bank
        ?("•••• 2310，<b>"+phState.bank+"</b> 水豚台幣")
        :"<b>尚未開戶</b>，去星展銀行市府分行櫃檯或用手機數位帳戶申請")+'<br>'+
      '📮 郵局帳號：'+(phState.accounts.post
        ?("•••• 3708，<b>"+phState.post+"</b> 水豚台幣")
        :"<b>尚未開戶</b>，去彰化／花壇郵局申請")+'<br>'+
      '💳 信用卡：'+(phState.accounts.card?"已開通 •••• 1010":"<b>尚未開通</b>，去銀行分行櫃檯申請")+'<br>'+
      '📱 Capy Pay：'+(phState.accounts.capypay?"已開通綁定":"<b>尚未開通</b>，開戶後用手機或去分行／郵局櫃檯申請綁定")+'<br>'+
      '👛 Capycash：'+(phState.accounts.capycash?"已開通，餘額 "+phState.capycash:"<b>尚未開通</b>，去 C-ELEVEN 商店申請")+'<br>'+
      '🔳 TWQR 電子支付：'+(phState.accounts.twqr?"已開通綁定":"<b>尚未開通</b>，開戶後用手機或去郵局／分行櫃檯申請綁定")+
      '</p><div class="phRow">'+
      (phState.accounts.bank?"":'<button class="phBtn" data-ph="applyDigitalBank">手機申請銀行數位帳戶</button>')+
      (phState.accounts.post?"":'<button class="phBtn ghost" data-ph="applyDigitalPost">手機申請郵局數位帳戶</button>')+
      (phState.accounts.card?"":'<button class="phBtn ghost" data-ph="applyCard">手機申請信用卡</button>')+
      (phState.accounts.capypay?"":'<button class="phBtn ghost" data-ph="applyCapyPay">申請 Capy Pay 綁定</button>')+
      (phState.accounts.twqr?"":'<button class="phBtn ghost" data-ph="applyTwqr">申請 TWQR 綁定</button>')+
      '<button class="phBtn ghost" data-goto="bank">前往分行櫃檯</button></div></div>';
    phCheckLoans();phCheckCard();
    html+='<div class="phCard"><h3>信用分數 '+phState.creditScore+'</h3><p>'+
      (phState.creditScore>=750?"信用優良":(phState.creditScore>=700?"信用良好":
        (phState.creditScore>=650?"信用普通":(phState.creditScore>=600?"信用待加強":"信用不良，貸款/信用卡可能被拒"))))+
      "。準時還款上升，逾期下降並影響貸款與信用卡額度。</p></div>";
    if(phState.accounts.card){
      var cc=phState.card;
      html+='<div class="phCard"><h3>信用卡 •••• 1010</h3><p>額度 <b>'+cc.limit+
        '</b> · 已用 <b>'+cc.used+'</b> · 可用 <b>'+Math.max(0,cc.limit-cc.used)+'</b><br>'+
        '本期帳單 <b>'+cc.bill+'</b>'+
        (cc.billDueAt?(" · 繳款日 "+new Date(cc.billDueAt).toLocaleDateString("zh-TW")):"")+
        '<br>下次帳單日 '+(cc.nextStatementAt?new Date(cc.nextStatementAt).toLocaleDateString("zh-TW"):"—")+
        ' · 循環利息年利率 15%</p>'+
        '<div class="phRow"><button class="phBtn" data-ph="payCardFull">繳清帳單</button>'+
        '<button class="phBtn ghost" data-ph="payCardMin">繳最低應繳</button></div></div>';
    }
    html+='<div class="phCard"><h3>貸款借錢</h3><p>'+
      (phState.loans.length?phState.loans.map(function(l){
        var overdue=Date.now()>l.nextDueAt;
        return l.label+"欠款 <b>"+l.balance.toLocaleString("en-US")+"</b> · 年利率 "+l.rate+
          "% · 每月還 "+l.monthly.toLocaleString("en-US")+" · 已還 "+l.paidMonths+"/"+l.months+
          " 期<br>下次還款日 "+new Date(l.nextDueAt).toLocaleDateString("zh-TW")+
          (overdue?"（已逾期，罰息中）":"")+
          ' <button class="phMini" data-ph="repayLoan:'+l.id+'">還一期</button>';
      }).join("<br>"):"目前沒有貸款。")+
      '<br>到星展銀行市府分行櫃檯或彰化／花壇郵局櫃檯申請：信貸 8.88%、車貸 4.5%（需有車）、房貸 2.2%（需有房）。逾期罰息並降信用。</p>'+
      '<button class="phBtn" data-goto="bank">前往星展銀行市府分行櫃檯申請貸款</button></div>';
    html+='<div class="phCard"><h3>Capycash 電子錢包</h3><p>餘額 <b>'+phState.capycash+
      ' 水豚台幣</b>。只有 Capycash 可以在 C-ELEVEN 用現金儲值；其他電子支付只能綁定信用卡或銀行帳號扣款。</p></div>';
    html+='<div class="phCard"><h3>電子支付綁定</h3><p>'+
      (phState.payBind?("已綁定："+phEsc(phState.payBind.label)+"（僅顯示末四碼，不儲存真實卡號）")
        :"尚未綁定。綁定遊戲內信用卡或銀行帳號後，電子支付會從綁定來源扣款。")+
      '</p><div class="phRow"><button class="phBtn" data-bind="card">綁定信用卡 •••• 1010</button>'+
      '<button class="phBtn ghost" data-bind="bank">綁定銀行帳號 •••• 2310</button></div></div>';
    html+='<div class="phSec">交易紀錄（普發一萬、薪水、消費、退款、罰單）</div>'+phTxnRows(30);
  }
  else if(phApp==="houses"){
    html=phAppHead("房仲 / 我的家");
    html+=houseAppHtml();
  }
  else if(phApp==="browser"){
    html=phAppHead("瀏覽器");
    html+=browserAppHtml();
  }
  else if(phApp==="weather"){
    html=phAppHead("天氣 · 現實同步");
    html+='<div class="phCard" id="wxCard"><h3>讀取現實天氣中…</h3><p>依目前遊戲地點所在城市/鄉鎮查詢公開氣象資料，不使用你的精確定位。</p></div>';
    setTimeout(loadWeather,50);
  }
  else if(phApp==="capychat"){
    html=phAppHead("Capy Chat");
    html+='<div class="phCard"><h3>🦫 水豚好友群</h3><p>阿美素食店員：今天素圓剛出爐，記得只收現金喔！<br>'+
      '花壇鄉親：茉莉花壇夢想館週末有活動。<br>站務員：高鐵彰化站接駁車準點發車。</p>'+
      '<div class="phRow"><button class="phBtn" data-chat="loc">傳送我的位置</button>'+
      '<button class="phBtn ghost" data-chat="pay">Capy Pay 轉帳 100</button>'+
      '<button class="phBtn ghost" data-chat="req">Capy Pay 收款</button></div></div>';
    html+='<div class="phSec">好友 / 群組</div>'+
      ["阿美素食（店家）","花壇鄉親群","車站工作群","水豚好友"].map(function(n){
        return '<div class="phMsg full"><b>'+n+'</b><p>點上方按鈕傳位置或用 Capy Pay 轉帳/收款。</p></div>';}).join("");
    html+='<div class="phSec">工作通知</div>'+phState.msgs.slice(0,3).map(function(m){
      return '<div class="phMsg"><b>'+phEsc(m.from)+"</b><span>"+phEsc(m.text)+"</span></div>";}).join("");
  }
  else if(phApp==="msgs"){
    html=phAppHead("訊息");
    html+=phState.msgs.map(function(m){
      return '<div class="phMsg full"><b>'+phEsc(m.from)+'<span>'+phTime(m.t)+"</span></b>"+
        "<p>"+phEsc(m.text)+"</p>"+
        (m.app?'<button class="phMini" data-ph="'+m.app+'">打開相關App</button>':"")+"</div>";
    }).join("")||'<div class="phEmpty">沒有訊息</div>';
    phState.msgs.forEach(function(m){m.read=true;});
    phState.unread=0;phSave();phBadge();
  }
  else if(phApp==="map"){
    html=phAppHead("地圖");
    var st3=phJobStep();
    html+='<input id="phMapSearch" type="search" aria-label="搜尋地點" '+
      'placeholder="搜尋地點：銀行、郵局、阿美、車站、地址…" autocomplete="off">'+
      '<div id="phMapResults"></div>'+
      '<canvas id="phMap" width="640" height="420" aria-label="地圖：銀行、郵局、車站與你的位置"></canvas>'+
      '<div class="phLegend"><span>🏦 銀行分行</span><span>📮 郵局</span>'+
      '<span>🏧 ATM</span><span>🚉 車站</span><span>🍜 店家</span>'+
      '<span>🚧 尚未完成，敬請期待</span></div>'+
      '<div id="phNavCard">'+phNavCardHtml()+'</div>';
    if(phJob&&st3)html+='<div class="phCard"><h3>工作目標：'+st3.label+"</h3><p>"+st3.text+
      '</p><button class="phBtn" data-goto="'+st3.area+'">前往目標區域</button></div>';
    html+='<div class="phSec">銀行 / 郵局櫃檯（開戶・普發・貸款）</div>'+
      MAP_POIS.filter(function(p){return p.kind==="bank"||p.kind==="post";})
        .map(phPoiRow).join("")+
      '<div class="phSec">目前區域地點</div>'+
      (MAP_POIS.filter(function(p){return p.place===phMapPlaceId();})
        .map(phPoiRow).join("")||'<p class="phMeta">這個區域還沒有標記地點，邊界外是尚未完成，敬請期待。</p>')+
      '<div class="phSec">快速前往</div><div class="phPlaces">'+
      [["plaza","101廣場"],["mall1","購物中心1F"],["mall2","購物中心2F"],["b1","B1美食街"],
       ["obs","89F觀景台"],["mrt","捷運月台"],["parking","B2停車場"],["office50","50F辦公樓層"],
       ["love","LOVE裝置藝術"],["atm","1F ATM（不能開戶）"],["bank","星展銀行市府分行櫃檯"],
       ["checkout1f","1F收銀台"]].map(function(p){
        return '<button class="phPlace" data-goto="'+p[0]+'">'+p[1]+"</button>";
      }).join("")+"</div>"+
      '<div class="phSec">家鄉：花壇 · 車站地點</div><div class="phPlaces">'+
      [["huatan-township","家鄉：花壇市區"],["huatan-station","花壇火車站"],
       ["changhua-station","彰化火車站"],["thsr-changhua-station","高鐵彰化站（田中）"],
       ["thsr-taichung-station","高鐵台中站"],["taipei-main-station","台北車站"],
       ["changhua-city","彰化市"],["ami","阿美素食 陳稜路231號"],
       ["taipei101","台北101"]].map(function(p){
        return '<button class="phPlace" data-placego="'+p[0]+'">'+p[1]+"</button>";
      }).join("")+"</div>"+
      '<div class="phCard"><h3>現實座標（近似）</h3><p id="phGeoLine">'+
      escHtml(geoText())+'<br>'+escHtml(playerGeo().addr)+
      '</p><p class="phMeta">依遊戲地點對應真實位置換算，不是你的真實定位。'+
      '目前地點：'+escHtml((placeDef(player.placeId||"taipei101")||{}).name||"台北101")+
      '。搭車請到車站買票刷閘門；快速前往是跳關。</p>'+
      '<button class="phBtn ghost" data-ph="mapRefresh">重新定位 / 更新座標</button></div>';
  }
  else if(phApp==="camera"){
    html=phAppHead("相機");
    html+='<div class="phCard"><h3>拍照模式</h3><p>構圖格線、快門、完美構圖獎勵都在拍照模式。'+
      '「拍照接案」工作也要走到地點用手機拍。</p>'+
      '<button class="phBtn" data-ph="openCamera">開啟相機</button></div>';
    if(advState.lastPhoto)
      html+='<div class="phSec">最近拍的照片</div><img id="phLastPhoto" alt="最近拍的照片" src="'+
        advState.lastPhoto+'">';
  }
  else if(phApp==="cctv"){
    html=phAppHead("監視器 · 即時掃描（不錄影）");
    html+=cctvAppHtml();
  }
  else if(phApp==="tasks"){
    var q=advQuest(),st4=advStep();
    html=phAppHead("任務");
    html+='<div class="phCard"><h3>目前任務：'+q.title+"</h3><p>"+
      (st4?st4.text:"任務完成")+"</p><p class=\"phMeta\">景點印章 "+
      Object.keys(advState.stamps).length+"/8 · 完成任務 "+advState.stats.quests+" 條</p>"+
      '<button class="phBtn" data-ph="openQuests">打開任務中心</button></div>';
    if(phJob)html+='<div class="phCard"><h3>目前工作：'+phJob.def.title+"</h3><p>"+
      phJobStep().text+'</p><button class="phBtn" data-ph="jobs">看工作進度</button></div>';
  }
  else if(phApp==="contrib"){
    html=phAppHead("貢獻資料");
    html+='<div class="phCard"><h3>補上「待貢獻」名稱</h3><p>知道櫃位或辦公室的真實名稱，'+
      '填表送出後以JSON存到伺服器待審核，核准後招牌會換上真實名稱。</p>'+
      '<button class="phBtn" data-ph="openContrib">打開貢獻表單</button></div>';
  }
  else if(phApp==="settings"){
    html=phAppHead("設定");
    var acct=window.__accountState;
    html+='<div class="phCard"><h3>玩家帳號</h3><p>'+
      (acct&&acct.displayName
        ? "目前登入："+phEsc(acct.displayName)+"（@"+phEsc(acct.username)+"）"+
          (acct.role==="admin"?" · 管理員":"")+"。進度會自動保存到帳號。"
        : "目前是訪客遊玩。登入或註冊帳號後，現金、銀行、道具、印章、工作與交易紀錄會保存到帳號，換裝置也能接著玩。")+
      '</p><button class="phBtn" data-ph="account">'+
      (acct&&acct.displayName?"帳號與進度":"登入 / 註冊")+'</button>'+
      (acct&&acct.role==="admin"
        ? ' <button class="phBtn ghost" data-ph="admin">後台</button>' : "")+
      '</div>';
    html+='<div class="phCard"><h3>手機電量 '+Math.round(phState.battery)+'%</h3>'+
      "<p>用手機工作、付款會耗電。電量低時在這裡充電（遊戲內免費）。</p>"+
      '<button class="phBtn" data-ph="charge">充電到100%</button></div>'+
      '<div class="phCard"><h3>操作</h3><p>手機：點道具欄「手機」或右上「手機」拿出。'+
      "電腦：按 P 開關手機，Esc 收起，E 互動，Q 任務。</p></div>"+
      '<div class="phCard"><h3>虛擬支付說明</h3><p>刷卡與行動支付都是遊戲內虛擬支付，'+
      "不連真實銀行、不需要真實卡號，PIN隨意輸入4位數字即可。</p></div>";
  }
  body.innerHTML=html;
  body.scrollTop=0;
  if(phApp==="map"){phDrawMap();phBindMap();}
}
/* ===== phone map: search / navigation / coordinates / markers =====
   POIs carry the real public name + address; x/z are the in-game
   counter position inside that place (approximate reconstruction). */
var MAP_POIS=[
 {id:"dbs-101",kind:"bank",name:"星展銀行市府分行",addr:"台北市信義區松智路1號1樓",place:"taipei101",x:220,z:-70,goto:"bank"},
 {id:"atm-101",kind:"atm",name:"ATM · 台北富邦銀行",addr:"台北101 1F（只能領錢/存款/轉帳/查餘額）",place:"taipei101",x:50,z:20,goto:"atm"},
 {id:"t101",kind:"place",name:"台北101",addr:"台北市信義區信義路五段7號",place:"taipei101",x:0,z:0,goto:"plaza"},
 {id:"love",kind:"place",name:"LOVE裝置藝術",addr:"台北101廣場東南側",place:"taipei101",x:112,z:86,goto:"love"},
 {id:"mrt101",kind:"station",name:"台北101／世貿站",addr:"捷運淡水信義線",place:"taipei101",x:-72,z:140,goto:"mrt"},
 {id:"ctbc-main",kind:"bank",name:"中國信託站前分行",addr:"台北市中正區忠孝西路一段4號",place:"taipei-main-station",x:52,z:62},
 {id:"post-main",kind:"post",name:"臺北火車站郵局",addr:"台北市中正區北平西路3號（站內）",place:"taipei-main-station",x:-34,z:30},
 {id:"tmain",kind:"station",name:"台北車站",addr:"台北市中正區北平西路3號",place:"taipei-main-station",x:0,z:30},
 {id:"post-ch",kind:"post",name:"彰化中央路郵局",addr:"彰化縣彰化市中央路270號",place:"changhua-city",x:-86,z:96},
 {id:"bank-ch",kind:"bank",name:"彰化銀行彰化分行",addr:"彰化縣彰化市和平路57號",place:"changhua-city",x:-56,z:96},
 {id:"ami",kind:"food",name:"阿美素食",addr:"彰化市中央里陳稜路231號（只收現金）",place:"changhua-city",x:-64,z:50},
 {id:"ch-station",kind:"station",name:"彰化火車站",addr:"彰化市三民路1號",place:"changhua-city",x:0,z:26},
 {id:"post-ht",kind:"post",name:"花壇郵局",addr:"彰化縣花壇鄉中正路316號",place:"huatan-township",x:96,z:-40},
 {id:"bank-ht",kind:"bank",name:"彰化六信花壇分社",addr:"彰化縣花壇鄉花壇街332號",place:"huatan-township",x:62,z:-40},
 {id:"ht-station",kind:"station",name:"花壇火車站",addr:"花壇鄉中正路370號",place:"huatan-township",x:0,z:26},
 {id:"ht-dream",kind:"place",name:"茉莉花壇夢想館",addr:"花壇火車站旁",place:"huatan-township",x:-46,z:44}
];
var MAP_KIND={bank:["🏦","#2f7fd0","銀行分行"],post:["📮","#1d9e5f","郵局"],
  atm:["🏧","#8a6d1d","ATM"],station:["🚉","#7a4fd0","車站"],
  food:["🍜","#d05a2f","店家"],place:["📍","#c9a227","地標"]};
var phNavId=null;
function phMapPlaceId(){
  return (player.mode==="place"&&player.placeId)?player.placeId:"taipei101";
}
function phPoiById(id){
  for(var i=0;i<MAP_POIS.length;i++)if(MAP_POIS[i].id===id)return MAP_POIS[i];
  return null;
}
function phPoiRow(p){
  var k=MAP_KIND[p.kind]||MAP_KIND.place;
  return '<div class="phPoiRow"><div class="phPoiMain"><b>'+k[0]+" "+escHtml(p.name)+
    '</b><span>'+escHtml(p.addr)+"</span></div>"+
    '<button class="phMini" data-nav="'+p.id+'">導航</button>'+
    '<button class="phMini" data-poigo="'+p.id+'">前往</button></div>';
}
function phDirName(dx,dz){
  var dirs=["北","東北","東","東南","南","西南","西","西北"];
  var ang=Math.atan2(dx,-dz); /* 0=north, clockwise */
  var idx=Math.round(ang/(Math.PI/4))%8;if(idx<0)idx+=8;
  return dirs[idx];
}
function phNavCardHtml(){
  var p=phNavId?phPoiById(phNavId):null;
  if(!p)return '<div class="phCard"><h3>導航</h3><p>搜尋或點下方地點的「導航」，'+
    '地圖會畫出方向線並顯示距離；銀行🏦、郵局📮標記都在圖上。</p></div>';
  var here=p.place===phMapPlaceId();
  var dist=here?Math.round(Math.hypot(p.x-player.x,p.z-player.z)):null;
  var dir=here?phDirName(p.x-player.x,p.z-player.z):"";
  return '<div class="phCard"><h3>🧭 導航：'+escHtml(p.name)+'</h3><p>'+
    escHtml(p.addr)+"<br>"+
    (here?("在你"+dir+"方約 "+dist+" 公尺（遊戲距離），跟著地圖虛線走。")
         :"不在目前區域：先點「前往」到該地點（跳關付最省交通費），或搭車前往。")+
    '</p><div class="phRow"><button class="phBtn" data-poigo="'+p.id+'">前往</button>'+
    '<button class="phBtn ghost" data-nav="">取消導航</button></div></div>';
}
function phBindMap(){
  var input=document.getElementById("phMapSearch");
  var box=document.getElementById("phMapResults");
  if(!input||!box)return;
  function show(q){
    q=(q||"").trim();
    var list=MAP_POIS.filter(function(p){
      if(!q)return p.kind==="bank"||p.kind==="post";
      var k=MAP_KIND[p.kind]||MAP_KIND.place;
      return (p.name+p.addr+k[2]).indexOf(q)>=0;
    });
    if(!q){box.innerHTML="";return;}
    box.innerHTML='<div class="phSec">搜尋結果（'+list.length+'）</div>'+
      (list.map(phPoiRow).join("")||
       '<p class="phMeta">找不到「'+escHtml(q)+'」。可以搜尋：銀行、郵局、ATM、阿美、車站，或用貢獻資料投稿待貢獻地點。</p>');
  }
  show("");
  input.addEventListener("input",function(){show(input.value);});
}
document.getElementById("phoneBody").addEventListener("click",function(e){
  var nav=e.target.closest("[data-nav]");
  if(nav){
    phNavId=nav.dataset.nav||null;
    var card=document.getElementById("phNavCard");
    if(card)card.innerHTML=phNavCardHtml();
    phDrawMap();
    if(phNavId){var p=phPoiById(phNavId);
      if(p)showToast("🧭 導航到"+p.name+"（"+p.addr+"）",4200);}
    return;
  }
  var go=e.target.closest("[data-poigo]");
  if(go){
    var poi=phPoiById(go.dataset.poigo);if(!poi)return;
    phNavId=poi.id;closePhone();closePanels();startPlay();
    if(poi.place==="taipei101"&&poi.goto){phGotoArea(poi.goto);}
    else if(poi.place===phMapPlaceId()){
      showToast("🧭 "+poi.name+"在你"+phDirName(poi.x-player.x,poi.z-player.z)+
        "方約 "+Math.round(Math.hypot(poi.x-player.x,poi.z-player.z))+" 公尺",5200);
    }else{
      quickTravel(poi.place,poi.id==="ami"?"ami":undefined);
    }
  }
});
document.getElementById("phoneBody").addEventListener("click",function(e){
  var ins=e.target.closest("[data-appinstall]");
  if(ins){
    var id=ins.dataset.appinstall,def=phAppDef(id);
    if(def&&!phAppInstalled(id)){
      phInstalledApps().push(id);phSave();
      showToast("✅ 已下載安裝「"+def.name+"」App（"+def.size+"）",4200);
      playTone(1046,0.14,"sine",0.05,1568);
    }
    renderPhone();return;
  }
  var rem=e.target.closest("[data-appremove]");
  if(rem){
    var rid=rem.dataset.appremove,rdef=phAppDef(rid);
    phState.installedApps=phInstalledApps().filter(function(x){return x!==rid;});
    phSave();
    showToast("已刪除「"+(rdef?rdef.name:rid)+"」App（資料保留，重新下載可繼續用）",4600);
    renderPhone();return;
  }
  var call=e.target.closest("[data-call]");
  if(call){
    var parts=call.dataset.call.split("|");
    phCallState="撥打中："+parts[0]+" "+parts[1]+"…（遊戲內通話）";
    renderPhone();
  }
});
setInterval(function(){
  if(phOpen&&phApp==="map"){
    phDrawMap();
    var line=document.getElementById("phGeoLine");
    if(line)line.innerHTML=escHtml(geoText())+"<br>"+escHtml(playerGeo().addr);
    var card=document.getElementById("phNavCard");
    if(card&&phNavId)card.innerHTML=phNavCardHtml();
  }
},1200);
function phDrawMap(){
  var cv=document.getElementById("phMap");if(!cv)return;
  var g=cv.getContext("2d"),W=cv.width,H=cv.height;
  var placeId=phMapPlaceId();
  var pois=MAP_POIS.filter(function(p){return p.place===placeId;});
  var xs=[player.x],zs=[player.z];
  pois.forEach(function(p){xs.push(p.x);zs.push(p.z);});
  var x1=Math.min.apply(null,xs),x2=Math.max.apply(null,xs);
  var z1=Math.min.apply(null,zs),z2=Math.max.apply(null,zs);
  if(placeId==="taipei101"){x1=Math.min(x1,-200);x2=Math.max(x2,240);
    z1=Math.min(z1,-190);z2=Math.max(z2,200);}
  var pad=46;x1-=pad;x2+=pad;z1-=pad;z2+=pad;
  if(x2-x1<220){var cx=(x1+x2)/2;x1=cx-110;x2=cx+110;}
  if(z2-z1<180){var cz=(z1+z2)/2;z1=cz-90;z2=cz+90;}
  function mx(x){return (x-x1)/(x2-x1)*W;}
  function mz(z){return (z-z1)/(z2-z1)*H;}
  g.fillStyle="#10222c";g.fillRect(0,0,W,H);
  /* unfinished area beyond the built boundary */
  g.strokeStyle="rgba(251,191,36,.85)";g.lineWidth=3;g.setLineDash([10,7]);
  g.strokeRect(14,14,W-28,H-28);g.setLineDash([]);
  g.fillStyle="#fbbf24";g.font="800 19px sans-serif";g.textAlign="left";
  g.fillText("🚧 邊界外：尚未完成，敬請期待",22,38);
  /* roads */
  g.strokeStyle="rgba(255,255,255,.20)";g.lineWidth=10;
  if(placeId==="taipei101"){
    [[172,z1,172,z2],[-172,z1,-172,z2],[x1,172,x2,172],[x1,-172,x2,-172]]
    .forEach(function(r){g.beginPath();g.moveTo(mx(r[0]),mz(r[1]));
      g.lineTo(mx(r[2]),mz(r[3]));g.stroke();});
    g.fillStyle="rgba(46,140,128,.40)";
    g.fillRect(mx(-75),mz(-64),mx(75)-mx(-75),mz(64)-mz(-64));
    g.fillStyle="#ffd98a";g.fillRect(mx(-14),mz(-14),mx(14)-mx(-14),mz(14)-mz(-14));
  }else{
    g.beginPath();g.moveTo(mx(x1),mz(player.z));g.lineTo(mx(x2),mz(player.z));g.stroke();
    g.beginPath();g.moveTo(mx(player.x),mz(z1));g.lineTo(mx(player.x),mz(z2));g.stroke();
  }
  /* job target */
  var st=phJobStep();
  if(st&&advAreaMatch(st.area)){
    g.fillStyle="#ffd98a";g.beginPath();g.arc(mx(st.x),mz(st.z),10,0,TAU);g.fill();
    g.strokeStyle="#fff";g.lineWidth=2;g.stroke();
    g.fillStyle="#ffe9bb";g.font="700 14px sans-serif";
    g.fillText("工作目標",mx(st.x)-28,mz(st.z)-16);
  }
  /* navigation dashed line */
  var nav=phNavId?phPoiById(phNavId):null;
  if(nav&&nav.place===placeId){
    g.strokeStyle="#7ae0c8";g.lineWidth=4;g.setLineDash([12,8]);
    g.beginPath();g.moveTo(mx(player.x),mz(player.z));
    g.lineTo(mx(nav.x),mz(nav.z));g.stroke();g.setLineDash([]);
  }
  /* POI markers: bank / post / ATM / station / food / landmark */
  pois.forEach(function(p){
    var k=MAP_KIND[p.kind]||MAP_KIND.place;
    var px=mx(p.x),py=mz(p.z);
    g.fillStyle=k[1];g.beginPath();g.arc(px,py,19,0,TAU);g.fill();
    g.strokeStyle=(nav&&nav.id===p.id)?"#7ae0c8":"#fff";
    g.lineWidth=(nav&&nav.id===p.id)?4:2;g.stroke();
    g.font="20px sans-serif";g.textAlign="center";g.fillText(k[0],px,py+7);
    g.fillStyle="#fff";g.font="800 19px sans-serif";
    g.fillText(p.name,px,py-26);
  });
  /* player arrow (heading) */
  var fx=-Math.sin(player.yaw),fz=-Math.cos(player.yaw);
  var ang=Math.atan2(fz,fx),px2=mx(player.x),py2=mz(player.z);
  g.fillStyle="#fff";g.beginPath();
  g.moveTo(px2+Math.cos(ang)*16,py2+Math.sin(ang)*16);
  g.lineTo(px2+Math.cos(ang+2.5)*11,py2+Math.sin(ang+2.5)*11);
  g.lineTo(px2+Math.cos(ang-2.5)*11,py2+Math.sin(ang-2.5)*11);
  g.closePath();g.fill();
  g.strokeStyle="#17301f";g.lineWidth=2;g.stroke();
  g.fillStyle="#fff";g.font="800 14px sans-serif";g.textAlign="center";
  g.fillText("你",px2,py2-20);
  g.fillStyle="rgba(255,255,255,.9)";g.font="800 19px sans-serif";g.textAlign="right";
  g.fillText("北↑ · "+((placeDef(placeId)||{}).name||"台北101"),W-22,38);
  g.textAlign="left";
}
document.getElementById("phoneBody").addEventListener("click",function(e){
  var t=e.target.closest("[data-ph],[data-accept],[data-goto],[data-refund],[data-placego]");
  if(!t)return;
  if(t.dataset.accept){phAcceptJob(t.dataset.accept);return;}
  if(t.dataset.placego){closePhone();closePanels();
    if(t.dataset.placego==="ami")quickTravel("changhua-city","ami");
    else quickTravel(t.dataset.placego);
    return;}
  if(t.dataset.goto){phGotoArea(t.dataset.goto);return;}
  if(t.dataset.refund){phRefund(t.dataset.refund);return;}
  if(t.dataset.cctv){cctvAction(t.dataset.cctv);return;}
  var act=t.dataset.ph;
  if(phAppDef(act)&&!phAppInstalled(act)){
    showToast("尚未安裝「"+phAppDef(act).name+"」App，先到 App Store 下載安裝（免費）",5600);
    phApp="appstore";renderPhone();return;
  }
  if(act==="close")closePhone();
  else if(act==="dialCall"){
    var num=(document.getElementById("phDialNum")||{}).value||"";
    phCallState=num?("撥打中："+num+"…（遊戲內通話）"):"先輸入電話號碼";
    renderPhone();
  }
  else if(act==="dialHang"){phCallState="已掛斷";renderPhone();}
  else if(act==="cancelJob")phCancelJob();
  else if(act==="payFine"){closePhone();phPayFine();}
  else if(act==="capySummon")capySummon();
  else if(act==="capyDismiss")capyDismiss();
  else if(act==="capyTake")capyTake();
  else if(act==="capyFeed")capyFeed();
  else if(act==="capySoak")capySoak();
  else if(act==="capyPhoto")capyPhoto();
  else if(act==="payCardFull")phPayCardBill(true);
  else if(act==="payCardMin")phPayCardBill(false);
  else if(act.indexOf("repayLoan:")===0)phRepayLoan(act.slice(10));
  else if(act==="applyDigitalBank"){if(phApplyAccount("bank","手機數位帳戶"))renderPhone();}
  else if(act==="applyDigitalPost"){if(phApplyAccount("post","手機數位帳戶"))renderPhone();}
  else if(act==="applyCard"){if(phApplyAccount("card","手機申請"))renderPhone();}
  else if(act==="applyCapyPay"){if(phApplyAccount("capypay","手機申請綁定"))renderPhone();}
  else if(act==="applyTwqr"){if(phApplyAccount("twqr","手機申請綁定"))renderPhone();}
  else if(act==="mapRefresh"){renderPhone();showToast("已更新位置與現實近似座標");}
  else if(act==="claimBank")phClaimGrant("bank","手機");
  else if(act==="claimPost")phClaimGrant("post","手機");
  else if(act==="openCamera"){
    closePhone();
    if(!document.body.classList.contains("photo"))togglePhoto();
  }
  else if(act==="openQuests"){closePhone();advOpenQuests();}
  else if(act==="openContrib"){
    closePhone();
    document.getElementById("contribOpenBtn").click();
  }
  else if(act==="account"){
    closePhone();
    if(window.__accountBridge)window.__accountBridge.open("account");
  }
  else if(act==="admin"){
    closePhone();
    if(window.__accountBridge)window.__accountBridge.open("admin");
  }
  else if(act==="charge"){
    phState.battery=100;renderPhone();
    showToast("手機充電完成，電量100%");
    playTone(1046,0.14,"sine",0.04,1568);
  }
  else if(PH_APPS.some(function(a){return a.id===act;})||act==="home"){
    phApp=act;renderPhone();
  }
});
/* clear close button on the phone frame itself: the home bar alone
   was too easy to miss, and a stuck-open phone hid the joystick */
(function(){
  var frame=document.getElementById("phoneFrame");
  if(!frame||document.getElementById("phoneCloseBtn"))return;
  var btn=document.createElement("button");
  btn.id="phoneCloseBtn";btn.type="button";
  btn.textContent="✕ 收起手機";
  btn.setAttribute("aria-label","收起手機");
  btn.addEventListener("click",function(e){
    e.stopPropagation();closePhone();
  });
  frame.appendChild(btn);
})();
document.getElementById("phoneHomeBar").addEventListener("click",function(){
  if(phApp!=="home"){phApp="home";renderPhone();}
  else closePhone();
});
document.getElementById("phoneBtn").addEventListener("click",function(){
  if(phPayState)return;
  if(phOpen)closePhone();else openPhone("home");
});
document.getElementById("phNotify").addEventListener("click",function(){
  this.classList.remove("show");openPhone("msgs");
});
function phRefund(txnId){
  var t=null;
  for(var i=0;i<phState.txns.length;i++)if(phState.txns[i].id===txnId)t=phState.txns[i];
  if(!t||t.refunded||t.type!=="purchase")return;
  var amt=-t.amount;t.refunded=true;
  if(t.method==="現金"){wallet.coins+=amt;}
  else if(t.method==="信用卡"){phState.card.used=Math.max(0,phState.card.used-amt);}
  else{phState.bank+=amt;}
  phTxn("refund","退款 · "+t.label,amt,t.method);
  phNotify("退款入帳","「"+t.label+"」已退款 "+amt+" 水豚台幣到"+(t.method==="現金"?"現金":"銀行帳戶")+"。","wallet");
  renderPhone();
}

/* ---------- payment: cash / card / mobile pay ---------- */
var phPayState=null;
function phPay(opts){
  phPayState={title:opts.title,total:opts.total,items:opts.items||null,
    methods:opts.methods||["cash","card","mobile","capycash","twqr"],note:opts.note||"",twqrKind:opts.twqrKind||"",
    txnType:opts.txnType||"purchase",
    onPaid:opts.onPaid||function(){},onCancel:opts.onCancel||function(){},
    onProcessed:opts.onProcessed||null,
    stage:"methods",method:null,pin:"",done:false};
  closePhone();closePanels();
  document.getElementById("payPanel").classList.add("show");
  Object.keys(keys).forEach(function(k){keys[k]=false;});
  joyVec.x=0;joyVec.y=0;
  phRenderPay();
}
function phClosePay(cancelled){
  var s=phPayState;phPayState=null;
  document.getElementById("payPanel").classList.remove("show");
  if(s&&cancelled&&!s.done)s.onCancel();
}
function phPayBalance(method){
  if(method==="cash")return wallet.coins;
  if(method==="capycash")return phState.capycash;
  if(method==="card")return Math.max(0,phState.card.limit-phState.card.used);
  return phState.bank;
}
function phMethodName(m){return m==="cash"?"水豚台幣現金":(m==="card"?"信用卡":(m==="capycash"?"Capycash":(m==="twqr"?"TWQR 掃碼":"Capy Pay")));}
function phRenderPay(){
  var s=phPayState;if(!s)return;
  var host=document.getElementById("payBody");
  var head='<div class="payHead"><b>'+phEsc(s.title)+'</b><span>應付 <strong>'+
    s.total+"</strong> 水豚台幣</span></div>";
  if(s.items&&s.items.length){
    head+='<div class="payItems">'+s.items.map(function(it){
      return "<div><span>"+phEsc(it.name)+" x"+it.count+"</span><b>"+(it.price*it.count)+"</b></div>";
    }).join("")+"</div>";
  }
  var html=head;
  if(s.stage==="methods"){
    html+='<div class="paySec">選擇付款方式（遊戲內虛擬支付）</div>'+(s.note?'<div class="paySec" style="color:#b91c1c;font-weight:900">'+phEsc(s.note)+'</div>':"")+
     [["cash","現金","水豚台幣現金付款","現金餘額 "+wallet.coins],
      ["card","刷卡","水豚銀行信用卡 •••• 1010 · 感應/插卡 + PIN","可用額度 "+Math.max(0,phState.card.limit-phState.card.used)+" / "+phState.card.limit],
      ["mobile","Capy Pay","綁定信用卡/銀行帳號扣款 · 手機感應/掃QR + Face ID（不可儲值）","銀行餘額 "+phState.bank],
      ["capycash","Capycash","電子錢包餘額付款（只能在C-ELEVEN儲值）","Capycash餘額 "+phState.capycash],
      ["twqr","TWQR 掃碼","掃店家 TWQR 收款碼 · 綁定銀行/電子支付扣款","銀行餘額 "+phState.bank]
     ].filter(function(m){return s.methods.indexOf(m[0])>=0;}).map(function(m){
       var open=phMethodOpen(m[0]);
       var enough=open&&phPayBalance(m[0])>=s.total;
       var where=m[0]==="capycash"?"去 C-ELEVEN 商店申請開通":
         (m[0]==="card"?"去銀行分行櫃檯或手機申請信用卡":"開戶後用手機或去分行／郵局櫃檯申請綁定");
       return '<button class="payMethod'+(enough?"":" low")+'" data-pay="'+m[0]+'">'+
         "<b>"+m[1]+(open?"":"（尚未開通）")+"</b><span>"+
         (open?m[2]:"預設沒有這個電子支付，"+where)+"</span><em>"+
         (open?m[3]+(enough?"":" · 餘額不足"):where)+"</em></button>";
     }).join("")+
     '<button class="phBtn ghost wide" data-pay="cancel">取消付款</button>';
  }
  else if(s.stage==="cardTap"){
    html+='<div class="payStage"><div class="payReader"><span>讀卡機</span><i></i></div>'+
      '<div class="payCardAnim"><b>水豚銀行卡</b><span>•••• 1010</span></div>'+
      "<p>請將卡片靠近感應區，或插入讀卡機…</p></div>"+
      '<button class="phBtn wide" data-pay="cardInserted">感應 / 插卡</button>'+
      '<button class="phBtn ghost wide" data-pay="back">改用其他付款方式</button>';
  }
  else if(s.stage==="pin"){
    html+='<div class="payStage"><p>請輸入遊戲內PIN（任意4位數字）</p>'+
      '<div class="pinDots">'+"●".repeat(s.pin.length)+"○".repeat(4-s.pin.length)+"</div></div>"+
      '<div class="pinPad">'+[1,2,3,4,5,6,7,8,9,"清除",0,"⌫"].map(function(n){
        return '<button data-pin="'+n+'">'+n+"</button>";
      }).join("")+"</div>"+
      '<button class="phBtn ghost wide" data-pay="back">改用其他付款方式</button>';
  }
  else if(s.stage==="mobile"){
    var cells="";
    var seed=s.total*7+101;
    for(var i=0;i<121;i++){seed=(seed*31+17)%997;cells+='<i class="'+(seed%2?"on":"")+'"></i>';}
    html+='<div class="payStage"><div class="payQr" aria-label="付款QR Code">'+cells+"</div>"+
      "<p>拿手機靠近感應區，或掃描QR Code付款<br>金額 "+s.total+" 水豚台幣 · 銀行餘額 "+phState.bank+"</p></div>"+
      '<button class="phBtn wide" data-pay="mobileTap">手機感應 / 掃碼付款</button>'+
      '<button class="phBtn ghost wide" data-pay="back">改用其他付款方式</button>';
  }
  else if(s.stage==="face"){
    html+='<div class="payStage"><div class="faceId"><span class="faceScan"></span>'+
      '<b>Face ID</b></div><p>正在確認身分…看著手機</p></div>';
  }
  else if(s.stage==="processing"){
    html+='<div class="payStage"><div class="paySpin"></div><p>付款處理中，請勿移開'+
      (s.method==="card"?"卡片":"手機")+"…</p></div>";
  }
  else if(s.stage==="twqr"){
    var cells="";for(var i=0;i<81;i++)cells+='<i style="display:block;width:9px;height:9px;background:'+(((i*37+s.total)%3)?"#111":"#fff")+'"></i>';
    html+='<div class="payStage"><h3>TWQR 收款碼（'+(s.twqrKind||"電子版 POS 螢幕 · 金額自動帶入")+'）</h3>'
      +'<div style="display:grid;grid-template-columns:repeat(9,9px);gap:0;justify-content:center;border:8px solid #fff;outline:2px solid #111;width:max-content;margin:8px auto">'+cells+'</div>'
      +'<p>店家：'+phEsc(s.title)+'<br>金額 <b>'+s.total+' 水豚台幣</b><br>扣款來源：'+
      (phState.payBind?phEsc(phState.payBind.label):"水豚銀行帳號 •••• 2310")+'</p></div>'
      +'<button class="phBtn wide" data-pay="twqrConfirm">掃碼完成 · Face ID 確認付款</button>'
      +'<button class="phBtn ghost wide" data-pay="back">改用其他付款方式</button>';
  }
  else if(s.stage==="declined"){
    var bal=phPayBalance(s.method);
    html+='<div class="payStage declined"><div class="payBigIcon">!</div>'+
      "<h3>餘額不足，付款未完成</h3><p>"+phMethodName(s.method)+"餘額 "+bal+
      " 水豚台幣，還差 "+(s.total-bal)+" 幣。<br>可以去手機「工作」App接案賺錢，"+
      "或改用其他付款方式。</p></div>"+
      '<button class="phBtn wide" data-pay="goWork">去工作賺錢</button>'+
      '<button class="phBtn ghost wide" data-pay="back">改用其他付款方式</button>'+
      '<button class="phBtn ghost wide" data-pay="cancel">取消付款</button>';
  }
  else if(s.stage==="success"){
    html+='<div class="payStage success"><div class="payBigIcon ok">✓</div>'+
      "<h3>付款成功</h3><p>"+phMethodName(s.method)+" · "+s.total+" 水豚台幣<br>"+
      (s.method==="cash"?("現金餘額 "+wallet.coins):(s.method==="capycash"?("Capycash餘額 "+phState.capycash):(s.method==="card"?("信用卡已用 "+phState.card.used+" / 額度 "+phState.card.limit):("銀行餘額 "+phState.bank))))+
      "<br>電子收據 "+s.txnId+" 已存入手機錢包</p></div>"+
      '<button class="phBtn wide" data-pay="finish">完成</button>';
  }
  host.innerHTML=html;
}
function phPayProcess(){
  var s=phPayState;if(!s)return;
  s.stage="processing";phRenderPay();
  setTimeout(function(){
    if(!phPayState||phPayState!==s)return;
    if(phPayBalance(s.method)<s.total){
      s.stage="declined";phRenderPay();
      playTone(220,0.25,"sine",0.05,160);
      phNotify("付款失敗",s.title+" "+s.total+" 水豚台幣餘額不足，去工作App接案賺錢吧。","jobs");
      return;
    }
    if(s.method==="cash")wallet.coins-=s.total;
    else if(s.method==="capycash")phState.capycash-=s.total;
    else if(s.method==="card")phState.card.used+=s.total;
    else phState.bank-=s.total;
    var txn=phTxn(s.txnType||"purchase",s.title,-s.total,phMethodName(s.method));
    s.txnId=txn.id;s.done=true;
    /* settle side effects (e.g. clear a paid fine) as soon as the money
       moves, not on the finish tap, so closing/reloading on the success
       screen can never charge the same bill twice */
    if(s.onProcessed)s.onProcessed();
    s.stage="success";phRenderPay();
    phNotify("付款成功",s.title+" "+s.total+" 水豚台幣（"+phMethodName(s.method)+
      "），電子收據 "+txn.id+"。","wallet");
    playTone(1046,0.18,"sine",0.06,1568);
  },1100);
}
/* Police fine: phPayFine() pays the pending fine from the phone wallet
   / house panel; phPayFine(amount,label) first issues a new fine (police
   settlement, surrender) into pendingFine, then opens the payment sheet
   for the whole pending total. Cancelling keeps the fine pending in the
   wallet; it is cleared only when a payment actually goes through. */
function phPayFine(amount,label){
  var issued=Math.max(0,Math.round(+amount||0));
  if(issued>0){
    phState.pendingFine=(phState.pendingFine||0)+issued;phSave();
    phNotify("警察罰單",(label?label+" · ":"")+"罰單 "+issued+
      " 水豚台幣已列入待繳，可用現金、刷卡或行動支付繳納。","wallet");
  }
  var total=Math.max(0,Math.round(phState.pendingFine||0));
  if(total<=0){showToast("目前沒有待繳罰單");return;}
  phPay({title:"繳納警察罰單"+(label?" · "+label:""),total:total,txnType:"fine",
    note:"待繳罰單合計 "+total+" 水豚台幣。取消付款會保留待繳，之後可在手機錢包繳納。",
    onProcessed:function(){
      phState.pendingFine=Math.max(0,(phState.pendingFine||0)-total);
      phSave();updateWallet();
    },
    onPaid:function(){
      showToast("✅ 罰單繳納完成，謝謝配合",5200);
      if(phOpen)renderPhone();
    },
    onCancel:function(){
      showToast("罰單 "+total+" 水豚台幣已列入待繳，可在手機錢包繳納",5600);
    }});
}
window.__phPayFine=phPayFine;
/* ATM (1F 台北富邦銀行): balance / withdraw / deposit / transfer to the
   postal account. A normal ATM cannot open accounts — that is the branch
   counter, post-office counter, or a mobile digital account. */
function phOpenAtm(){
  phPayState={title:"ATM · 台北富邦銀行",total:0,stage:"atm",method:null,
    pin:"",done:false,onPaid:function(){},onCancel:function(){},onProcessed:null};
  closePhone();closePanels();
  document.getElementById("payPanel").classList.add("show");
  Object.keys(keys).forEach(function(k){keys[k]=false;});
  joyVec.x=0;joyVec.y=0;
  phRenderAtm("");
}
function phRenderAtm(msg){
  var host=document.getElementById("payBody");if(!host)return;
  var html='<div class="payHead"><b>ATM · 台北富邦銀行</b><span>現金 <strong>'+
    wallet.coins+'</strong> 水豚台幣</span></div>';
  if(!phState.accounts.bank){
    html+='<div class="payStage"><p>尚未開銀行帳號，ATM 不能申請帳號。<br>'+
      '開戶請去銀行分行櫃檯、郵局櫃檯，或用手機申請數位帳戶；'+
      '開戶後 ATM 才能查餘額、領現金、存現金和轉帳。</p></div>'+
      '<button class="phBtn wide" data-atm="gotoBank">前往分行櫃檯開戶</button>'+
      '<button class="phBtn ghost wide" data-atm="close">關閉</button>';
  }else{
    var amts=[100,500,1000,3000];
    function grid(prefix,cap){
      return '<div class="atmGrid">'+amts.map(function(a){
        return '<button data-atm="'+prefix+a+'"'+(a>cap?" disabled":"")+">"+a+"</button>";
      }).join("")+'</div>';
    }
    html+='<div class="paySec">銀行帳號 •••• 2310 · 餘額 '+phState.bank+
      ' 水豚台幣'+(phState.accounts.post
        ?" · 郵局帳號 •••• 3708 · 餘額 "+phState.post+" 水豚台幣"
        :" · 郵局帳號尚未開戶")+'</div>'+
      '<div class="paySec">提款（銀行 → 現金）</div>'+grid("w",phState.bank)+
      '<button class="phBtn ghost wide" data-atm="wall"'+
        (phState.bank>0?"":" disabled")+'>全部提領（'+phState.bank+'）</button>'+
      '<div class="paySec">存款（現金 → 銀行）</div>'+grid("d",wallet.coins)+
      '<button class="phBtn ghost wide" data-atm="dall"'+
        (wallet.coins>0?"":" disabled")+'>全部存入（'+wallet.coins+'）</button>'+
      '<div class="paySec">轉帳（銀行 → 郵局帳號）</div>'+
      (phState.accounts.post
        ?grid("t",phState.bank)+
          '<button class="phBtn ghost wide" data-atm="tall"'+
            (phState.bank>0?"":" disabled")+'>全部轉帳（'+phState.bank+'）</button>'
        :'<div class="payStage"><p>尚未開郵局帳號，不能轉帳。'+
          '去彰化／花壇郵局櫃檯，或用手機申請郵局數位帳戶。</p></div>')+
      '<button class="phBtn wide" data-atm="balance">查餘額</button>'+
      '<button class="phBtn ghost wide" data-atm="gotoBank">前往分行櫃檯（開戶／信用卡／貸款）</button>'+
      '<button class="phBtn ghost wide" data-atm="close">關閉</button>';
  }
  if(msg)html+='<div class="payMsg">'+phEsc(msg)+"</div>";
  host.innerHTML=html;
}
document.getElementById("payBody").addEventListener("click",function(e){
  var b=e.target.closest("[data-atm]");if(!b||!phPayState||phPayState.stage!=="atm")return;
  var act=b.dataset.atm;
  if(act==="close"){phClosePay(false);return;}
  if(act==="gotoBank"){phClosePay(false);phGotoArea("bank");return;}
  if(act==="balance"){
    phRenderAtm("銀行帳號 •••• 2310 餘額 "+phState.bank+" 水豚台幣，現金 "+wallet.coins+" 水豚台幣");
    playTone(880,0.12,"sine",0.05,1180);return;}
  var amt=0;
  if(act==="wall"||act==="tall")amt=phState.bank;
  else if(act==="dall")amt=wallet.coins;
  else amt=parseInt(act.slice(1),10);
  if(!(amt>0))return;
  if(act[0]==="w"){
    if(phState.bank<amt){phRenderAtm("銀行餘額不足，先去工作賺錢吧");return;}
    phState.bank-=amt;wallet.coins+=amt;
    phTxn("atm","ATM領現金",-amt,"銀行帳戶");
    phNotify("ATM領款","已領出 "+amt+" 水豚台幣現金，銀行餘額 "+phState.bank+"。","wallet");
    phRenderAtm("領出 "+amt+" 水豚台幣現金完成");
  }else if(act[0]==="t"){
    if(!phState.accounts.post){phRenderAtm("尚未開郵局帳號，不能轉帳");return;}
    if(phState.bank<amt){phRenderAtm("銀行餘額不足，不能轉帳");return;}
    phState.bank-=amt;phState.post+=amt;
    phTxn("transfer","ATM轉帳到郵局帳號",-amt,"銀行帳戶 → 郵局帳號 •••• 3708");
    phNotify("ATM轉帳","已轉帳 "+amt+" 水豚台幣到郵局帳號，銀行餘額 "+phState.bank+"，郵局餘額 "+phState.post+"。","wallet");
    phRenderAtm("轉帳 "+amt+" 水豚台幣到郵局帳號完成");
  }else{
    if(wallet.coins<amt){phRenderAtm("現金不足");return;}
    wallet.coins-=amt;phState.bank+=amt;
    phTxn("atm","ATM存現金",amt,"銀行帳戶");
    phNotify("ATM存款","已存入 "+amt+" 水豚台幣，銀行餘額 "+phState.bank+"。","wallet");
    phRenderAtm("存入 "+amt+" 水豚台幣完成");
  }
  playTone(1046,0.14,"sine",0.05,1568);
});
/* payment sheet actions: choose method -> tap/pin/face -> process */
document.getElementById("payBody").addEventListener("click",function(e){
  var s=phPayState;if(!s||s.stage==="atm")return;
  var pinBtn=e.target.closest("[data-pin]");
  if(pinBtn&&s.stage==="pin"){
    var v=pinBtn.dataset.pin;
    if(v==="清除")s.pin="";
    else if(v==="⌫")s.pin=s.pin.slice(0,-1);
    else if(s.pin.length<4)s.pin+=v;
    if(s.pin.length>=4){phPayProcess();return;}
    phRenderPay();return;
  }
  var b=e.target.closest("[data-pay]");if(!b)return;
  var act=b.dataset.pay;
  if(act==="cancel"){phClosePay(true);return;}
  if(act==="back"){s.stage="methods";s.pin="";phRenderPay();return;}
  if(act==="finish"){
    var done=s;phClosePay(false);
    if(done.done)done.onPaid();
    return;
  }
  if(act==="goWork"){phClosePay(true);openPhone("jobs");return;}
  if(act==="cardInserted"){s.stage="pin";s.pin="";phRenderPay();return;}
  if(act==="mobileTap"||act==="twqrConfirm"){
    s.stage="face";phRenderPay();
    setTimeout(function(){
      if(phPayState===s&&s.stage==="face")phPayProcess();
    },900);
    return;
  }
  if(["cash","card","mobile","capycash","twqr"].indexOf(act)>=0){
    if(!phMethodOpen(act)){
      showToast(act==="capycash"?"Capycash 尚未開通：去 C-ELEVEN 商店申請開通":
        (act==="card"?"信用卡尚未開通：去銀行分行櫃檯或手機申請信用卡":
        "電子支付尚未開通：開戶後用手機或去分行／郵局櫃檯申請綁定"),5600);
      return;
    }
    s.method=act;
    if(act==="card")s.stage="cardTap";
    else if(act==="mobile")s.stage="mobile";
    else if(act==="twqr")s.stage="twqr";
    else{phPayProcess();return;}
    phRenderPay();
  }
});

/* ---------- prompt / tracker / beacon integration ---------- */
var phOrigAdvPrompt=advPrompt;
advPrompt=function(){
  phOrigAdvPrompt();
  if(!started||elevating||phOpen||phPayState||phWorking)return;
  if(robbery&&(robbery.stage===1||robbery.stage===3))return;
  var st=phJobStep();
  if(st&&advAreaMatch(st.area)&&advNear(st.x,st.z,6.5)){
    advShowPrompt("工作 · "+phJob.def.title+"："+st.text,st.action,"phJob",st);
    return;
  }
  if(player.mode==="ground"&&Math.hypot(player.x-220,player.z+70)<10){
    advShowPrompt("星展銀行市府分行櫃檯（松智路1號）· 開戶／信用卡／貸款","在櫃檯辦理","phBank",null);
    return;
  }
  if(currentArea()==="mall1"&&Math.hypot(player.x-50.5,player.z-20)<5.5){
    advShowPrompt("ATM · 台北富邦銀行（查餘額／領錢／存款／轉帳，不能開戶）","使用ATM","phAtm",null);
    return;
  }
  if(player.mode==="parking"&&Math.hypot(player.x-11.5,player.z+36.5)<6){
    advShowPrompt("停車繳費機 · 停車費30水豚台幣","繳停車費","phParking",null);
    return;
  }
};
/* prompt button was bound to the original doPrompt; intercept in capture
   phase so adventure + phone actions work from the button too */
document.getElementById("promptBtn").addEventListener("click",function(e){
  if(promptAction==="phJob"){e.stopPropagation();phDoJobStep();}
  else if(promptAction==="phAtm"){e.stopPropagation();phOpenAtm();}
  else if(promptAction==="phBank"){e.stopPropagation();openBankPanel();}
  else if(promptAction==="phParking"){
    e.stopPropagation();
    phPay({title:"停車費",total:30,
      onPaid:function(){showToast("停車費繳納完成，謝謝光臨",4200);},
      onCancel:function(){showToast("已取消繳停車費",3600);}});
  }
  else if(promptAction==="advTalk"&&promptItem){e.stopPropagation();advOpenTalk(promptItem);}
  else if(promptAction==="advOrange"&&promptItem){e.stopPropagation();advCollectOrange(promptItem);}
  else if(promptAction==="advHide"&&promptItem){e.stopPropagation();advStartHide(promptItem);}
},true);
var phOrigDoPrompt=doPrompt;
doPrompt=function(){
  if(promptAction==="phJob"){phDoJobStep();return;}
  if(promptAction==="phAtm"){phOpenAtm();return;}
  if(promptAction==="phBank"){openBankPanel();return;}
  if(promptAction==="phParking"){
    phPay({title:"停車費",total:30,
      onPaid:function(){showToast("停車費繳納完成，謝謝光臨",4200);},
      onCancel:function(){showToast("已取消繳停車費",3600);}});
    return;
  }
  phOrigDoPrompt();
};
/* tracker click opens the phone jobs app while working */
document.getElementById("questTracker").addEventListener("click",function(e){
  if(phJob){e.stopPropagation();openPhone("jobs");}
},true);
/* keyboard: P toggles phone; movement keys don't drive while phone/pay open */
window.addEventListener("keydown",function(e){
  var t=e.target;
  if(t&&t.closest&&t.closest("input,textarea,select"))return;
  if(e.code==="KeyP"&&!phPayState){
    e.preventDefault();e.stopPropagation();
    if(phOpen)closePhone();else openPhone("home");
    return;
  }
  if((phOpen||phPayState)&&
     ["KeyW","KeyA","KeyS","KeyD","Space","KeyE","KeyQ","KeyF","Enter"].indexOf(e.code)>=0){
    e.preventDefault();e.stopPropagation();keys[e.code]=false;
    return;
  }
  if(e.code==="Escape"){
    if(phPayState&&phPayState.stage!=="processing"&&phPayState.stage!=="success"){
      e.stopPropagation();phClosePay(true);
    }else if(phOpen){e.stopPropagation();closePhone();}
  }
},true);
/* per-frame: job timer, work progress, tracker/beacon/minimap override */
var phOrigUpdateAdventure=updateAdventure;
var phMapTick=0,phBattTick=0;
updateAdventure=function(dt){
  phOrigUpdateAdventure(dt);
  /* battery */
  phBattTick+=dt;
  if(phBattTick>30){
    phBattTick=0;
    phState.battery=Math.max(3,phState.battery-(phOpen?0.6:0.1));
    if(phOpen)phStatus();
    if(phState.battery<=15&&phState.battery>14)
      phNotify("手機電量低","電量剩 "+Math.round(phState.battery)+"%，到手機「設定」充電。","settings");
  }
  /* work progress */
  if(phWorking){
    if(Math.hypot(player.x-phWorking.x,player.z-phWorking.z)>3.2){
      phWorking=null;
      document.getElementById("workWrap").classList.remove("show");
      showToast("離開工作地點太遠，這一步還沒完成，回去再按一次",4200);
    }else{
      phWorking.t+=dt;
      document.getElementById("workFill").style.width=
        Math.min(100,phWorking.t/phWorking.dur*100)+"%";
      if(phWorking.t>=phWorking.dur){
        phWorking=null;
        document.getElementById("workWrap").classList.remove("show");
        phFinishJobStep();
      }
    }
  }
  /* job timer */
  if(phJob&&started&&!elevating){
    var left=phJob.deadline-(Date.now()-phJob.startedAt)/1000;
    if(left<=0){
      var title=phJob.def.title;phJob=null;phWorking=null;
      document.getElementById("workWrap").classList.remove("show");
      advRenderTracker();
      showToast("工作「"+title+"」逾時了，不扣錢，可以重新接案",5200);
      phNotify("工作逾時",title+" 逾時未完成，不扣錢，重新接案即可。","jobs");
      playTone(330,0.3,"sine",0.06,220);
    }
  }
  /* tracker + beacon point at the job while working */
  var st=phJobStep();
  if(phJob&&st&&started){
    document.getElementById("qtTitle").textContent="工作 · "+phJob.def.title;
    document.getElementById("qtStep").textContent=
      "步驟 "+(phJob.step+1)+"/"+phJob.def.steps.length+"："+st.text;
    var left2=Math.max(0,Math.ceil(phJob.deadline-(Date.now()-phJob.startedAt)/1000));
    document.getElementById("qtTimer").textContent=
      "剩 "+Math.floor(left2/60)+":"+("0"+(left2%60)).slice(-2);
    document.getElementById("qtStamps").textContent="報酬 "+phJob.def.reward+" 水豚台幣";
    var distEl=document.getElementById("qtDist");
    var arrowEl=document.getElementById("qtArrow");
    if(advAreaMatch(st.area)){
      var d=Math.hypot(player.x-st.x,player.z-st.z);
      distEl.textContent=st.label+" · "+Math.round(d)+"m";
      var want=Math.atan2(-(st.x-player.x),-(st.z-player.z));
      var diff=((want-player.yaw+Math.PI*3)%(Math.PI*2))-Math.PI;
      arrowEl.style.opacity="1";
      arrowEl.style.transform="rotate("+Math.round(diff*180/Math.PI-90)+"deg)";
      advBeacon.visible=true;
      advBeacon.position.set(st.x,player.groundY,st.z);
      var pulse=1+Math.sin(perfTime*3.4)*0.14;
      advBeaconRing.scale.set(pulse,pulse,1);
      advBeaconMat.opacity=0.3+0.1*Math.sin(perfTime*3.4);
      advRing.visible=d<9;
      if(d<9)advRing.position.set(st.x,player.groundY+0.22,st.z);
    }else{
      distEl.textContent="前往："+st.label;
      arrowEl.style.opacity="0.25";
    }
    /* job marker on the minimap (redrawn over the quest marker) */
    phMapTick+=dt;
    if(phMapTick>0.1){
      phMapTick=0;
      if(advAreaMatch(st.area)){
        var cv=document.getElementById("miniMap");
        if(cv){
          var g=cv.getContext("2d"),W=cv.width,H=cv.height,bounds;
          if(player.mode==="mrt")bounds={x0:-64,x1:64,z0:124,z1:158};
          else if(player.mode==="obs"||player.mode==="deck"||player.mode==="damper")
            bounds={x0:-30,x1:30,z0:-30,z1:30};
          else if(player.mode==="dyn"||player.mode==="parking")
            bounds={x0:-player.bounds.x-4,x1:player.bounds.x+4,
              z0:-player.bounds.z-4,z1:player.bounds.z+4};
          else bounds={x0:-195,x1:195,z0:-195,z1:195};
          var px=(st.x-bounds.x0)/(bounds.x1-bounds.x0)*W;
          var pz=(st.z-bounds.z0)/(bounds.z1-bounds.z0)*H;
          g.fillStyle="#ff9a3c";g.beginPath();
          g.arc(px,pz,5.5+Math.sin(perfTime*5)*1.2,0,TAU);g.fill();
          g.strokeStyle="#fff";g.lineWidth=1.6;g.stroke();
          g.fillStyle="#fff";g.font="800 9px sans-serif";g.fillText("工",px-4,pz+3);
        }
      }
    }
  }
  if(phOpen||phPayState)promptEl.classList.remove("show");
};
updateWallet();phBadge();phStatus();
window.__ph={openPhone:openPhone,closePhone:closePhone,acceptJob:phAcceptJob,
  state:phState,jobs:PH_JOBS,pay:phPay,payFine:phPayFine,openAtm:phOpenAtm,
  getJob:function(){return phJob;}};


/* ================= init ================= */
setTime(realTimeIdx(),true); /* sky synced to real Taipei time */
setInterval(function(){
  if(timeManual)return;
  var idx=realTimeIdx();
  if(idx!==timeIdx)setTime(idx);
},60000);
applyQuality();             /* smooth by default */
var pendingSoftwareToast=isSoftwareGL;
if(isSoftwareGL)perfToastShown=true;
player.groundY=0;player.y=0;
camera.position.set(player.x,1.68,player.z);
camera.rotation.set(player.pitch,player.yaw,0);
refreshSpotButtons();
var loopStarted=false;
function startLoop(){
  if(loopStarted)return;loopStarted=true;
  lastNow=performance.now();
  requestAnimationFrame(frame);
}
if(document.readyState==="complete")setTimeout(startLoop,30);
else{
  window.addEventListener("load",function(){setTimeout(startLoop,30);});
  setTimeout(startLoop,2500);
}

/* ================= contribute data (device draft + export) =================
   Storage design for the future fullstack version (RAM-light):
   - One JSON object per contribution, fixed fields:
     id, place_id, area_id, level_id, unit_id, floor, type, name, position,
     products_or_services, source_url, notes, contributor, status,
     created_at. place_id ("taipei101" today) lets future places (other
     buildings, malls, MRT stations, streets, districts) reuse the same
     format; area_id/level_id/unit_id pinpoint the unit inside a place,
     while floor keeps the human display text ("14F", "B1").
   - Scenes load per area/floor on entry and unload on exit, and place /
     unit catalogues live in small per-place JSON files, so adding places
     never loads everything into RAM at once.
   - Server side: append-only JSON Lines file (one JSON per line) or one
     small .json file per record; never load all records into memory.
   - Reads are paged/streamed (only the current page); export assembles a
     JSON array on demand. No images/attachments, no personal data,
     field lengths capped, status starts "pending" until reviewed.
   - This static build keeps drafts in-session only + copy/download JSON;
     it does NOT share or upload anything. */
/* Place registry: city -> district -> place. Only taipei101 is built in
   this version; taipei-main-station is reserved (not built yet, and the
   MRT ride still shows 敬請期待). Future places load per area/level on
   entry and unload on exit; outdoor city areas will stream in chunks
   (nearby roads/buildings detailed, far ones low-detail) so RAM stays
   bounded. Player state reserves walk/drive modes for a possible future
   driving expansion; this version is walking only. */
/* Geo hierarchy reserved for expansion (only taipei101 built now):
   country_id -> region_id/county_id -> city_id -> district_id/township_id
   -> place_id -> area_id -> level_id -> unit_id. Future countries,
   counties, cities and townships register here and stream in per
   country/city/area chunk; only nearby content is ever loaded. */
var GEO={
  "tw":{name:"台灣",regions:{"taipei-city":{name:"台北市",cities:{
    "taipei":{name:"台北市",districts:{"xinyi":"信義區","zhongzheng":"中正區"}}}}}}
};
var PLACES={
  "taipei101":{country_id:"tw",region_id:"taipei-city",city_id:"taipei",district_id:"xinyi",name:"台北101",
    areas:["mall","office-tower","observatory","mrt-station","plaza"]},
  "taipei-main-station":{country_id:"tw",region_id:"taipei-city",city_id:"taipei",district_id:"zhongzheng",name:"台北車站",
    built:false,
    areas:["main-hall","ticketing","waiting-area","platforms",
      "mrt-transfer","underground-mall","exits","shops","restaurants",
      "restrooms","lockers","service-desk"]}
};
var contribDrafts=[];
function contribId(){
  return "c"+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
}
function cap(v,n){return v.trim().slice(0,n);}
function contribJSON(){return JSON.stringify(contribDrafts,null,2);}
function renderContribList(){
  var el=document.getElementById("contribList");
  if(!contribDrafts.length){el.innerHTML="";return;}
  el.textContent="";
  var head=document.createElement("b");head.textContent="我這次送出的貢獻（待審核）";el.appendChild(head);
  contribDrafts.forEach(function(d){
    var div=document.createElement("div");div.className="draft";
    div.textContent=d.floor+" · "+d.name+(d.position?"（"+d.position+"）":"")+" · status: pending";
    el.appendChild(div);
  });
}
function openContrib(){
  var floorEl=document.getElementById("cbFloor");
  if(!floorEl.value){
    if(currentFloorId)
      floorEl.value=(currentFloorId==="B1"?"B1":currentFloorId+"F");
    else if(player.mode==="obs")floorEl.value="89F";
    else if(player.mode==="mall")floorEl.value=(player.level===1?"2F":"1F");
  }
  document.getElementById("contribPanel").classList.add("show");
  renderContribList();
  if(window.__contribBridge&&window.__contribBridge.refresh)window.__contribBridge.refresh();
}
document.getElementById("contribOpenBtn").addEventListener("click",openContrib);
document.getElementById("cbClose").addEventListener("click",function(){
  document.getElementById("contribPanel").classList.remove("show");
});
document.getElementById("cbSave").addEventListener("click",function(){
  var name=document.getElementById("cbName").value.trim();
  if(!name){showToast("請先填名稱，再送出貢獻");return;}
  var floorText=cap(document.getElementById("cbFloor").value,12);
  var typeVal=document.getElementById("cbType").value;
  contribDrafts.push({
    id:contribId(),
    place_id:"taipei101",
    area_id:typeVal==="office"?"office-tower":"mall",
    level_id:floorText.toLowerCase().replace(/f$/,""),
    unit_id:"",
    floor:floorText,
    type:typeVal,
    name:cap(name,60),
    position:cap(document.getElementById("cbPosition").value,80),
    products_or_services:cap(document.getElementById("cbProducts").value,120),
    source_url:cap(document.getElementById("cbSource").value,300),
    notes:cap(document.getElementById("cbNotes").value,300),
    contributor:cap(document.getElementById("cbContributor").value,30),
    status:"pending",
    created_at:new Date().toISOString()
  });
  renderContribList();
  var _rec=contribDrafts[contribDrafts.length-1];
  if(window.__contribBridge&&window.__contribBridge.submit){
    showToast("正在送出貢獻到伺服器…");
    window.__contribBridge.submit(_rec).then(function(r){
      showToast(r&&r.ok?"已送出並儲存（待審核）· 核准後才會換上真實名稱":("送出失敗："+((r&&r.error)||"請稍後再試")+"（草稿還在，可複製 JSON）"));
      if(window.__contribBridge.refresh)window.__contribBridge.refresh();
    },function(){showToast("送出失敗，草稿還在，可複製 JSON 保存");});
  }else showToast("已存成貢獻草稿（待審核）");
});
document.getElementById("cbCopy").addEventListener("click",function(){
  if(!contribDrafts.length){showToast("還沒有草稿，先填一份存起來");return;}
  var text=contribJSON();
  function done(){showToast("貢獻 JSON 已複製");}
  if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(text).then(done,function(){showToast("複製失敗，請用下載 JSON");});
  }else showToast("這個瀏覽器不能直接複製，請用下載 JSON");
});
document.getElementById("cbDownload").addEventListener("click",function(){
  if(!contribDrafts.length){showToast("還沒有草稿，先填一份存起來");return;}
  var blob=new Blob([contribJSON()],{type:"application/json"});
  var a=document.createElement("a");
  a.href=URL.createObjectURL(blob);
  a.download="taipei101-contributions.json";
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(function(){URL.revokeObjectURL(a.href);},4000);
  showToast("已下載貢獻 JSON");
});

/* ================= multiplayer peer rendering =================
   The room runs on the host's device; the shell (React) owns WebRTC
   and hands peer states here. Peers render as human models with name
   labels, only while they are in the same area/floor as the player. */
/* ===== capybara companion =====
   Only the owner/admin account can summon it. Once summoned, anyone
   (including other multiplayer players) can take/hold it, feed it an
   orange, let it soak, and take photos with it. State syncs through
   the multiplayer localState so a taken capybara follows its holder. */
var capy={active:false,mine:false,holder:null,mode:"follow",
  x:0,z:0,yaw:0,area:"",soakUntil:0,orangeUntil:0,happiness:0,g:null,parts:null};
function capyIsOwner(){
  return !!(window.__accountState&&window.__accountState.role==="admin");
}
function capyBuild(){
  if(capy.g)return;
  var g=new THREE.Group();
  var fur=new THREE.MeshStandardMaterial({color:0x8a6844,roughness:0.95});
  var dark=new THREE.MeshStandardMaterial({color:0x6b4e30,roughness:0.95});
  var body=new THREE.Mesh(new THREE.SphereGeometry(0.55,20,16),fur);
  body.scale.set(1.25,0.82,0.9);body.position.y=0.52;body.castShadow=true;g.add(body);
  var head=new THREE.Mesh(new THREE.SphereGeometry(0.34,18,14),fur);
  head.scale.set(1.15,0.9,0.9);head.position.set(0.62,0.68,0);head.castShadow=true;g.add(head);
  var snout=new THREE.Mesh(new THREE.BoxGeometry(0.34,0.3,0.42),dark);
  snout.position.set(0.95,0.58,0);g.add(snout);
  [-0.16,0.16].forEach(function(z){
    var ear=new THREE.Mesh(new THREE.SphereGeometry(0.09,10,8),dark);
    ear.position.set(0.48,0.98,z);g.add(ear);
    var eye=new THREE.Mesh(new THREE.SphereGeometry(0.045,8,8),
      new THREE.MeshStandardMaterial({color:0x1a120a,roughness:0.4}));
    eye.position.set(0.82,0.78,z*1.55);g.add(eye);
  });
  var legs=[];
  [[0.38,0.28],[0.38,-0.28],[-0.42,0.28],[-0.42,-0.28]].forEach(function(p){
    var leg=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.1,0.42,10),dark);
    leg.position.set(p[0],0.21,p[1]);leg.castShadow=true;g.add(leg);legs.push(leg);
  });
  var orange=new THREE.Mesh(new THREE.SphereGeometry(0.13,14,12),
    new THREE.MeshStandardMaterial({color:0xf59e0b,roughness:0.6}));
  orange.position.set(0.58,1.08,0);orange.visible=false;g.add(orange);
  var towel=new THREE.Mesh(new THREE.BoxGeometry(0.34,0.07,0.34),
    new THREE.MeshStandardMaterial({color:0xffffff,roughness:0.9}));
  towel.position.set(0.58,1.05,0);towel.visible=false;g.add(towel);
  g.visible=false;scene.add(g);
  capy.g=g;capy.parts={legs:legs,orange:orange,towel:towel,body:body,head:head};
}
function capySummon(){
  if(!capyIsOwner()){
    showToast("水豚只有擁有者（管理員帳號）可以召喚",6200);return;}
  capyBuild();
  capy.active=true;capy.mine=true;capy.holder="me";capy.mode="follow";
  capy.x=player.x+1.6;capy.z=player.z+1.2;capy.area=advArea();
  capy.g.visible=true;
  showToast("🦫 水豚來了！會跟著你，別人也可以抱走餵食",6200);
  playTone(784,0.18,"sine",0.06,1175);
  if(phOpen)renderPhone();
}
function capyDismiss(){
  if(!capyIsOwner()){showToast("只有擁有者可以收回水豚",5600);return;}
  capy.active=false;capy.holder=null;
  if(capy.g)capy.g.visible=false;
  showToast("水豚回去休息了",5200);
  if(phOpen)renderPhone();
}
function capyNear(){
  return capy.active&&capy.area===advArea()&&
    Math.hypot(player.x-capy.x,player.z-capy.z)<7;
}
function capyTake(){
  if(!capy.active)return;
  if(capy.holder==="me"&&capy.mode==="held"){
    capy.mode="follow";showToast("把水豚放下來，它會跟著你走",5600);
  }else{
    if(!capyNear()){showToast("走近水豚才能抱走牠",5600);return;}
    capy.holder="me";capy.mode="held";
    showToast("🦫 抱起水豚了！牠很乖",5600);
  }
  playTone(880,0.14,"sine",0.05,1175);
  if(phOpen)renderPhone();
}
function capyFeed(){
  if(!capy.active)return;
  if(!capyNear()&&capy.holder!=="me"){showToast("走近水豚才能餵牠",5600);return;}
  var idx=-1;
  inventory.forEach(function(it,i){if(it.name.indexOf("橘子")>=0&&it.count>0)idx=i;});
  if(idx<0){showToast("道具欄沒有橘子，先去買或找隱藏橘子",6200);return;}
  inventory[idx].count--;
  if(inventory[idx].count<=0)inventory.splice(idx,1);
  capy.orangeUntil=Date.now()+30000;capy.happiness++;
  renderHotbar();
  showToast("🍊 水豚吃橘子，頭上頂著橘子，開心值 "+capy.happiness,6200);
  playTone(1046,0.16,"sine",0.05,1568);
  if(phOpen)renderPhone();
}
function capySoak(){
  if(!capy.active)return;
  if(!capyNear()&&capy.holder!=="me"){showToast("走近水豚才能帶牠泡湯",5600);return;}
  capy.mode="soak";capy.soakUntil=Date.now()+20000;capy.happiness++;
  showToast("♨️ 水豚泡湯中，頭上放毛巾，舒服到瞇眼睛（20秒）",6200);
  playTone(659,0.2,"sine",0.05,988);
  if(phOpen)renderPhone();
}
function capyPhoto(){
  if(!capy.active)return;
  capy.happiness++;
  closePhone();
  if(!document.body.classList.contains("photo"))togglePhoto();
  showToast("📸 跟水豚合照！牠看鏡頭了",6200);
}
function capyUpdate(dt,t){
  if(!capy.active||!capy.g)return;
  var area=advArea();
  if(capy.holder==="me"&&capy.area!==area){
    capy.area=area;capy.x=player.x+1.6;capy.z=player.z+1.2;
  }
  var visible=capy.area===area;
  capy.g.visible=visible;
  if(!visible)return;
  var tx=capy.x,tz=capy.z,ty=player.groundY||0,moving=false;
  if(capy.holder==="me"&&capy.mode==="follow"){
    var back=2.2;
    tx=player.x-Math.sin(player.yaw)*back+0.8;
    tz=player.z-Math.cos(player.yaw)*back;
    if(Math.hypot(tx-capy.x,tz-capy.z)>14){capy.x=tx;capy.z=tz;}
  }else if(capy.holder==="me"&&capy.mode==="held"){
    tx=player.x+Math.sin(player.yaw)*0.85;
    tz=player.z+Math.cos(player.yaw)*0.85;
    ty=(player.groundY||0)+0.95;
  }else if(capy.mode==="soak"&&Date.now()>capy.soakUntil){
    capy.mode=capy.holder==="me"?"follow":"follow";
    showToast("水豚泡完湯了，抖抖水跟上來",5600);
  }
  var dx=tx-capy.x,dz=tz-capy.z,dist=Math.hypot(dx,dz);
  if(dist>0.05){
    var step=Math.min(dist,dt*(capy.mode==="held"?14:5.2));
    capy.x+=dx/dist*step;capy.z+=dz/dist*step;moving=dist>0.4;
    capy.yaw=Math.atan2(dx,dz)-Math.PI/2;
  }
  var bob=moving?Math.abs(Math.sin(t*9))*0.06:Math.sin(t*2)*0.015;
  capy.g.position.set(capy.x,ty+bob-(capy.mode==="soak"?0.22:0),capy.z);
  capy.g.rotation.y=capy.yaw;
  capy.parts.legs.forEach(function(leg,i){
    leg.rotation.x=moving?Math.sin(t*9+(i%2)*Math.PI)*0.55:0;});
  capy.parts.orange.visible=Date.now()<capy.orangeUntil;
  capy.parts.towel.visible=capy.mode==="soak";
}
var mpPeers={}; /* id -> {p,tx,tz,tyaw,area,act,seen} */
var mpLastLocal={x:0,z:0,t:0};
function mpAreaKey(){return advArea();}
window.__mpBridge={
  localState:function(id,name){
    var now=performance.now();
    var dt=Math.max(0.05,(now-mpLastLocal.t)/1000);
    var speed=Math.hypot(player.x-mpLastLocal.x,player.z-mpLastLocal.z)/dt;
    mpLastLocal={x:player.x,z:player.z,t:now};
    return {id:id,name:name,x:player.x,z:player.z,groundY:player.groundY,
      yaw:player.yaw,area:mpAreaKey(),floor:currentFloorId,mode:player.mode,
      capy:capy.active?{active:true,x:capy.x,z:capy.z,yaw:capy.yaw,
        area:capy.area,mode:capy.mode,holderMe:capy.holder==="me",
        orange:Date.now()<capy.orangeUntil}:null,
      act:sitting?"sit":(document.body.classList.contains("photo")?"photo"
        :(speed>4.5?"run":(speed>0.4?"walk":"idle")))};
  },
  setPeers:function(list){
    var seen={};
    (list||[]).forEach(function(s){
      if(!s||!s.id)return;
      seen[s.id]=1;
      var rec=mpPeers[s.id];
      if(!rec){
        var seed=0;String(s.id).split("").forEach(function(c){
          seed=(seed*31+c.charCodeAt(0))%997;});
        var p=makeHuman({seed:seed,role:"player",label:String(s.name||"玩家").slice(0,12),
          backpack:1});
        p.g.visible=false;scene.add(p.g);
        rec=mpPeers[s.id]={p:p,tx:s.x,tz:s.z,tyaw:s.yaw||0,area:s.area,
          act:s.act||"idle",groundY:s.groundY||0,seen:Date.now()};
        p.g.position.set(s.x,s.groundY||0,s.z);
      }
      rec.tx=s.x;rec.tz=s.z;rec.tyaw=s.yaw||0;rec.area=s.area;
      rec.act=s.act||"idle";rec.groundY=s.groundY||0;rec.seen=Date.now();
      if(s.capy&&s.capy.active&&capy.holder!=="me"){
        capyBuild();
        if(!capy.active)showToast("🦫 有人召喚了水豚，可以抱走餵食喔",6200);
        capy.active=true;capy.holder="peer";capy.mode=s.capy.mode||"follow";
        capy.x=s.capy.x;capy.z=s.capy.z;capy.yaw=s.capy.yaw||0;
        capy.area=s.capy.area;
        if(s.capy.orange)capy.orangeUntil=Date.now()+5000;
      }
    });
    Object.keys(mpPeers).forEach(function(id){
      if(!seen[id]){mpPeers[id].p.g.visible=false;delete mpPeers[id];}
    });
  },
  clear:function(){
    Object.keys(mpPeers).forEach(function(id){
      mpPeers[id].p.g.visible=false;delete mpPeers[id];});
  }
};
function mpUpdate(dt,t){
  var area=mpAreaKey();
  Object.keys(mpPeers).forEach(function(id){
    var rec=mpPeers[id];
    var visible=rec.area===area&&Date.now()-rec.seen<6000;
    rec.p.g.visible=visible;
    if(!visible)return;
    var k=Math.min(1,dt*10);
    rec.p.g.position.x+=(rec.tx-rec.p.g.position.x)*k;
    rec.p.g.position.z+=(rec.tz-rec.p.g.position.z)*k;
    rec.p.g.position.y=rec.groundY;
    var targetRot=rec.tyaw+Math.PI/2;
    var diff=((targetRot-rec.p.g.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI;
    rec.p.g.rotation.y+=diff*k;
    animateHuman(rec.p,rec.act,t,dt);
    if(rec.p.g.userData.label)
      rec.p.g.userData.label.rotation.y=-rec.p.g.rotation.y+player.yaw+Math.PI;
  });
}

/* ================= account progress bridge =================
   The React shell owns login/session; the game only exposes a
   snapshot/apply pair so account progress (cash/bank, inventory,
   stamps/achievements, job record + rating, transactions, floor /
   position) can be saved to and restored from the server. */
window.__progressBridge={
  snapshot:function(){
    return {
      v:1,savedAt:Date.now(),
      cash:wallet.coins,satiety:wallet.satiety,bladder:wallet.bladder||0,
      inventory:inventory.map(function(it){
        return {name:it.name,kind:it.kind,count:it.count,
          price:it.price||0,shop:it.shop||"",floor:it.floor||""};
      }),
      adv:{stamps:advState.stamps,badges:advState.badges,
        visited:advState.visited,foods:advState.foods,
        orangesGot:advState.orangesGot,stats:advState.stats},
      phone:{bank:phState.bank,post:phState.post,accounts:phState.accounts,txns:phState.txns.slice(0,60),
        msgs:phState.msgs.slice(0,40),unread:phState.unread,
        seq:phState.seq,pendingFine:phState.pendingFine,jobs:phState.jobs,capycash:phState.capycash,debt:phState.debt,grant10k:phState.grant10k,payBind:phState.payBind,houses:phState.houses,furnitureStorage:phState.furnitureStorage,trespass:phState.trespass,deliveries:phState.deliveries,bookmarks:phState.bookmarks,vehicles:phState.vehicles,cctv:phState.cctv,docs:phState.docs,installedApps:phState.installedApps,creditScore:phState.creditScore,loans:phState.loans,card:phState.card},
      pos:{mode:player.mode,placeId:player.placeId||null,floor:currentFloorId,level:player.level||0,
        x:player.x,z:player.z,yaw:player.yaw,pitch:player.pitch}
    };
  },
  hasGuestProgress:function(){
    var p=this.snapshot();
    return p.cash!==300||p.phone.bank!==0||p.phone.post!==0||
      p.phone.grant10k||p.phone.txns.length>0||
      p.phone.jobs.done>0||Object.keys(p.adv.stamps).length>0||
      Object.keys(p.adv.badges).length>0||p.inventory.length>2;
  },
  apply:function(p){
    if(!p||typeof p!=="object")return false;
    if(typeof p.cash==="number")wallet.coins=p.cash;
    if(typeof p.satiety==="number")wallet.satiety=p.satiety;
    if(typeof p.bladder==="number")wallet.bladder=Math.max(0,Math.min(100,p.bladder));
    if(Array.isArray(p.inventory)&&p.inventory.length){
      inventory=p.inventory.filter(function(it){
        return it&&typeof it.name==="string";
      }).slice(0,32).map(function(it){
        return {name:String(it.name).slice(0,40),
          kind:String(it.kind||"item").slice(0,20),
          count:Math.max(1,Math.min(999,Number(it.count)||1)),
          price:Number(it.price)||0,shop:String(it.shop||""),
          floor:String(it.floor||"")};
      });
      if(!inventory.some(function(it){return it.kind==="phone";})){
        inventory.unshift({name:"手機",kind:"phone",count:1});
      }
    }
    if(p.adv){
      advState.stamps=p.adv.stamps||{};advState.badges=p.adv.badges||{};
      advState.visited=p.adv.visited||{};advState.foods=p.adv.foods||{};
      advState.orangesGot=p.adv.orangesGot||{};
      if(p.adv.stats)advState.stats=p.adv.stats;
      advSave();advRenderTracker();
    }
    if(p.phone){
      if(typeof p.phone.bank==="number")phState.bank=p.phone.bank;
      phState.txns=Array.isArray(p.phone.txns)?p.phone.txns.slice(0,60):[];
      if(Array.isArray(p.phone.msgs)&&p.phone.msgs.length){
        phState.msgs=p.phone.msgs.slice(0,40);
      }
      phState.unread=p.phone.unread||0;phState.seq=p.phone.seq||1;
      phState.pendingFine=p.phone.pendingFine||0;
      if(p.phone.jobs)phState.jobs=p.phone.jobs;
      phState.capycash=p.phone.capycash||0;
      phState.debt=Math.max(0,p.phone.debt||0);
      if(typeof p.phone.post==="number")phState.post=p.phone.post;
      if(p.phone.accounts){
        ["bank","post","card","capypay","capycash","twqr"].forEach(function(k){
          phState.accounts[k]=!!p.phone.accounts[k];});
      }else{
        /* legacy account save: bank/postal accounts already existed */
        phState.accounts.bank=true;phState.accounts.post=true;
        if(p.phone.payBind||p.phone.capycash>0){
          phState.accounts.card=true;phState.accounts.capypay=true;
          phState.accounts.twqr=true;phState.accounts.capycash=true;
        }
      }
      /* judge the grant by the incoming save's own evidence only:
         already claimed -> never paid again; unclaimed -> the player
         opens an account (if needed) and claims via phone/post office */
      phState.grant10k=phGrantEvidence(phState.txns,p.phone.grant10k);
      phState.payBind=p.phone.payBind||null;
      phState.houses=p.phone.houses||{};
      phState.furnitureStorage=p.phone.furnitureStorage||[];
      phState.trespass=p.phone.trespass||0;
      phState.deliveries=p.phone.deliveries||[];
      phState.bookmarks=p.phone.bookmarks||[];
      if(typeof p.phone.creditScore==="number")phState.creditScore=p.phone.creditScore;
      if(Array.isArray(p.phone.loans))phState.loans=p.phone.loans;
      if(p.phone.card)phState.card=Object.assign(phState.card,p.phone.card);
      if(p.phone.vehicles)phState.vehicles=p.phone.vehicles;
      if(p.phone.cctv)phState.cctv=p.phone.cctv;
      if(Array.isArray(p.phone.docs))phState.docs=p.phone.docs;
      if(Array.isArray(p.phone.installedApps))phState.installedApps=p.phone.installedApps;
      phRenameCurrency();
      phSave();phBadge();
    }
    if(p.pos&&typeof p.pos.x==="number"&&typeof p.pos.z==="number"){
      try{
        if(p.pos.mode==="place"&&p.pos.placeId&&typeof enterPlace==="function"){
          enterPlace(String(p.pos.placeId));
          var px=p.pos.x,pz=p.pos.z,pyaw=p.pos.yaw;
          setTimeout(function(){
            player.x=px;player.z=pz;
            if(typeof pyaw==="number")player.yaw=pyaw;
            player.groundY=placeGroundY();player.y=player.groundY;
          },700);
        }else if(p.pos.floor&&p.pos.floor!==currentFloorId){
          enterFloor(String(p.pos.floor));
        }else if(p.pos.mode==="mrt"&&player.mode!=="mrt"){
          enterMrt();
        }else if(!p.pos.floor&&player.mode!=="ground"){
          clearDynamic();currentFloorId=null;player.mode="ground";
        }
        player.x=p.pos.x;player.z=p.pos.z;
        if(typeof p.pos.yaw==="number")player.yaw=p.pos.yaw;
        if(typeof p.pos.pitch==="number")player.pitch=p.pos.pitch;
        if(typeof p.pos.level==="number")player.level=p.pos.level;
      }catch(e){}
    }
    updateWallet();renderHotbar();
    if(phOpen)renderPhone();
    return true;
  }
};
/* ===== autosave + crash/reload recovery =====
   iOS may reload the webview under memory pressure mid-game. Save the
   full progress snapshot (position/floor/place, cash/bank, inventory,
   satiety, stamps, phone) every 5s and on pagehide; on load, restore
   it and drop the player back where they were instead of the start. */
(function(){
  var KEY="taipei101-autosave-v1",lastJson="";
  function save(){
    if(typeof started==="undefined"||!started)return;
    try{if(sessionStorage.getItem("taipei101-owner-resetting"))return;}catch(e){}
    try{
      var snap=window.__progressBridge.snapshot();
      snap.loc=locNameEl?locNameEl.textContent:"";
      var json=JSON.stringify(snap);
      if(json===lastJson)return;
      lastJson=json;
      localStorage.setItem(KEY,json);
    }catch(e){}
  }
  setInterval(save,5000);
  document.addEventListener("visibilitychange",function(){
    if(document.visibilityState==="hidden")save();});
  window.addEventListener("pagehide",save);
  window.addEventListener("beforeunload",save);
  /* WebGL context loss (GPU memory): save first, then one clean reload
     that restores to the same spot via the autosave above. */
  try{
    var cv=document.getElementById("scene");
    if(cv)cv.addEventListener("webglcontextlost",function(e){
      e.preventDefault();save();
      try{sessionStorage.setItem("taipei101-ctxlost","1");}catch(err){}
      showToast("畫面記憶體不足，正在恢復到原地點…",6000);
      setTimeout(function(){location.reload();},900);
    });
  }catch(e){}
  /* restore */
  setTimeout(function(){
    var raw=null;
    try{raw=localStorage.getItem(KEY);}catch(e){}
    if(!raw)return;
    var snap=null;
    try{snap=JSON.parse(raw);}catch(e){return;}
    if(!snap||!snap.pos)return;
    if(Date.now()-(snap.savedAt||0)>7*24*3600*1000)return;
    startPlay();
    var mode=snap.pos.mode;
    window.__progressBridge.apply(snap);
    if(mode==="obs"||mode==="deck"||mode==="damper"||mode==="xiang"){
      player.mode=mode;player.x=snap.pos.x;player.z=snap.pos.z;
      if(typeof snap.pos.yaw==="number")player.yaw=snap.pos.yaw;
      if(typeof snap.pos.pitch==="number")player.pitch=snap.pos.pitch;
      player.groundY=modeGroundY();player.y=player.groundY;
      zoneState="";updateZones(true);
      if(MODES[mode])setLoc(MODES[mode].name,MODES[mode].sub);
    }else if(snap.loc){
      setLoc(snap.loc,locSubEl?locSubEl.textContent:"");
    }
    showToast("已回到上次的位置"+(snap.loc?"（"+snap.loc+"）":"")+
      "，進度都在",5200);
  },700);
})();


/* ================= expanded places: stations + Huatan township =======
   Walkable near-real reconstructions (original low-poly, no official
   logos/photos). Shops use verified real names where public listings exist. Travel requires
   ticket purchase (cash/card/mobile via phPay) -> gate -> wait ->
   board -> ride overlay -> arrive. Place menu / phone map also offer
   quick-jump (level-skip preference). Huatan is the player's hometown
   focus area; no private home is modelled, only a generic capybara
   rest hut. */
var PLACE_DEFS=[
 {id:"taipei101",name:"台北101",sub:"信義區 · 廣場/商場/觀景台/捷運",home:false},
 {id:"taipei-main-station",name:"台北車站",sub:"台鐵 · 高鐵 · 捷運 · 地下街",home:false},
 {id:"thsr-taichung-station",name:"高鐵台中站",sub:"烏日 · 三鐵共站（台鐵新烏日/捷運綠線）",home:false},
 {id:"thsr-changhua-station",name:"高鐵彰化站（田中）",sub:"田中鎮站區路二段99號 · 側式月台",home:false},
 {id:"changhua-station",name:"彰化火車站",sub:"台鐵縱貫線 · 扇形車庫方向",home:false},
 {id:"huatan-station",name:"花壇火車站",sub:"家鄉車站 · 茉莉花壇夢想館旁",home:true},
 {id:"huatan-township",name:"花壇鄉",sub:"家鄉：花壇 · 市區/道路/聚落/農田",home:true},
 {id:"changhua-city",name:"彰化市",sub:"彰化站周邊 · 阿美素食（陳稜路231號）",home:false}
];
/* Taichung MRT Green Line (public route/station names, 18 stations,
   Beitun Main <-> HSR Taichung; original reconstruction, no official
   logos/assets copied). Station counters use verified real names/facilities. */
var TC_MRT_STATIONS=[
 {code:"103a",name:"北屯總站",id:"tc-mrt-beitun-main",sub:"北屯區松竹路二段 · 北屯機廠旁"},
 {code:"103",name:"舊社",id:"tc-mrt-jiushe",sub:"松竹路/舊社巷口"},
 {code:"104",name:"松竹",id:"tc-mrt-songzhu",sub:"轉乘台鐵松竹站"},
 {code:"105",name:"四維國小",id:"tc-mrt-sihwei",sub:"文心路/天津路口"},
 {code:"106",name:"文心崇德",id:"tc-mrt-wenxin-chongde",sub:"文心路/崇德路口"},
 {code:"107",name:"文心中清",id:"tc-mrt-wenxin-zhongqing",sub:"文心路/中清路口"},
 {code:"108",name:"文華高中",id:"tc-mrt-wenhua",sub:"文心路/河南路口"},
 {code:"109",name:"文心櫻花",id:"tc-mrt-wenxin-yinghua",sub:"文心路/櫻花路口"},
 {code:"110",name:"市政府",id:"tc-mrt-city-hall",sub:"文心路/台灣大道口 · 七期/國家歌劇院方向"},
 {code:"111",name:"水安宮",id:"tc-mrt-shuian",sub:"文心路/大業路口"},
 {code:"112",name:"文心森林公園",id:"tc-mrt-forest-park",sub:"文心路/向上路口 · 公園/圓滿戶外劇場"},
 {code:"113",name:"南屯",id:"tc-mrt-nantun",sub:"文心路/五權西路口"},
 {code:"114",name:"豐樂公園",id:"tc-mrt-fengle",sub:"文心南路/文心南五路口"},
 {code:"115",name:"大慶",id:"tc-mrt-daqing",sub:"轉乘台鐵大慶站"},
 {code:"116",name:"九張犁",id:"tc-mrt-jiuzhangli",sub:"建國北路"},
 {code:"117",name:"九德",id:"tc-mrt-jiude",sub:"烏日區建國北路"},
 {code:"118",name:"烏日",id:"tc-mrt-wuri",sub:"建國北路/光日路口 · 烏日啤酒廠方向"},
 {code:"119",name:"高鐵台中站",id:"thsr-taichung-station",sub:"三鐵共站 · 轉乘高鐵/台鐵新烏日站"}
];
TC_MRT_STATIONS.forEach(function(st){
  if(st.id!=="thsr-taichung-station")
    PLACE_DEFS.push({id:st.id,name:"捷運"+st.name+"站",
      sub:"台中捷運綠線 "+st.code+" · "+st.sub,home:false,hidden:true});
});
function tcMrtIndex(id){
  for(var i=0;i<TC_MRT_STATIONS.length;i++)
    if(TC_MRT_STATIONS[i].id===id)return i;
  return -1;
}
var placeState=null,placeTicket=null,placeBaseChildren=null,placeSignCache={};
function placeDef(id){for(var i=0;i<PLACE_DEFS.length;i++)if(PLACE_DEFS[i].id===id)return PLACE_DEFS[i];return null;}
function pMat(color){return new THREE.MeshLambertMaterial({color:color,emissive:color,emissiveIntensity:0.24});}
var pMatCache={};
function pM(color){if(!pMatCache[color])pMatCache[color]=pMat(color);return pMatCache[color];}
/* Realistic wall finishes: tile / paint / concrete / cement /
   glass curtain / weathered old house / brick. Procedural canvas
   textures (original), never a flat blank colour wall. */
var _wallTexCache={};
function wallTexture(kind){
  if(_wallTexCache[kind])return _wallTexCache[kind];
  var c=document.createElement("canvas");c.width=256;c.height=256;
  var g=c.getContext("2d");
  var seed=kind.length*7919+kind.charCodeAt(0)*131;
  function rnd(){seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;}
  var base={tile:"#ddd6c4",paint:"#e9e2d2",concrete:"#b9bcbe",
    cement:"#a9a49a",glass:"#33565f",weathered:"#cfc4ae",brick:"#9a5a48"}[kind]||"#e0d8c8";
  g.fillStyle=base;g.fillRect(0,0,256,256);
  if(kind==="tile"){
    for(var ty=0;ty<8;ty++)for(var tx=0;tx<8;tx++){
      var v=(tx*7+ty*13)%5;
      g.fillStyle=["#e2dbc9","#d8d0ba","#e6dfcd","#d2c8ae","#ded5bf"][v];
      g.fillRect(tx*32+1,ty*32+1,30,30);
      g.fillStyle="rgba(255,255,255,0.18)";g.fillRect(tx*32+1,ty*32+1,30,5);
    }
    g.strokeStyle="rgba(120,110,90,0.55)";g.lineWidth=2;
    for(var i=0;i<=8;i++){g.beginPath();g.moveTo(i*32,0);g.lineTo(i*32,256);g.stroke();
      g.beginPath();g.moveTo(0,i*32);g.lineTo(256,i*32);g.stroke();}
  }else if(kind==="brick"){
    for(var by=0;by<10;by++)for(var bx=0;bx<4;bx++){
      var off=(by%2)*32;
      g.fillStyle=["#a05f4a","#93543f","#aa6850","#8d4f3b"][(bx+by)%4];
      g.fillRect(bx*64+off-32+2,by*26+2,60,22);
    }
    g.fillStyle="rgba(230,220,200,0.25)";
    for(var s2=0;s2<40;s2++)g.fillRect(rnd()*256,rnd()*256,3,2);
  }else if(kind==="glass"){
    for(var gy=0;gy<4;gy++)for(var gx=0;gx<4;gx++){
      var grd=g.createLinearGradient(gx*64,gy*64,gx*64+64,gy*64+64);
      grd.addColorStop(0,"#4d7d8a");grd.addColorStop(0.45,"#2c4d57");
      grd.addColorStop(0.55,"#7fb3c0");grd.addColorStop(1,"#33565f");
      g.fillStyle=grd;g.fillRect(gx*64+2,gy*64+2,60,60);
    }
    g.strokeStyle="#1d2c31";g.lineWidth=4;
    for(var j=0;j<=4;j++){g.beginPath();g.moveTo(j*64,0);g.lineTo(j*64,256);g.stroke();
      g.beginPath();g.moveTo(0,j*64);g.lineTo(256,j*64);g.stroke();}
  }else{
    /* paint / concrete / cement / weathered: speckle + stains */
    for(var n=0;n<2600;n++){
      var a=0.04+rnd()*0.1;
      g.fillStyle=rnd()<0.5?("rgba(90,80,60,"+a+")"):("rgba(255,255,250,"+a+")");
      g.fillRect(rnd()*256,rnd()*256,1+rnd()*3,1+rnd()*3);
    }
    if(kind==="concrete"||kind==="cement"){
      g.strokeStyle="rgba(80,82,84,0.5)";g.lineWidth=2;
      g.beginPath();g.moveTo(0,128);g.lineTo(256,128);g.stroke();
      g.beginPath();g.moveTo(128,0);g.lineTo(128,256);g.stroke();
      [[42,42],[214,42],[42,214],[214,214]].forEach(function(pt){
        g.fillStyle="rgba(70,72,74,0.65)";
        g.beginPath();g.arc(pt[0],pt[1],5,0,7);g.fill();});
    }
    var stains=kind==="weathered"?16:6;
    for(var st=0;st<stains;st++){
      var sx=rnd()*256,sy=rnd()*180,sw=8+rnd()*36,sh=40+rnd()*90;
      var sg=g.createLinearGradient(0,sy,0,sy+sh);
      sg.addColorStop(0,"rgba(96,88,66,"+(kind==="weathered"?0.34:0.16)+")");
      sg.addColorStop(1,"rgba(96,88,66,0)");
      g.fillStyle=sg;g.fillRect(sx,sy,sw,sh);
    }
    if(kind==="weathered"){
      for(var pk=0;pk<9;pk++){ /* peeling patches showing cement */
        g.fillStyle="rgba(150,142,126,0.75)";
        g.beginPath();
        g.ellipse(rnd()*256,rnd()*256,10+rnd()*26,7+rnd()*18,rnd()*3,0,7);
        g.fill();
      }
      g.fillStyle="rgba(84,110,66,0.4)"; /* moss at the foot */
      g.fillRect(0,238,256,18);
    }
  }
  var tex=new THREE.CanvasTexture(c);
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  tex.colorSpace=THREE.SRGBColorSpace;
  _wallTexCache[kind]=tex;return tex;
}
function pWall(w,h,d,kind,x,y,z,ry,parent){
  var tex=wallTexture(kind).clone();
  tex.needsUpdate=true;
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  tex.repeat.set(Math.max(1,Math.round(Math.max(w,d)/3)),
    Math.max(1,Math.round(h/3)));
  var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),
    new THREE.MeshLambertMaterial({map:tex}));
  m.position.set(x,y,z);if(ry)m.rotation.y=ry;
  m.receiveShadow=true;(parent||placeState.group).add(m);return m;
}
/* shared facade/public-facility details */
function pAcUnit(x,y,z,ry,parent){
  var g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry||0;
  (parent||placeState.group).add(g);
  pBox(0.95,0.75,0.42,0xdfe6ea,0,0,0,0,g);
  var fan=new THREE.Mesh(new THREE.CylinderGeometry(0.27,0.27,0.05,18),pM(0x6b7280));
  fan.rotation.x=Math.PI/2;fan.position.set(-0.18,0,0.23);g.add(fan);
  for(var i=0;i<4;i++)pBox(0.5,0.035,0.03,0x9aa2aa,-0.18,-0.18+i*0.12,0.26,0,g);
  pBox(0.3,0.5,0.03,0xb9c4c9,0.3,0,0.22,0,g);
  pBox(0.08,0.5,0.08,0x8a929a,0.42,-0.55,-0.1,0,g); /* drain pipe */
  return g;
}
function pWindowUnit(x,y,z,ry,parent,w2,h2){
  var g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry||0;
  (parent||placeState.group).add(g);
  var W=w2||1.5,H=h2||1.3;
  pBox(W+0.16,H+0.16,0.1,0xf4f1ea,0,0,0,0,g);       /* frame */
  pBox(W,H,0.12,0x9fc4cc,0,0,0.02,0,g);             /* glass */
  pBox(W*0.42,H*0.9,0.13,0xcfe6ee,-W*0.24,0,0.03,0,g); /* sky reflection */
  pBox(0.06,H,0.14,0xf4f1ea,0,0,0.04,0,g);          /* mullions */
  pBox(W,0.06,0.14,0xf4f1ea,0,0,0.04,0,g);
  pBox(W+0.24,0.09,0.24,0xd8d2c8,0,-H/2-0.1,0.05,0,g); /* sill */
  return g;
}
function pBusShelter(x,z,ry,label){
  var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry||0;
  placeState.group.add(g);
  [[-2.6,-0.7],[2.6,-0.7],[-2.6,0.9],[2.6,0.9]].forEach(function(pp){
    pCyl(0.07,0.07,2.6,0x3a5a4a,pp[0],1.3,pp[1],g);});
  pBox(6.2,0.16,2.6,0x2e7d4f,0,2.72,0.1,0,g);
  pBox(5.6,1.7,0.08,0x9fc4cc,0,1.35,-0.72,0,g);     /* glass back */
  pBox(4.6,0.1,0.55,0x8a6a4a,0,0.55,-0.25,0,g);     /* bench */
  pBox(4.6,0.45,0.08,0x8a6a4a,0,0.95,-0.52,0,g);
  pSign(label||"公車站",5.4,0.9,0,2.25,1.35,0,"#2e7d4f","#ffffff","彰化客運（遊戲）",g);
  pBox(0.55,0.8,0.55,0x3f7d4a,3.3,0.4,0.6,0,g);      /* trash bin */
  pCol(x,z,3.1,1.1);
  return g;
}
function pBox(w,h,d,color,x,y,z,ry,parent){
  var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),pM(color));
  m.position.set(x,y,z);if(ry)m.rotation.y=ry;
  m.receiveShadow=true;(parent||placeState.group).add(m);return m;
}
function pCyl(rt,rb,h,color,x,y,z,parent){
  var m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,12),pM(color));
  m.position.set(x,y,z);m.receiveShadow=true;(parent||placeState.group).add(m);return m;
}
function pFloor(w,d,color,x,z,y,parent){
  var m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),pM(color));
  m.rotation.x=-Math.PI/2;m.position.set(x,y||0.02,z);m.receiveShadow=true;
  (parent||placeState.group).add(m);return m;
}
function pSign(text,w,h,x,y,z,ry,bg,fg,sub,parent){
  var key=text+"|"+(sub||"")+"|"+bg+"|"+fg+"|"+Math.round(w/h*10);
  if(!placeSignCache[key]){
    var _keys=Object.keys(placeSignCache);
    if(_keys.length>140){var _old=_keys[0];
      if(placeSignCache[_old]&&placeSignCache[_old].dispose)placeSignCache[_old].dispose();
      delete placeSignCache[_old];}
    placeSignCache[key]=signTex(text,bg||"#17301f",fg||"#ffffff",sub,w/h);
  }
  var m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),
    new THREE.MeshBasicMaterial({map:placeSignCache[key],side:THREE.DoubleSide}));
  m.position.set(x,y,z);m.rotation.y=ry||0;(parent||placeState.group).add(m);return m;
}
function pCol(x,z,hw,hd,tag){placeState.colliders.push({x:x,z:z,hw:hw,hd:hd,tag:tag||"",off:false});}
function makeBicycle(color){
  /* real bicycle proportions: 0.68m wheels, 1.05m wheelbase, diamond
     frame, fork, swept handlebar, saddle, crank+pedals, chain, spokes */
  var g=new THREE.Group();
  function M(c,r){return new THREE.MeshStandardMaterial({color:c,roughness:r==null?0.45:r,metalness:0.35});}
  var frame=M(color||0x2e7d32,0.35),dark=M(0x1c1f24,0.7),steel=M(0xb9c4c9,0.3);
  function tube(a,b,r,mat){
    var va=new THREE.Vector3(a[0],a[1],a[2]),vb=new THREE.Vector3(b[0],b[1],b[2]);
    var len=va.distanceTo(vb);
    var m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,8),mat||frame);
    m.position.copy(va).add(vb).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),
      vb.sub(va).normalize());
    g.add(m);return m;
  }
  /* joints: x=side, y=up, z=front(-) to rear(+) */
  var F=[0,0.34,-0.52],R=[0,0.34,0.53],BB=[0,0.30,0.08],
      ST=[0,0.92,0.30],HT=[0,0.98,-0.40],HB=[0,0.82,-0.44];
  tube(BB,HB,0.028);            /* down tube */
  tube(ST,HT,0.026);            /* top tube */
  tube(BB,ST,0.026);            /* seat tube */
  tube(ST,R,0.016);tube(BB,R,0.016);   /* seat + chain stays */
  tube(HB,HT,0.032,steel);      /* head tube */
  tube(HB,F,0.018,steel);       /* fork */
  tube(HT,[0,1.06,-0.38],0.02,steel);  /* stem */
  tube([-0.27,1.08,-0.34],[0.27,1.08,-0.34],0.018,steel); /* handlebar */
  tube([-0.27,1.08,-0.34],[-0.30,1.06,-0.24],0.02,dark);
  tube([0.27,1.08,-0.34],[0.30,1.06,-0.24],0.02,dark);     /* grips */
  tube(ST,[0,1.0,0.32],0.02,steel);    /* seat post */
  var saddle=new THREE.Mesh(new THREE.BoxGeometry(0.17,0.06,0.27),dark);
  saddle.position.set(0,1.03,0.34);g.add(saddle);
  [F,R].forEach(function(c){
    var tire=new THREE.Mesh(new THREE.TorusGeometry(0.34,0.032,10,28),dark);
    tire.position.set(c[0],c[1],c[2]);tire.rotation.y=Math.PI/2;g.add(tire);
    var rim=new THREE.Mesh(new THREE.TorusGeometry(0.305,0.012,8,28),steel);
    rim.position.copy(tire.position);rim.rotation.y=Math.PI/2;g.add(rim);
    for(var sp=0;sp<8;sp++){
      var a=sp*Math.PI/4;
      tube([0,c[1],c[2]],[0,c[1]+Math.sin(a)*0.3,c[2]+Math.cos(a)*0.3],0.004,steel);
    }
    var hub=new THREE.Mesh(new THREE.CylinderGeometry(0.035,0.035,0.09,10),steel);
    hub.rotation.z=Math.PI/2;hub.position.copy(tire.position);g.add(hub);
    var guard=new THREE.Mesh(new THREE.TorusGeometry(0.375,0.016,6,20,Math.PI*0.85),frame);
    guard.position.copy(tire.position);guard.rotation.y=Math.PI/2;
    guard.rotation.x=0;guard.rotation.z=0;g.add(guard);
  });
  /* crank, chainring, pedals, chain to rear cog */
  var ring=new THREE.Mesh(new THREE.TorusGeometry(0.105,0.014,8,24),steel);
  ring.position.set(0.045,BB[1],BB[2]);ring.rotation.y=Math.PI/2;g.add(ring);
  tube([0.07,BB[1],BB[2]],[0.09,BB[1]-0.16,BB[2]+0.05],0.016,steel);
  tube([-0.07,BB[1],BB[2]],[-0.09,BB[1]+0.16,BB[2]-0.05],0.016,steel);
  [[0.13,BB[1]-0.17,BB[2]+0.06],[-0.13,BB[1]+0.17,BB[2]-0.06]].forEach(function(pp){
    var pedal=new THREE.Mesh(new THREE.BoxGeometry(0.16,0.03,0.1),dark);
    pedal.position.set(pp[0],pp[1],pp[2]);g.add(pedal);});
  tube([0.05,BB[1]+0.1,BB[2]],[0.05,R[1]+0.05,R[2]],0.008,dark);
  tube([0.05,BB[1]-0.1,BB[2]],[0.05,R[1]-0.05,R[2]],0.008,dark);
  /* rear rack + kickstand + basket */
  var rack=new THREE.Mesh(new THREE.BoxGeometry(0.3,0.025,0.34),steel);
  rack.position.set(0,0.74,0.5);g.add(rack);
  tube([0,0.34,0.45],[-0.2,0,0.58],0.014,steel);
  var basket=new THREE.Mesh(new THREE.BoxGeometry(0.36,0.26,0.28),
    new THREE.MeshStandardMaterial({color:0x8a6a48,roughness:0.8}));
  basket.position.set(0,0.86,-0.58);g.add(basket);
  return g;
}
function pAct(x,z,label,btn,fn,r){placeState.interacts.push({x:x,z:z,label:label,btn:btn,fn:fn,r:r||4.2});}
function pZone(x1,z1,x2,z2,y,floor){placeState.zones.push({x1:x1,z1:z1,x2:x2,z2:z2,y:y,floor:!!floor});}
function pRamp(x1,z1,x2,z2,y1,y2,axis,floor){placeState.ramps.push({x1:x1,z1:z1,x2:x2,z2:z2,y1:y1,y2:y2,axis:axis||"z",floor:!!floor});}
function placeGroundY(){
  if(!placeState)return 0;
  var x=player.x,z=player.z,y=0,i,r;
  /* house floors/stairs are feet-aware: a 2F slab must not lift a
     player standing on 1F underneath it, and falling through the
     stairwell lands on the floor below */
  function take(cand,floor){
    if(floor&&cand>player.y+0.65)return;
    if(cand>y)y=cand;
  }
  for(i=0;i<placeState.zones.length;i++){r=placeState.zones[i];
    if(x>=r.x1&&x<=r.x2&&z>=r.z1&&z<=r.z2)take(r.y,r.floor);}
  for(i=0;i<placeState.ramps.length;i++){r=placeState.ramps[i];
    if(x>=r.x1&&x<=r.x2&&z>=r.z1&&z<=r.z2){
      var t=r.axis==="z"?(z-r.z1)/Math.max(0.001,(r.z2-r.z1)):(x-r.x1)/Math.max(0.001,(r.x2-r.x1));
      take(r.y1+(r.y2-r.y1)*clamp(t,0,1),r.floor);}}
  return y;
}
function pTree(x,z,s,parent){
  s=s||1;
  pCyl(0.75*s,0.85*s,0.28,0x9a948a,x,0.14,z,parent);       /* planter ring */
  pCyl(0.68*s,0.68*s,0.3,0x5d4630,x,0.16,z,parent);        /* soil */
  pCyl(0.13*s,0.2*s,1.7*s,0x5d4630,x,0.95*s,z,parent);
  [[0,2.45,0,1.25],[-0.75,1.95,0.25,0.85],[0.78,2.05,-0.2,0.9],
   [0.1,2.0,0.75,0.8]].forEach(function(pp,i){
    var m=new THREE.Mesh(new THREE.SphereGeometry(pp[3]*s,10,8),
      pM([0x4a7d3c,0x55884a,0x3f7034,0x5d9150][i%4]));
    m.position.set(x+pp[0]*s,pp[1]*s,z+pp[2]*s);
    m.scale.y=0.86;(parent||placeState.group).add(m);});
}
function pLamp(x,z,parent){
  pCyl(0.16,0.22,0.5,0x2e343b,x,0.25,z,parent);            /* base */
  pCyl(0.06,0.09,4.6,0x3a4148,x,2.55,z,parent);
  pBox(1.15,0.09,0.09,0x3a4148,x+0.5,4.82,z,0,parent);     /* arm */
  pBox(0.72,0.14,0.3,0x23282e,x+1.0,4.78,z,0,parent);      /* head */
  var m=new THREE.Mesh(new THREE.BoxGeometry(0.6,0.06,0.22),
    new THREE.MeshBasicMaterial({color:0xfff2c4}));
  m.position.set(x+1.0,4.7,z);(parent||placeState.group).add(m);
}
function pBench(x,z,ry,y){
  var g=new THREE.Group();g.position.set(x,y||0,z);g.rotation.y=ry||0;
  placeState.group.add(g);
  for(var i=0;i<3;i++)pBox(2.4,0.07,0.17,0x8a6a4a,0,0.5,-0.22+i*0.22,0,g);
  for(var j=0;j<2;j++)pBox(2.4,0.16,0.06,0x96754f,0,0.78+j*0.26,-0.34-j*0.05,0,g);
  [-1.0,1.0].forEach(function(lx){
    pBox(0.09,0.5,0.55,0x2e343b,lx,0.25,0,0,g);
    pBox(0.09,0.62,0.09,0x2e343b,lx,0.72,-0.36,0,g);});
  if(Math.abs(Math.sin(ry||0))>0.5)pCol(x,z,0.4,1.2);else pCol(x,z,1.2,0.4);
}
function pShop(x,z,ry,name,sub){
  var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;placeState.group.add(g);
  pWall(9,4.6,0.4,"tile",0,2.3,-1.6,0,g);
  pBox(8.2,2.6,0.15,0x9fc4cc,0,1.5,-1.35,0,g);
  for(var mx=-3;mx<=3;mx++)pBox(0.09,2.6,0.06,0x5c666e,mx*1.2,1.5,-1.24,0,g);
  pBox(8.2,0.09,0.06,0x5c666e,0,2.4,-1.24,0,g);
  [-4.2,4.2].forEach(function(px){                        /* arcade pillars */
    pWall(0.55,3.6,0.55,"cement",px,1.8,0.9,0,g);
    pBox(0.7,0.3,0.7,0x8a8578,px,0.15,0.9,0,g);});
  pBox(9.4,0.28,3.4,0xd8d2c8,0,3.72,-0.3,0,g);            /* arcade slab */
  var awn=pBox(8.6,0.1,1.5,0xc94f4f,0,2.95,-0.55,0,g);awn.rotation.x=0.32;
  pAcUnit(3.4,4.15,-1.15,0,g);
  pSign(name||"待貢獻",7.6,1.0,0,3.9,-1.32,0,name?"#274b5c":"#6b7280","#ffffff",sub,g);
  pBox(3.4,0.9,0.8,0xb08954,-1.8,0.45,-0.6,0,g);
  pBox(2.6,1.5,0.7,0xd8cfbc,2.2,0.75,-0.6,0,g);
  if(Math.abs(Math.sin(ry))>0.5)pCol(x,z,1.2,4.4);else pCol(x,z,4.4,1.2);
  pAct(x+Math.sin(ry)*2.4,z+Math.cos(ry)*2.4,(name||"待貢獻櫃位")+(sub?" · "+sub:""),
    name?"看櫃位":"貢獻資料",function(){
      if(name)showToast(name+"："+(sub||"營業中")+"（近似重建）",3600);
      else{document.getElementById("contribOpenBtn").click();}
    },3.6);
}
function pFacility(x,z,label,msg,signBg){
  pWall(3.4,2.9,0.5,"tile",x,1.45,z);pCol(x,z,1.7,0.4);
  pBox(3.8,0.22,1.6,0x6b7f8e,x,3.0,z+0.4);                /* canopy roof */
  [-1.05,0,1.05].forEach(function(dx,i){                   /* doors */
    pBox(0.86,2.1,0.1,[0x2e6f8e,0xc94f8e,0x3f7d4a][i],x+dx,1.05,z+0.28);
    pBox(0.6,0.5,0.06,0xbfe3ee,x+dx,1.72,z+0.34);
    var knob2=new THREE.Mesh(new THREE.SphereGeometry(0.045,8,6),pM(0xc9a227));
    knob2.position.set(x+dx+0.3,1.05,z+0.36);placeState.group.add(knob2);});
  pBox(3.4,0.35,0.08,0x8a929a,x,2.55,z+0.28);             /* vent louvres */
  for(var lv=0;lv<3;lv++)pBox(3.4,0.05,0.05,0x5c666e,x,2.45+lv*0.11,z+0.33);
  pBox(3.6,0.14,1.1,0xb9b3a4,x,0.07,z+0.85);              /* step/ramp */
  pSign(label,2.8,0.7,x,3.35,z+0.55,0,signBg||"#2e6f8e","#ffffff",
    label==="廁所"?"男廁 · 女廁 · 無障礙":"");
  if(label==="廁所"){
    pAct(x,z+1.6,"洗手間 · 男廁/女廁/無障礙親子廁所","進洗手間上廁所",
      function(){enterWc();},3.6);
  }else{
    pAct(x,z+1.6,label,"查看",function(){showToast(msg,4200);playTone(880,0.12,"sine",0.05,1180);},3.4);
  }
}
function pGasStation(x,z,name){
  pFloor(26,20,0xc9c2b2,x,z,0.06);
  pBox(18,0.5,13,0xe8720c,x,5.6,z);
  [[-8,-5],[8,-5],[-8,5],[8,5]].forEach(function(c){pCyl(0.22,0.22,5.6,0xe8ecee,x+c[0],2.8,z+c[1]);});
  for(var gi=-1;gi<=1;gi++){
    pBox(1.1,1.7,0.7,0xc1272d,x+gi*5,0.85,z);pCol(x+gi*5,z,0.65,0.5);
    pBox(0.8,0.55,0.08,0xbfe3ee,x+gi*5,1.25,z+0.38);
  }
  pBox(9,3.4,5,0xf2ecdd,x-11,1.7,z-4);pCol(x-11,z-4,4.5,2.5);
  pSign(name||"水豚加油站",13,1.7,x,6.9,z+6.8,0,"#7a1f24","#ffffff","95無鉛約31/L · 電動車充電");
  pAct(x,z+7.5,name||"水豚加油站","加油 / 充電",function(){openRefuelPanel();},6.5);
}
function pNpcArea(x1,z1,x2,z2,n,y){
  var q=(typeof quality!=="undefined")?quality:"smooth";
  var count=Math.round(n*(q==="ultra"?1.6:(q==="pretty"?1.25:1)));
  if(typeof perfLevel!=="undefined"&&perfLevel>=2)count=Math.ceil(count/2);
  for(var i=0;i<count;i++){
    var sd=31+i*13+Math.abs(Math.round(x1*3+z1*7));
    var p=makeHuman({seed:sd,bag:(i%4===0),backpack:(i%5===2),
      skirt:(i%6===3),shortSleeve:(i%3===0),phone:(i%7===1),cup:(i%8===4)});
    p.g.userData.human=true;
    p.g.position.set(lerp(x1,x2,Math.random()),y||0,lerp(z1,z2,Math.random()));
    placeState.group.add(p.g);
    placeState.npcs.push({p:p,x1:x1,z1:z1,x2:x2,z2:z2,y:y||0,
      tx:p.g.position.x,tz:p.g.position.z,timer:Math.random()*3,
      speed:1.1+Math.random()*0.9,mode:Math.random()<0.25?"phone":"walk"});
  }
}
function pStaff(x,z,y,label,vest,seed){
  var p=makeHuman({seed:seed||77,vest:vest||0x2e6f8e,reflective:true,
    label:label,cap:0x22303c});
  p.g.userData.human=true;
  p.g.position.set(x,y||0,z);p.g.rotation.y=-Math.PI/2; /* face +z (hall) */
  placeState.group.add(p.g);
  placeState.npcs.push({p:p,x1:x,z1:z,x2:x,z2:z,y:y||0,tx:x,tz:z,
    timer:9,speed:0,mode:"idle",staff:true});
  return p;
}
function pVending(x,z){
  pBox(1.2,1.9,0.8,0xc1272d,x,0.95,z);pCol(x,z,0.7,0.5);
  pBox(0.9,1.1,0.08,0xbfe3ee,x,1.15,z+0.42);
  pSign("販賣機",2.2,0.6,x,2.25,z+0.3,0,"#7a1f24","#ffffff","飲料 · 御飯糰");
  pAct(x,z+1.8,"自動販賣機","買御飯糰＋飲料（35）",function(){
    if(wallet.coins<35){showToast("現金不足 35 水豚台幣，先去工作賺錢或到 ATM 提款",4200);return;}
    wallet.coins-=35;wallet.satiety=clamp(wallet.satiety+42,0,100);
    if(typeof phTxn==="function")phTxn("purchase","販賣機御飯糰＋飲料",-35,"現金");
    updateWallet();playTone(1046,0.15,"sine",0.05,1568);
    showToast("吃飽了，飽足 "+Math.round(wallet.satiety),3600);
  },3.6);
}
function pTrainMesh(system,len){
  var g=new THREE.Group();
  var bodyC=system==="thsr"?0xf4f4f6:(system==="mrt"?0xe8edf0:0xdfe7ee);
  var stripe=system==="thsr"?0xe8720c:(system==="mrt"?0xc1272d:(system==="tc-mrt"?0x2e7d4f:0x2e6f8e));
  var cars=Math.max(3,Math.round(len/18));
  for(var i=0;i<cars;i++){
    var cx=(i-(cars-1)/2)*18.4;
    pBox(17.6,3.1,3.0,bodyC,cx,2.15,0,0,g);
    pBox(17.6,0.55,3.06,stripe,cx,1.35,0,0,g);
    pBox(17.6,0.9,3.06,0x22303c,cx,2.75,0,0,g);
    for(var dI=0;dI<4;dI++)pBox(1.3,2.0,3.1,0xc8d2da,cx-6+dI*4,1.85,0,0,g);
    pBox(16.8,0.5,2.6,0x3a4148,cx,0.45,0,0,g);
    pBox(17.2,0.28,2.7,0xd8dde2,cx,3.82,0,0,g);      /* roof */
    pBox(3.4,0.7,2.4,0x23282e,cx-5.5,0.32,0,0,g);    /* bogies */
    pBox(3.4,0.7,2.4,0x23282e,cx+5.5,0.32,0,0,g);
    pBox(17.6,0.16,3.08,0x22303c,cx,1.72,0,0,g);     /* skirt line */
  }
  var nose=pBox(3.2,2.7,2.8,bodyC,(cars/2)*18.4+0.6,2.0,0,0,g);
  nose.rotation.z=-0.18;
  pSign(system==="thsr"?"高鐵":(system==="mrt"?"捷運":(system==="tc-mrt"?"綠線":"台鐵")),4.5,1.0,0,3.1,1.56,0,
    system==="thsr"?"#e8720c":(system==="mrt"?"#c1272d":(system==="tc-mrt"?"#2e7d4f":"#2e6f8e")),"#ffffff",null,g);
  return g;
}
function pPlatform(cx,cz,w,system,dirLabel){
  /* platform slab y=1, tracks north of it. Layered real materials:
     tiled platform, yellow safety line + tactile strip, ballast,
     sleepers, rails, retaining wall behind tracks, roof + fascia,
     end walls and hanging exit signs — no flat void planes. */
  pBox(w,1.0,20,0xb9bdc2,cx,0.5,cz);
  pFloor(w,20,0xcfd2d6,cx,cz,1.02);
  for(var tx=-w/2+4;tx<w/2;tx+=4)pFloor(0.09,19.6,0xa8adb3,cx+tx,cz,1.035);
  for(var tz=-8;tz<=8;tz+=4)pFloor(w-1,0.09,0xa8adb3,cx,cz+tz,1.035);
  pFloor(w,0.55,0xf5c65c,cx,cz-8.9,1.045);            /* yellow line */
  pFloor(w,0.28,0xf2f2f2,cx,cz-8.35,1.045);           /* white edge line */
  pFloor(w,0.5,0xd8b25c,cx,cz-7.7,1.04);              /* tactile paving */
  pCol(cx,cz-9.5,w/2,0.35);                            /* cannot fall to tracks */
  pZone(cx-w/2,cz-10,cx+w/2,cz+10,1.0);
  pFloor(w+60,15,0x4a4f54,cx,cz-17.5,0.06);           /* ballast */
  pBox(w+60,7.5,0.7,0x8f979e,cx,3.75,cz-32.5);        /* retaining wall */
  for(var wx=-w/2;wx<w/2;wx+=12)pBox(0.35,7.5,0.2,0x7c858d,cx+wx,3.75,cz-32.1);
  pSign("請勿跨越黃線",12,1.2,cx,5.9,cz-32,0,"#7a1f24","#ffffff","列車進站請退後");
  pBox(0.7,7.6,20,0xaab1b8,cx-w/2-1,3.8,cz);           /* platform end walls */
  pBox(0.7,7.6,20,0xaab1b8,cx+w/2+1,3.8,cz);
  pCol(cx-w/2-1,cz,0.5,10);pCol(cx+w/2+1,cz,0.5,10);
  for(var i=-2;i<=2;i++)pBox(w+40,0.08,0.14,0xb9c0c6,cx,0.16,cz-15.4+i*1.5);
  for(var sx=-w/2;sx<w/2;sx+=4)pBox(0.5,0.06,3.4,0x4a4038,cx+sx,0.1,cz-16.5);
  pBox(w,1.0,8,0xc9ccd0,cx,0.5,cz-27);
  pFloor(w,8,0xd8dade,cx,cz-27,1.02);
  for(var px=-w/2+8;px<w/2;px+=16){
    pCyl(0.22,0.22,6.4,0x8a929a,cx+px,4.2,cz+6);
    pBox(0.3,0.3,22,0x9aa2aa,cx+px,7.3,cz-4);
  }
  pBox(w,0.25,26,0x9fb2bd,cx,7.6,cz-4);
  for(var bx2=-w/2+6;bx2<w/2;bx2+=12)pBox(0.35,0.4,25,0x7c8b96,cx+bx2,7.35,cz-4);
  pBox(w,0.55,0.3,system==="thsr"?0xe8720c:(system==="mrt"?0xc1272d:(system==="tc-mrt"?0x2e7d4f:0x2e6f8e)),cx,7.25,cz+8.8);
  pSign(dirLabel,w*0.55,1.5,cx,5.6,cz+5.6,0,"#17301f","#ffffff","請站在黃線後候車");
  for(var ex=-w/2+18;ex<w/2-8;ex+=36){
    pSign("出口 → 大廳",9,1.25,cx+ex,4.9,cz+8.4,0,"#14532d","#ffffff","Exit · 轉乘 / 出站");
    pCyl(0.05,0.05,1.6,0x3a4148,cx+ex-3,6.4,cz+8.4);
    pCyl(0.05,0.05,1.6,0x3a4148,cx+ex+3,6.4,cz+8.4);
  }
  for(var bx=-w/2+10;bx<w/2-6;bx+=18)pBench(cx+bx,cz+3,0,1.0);
  var train=pTrainMesh(system,Math.min(w-8,110));train.userData.moving=true;
  train.position.set(cx-320,0.15,cz-16.5);
  placeState.group.add(train);
  var tr={g:train,cx:cx,z:cz-16.5,system:system,t:Math.random()*10,state:"away"};
  placeState.trains.push(tr);return tr;
}
function pRegisterGate(gateCol){
  gateCol.manualUntil=0;
  placeState.colliders.push(gateCol);
  (placeState.gates=placeState.gates||[]).push(gateCol);
  return gateCol;
}
function pGateExit(gateCol,x,z,label){
  /* arriving passengers exit freely: gate auto-opens from platform
     side (placeUpdate) and this prompt is the explicit fallback */
  pSign("出口 → 大廳",10,1.3,x,3.4,z-0.5,0,"#14532d","#ffffff","出站 · 轉乘 · 售票處");
  pAct(x,z-2.8,label||"出站閘門","出站到大廳",function(){
    gateCol.manualUntil=Date.now()+9000;
    playTone(1568,0.12,"sine",0.05,1568);
    showToast("嗶！出站成功，往大廳方向走（出口／轉乘看綠色指標）",4200);
  },4.2);
}
function pFence(x,z,ry,len){
  var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry||0;
  placeState.group.add(g);
  var L=len||18;
  for(var i=-L/2;i<=L/2;i+=3){
    pCyl(0.06,0.06,1.5,0x6b7280,i,0.75,0,g);
    pBox(0.9,0.42,0.45,(Math.round(i/3)%2===0)?0xf2f2f2:0xd96c1e,i,0.21,0.35,0,g);
  }
  pBox(L,0.08,0.08,0x9aa2aa,0,1.45,0,0,g);
  pBox(L,0.08,0.08,0x9aa2aa,0,0.55,0,0,g);
  var mesh=new THREE.Mesh(new THREE.PlaneGeometry(L,1.3),
    new THREE.MeshBasicMaterial({color:0x9fc4cc,transparent:true,opacity:0.28,
      side:THREE.DoubleSide}));
  mesh.position.set(0,0.85,0);g.add(mesh);
  var c=Math.cos(ry||0),sn=Math.sin(ry||0);
  placeState.colliders.push({x:x,z:z,hw:Math.abs(c)*L/2+0.4,
    hd:Math.abs(sn)*L/2+0.4,tag:"fence",off:false});
  return g;
}
function pGateLine(z,x1,x2,systemLabel){
  var gap=5;
  pBox((0-x1-gap),2.2,0.4,0xdfe6ea,(x1-gap)/2+0,1.1,z);
  pBox((x2-gap),2.2,0.4,0xdfe6ea,(x2+gap)/2,1.1,z);
  pCol((x1-gap)/2,z,Math.abs(x1-gap)/2,0.35);
  pCol((x2+gap)/2,z,Math.abs(x2-gap)/2,0.35);
  for(var gx=-4;gx<=4;gx+=2){
    pBox(0.5,1.05,1.7,0x9fb4c0,gx,0.55,z);
    pBox(0.12,0.7,1.2,0xe8720c,gx+0.45,0.75,z);
  }
  var gateCol=pRegisterGate({x:0,z:z,hw:gap,hd:0.9,tag:"gate",off:false});
  pSign(systemLabel+"驗票閘門",11,1.3,0,3.4,z+0.4,0,"#17301f","#ffd98a","刷票/刷卡進站");
  pAct(0,z+2.6,systemLabel+"閘門","刷票進站",function(){
    if(!placeTicket){showToast("還沒有車票，先到自動售票機買票（出站請走閘門另一側）",4200);playTone(220,0.2,"sine",0.05,160);return;}
    gateCol.manualUntil=Date.now()+9000;playTone(1568,0.12,"sine",0.05,1568);
    showToast("嗶！驗票成功，往月台候車（往"+placeTicket.toName+"）",4200);
  },3.8);
  pGateExit(gateCol,0,z,systemLabel+"出站閘門");
  return gateCol;
}
function pTicketPoint(x,z,routes,label){
  for(var i=0;i<3;i++){
    pBox(1.1,1.7,0.6,0x2e6f8e,x+i*1.7,0.85,z);pCol(x+i*1.7,z,0.6,0.4);
    pBox(0.8,0.6,0.08,0xbfe3ee,x+i*1.7,1.25,z+0.32);
  }
  pSign(label||"自動售票機",6.5,1.1,x+1.7,2.6,z+0.3,0,"#17301f","#ffd98a","現金 / 刷卡 / 行動支付");
  pAct(x+1.7,z+2.2,label||"自動售票機","買票",function(){openTravelPanel(routes);},4.4);
}
function openTravelPanel(routes){
  var panel=document.getElementById("travelPanel");
  var list=document.getElementById("travelList");
  panel.querySelector("h2").textContent="買車票 · 時刻表";
  list.innerHTML="";
  var sys0=routes.length?routes[0].system:"tra";
  var tt=timetableRows(sys0);
  var ttDiv=document.createElement("div");
  ttDiv.style.cssText="text-align:left;font-size:12.5px;line-height:1.65;padding:8px 2px;border-bottom:1px solid #ddd";
  ttDiv.innerHTML="<b>時刻表（遊戲班次，依公開班距概念）</b><br>"+
    tt.map(function(r){return (r.no?"車次 "+r.no+" · ":"")+"出發 "+r.time;}).join("　")+
    "<br><span style=\"opacity:.75\">實際車次/時刻/停靠以官方時刻表為準，不顯示即時誤點。</span>";
  list.appendChild(ttDiv);
  routes.forEach(function(r){
    var wrap=document.createElement("div");
    wrap.style.cssText="padding:8px 0;border-bottom:1px solid #ddd;text-align:left";
    var opts=classOptions(r.system);
    var selHtml="";
    if(opts){
      selHtml='<div style="display:flex;gap:6px;margin:6px 0;flex-wrap:wrap">'+
       '<select data-cls aria-label="車廂等級" style="flex:2;padding:8px;border-radius:8px">'+
       opts.map(function(o,i){return '<option value="'+i+'">'+escHtml(o.label)+
         "（"+Math.round(r.fare*o.mul)+"）"+(o.note?" · "+escHtml(o.note):"")+"</option>";}).join("")+
       '</select><select data-seat aria-label="座位偏好" style="flex:1;padding:8px;border-radius:8px">'+
       '<option value="window">靠窗</option><option value="aisle">靠走道</option></select></div>';
    }else if(r.system==="mrt"||r.system==="tc-mrt"||r.system==="bus"){
      selHtml='<div style="font-size:12px;opacity:.8;margin:4px 0">自由座 · 車上無廁所，請在車站先上洗手間</div>';
    }
    wrap.innerHTML=selHtml;
    var b=document.createElement("button");b.className="travelBtn";
    b.innerHTML="<b>"+escHtml(r.label)+"</b><span>"+escHtml(r.systemLabel||"")+
      " · 遊戲票價 "+r.fare+" 水豚台幣起</span>";
    b.addEventListener("click",function(){
      var clsOpt=opts?opts[+(wrap.querySelector("[data-cls]")||{}).value||0]:null;
      var fare=clsOpt?Math.round(r.fare*clsOpt.mul):r.fare;
      var seatPref=(wrap.querySelector("[data-seat]")||{}).value||"window";
      closePanels();
      phPay({title:"車票 · "+r.label+(clsOpt?" · "+clsOpt.label:""),total:fare,txnType:"ticket",
        methods:["cash","card","mobile"],
        note:clsOpt?("車廂等級："+clsOpt.label+"（"+(clsOpt.note||"")+"），座位"+
          (seatPref==="aisle"?"靠走道":"靠窗")+"。遊戲票價概念，實際票價以官方為準。"):null,
        onPaid:function(){
          placeTicket={to:r.to,toName:r.toName,system:r.system,spawn:r.spawn||"platform",
            from:player.placeId||"taipei101",
            cls:clsOpt?clsOpt.id:"standard",clsLabel:clsOpt?clsOpt.label:(r.systemLabel||""),
            seatPref:seatPref,
            carNo:clsOpt&&clsOpt.id==="business"?6:(clsOpt&&clsOpt.id==="tengyun"?6:3+(fare%5)),
            seatNo:(4+(fare%14))+(seatPref==="aisle"?"C":"A")};
          playTone(1046,0.18,"sine",0.06,1568);
          if(r.direct){
            showToast("買票成功："+r.label+"。經連通口往月台上車",4600);
            rideTrain(placeTicket);return;
          }
          showToast("買票成功："+r.label+"（"+placeTicket.clsLabel+" "+placeTicket.carNo+"車 "+
            placeTicket.seatNo+"）。到閘門刷票進站，再到月台等車上車",5600);
          if(typeof phNotify==="function")phNotify("車票","「"+r.label+"」已購買，請到閘門刷票進站。","wallet");
          if(player.mode==="mrt"&&placeTicket)rideTrain(placeTicket);
        },
        onCancel:function(){showToast("已取消買票",3000);}});
    });
    wrap.appendChild(b);
    list.appendChild(wrap);
  });
  openPanel("travelPanel");
}
function pBoardPoint(x,z,system){
  pSign("上車處",4.5,1.0,x,3.2,z+1,0,"#17301f","#ffffff","列車停妥後上車");
  pAct(x,z,"月台上車處","上車",function(){
    if(!placeTicket){showToast("先買票、刷閘門，再來月台上車",4200);return;}
    if(placeTicket.system!==system){
      showToast("這班不是你的車（你的票是往"+placeTicket.toName+"）",4200);return;}
    var tr=null;
    for(var i=0;i<placeState.trains.length;i++)
      if(placeState.trains[i].system===system)tr=placeState.trains[i];
    if(!tr||tr.state!=="dwell"){
      showToast("列車還沒進站，在月台等一下（約每26秒一班）",4200);
      playTone(660,0.15,"sine",0.05,880);return;}
    rideTrain(placeTicket);
  },4.6);
}

/* ---------- Taichung MRT Green Line: rideable transfer ---------- */
function tcMrtFare(diff){
  var table=[0,20,20,20,20,20,25,25,25,30,35,35,40,40,45,50,50,50];
  return table[Math.min(diff,17)]||50;
}
function tcMrtRoutes(fromIdx){
  var from=TC_MRT_STATIONS[fromIdx],out=[];
  TC_MRT_STATIONS.forEach(function(st,i){
    if(i===fromIdx)return;
    var diff=Math.abs(i-fromIdx);
    out.push({to:st.id,toName:"捷運"+st.name+"站",
      label:"綠線 "+from.name+" → "+st.name+"（"+st.code+"）· "+diff+"站",
      fare:tcMrtFare(diff),system:"tc-mrt",systemLabel:"台中捷運綠線",
      spawn:(st.id==="thsr-taichung-station")?"tc-mrt-platform":"platform",
      _diff:diff});
  });
  out.sort(function(a,b){return a._diff-b._diff;});
  return out;
}
function pTcMrtGate(ox,z){
  var x1=ox-52,x2=ox+52,gap=5;
  pBox((ox-gap)-x1,2.0,0.4,0xdfe6ea,(x1+ox-gap)/2,1.0,z);
  pBox(x2-(ox+gap),2.0,0.4,0xdfe6ea,(ox+gap+x2)/2,1.0,z);
  pCol((x1+ox-gap)/2,z,((ox-gap)-x1)/2,0.35);
  pCol((ox+gap+x2)/2,z,(x2-(ox+gap))/2,0.35);
  for(var gx=-4;gx<=4;gx+=2){
    pBox(0.5,1.05,1.7,0x9fb4c0,ox+gx,0.55,z);
    pBox(0.12,0.7,1.2,0x2e7d4f,ox+gx+0.45,0.75,z);
  }
  var gateCol=pRegisterGate({x:ox,z:z,hw:gap,hd:0.9,tag:"gate",off:false});
  pSign("捷運綠線驗票閘門",12,1.3,ox,3.3,z+0.4,0,"#1d5c38","#ffffff",
    "買票後刷閘門進站 · 出站往大廳");
  pAct(ox,z+2.6,"捷運綠線閘門","刷票進站",function(){
    if(!placeTicket||placeTicket.system!=="tc-mrt"){
      showToast("先到捷運綠線自動售票機買票，再刷閘門進站（出站請走閘門另一側）",4600);
      playTone(220,0.2,"sine",0.05,160);return;}
    gateCol.manualUntil=Date.now()+9000;playTone(1568,0.12,"sine",0.05,1568);
    showToast("嗶！驗票成功，往月台候車（往"+placeTicket.toName+"）",4200);
  },3.8);
  pGateExit(gateCol,ox,z,"捷運綠線出站閘門");
  return gateCol;
}
function buildTcMrtStation(idx,ox,opts){
  opts=opts||{};
  var st=TC_MRT_STATIONS[idx],W=104;
  var prev=idx>0?TC_MRT_STATIONS[idx-1]:null;
  var next=idx<17?TC_MRT_STATIONS[idx+1]:null;
  /* ground apron + street backdrop: never a flat void */
  pFloor(W+110,210,0x93a884,ox,22,-0.06);
  pFloor(W+50,170,0xb9b3a4,ox,22,-0.03);
  /* concourse z 18..52 */
  pFloor(W,34,0xe9e4d6,ox,35,0.03);
  for(var gx=-W/2+5;gx<W/2;gx+=5)pFloor(0.09,33,0xcac2ae,ox+gx,35,0.045);
  for(var gz=23;gz<52;gz+=5)pFloor(W-1,0.09,0xcac2ae,ox,gz,0.045);
  pFloor(W,1.2,0x2e7d4f,ox,20.5,0.05);       /* green wayfinding strip */
  pBox(W,0.5,34,0xc7ced4,ox,8.4,35);
  for(var bx=-W/2+8;bx<W/2;bx+=16)pBox(0.4,0.5,32,0x9aa6b0,ox+bx,8.05,35);
  for(var lx=-W/2+10;lx<W/2;lx+=14)pBox(5,0.12,1.2,0xfff6da,ox+lx,7.9,35);
  /* side walls (east wall keeps a corridor opening at HSR Taichung) */
  pBox(0.5,7,34,0xe2dbc9,ox-W/2,3.5,35);pCol(ox-W/2,35,0.4,17);
  if(opts.corridor){
    pBox(0.5,7,6,0xe2dbc9,ox+W/2,3.5,21);pCol(ox+W/2,21,0.4,3);
    pBox(0.5,7,20,0xe2dbc9,ox+W/2,3.5,42);pCol(ox+W/2,42,0.4,10);
    pSign("← 連通口往高鐵台中站大廳",15,1.5,ox+W/2-1,5.2,28,-Math.PI/2,
      "#14532d","#ffffff","轉乘高鐵 / 台鐵新烏日站");
  }else{
    pBox(0.5,7,34,0xe2dbc9,ox+W/2,3.5,35);pCol(ox+W/2,35,0.4,17);
  }
  /* south glass front with wide exit doors */
  pBox(W/2-9,5.6,0.25,0x9fc4cc,ox-(W/4+4.5),2.8,52);
  pBox(W/2-9,5.6,0.25,0x9fc4cc,ox+(W/4+4.5),2.8,52);
  pCol(ox-(W/4+4.5),52,W/4-4.5,0.4);pCol(ox+(W/4+4.5),52,W/4-4.5,0.4);
  for(var mx=-W/2+6;mx<W/2;mx+=8)if(Math.abs(mx)>10)
    pBox(0.18,5.6,0.3,0x6b7f8e,ox+mx,2.8,52);
  pBox(W,1.5,0.5,0x2e7d4f,ox,7.4,52);
  pSign("捷運"+st.name+"站",20,2.2,ox,6.1,52.4,0,"#1d5c38","#ffffff",
    "台中捷運綠線 "+st.code+" · "+st.sub);
  pSign("出口 Exit",11,1.4,ox,4.9,51.7,Math.PI,"#14532d","#ffffff",
    "站外 · 公車 · 計程車");
  pSign("出口 Exit",11,1.4,ox,4.9,52.3,0,"#14532d","#ffffff",
    "捷運大廳 · 售票處 · 閘門");
  /* route strip + direction signs inside concourse */
  var stripText=(prev?"← "+prev.name+"　":"終點站　")+st.code+" "+st.name+
      (next?"　"+next.name+" →":"　終點站");
  pSign(stripText,34,1.7,ox,5.6,50.7,Math.PI,
    "#101820","#7ee2a8","台中捷運綠線 · 北屯總站 ↔ 高鐵台中站");
  pSign(stripText,34,1.7,ox,5.6,50.85,0,
    "#101820","#7ee2a8","台中捷運綠線 · 北屯總站 ↔ 高鐵台中站");
  pSign("月台 Platform ↓",14,1.5,ox,5.9,18.4,0,"#1d5c38","#ffffff",
    idx===17?"往北屯總站":(idx===0?"往高鐵台中站":"往北屯總站 / 往高鐵台中站"));
  pBox(W,3.2,0.4,0xdfe3e6,ox,6.8,18);
  /* ticket machines / service desk / shops / facilities */
  pTicketPoint(ox-34,44,tcMrtRoutes(idx),"捷運綠線自動售票機");
  pBox(9,1.15,1.4,0x2e7d4f,ox+34,0.6,44);pCol(ox+34,44,4.5,0.9);
  pSign("旅客服務台",8,1.1,ox+34,2.9,44.8,0,"#1d5c38","#ffffff","轉乘資訊");
  pAct(ox+34,47,"旅客服務台","詢問轉乘",function(){
    showToast("捷運"+st.name+"站（"+st.code+"）："+st.sub+
      "。綠線往北屯總站／往高鐵台中站，買票刷閘門到月台上車；站內有服務台、置物櫃與販賣機",6400);
  },4.6);
  pShop(ox-46,30,Math.PI/2,"旅客服務櫃台","台中捷運綠線");
  pShop(ox+46,42,-Math.PI/2,"飲料販賣機","捷運商品櫃台");
  pFacility(ox-46,44,"廁所","洗手間：男廁、女廁、無障礙廁所都在這裡（近似重建）");
  pFacility(ox+46,20,"置物櫃","寄物櫃：貴重物品請隨身攜帶");
  pVending(ox+38,20);
  for(var bI=0;bI<4;bI++)pBench(ox-18+bI*12,38,0,0);
  pStaff(ox+34,42.2,0,"站務員",0x2e7d4f,400+idx*7);
  pStaff(ox+6,15.4,0,"站務員",0x2e7d4f,500+idx*7);
  /* gates -> ramp -> platform -> train */
  pTcMrtGate(ox,18);
  pRamp(ox-14,-4,ox+14,18,1.0,0,"z");
  for(var si=0;si<6;si++)
    pFloor(28,3.9,0xd0d4d8,ox,15.6-si*3.7,0.1+si*0.17);
  pSign("出口 → 大廳",10,1.25,ox-24,4.6,2,0,"#14532d","#ffffff",
    "出站 · 轉乘 · 售票處");
  pSign("出口 → 大廳",10,1.25,ox+24,4.6,2,0,"#14532d","#ffffff",
    "出站 · 轉乘 · 售票處");
  var dirLabel=idx===17?"綠線月台 · 往北屯總站":
    (idx===0?"綠線月台 · 往高鐵台中站":
     "綠線月台 · 往北屯總站 / 往高鐵台中站");
  pPlatform(ox,-14,96,"tc-mrt",dirLabel);
  pBoardPoint(ox,-21,"tc-mrt");
  /* station-front street: pavement, road, trees, backdrop buildings */
  pFloor(W+40,26,0xd8d2c2,ox,65,0.02);
  pFloor(W+70,15,0x4c5257,ox,85,0.03);
  for(var dx2=-W/2;dx2<W/2;dx2+=10)pFloor(4,0.35,0xf2e6b8,ox+dx2,85,0.05);
  for(var tx2=-W/2+6;tx2<W/2;tx2+=13){pTree(ox+tx2,60,1.15);pLamp(ox+tx2+6,74);}
  pSign("公車站牌",4.5,1.6,ox-16,2.2,76,0,"#2e7d4f","#ffffff","往市區方向");
  pCyl(0.08,0.08,3.2,0x8a929a,ox-16,1.6,76);
  pSign("計程車乘車區",8,1.0,ox+18,2.6,76,0,"#c9a227","#17301f");
  pAct(ox+18,79,"計程車乘車區","叫計程車",function(){openTaxiPanel();},4.6);
  var cityCols=[0x8a97a3,0xa39a8a,0x7c8b96,0xb0a696,0x93a3ad];
  for(var cbx=-W/2-10;cbx<W/2+10;cbx+=19){
    var bh=11+Math.abs(((cbx+idx*13)*37)%14);
    pBox(15,bh,10,cityCols[Math.abs(cbx+idx)%cityCols.length],ox+cbx,bh/2,102);
    for(var wy=2.4;wy<bh-1;wy+=2.6)
      pBox(13,0.9,0.2,0xd8e6ee,ox+cbx,wy,96.9);
    pBox(16,0.5,11,0x5c666e,ox+cbx,bh+0.25,102);
  }
  if(st.id==="tc-mrt-city-hall"){
    pBox(30,15,12,0xb9c4cc,ox+30,7.5,90);
    pSign("台中市政府方向",14,1.8,ox+30,12,83.8,0,"#2e6f8e","#ffffff",
      "七期 · 國家歌劇院方向（近似重建）");
    pAct(ox+30,78,"市政府站出口","查看周邊",function(){
      showToast("市政府站：文心路/台灣大道口，往七期、國家歌劇院、秋紅谷方向（近似重建）",5600);
    },6);
  }
  if(st.id==="tc-mrt-forest-park"){
    pFloor(70,20,0x7fae62,ox-10,66,0.04);
    for(var pi=0;pi<9;pi++)pTree(ox-38+pi*8,62+(pi%3)*5,1.35);
    pSign("文心森林公園入口",15,1.8,ox-10,4.4,57,0,"#2e7d4f","#ffffff",
      "公園 · 圓滿戶外劇場方向");
    pAct(ox-10,59,"文心森林公園入口","查看周邊",function(){
      showToast("文心森林公園站：出站就是公園與圓滿戶外劇場方向（近似重建）",5600);
    },6);
  }
  pNpcArea(ox-44,22,ox+44,48,10,0);
  pNpcArea(ox-34,-22,ox+34,-8,7,1.0);
  pNpcArea(ox-40,56,ox+40,72,6,0);
}
function rideTrain(ticket){startRideScene(ticket);}

function pHallShell(w,z1,z2,signText,sub,accent){
  var cz=(z1+z2)/2,d=z2-z1;
  /* ground apron under/around the whole station: never void */
  pFloor(w+180,d+190,0x93a884,0,cz+6,-0.06);
  pFloor(w+60,d+70,0xb9b3a4,0,cz+2,-0.03);
  pFloor(w,d,0xe6e0d2,0,cz,0.03);
  for(var gx=-w/2+5;gx<w/2;gx+=5)pFloor(0.09,d-1,0xcac2ae,gx,cz,0.045);
  for(var gz=z1+5;gz<z2;gz+=5)pFloor(w-1,0.09,0xcac2ae,0,gz,0.045);
  pBox(w,0.5,d,0xc7ced4,0,9.2,cz);
  for(var bx=-w/2+8;bx<w/2;bx+=16)pBox(0.4,0.5,d-2,0x9aa6b0,bx,8.85,cz);
  pBox(w,1.6,0.5,accent,0,8.2,z2);
  pSign(signText,Math.min(34,w*0.6),3.0,0,6.2,z2+0.4,0,"#17301f","#ffffff",sub);
  /* glass front (plaza side) with wide exit doors in the middle */
  pBox(w/2-9,5.6,0.25,0x9fc4cc,-(w/4+4.5),2.8,z2);
  pBox(w/2-9,5.6,0.25,0x9fc4cc,(w/4+4.5),2.8,z2);
  pCol(-(w/4+4.5),z2,w/4-4.5,0.4);pCol((w/4+4.5),z2,w/4-4.5,0.4);
  for(var mx=-w/2+6;mx<w/2;mx+=8)if(Math.abs(mx)>10)pBox(0.18,5.6,0.3,0x6b7f8e,mx,2.8,z2);
  pSign("出口 Exit",12,1.5,0,5.9,z2-0.4,0,"#14532d","#ffffff","站前廣場 · 公車 · 計程車");
  pSign("出口 Exit",12,1.5,0,5.9,z2+0.4,0,"#14532d","#ffffff","大廳 · 售票處 · 閘門");
  /* back wall above the gate line (platform side stays open below) */
  pBox(w,4.6,0.4,0xdfe3e6,0,6.9,z1);
  pSign("月台 Platform",14,1.5,0,5.6,z1+0.4,0,"#17301f","#ffd98a","刷票進站 · 出站往大廳");
  for(var x=-w/2+4;x<w/2;x+=12){
    pCyl(0.35,0.35,9,0xaeb6bd,x,4.5,z2-1);
    pCyl(0.35,0.35,9,0xaeb6bd,x,4.5,z1+1);
    pBox(1.1,0.5,1.1,0x8a929a,x,0.25,z2-1);
  }
  pBox(0.5,7,d,0xe2dbc9,-w/2,3.5,cz);pCol(-w/2,cz,0.4,d/2);
  pBox(0.5,7,d,0xe2dbc9,w/2,3.5,cz);pCol(w/2,cz,0.4,d/2);
  for(var lx=-w/2+10;lx<w/2;lx+=14)pBox(5,0.12,1.2,0xfff6da,lx,8.7,cz);
  /* station-front city backdrop: buildings + trees close the horizon
     so the plaza never reads as a flat orange/grey void at dusk */
  var cityCols=[0x8a97a3,0xa39a8a,0x7c8b96,0xb0a696,0x93a3ad];
  for(var cbx=-w/2-24;cbx<w/2+24;cbx+=19){
    var bh=11+Math.abs((cbx*37)%14),bc=cityCols[Math.abs(cbx)%cityCols.length];
    pBox(15,bh,10,bc,cbx,bh/2,z2+54);
    for(var wy=2.4;wy<bh-1;wy+=2.6)pBox(13,0.9,0.2,0xd8e6ee,cbx,wy,z2+48.9);
    pBox(16,0.5,11,0x5c666e,cbx,bh+0.25,z2+54);
  }
  for(var ctx2=-w/2;ctx2<w/2;ctx2+=15)pTree(ctx2+5,z2+40,1.25);
}
function pPlaza(w,z1,z2,label){
  var cz=(z1+z2)/2;
  pFloor(w+70,z2-z1+40,0x9db98a,0,cz,-0.02);
  pFloor(w,z2-z1,0xd8d2c2,0,cz,0.02);
  pFloor(w+70,14,0x4c5257,0,z2+10,0.03);
  for(var x=-w/2+6;x<w/2;x+=13){pTree(x,z1+5,1.15);pLamp(x+6,z2-3);}
  pSign(label,16,2.2,0,4.6,z1+2,0,"#17301f","#ffd98a","站前廣場");
  /* scooter + car parking */
  for(var i=0;i<10;i++){
    pBox(0.7,1.0,1.9,[0xc94f4f,0x3f6fb5,0xe8e8e8,0x333a40][i%4],-w/2+6+i*1.6,0.5,z2-6);
  }
  pSign("機車停車區",7,1.0,-w/2+13,2.6,z2-6,0,"#2e6f8e","#ffffff");
  for(var j=0;j<5;j++){
    var cx=w/2-24+j*6;
    pBox(2.0,0.65,4.4,[0xe8e8e8,0x8a929a,0x3f6fb5,0xc94f4f,0x2b2f36][j],cx,0.55,z2-6);
    pBox(1.8,0.6,2.2,0x22303c,cx,1.15,z2-6.2);
    pCol(cx,z2-6,1.1,2.3);
  }
  pSign("汽車停車場 · 接送區",10,1.0,w/2-12,2.8,z2-6,0,"#2e6f8e","#ffffff");
  pSign("公車站牌",4.5,1.6,-16,2.2,z2+2,0,"#2e7d4f","#ffffff","往市區方向");
  pCyl(0.08,0.08,3.2,0x8a929a,-16,1.6,z2+2);
  pSign("計程車乘車區",8,1.0,18,2.6,z2+2,0,"#c9a227","#17301f");
  pAct(18,z2+5,"計程車乘車區","叫計程車",function(){openTaxiPanel();},4.6);
}
function buildStation(cfg){
  var w=cfg.w||118;
  placeState.bounds={x1:-w/2-26,x2:w/2+26,z1:-78,z2:96};
  pPlaza(w,34,72,cfg.name);
  pHallShell(w,-4,34,cfg.name,cfg.sub,cfg.accent);
  pTicketPoint(-w/2+12,24,cfg.routes,cfg.systemLabel+"自動售票機");
  /* staffed counter + service desk */
  pBox(12,1.15,1.4,0x8a6a4a,-w/2+14,0.6,14);pCol(-w/2+14,14,6,0.9);
  pSign("售票處",7,1.1,-w/2+14,2.9,14.8,0,"#17301f","#ffffff");
  pAct(-w/2+14,17,"售票處","買票",function(){openTravelPanel(cfg.routes);},4.6);
  pBox(8,1.15,1.4,0x2e6f8e,w/2-16,0.6,26);pCol(w/2-16,26,4,0.9);
  pSign("旅客服務台",8,1.1,w/2-16,2.9,26.8,0,"#17301f","#ffffff","轉乘資訊");
  pAct(w/2-16,29,"旅客服務台","詢問轉乘",function(){
    showToast(cfg.transfer,6200);},4.6);
  /* shops both sides (unknown = 待貢獻) */
  var shopNames=cfg.shops||["旅客服務中心","飲料販賣機","伴手禮商店","置物櫃服務"];
  for(var i=0;i<4;i++){
    var sx=(i%2===0)?-w/2+7:w/2-7, sz=4+Math.floor(i/2)*13;
    pShop(sx,sz,i%2===0?Math.PI/2:-Math.PI/2,shopNames[i],
      "商店餐廳");
  }
  pVending(w/2-8,20);
  pStaff(w/2-16,24.2,0,"站務員",0x2e6f8e,101);
  pStaff(6,-1.2,0,"站務員",0xe8720c,202);
  pSign("出口 → 站前廣場",11,1.25,0,5.5,33,0,"#14532d","#ffffff","公車 · 計程車 · 停車場");
  pSign("← 售票處 · 閘門 →",13,1.4,0,4.6,10,0,"#17301f","#ffd98a","買票刷閘門往月台");
  pFacility(w/2-8,14,"廁所","洗手間：男廁、女廁、無障礙廁所都在這裡（近似重建）");
  pFacility(-w/2+8,4,"置物櫃","寄物櫃：投幣置物，貴重物品請隨身攜帶");
  pFacility(w/2-8,4,"飲水機","飲水機：冰溫熱三種水溫");
  for(var bI=0;bI<4;bI++)pBench(-18+bI*12,20,0,0);
  pSign(cfg.board,Math.min(44,w*0.72),2.0,0,5.4,2,0,"#101820","#7ee2a8","列車資訊（遊戲班表）");
  pGateLine(-4,-w/2,w/2,cfg.systemLabel);
  pRamp(-14,-12,14,-4,1.0,0,"z");
  pFloor(28,9,0xd0d4d8,0,-8,0.5);
  var tr=pPlatform(0,-24,w-6,cfg.system,cfg.platformSign);
  pBoardPoint(0,-31,cfg.system);
  pNpcArea(-w/2+10,0,w/2-10,30,12,0);
  pNpcArea(-34,-30,34,-16,8,1.0);
  pNpcArea(-40,40,40,66,7,0);
  if(cfg.extras)cfg.extras(w);
  return tr;
}
var ROUTES={
  taipeiMainThsr:[
    {to:"thsr-taichung-station",toName:"高鐵台中站",label:"高鐵 台北 → 台中",fare:700,system:"thsr",systemLabel:"台灣高鐵"},
    {to:"thsr-changhua-station",toName:"高鐵彰化站（田中）",label:"高鐵 台北 → 彰化（田中）",fare:820,system:"thsr",systemLabel:"台灣高鐵"}],
  taipeiMainTra:[
    {to:"changhua-station",toName:"彰化火車站",label:"台鐵 台北 → 彰化",fare:330,system:"tra",systemLabel:"台鐵"},
    {to:"huatan-station",toName:"花壇火車站",label:"台鐵 台北 → 花壇（家鄉）",fare:345,system:"tra",systemLabel:"台鐵"}],
  taichungThsr:[
    {to:"taipei-main-station",toName:"台北車站",label:"高鐵 台中 → 台北",fare:700,system:"thsr",systemLabel:"台灣高鐵",spawn:"platform"},
    {to:"thsr-changhua-station",toName:"高鐵彰化站（田中）",label:"高鐵 台中 → 彰化（田中）",fare:150,system:"thsr",systemLabel:"台灣高鐵"}],
  changhuaThsr:[
    {to:"taipei-main-station",toName:"台北車站",label:"高鐵 彰化（田中）→ 台北",fare:820,system:"thsr",systemLabel:"台灣高鐵",spawn:"platform"},
    {to:"thsr-taichung-station",toName:"高鐵台中站",label:"高鐵 彰化（田中）→ 台中",fare:150,system:"thsr",systemLabel:"台灣高鐵"}],
  changhuaTra:[
    {to:"taipei-main-station",toName:"台北車站",label:"台鐵 彰化 → 台北",fare:330,system:"tra",systemLabel:"台鐵",spawn:"platform"},
    {to:"huatan-station",toName:"花壇火車站",label:"台鐵 彰化 → 花壇（家鄉）",fare:25,system:"tra",systemLabel:"台鐵"}],
  huatanTra:[
    {to:"changhua-station",toName:"彰化火車站",label:"台鐵 花壇 → 彰化",fare:25,system:"tra",systemLabel:"台鐵"},
    {to:"taipei-main-station",toName:"台北車站",label:"台鐵 花壇 → 台北",fare:345,system:"tra",systemLabel:"台鐵",spawn:"platform"}],
  xinwuriTra:[
    {to:"changhua-station",toName:"彰化火車站",label:"台鐵 新烏日 → 彰化",fare:50,system:"tra",systemLabel:"台鐵（新烏日轉乘）",direct:true},
    {to:"huatan-station",toName:"花壇火車站",label:"台鐵 新烏日 → 花壇（家鄉）",fare:65,system:"tra",systemLabel:"台鐵（新烏日轉乘）",direct:true}]
};
function buildTaipeiMain(){
  var w=150;
  placeState.bounds={x1:-104,x2:348,z1:-86,z2:104};
  pPlaza(w,38,78,"台北車站");
  /* street surfaces + name signs around the station (map-checked) */
  pFloor(220,18,0x4c5257,0,92,0.03);
  pFloor(220,16,0x4c5257,0,-78,0.03);
  pFloor(16,190,0x4c5257,-96,0,0.03);
  pFloor(16,190,0x4c5257,96,0,0.03);
  pSign("忠孝西路一段",16,1.7,-40,4.0,86,0,"#17301f","#ffd98a","站前南側 · 中國信託站前分行在東南側");
  pSign("北平西路 · 市民大道",18,1.7,0,4.0,-70,Math.PI,"#17301f","#ffd98a","站北側");
  pSign("承德路 · 重慶北路",17,1.7,-88,4.0,40,Math.PI/2,"#17301f","#ffd98a","站西側");
  pSign("中山北路",14,1.7,88,4.0,40,-Math.PI/2,"#17301f","#ffd98a","站東側");
  pHallShell(w,-2,38,"台北車站","Taipei Main Station · 台鐵/高鐵/捷運",0x8a4a3a);
  /* black-white checker hall floor hint */
  for(var ix=-6;ix<7;ix++)for(var iz=0;iz<4;iz++)
    if((ix+iz)%2===0)pFloor(9,8,0x3c4248,ix*9+4.5,6+iz*8,0.045);
  pTicketPoint(-58,28,ROUTES.taipeiMainThsr,"高鐵自動售票機");
  pTicketPoint(44,28,ROUTES.taipeiMainTra,"台鐵自動售票機");
  pBox(14,1.15,1.4,0x8a6a4a,-58,0.6,18);pCol(-58,18,7,0.9);
  pSign("高鐵售票處",8,1.1,-58,2.9,18.8,0,"#e8720c","#ffffff");
  pAct(-58,21,"高鐵售票處","買票",function(){openTravelPanel(ROUTES.taipeiMainThsr);},4.6);
  pBox(14,1.15,1.4,0x2e6f8e,52,0.6,18);pCol(52,18,7,0.9);
  pSign("台鐵售票處",8,1.1,52,2.9,18.8,0,"#2e6f8e","#ffffff");
  pAct(52,21,"台鐵售票處","買票",function(){openTravelPanel(ROUTES.taipeiMainTra);},4.6);
  pBox(9,1.15,1.4,0x2e7d4f,0,0.6,30);pCol(0,30,4.5,0.9);
  pSign("旅客服務台",8,1.1,0,2.9,30.8,0,"#17301f","#ffffff","台鐵/高鐵/捷運轉乘");
  pAct(0,33,"旅客服務台","詢問轉乘",function(){
    showToast("轉乘：西側高鐵閘門、東側台鐵閘門；捷運淡水信義線/板南線與K區地下街在東側樓梯下樓（遊戲近似重建）",7000);},4.6);
  ["一風堂","大河屋燒肉丼","偷飯賊","阿珠媽韓式烤肉"].forEach(function(nm,i){
    pShop(i%2===0?-68:68,4+Math.floor(i/2)*13,
      i%2===0?Math.PI/2:-Math.PI/2,nm,"微風台北車站 · 商店餐廳");});
  pFacility(66,30,"廁所","洗手間在東側（近似重建）");
  pFacility(-66,30,"置物櫃","寄物櫃在西側大廳邊");
  for(var bI=0;bI<5;bI++)pBench(-24+bI*12,22,0,0);
  pSign("南下高鐵 → 台中 · 彰化（田中）　台鐵 → 彰化 · 花壇",52,2.0,0,5.6,2,0,"#101820","#7ee2a8","列車資訊（遊戲班表）");
  /* THSR west platform, TRA east platform */
  pBox(0.5,3,60,0xd8dde2,0,1.5,-32);pCol(0,-32,0.4,30);
  (function(){
    var saveX=0;
    /* west gate+platform via translated helpers: build manually */
  })();
  buildSidePlatform(-40,"thsr","高鐵月台 · 往台中/彰化（田中）/左營","高鐵");
  buildSidePlatform(40,"tra","台鐵月台 · 往彰化/花壇/高雄","台鐵");
  /* MRT concourse + underground mall sub-area east */
  buildTaipeiMainMrt();
  pSign("捷運 · K區地下街 ↓",14,1.6,84,4.2,30,-Math.PI/2,"#c1272d","#ffffff","淡水信義線/板南線");
  pAct(80,30,"捷運轉乘層樓梯","下樓到捷運/地下街",function(){
    player.x=238;player.z=44;player.yaw=Math.PI;player.groundY=0;player.y=0;
    setLoc("台北車站捷運轉乘層","淡水信義線 · 板南線 · K區地下街");
    showToast("到了捷運轉乘層：買票刷閘門可搭回台北101／世貿站",5200);
  },5);
  pNpcArea(-64,2,64,34,16,0);
  pNpcArea(-60,44,60,72,9,0);
}
function buildSidePlatform(cx,system,signText,sysLabel){
  /* gate line at z=-2 across this half */
  var x1=cx-34,x2=cx+34,gap=5;
  pBox((cx-gap)-x1,2.2,0.4,0xdfe6ea,(x1+cx-gap)/2,1.1,-2);
  pBox(x2-(cx+gap),2.2,0.4,0xdfe6ea,(cx+gap+x2)/2,1.1,-2);
  pCol((x1+cx-gap)/2,-2,((cx-gap)-x1)/2,0.35);
  pCol((cx+gap+x2)/2,-2,(x2-(cx+gap))/2,0.35);
  for(var gx=-4;gx<=4;gx+=2){pBox(0.5,1.05,1.7,0x9fb4c0,cx+gx,0.55,-2);
    pBox(0.12,0.7,1.2,0xe8720c,cx+gx+0.45,0.75,-2);}
  var gateCol=pRegisterGate({x:cx,z:-2,hw:gap,hd:0.9,tag:"gate",off:false});
  pSign(sysLabel+"驗票閘門",11,1.3,cx,3.4,-1.6,0,"#17301f","#ffd98a","刷票/刷卡進站");
  pAct(cx,0.6,sysLabel+"閘門","刷票進站",function(){
    if(!placeTicket){showToast("還沒有車票，先到自動售票機買票",4200);return;}
    if(placeTicket.system!==system){showToast("這是"+sysLabel+"閘門，你的票不是這個系統",4200);return;}
    gateCol.manualUntil=Date.now()+9000;playTone(1568,0.12,"sine",0.05,1568);
    showToast("嗶！驗票成功，往"+sysLabel+"月台候車",4200);
  },3.8);
  pGateExit(gateCol,cx,-2,sysLabel+"出站閘門");
  pRamp(cx-12,-10,cx+12,-2,1.0,0,"z");
  pFloor(24,9,0xd0d4d8,cx,-6,0.5);
  pPlatform(cx,-22,66,system,signText);
  pBoardPoint(cx,-29,system);
  pNpcArea(cx-26,-28,cx+26,-14,7,1.0);
}
function buildTaipeiMainMrt(){
  var ox=260;
  pFloor(120,110,0xcfd4d8,ox,0,0.0);
  pBox(120,0.5,110,0xb8c4cc,ox,8.6,0);
  pSign("台北車站捷運站",22,2.6,ox,5.8,46,0,"#c1272d","#ffffff","淡水信義線 · 板南線");
  pSign("K區地下街",14,1.8,ox-44,4.4,30,Math.PI/2,"#2e6f8e","#ffffff","東森廣場 · 忠孝西路一段47號B1");
  ["丸龜製麵","薩莉亞 Saizeriya","寶雅","大創 DAISO"].forEach(function(nm,i){pShop(ox-52,-6+i*13,Math.PI/2,nm,"K區地下街 · 東森廣場");});
  pTicketPoint(ox-30,36,[{to:"taipei101",toName:"台北101／世貿站",
    label:"捷運 台北車站 → 台北101／世貿",fare:30,system:"mrt",
    systemLabel:"台北捷運淡水信義線"}],"捷運自動售票機");
  pFacility(ox+48,36,"廁所","捷運站洗手間（近似重建）");
  pFacility(ox+48,24,"置物櫃","捷運寄物櫃");
  /* MRT gate + platform */
  var z=16,x1=ox-56,x2=ox+56,gap=5;
  pBox((ox-gap)-x1,2.0,0.4,0xdfe6ea,(x1+ox-gap)/2,1.0,z);
  pBox(x2-(ox+gap),2.0,0.4,0xdfe6ea,(ox+gap+x2)/2,1.0,z);
  pCol((x1+ox-gap)/2,z,((ox-gap)-x1)/2,0.35);
  pCol((ox+gap+x2)/2,z,(x2-(ox+gap))/2,0.35);
  for(var gx=-4;gx<=4;gx+=2)pBox(0.5,1.05,1.7,0x9fb4c0,ox+gx,0.55,z);
  var gateCol=pRegisterGate({x:ox,z:z,hw:gap,hd:0.9,tag:"gate",off:false});
  pSign("捷運驗票閘門",11,1.3,ox,3.2,z+0.4,0,"#c1272d","#ffffff","刷票/刷卡進站");
  pAct(ox,z+2.6,"捷運閘門","刷票進站",function(){
    if(!placeTicket||placeTicket.system!=="mrt"){
      showToast("先到捷運自動售票機買往台北101／世貿的票",4200);return;}
    gateCol.manualUntil=Date.now()+9000;playTone(1568,0.12,"sine",0.05,1568);
    showToast("嗶！進站成功，往淡水信義線月台",4200);
  },3.8);
  pGateExit(gateCol,ox,z,"捷運出站閘門");
  pRamp(ox-12,2,ox+12,16,1.0,0,"z");
  pPlatform(ox,-14,104,"mrt","淡水信義線月台 · 往象山（台北101／世貿）");
  pBoardPoint(ox,-21,"mrt");
  pSign("板南線轉乘 →",12,1.4,ox+44,4.0,8,-Math.PI/2,"#0070bd","#ffffff","往南港展覽館/頂埔");
  pAct(ox-48,44,"回地面大廳樓梯","上樓回台北車站大廳",function(){
    player.x=74;player.z=30;player.yaw=Math.PI/2;player.groundY=0;player.y=0;
    setLoc("台北車站","地面大廳 · 台鐵/高鐵/捷運");
  },5);
  pNpcArea(ox-44,20,ox+44,42,12,0);
  pNpcArea(ox-36,-20,ox+36,-8,8,1.0);
}

function buildPlaceById(id){
  if(id==="taipei-main-station"){buildTaipeiMain();return;}
  if(id==="thsr-taichung-station"){
    buildStation({name:"高鐵台中站",shops:["麥當勞","星巴克","一風堂","玉珍齋"],sub:"THSR Taichung · 烏日區站區二路8號",
      system:"thsr",systemLabel:"高鐵",accent:0xe8720c,w:132,routes:ROUTES.taichungThsr,
      board:"北上 → 台北　南下 → 彰化（田中）/左營",
      platformSign:"高鐵月台 · 島式月台（近似重建）",
      transfer:"三鐵共站：2樓通廊往台鐵新烏日站，捷運綠線高鐵台中站也在站區；客運轉運站、計程車與接送區在站前。",
      extras:function(w){
        /* transfer corridor to TRA Xinwuri (same building, real) */
        pBox(16,5.5,10,0xdfe6ea,w/2+6,2.75,18);
        pBox(16,0.4,10,0x9fb2bd,w/2+6,5.7,18);
        pSign("台鐵新烏日站連通口 →",15,1.6,w/2-4,4.4,18,-Math.PI/2,"#2e6f8e","#ffffff","轉乘台鐵往彰化/花壇");
        pSign("轉乘台鐵 Transfer",12,1.3,w/2-10,3.6,23,0,"#2e6f8e","#ffffff","新烏日站 · 縱貫線");
        pTicketPoint(w/2-16,10,ROUTES.xinwuriTra,"新烏日台鐵售票");
        pAct(w/2-6,18,"台鐵新烏日站連通口","買台鐵票轉乘",function(){
          openTravelPanel(ROUTES.xinwuriTra);},5);
        pStaff(w/2-12,20,0,"轉乘服務",0x2e7d4f,303);
        /* Taichung MRT Green Line: real rideable transfer station
           west of the hall, joined by a walkable corridor. */
        placeState.bounds.x1=-322;
        buildTcMrtStation(17,-240,{corridor:true});
        /* open the hall west wall at the corridor (z 24..32) */
        placeState.colliders=placeState.colliders.filter(function(c){
          return !(c.x===-w/2&&c.z===15&&c.hw===0.4&&c.hd===19);});
        pCol(-w/2,10,0.4,14);pCol(-w/2,33,0.4,1);
        var wallKids=placeState.group.children.slice();
        wallKids.forEach(function(o){
          if(o.isMesh&&Math.abs(o.position.x+w/2)<0.01&&
             Math.abs(o.position.z-15)<0.01&&o.position.y===3.5)
            placeState.group.remove(o);});
        pBox(0.5,7,28,0xe2dbc9,-w/2,3.5,10);
        pBox(0.5,7,2,0xe2dbc9,-w/2,3.5,33);
        pBox(0.5,2.2,8,0xe2dbc9,-w/2,5.9,28);
        /* corridor hall <-> MRT concourse (x -188..-66, z 24..32) */
        pFloor(124,10,0xd8d2c2,-127,28,0.04);
        pFloor(124,1.2,0x2e7d4f,-127,25.2,0.06);
        for(var cwx=-180;cwx<-70;cwx+=10)pFloor(5,0.5,0xb9b3a4,cwx,28,0.055);
        pBox(124,6,0.4,0xe2dbc9,-127,3,23.8);pCol(-127,23.8,62,0.35);
        pBox(124,6,0.4,0xe2dbc9,-127,3,32.2);pCol(-127,32.2,62,0.35);
        pBox(124,0.4,10,0xc7ced4,-127,6.2,28);
        for(var cpx=-176;cpx<-76;cpx+=20){
          pCyl(0.3,0.3,6,0xaeb6bd,cpx,3,24.6);
          pCyl(0.3,0.3,6,0xaeb6bd,cpx,3,31.4);
          pBox(6,0.12,1.1,0xfff6da,cpx+10,5.9,28);
        }
        pSign("捷運綠線 →",12,1.5,-78,4.8,28,Math.PI/2,"#1d5c38","#ffffff",
          "高鐵台中站 · 往北屯總站");
        pSign("← 捷運綠線 高鐵台中站",16,1.5,-58,4.8,28,-Math.PI/2,
          "#1d5c38","#ffffff","連通口 · 往市政府/文心森林公園/北屯總站");
        pSign("高鐵台中站大廳 →",13,1.5,-176,4.8,28,-Math.PI/2,
          "#14532d","#ffffff","轉乘高鐵 / 台鐵新烏日站 / 出站");
        pNpcArea(-170,26,-86,30,5,0);
        pAct(-60,28,"捷運綠線連通口","走連通口前往捷運站",function(){
          player.x=-196;player.z=28;player.yaw=Math.PI/2;
          player.velX=0;player.velZ=0;player.vy=0;
          player.groundY=placeGroundY();player.y=player.groundY;
          setLoc("捷運綠線高鐵台中站","連通口 · 往捷運大廳買票刷閘門");
          showToast("經連通口到了捷運綠線高鐵台中站：買票、刷閘門、到月台上車（往北屯總站）",5600);
        },5);
        pAct(-196,28,"連通口（往高鐵大廳）","走連通口回高鐵大廳",function(){
          player.x=-58;player.z=28;player.yaw=-Math.PI/2;
          player.velX=0;player.velZ=0;player.vy=0;
          player.groundY=placeGroundY();player.y=player.groundY;
          setLoc("高鐵台中站","大廳 · 出口往站前廣場，閘門往月台");
          showToast("回到高鐵台中站大廳：出站往站前廣場，買票刷閘門可搭高鐵離開",5200);
        },5);
        pStaff(-58,24.6,0,"轉乘服務",0x2e7d4f,606);
        pSign("客運轉運站",10,1.2,-30,3.4,80,0,"#2e6f8e","#ffffff");
        pSign("出口 → 站前廣場",13,1.4,0,4.4,76,0,"#14532d","#ffffff","客運 · 計程車 · 接送區");
      }});
    return;
  }
  if(id==="thsr-changhua-station"){
    buildStation({name:"高鐵彰化站（田中）",shops:["星巴克","摩斯漢堡","高鐵便當","萬益食品"],sub:"THSR Changhua · 田中鎮站區路二段99號",
      system:"thsr",systemLabel:"高鐵",accent:0xe8720c,w:112,routes:ROUTES.changhuaThsr,
      board:"北上 → 台中/台北　南下 → 雲林/左營",
      platformSign:"高鐵月台 · 側式月台（近似重建）",
      transfer:"接駁：快捷公車往員林轉運站、客運往田中火車站；台鐵田中支線新田中站興建中（公開資料），目前以公車/計程車轉乘。",
      extras:function(w){
        pSign("新田中站（興建中）",13,1.4,w/2-4,4.2,18,-Math.PI/2,"#6b7280","#ffffff","台鐵田中支線");
        pSign("接駁巴士站",10,1.4,-24,3.2,80,0,"#2e7d4f","#ffffff","往員林/田中");
        pAct(-24,76,"接駁巴士站","搭接駁車",function(){
          openTravelPanel([
            {to:"changhua-station",toName:"彰化火車站",label:"接駁巴士 高鐵彰化站 → 彰化火車站",fare:40,system:"bus",systemLabel:"接駁巴士",spawn:"hall"},
            {to:"huatan-station",toName:"花壇火車站",label:"接駁巴士 高鐵彰化站 → 花壇（家鄉）",fare:45,system:"bus",systemLabel:"接駁巴士",spawn:"hall"}]);
        },5);
        pSign("往田中市區 →",10,1.2,30,3.2,84,0,"#2e6f8e","#ffffff");
      }});
    return;
  }
  if(id==="changhua-station"){
    buildStation({name:"彰化火車站",shops:["台鐵便當（彰化販賣臺）","旅遊服務中心","伴手禮商店","飲料販賣機"],sub:"台鐵縱貫線 · 山海線分歧",
      system:"tra",systemLabel:"台鐵",accent:0x2e6f8e,w:112,routes:ROUTES.changhuaTra,
      board:"北上 → 台北　南下 → 花壇/員林/高雄",
      platformSign:"台鐵月台 · 往花壇方向請看指標",
      transfer:"彰化站可轉乘公車往高鐵彰化站（田中）、花壇鄉；扇形車庫在站旁方向（近似重建，未複製官方素材）。",
      extras:function(w){
        pSign("扇形車庫方向 →",12,1.4,w/2-2,4.0,52,-Math.PI/2,"#8a6a4a","#ffffff","鐵道文化景點");
        pSign("往彰化市區 · 阿美素食（陳稜路231號）↓",20,1.5,0,4.4,84,0,"#2e7d4f","#ffffff");
        pAct(0,80,"彰化市區入口","走進彰化市",function(){enterPlace("changhua-city");},6);
        pSign("公車站 · 往花壇/高鐵彰化站",15,1.3,-28,3.2,80,0,"#2e7d4f","#ffffff");
        pAct(-28,76,"公車站","搭公車",function(){
          openTravelPanel([
            {to:"huatan-township",toName:"花壇鄉",label:"公車 彰化 → 花壇市區（家鄉）",fare:30,system:"bus",systemLabel:"彰化客運（遊戲）",spawn:"town"},
            {to:"thsr-changhua-station",toName:"高鐵彰化站（田中）",label:"公車 彰化 → 高鐵彰化站（田中）",fare:40,system:"bus",systemLabel:"接駁公車",spawn:"hall"}]);
        },5);
      }});
    return;
  }
  if(id==="huatan-station"){
    buildStation({name:"花壇火車站",shops:["茉莉花壇夢想館","進發早點","許記花壇肉羹","旅客服務"],sub:"家鄉車站 · 台鐵縱貫線",
      system:"tra",systemLabel:"台鐵",accent:0x2e7d4f,w:96,routes:ROUTES.huatanTra,
      board:"北上 → 彰化/台北　南下 → 大村/員林",
      platformSign:"花壇站月台 · 回家了",
      transfer:"出站就是花壇市區：茉莉花壇夢想館在站旁，花壇鄉公所、圖書館、市場都在步行範圍（遊戲近似重建）。",
      extras:function(w){
        /* 茉莉花壇夢想館 (old granary beside station, public info) */
        pBox(20,7,12,0xd8c9a8,-w/2-2,3.5,52);
        pBox(21,0.6,13,0x8a6a4a,-w/2-2,7.3,52);
        pSign("茉莉花壇夢想館",15,2.0,-w/2-2,5.2,58.2,0,"#7a5c2e","#ffffff","舊穀倉 · 茉莉花文化");
        pCol(-w/2-2,52,10,6);
        pAct(-w/2-2,62,"茉莉花壇夢想館","參觀",function(){
          showToast("茉莉花壇夢想館：花壇是茉莉花的故鄉，舊穀倉改成的文化館（近似重建）",5600);
          if(typeof advFlag==="function")advFlag("huatanDream");
        },6);
        pSign("往花壇市區 ↓",12,1.6,0,4.4,84,0,"#2e7d4f","#ffffff","中山路/彰員路");
        pAct(0,80,"花壇市區入口","走進花壇市區",function(){
          enterPlace("huatan-township","station");
        },6);
      }});
    return;
  }
  var tcIdx=tcMrtIndex(id);
  if(tcIdx>=0&&id!=="thsr-taichung-station"){
    placeState.bounds={x1:-82,x2:82,z1:-78,z2:112};
    buildTcMrtStation(tcIdx,0,{standalone:true});
    return;
  }
  if(id==="huatan-township"){buildHuatanTownship();return;}
  if(id==="changhua-city"){buildChanghuaCity();return;}
}
/* ---------- Huatan township: chunk-streamed hometown ---------- */
var HUATAN_LANDMARKS=[
 {name:"花壇火車站",x:0,z:0,sub:"台鐵縱貫線",color:0x2e7d4f,enter:"huatan-station"},
 {name:"茉莉花壇夢想館",x:-8,z:-46,sub:"花壇街273號 · 舊穀倉 · 出站左轉步行2分鐘",color:0x7a5c2e},
 {name:"花壇鄉公所",x:132,z:-186,sub:"中山路二段182號",color:0x2e6f8e},
 {name:"花壇鄉立圖書館",x:-70,z:-96,sub:"中正路72號",color:0x5c7a3a},
 {name:"花壇國中",x:168,z:-196,sub:"彰員路二段580號",color:0xb08954},
 {name:"花壇國小",x:-96,z:-40,sub:"花壇市區",color:0xc9a227},
 {name:"白沙國小",x:26,z:330,sub:"白沙村彰員路三段",color:0xc9a227},
 {name:"白沙坑文德宮",x:186,z:-330,sub:"彰員路三段 · 福德老爺",color:0xa33b3b},
 {name:"花壇農會",x:20,z:-46,sub:"花壇街273號 · 夢想館旁",color:0x2e7d4f},
 {name:"戶政事務所",x:140,z:-124,sub:"彰員路二段507號",color:0x6b7f8e},
 {name:"花壇衛生所",x:-58,z:-70,sub:"中正路",color:0x7fb3c8},
 {name:"花壇分駐所",x:-84,z:-118,sub:"中正路1號",color:0x2b3a5c},
 {name:"消防局花壇分隊",x:146,z:-106,sub:"彰員路二段497號",color:0xc94f4f},
 {name:"彰化監理站",x:46,z:120,sub:"中山路二段457號",color:0x6b7f8e},
 {name:"橋頭磚雕藝術公園",x:-150,z:210,sub:"橋頭村",color:0x8a6a4a},
 {name:"花壇磚瓦窯文化館",x:170,z:150,sub:"磚窯文化",color:0xa35c3a},
 {name:"花壇市場",x:-120,z:-16,sub:"市區市場（近似位置）",color:0xd98a3a},
 {name:"水豚小屋",x:120,z:-60,sub:"通用休息點 · 不是私人住宅",color:0x7a5c2e,hut:true}
];
function huatanRoads(){
  /* main roads (concept layout, near-real): returns segments */
  return [
    {x1:70,z1:-620,x2:70,z2:620,w:17,name:"中山路（台1線）"},
    {x1:196,z1:-620,x2:176,z2:-160,w:15,name:"彰員路（137縣道）"},
    {x1:176,z1:-160,x2:158,z2:180,w:15,name:"彰員路（137縣道）"},
    {x1:158,z1:180,x2:140,z2:620,w:15,name:"彰員路（137縣道）"},
    {x1:340,z1:-620,x2:320,z2:620,w:16,name:"東彰路"},
    {x1:-620,z1:120,x2:620,z2:96,w:13,name:"番花路（144縣道）"},
    {x1:-620,z1:-240,x2:620,z2:-228,w:13,name:"花秀路（54縣道）"},
    {x1:-80,z1:300,x2:620,z2:430,w:12,name:"三芬路（68縣道）往芬園"},
    {x1:-620,z1:-40,x2:620,z2:-52,w:11,name:"中正路"},
    {x1:-120,z1:-420,x2:-96,z2:420,w:10,name:"花壇街"}
  ];
}
function pRoadSeg(r,parent){
  var dx=r.x2-r.x1,dz=r.z2-r.z1,len=Math.hypot(dx,dz),ang=Math.atan2(dx,dz);
  var cx=(r.x1+r.x2)/2,cz=(r.z1+r.z2)/2;
  var m=pBox(r.w,0.06,len,0x4c5257,cx,0.03,cz,ang,parent);
  var dashes=Math.floor(len/14);
  for(var i=0;i<dashes;i++){
    var t=(i+0.5)/dashes;
    pBox(0.35,0.08,4.5,0xf2e6b8,r.x1+dx*t,0.08,r.z1+dz*t,ang,parent);
  }
  return m;
}
function buildHuatanTownship(){
  placeState.bounds={x1:-640,x2:640,z1:-640,z2:640};
  placeState.huatan=true;placeState.stream=true;placeState.chunks={};placeState.chunkTimer=0;placeState.chunkBuild=huatanBuildChunk;
  pFloor(1400,1400,0x8fae72,0,0,-0.05);
  var roads=huatanRoads();placeState.roads=roads;
  roads.forEach(function(r){pRoadSeg(r);});
  /* 八堡圳 + 花壇排水 channels with bridges */
  pFloor(1300,16,0x5c8fae,0,268,0.0);
  pSign("八堡圳",10,1.6,-120,3.4,258,0,"#2e6f8e","#ffffff","灌溉水圳");
  pFloor(14,1300,0x6fa3bd,150,0,0.0);
  pSign("花壇排水",10,1.6,150,3.4,-160,0,"#2e6f8e","#ffffff");
  [[0,268],[330,268],[70,268]].forEach(function(b){
    pBox(20,0.7,22,0xb9c0c6,b[0],0.4,b[1]);
    pSign("橋",3,1.2,b[0]+9,2.4,b[1],0,"#6b7280","#ffffff");
  });
  /* railway through station */
  pFloor(26,1300,0x555b60,-34,0,0.04);
  for(var i=-2;i<=2;i++)pBox(0.16,0.08,1300,0xb9c0c6,-34+i*1.6,0.14,0);
  /* landmarks (always loaded, low count) */
  HUATAN_LANDMARKS.forEach(function(L){
    var isStation=L.enter==="huatan-station";
    pBox(isStation?34:22,isStation?8:7,isStation?16:14,L.color,L.x,(isStation?8:7)/2,L.z);
    pBox((isStation?34:22)+2,0.6,(isStation?16:14)+2,0x5c4a38,L.x,(isStation?8:7)+0.3,L.z);
    for(var wy=0;wy<3;wy++)pBox((isStation?30:18),0.9,0.2,0xbfe3ee,L.x,2+wy*1.9,L.z+(isStation?8:7)+0.1);
    pSign(L.name,Math.min(20,L.name.length*2.6),2.0,L.x,(isStation?8:7)-0.6,L.z+(isStation?8:7)+0.4,0,
      "#17301f","#ffffff",L.sub);
    pCol(L.x,L.z,(isStation?17:11),(isStation?8:7));
    pTree(L.x-14,L.z+12,1.2);pTree(L.x+14,L.z+12,1.1);pLamp(L.x,L.z+13);
    if(L.name==="花壇分駐所")spawnPolicePost(L.x,L.z+9.5);
    if(L.enter)pAct(L.x,L.z+13,L.name,"進站",function(){enterPlace(L.enter);},6);
    else if(L.hut)pAct(L.x,L.z+11,"水豚小屋（休息點）","休息回飽足",function(){
      wallet.satiety=100;updateWallet();
      showToast("在水豚小屋休息好了，飽足全滿。這是通用休息點，不是任何人的家",5200);
      playTone(880,0.2,"sine",0.05,1180);
    },6);
    else pAct(L.x,L.z+11,L.name,L.name==="花壇分駐所"?"值班台":"查看地標",function(){
      if(L.name==="花壇分駐所"){
        showToast("花壇分駐所值班台：警察平時在所裡值班，接警才到場，處理完就回派出所，不會站在民宅門口當保安。報案電話110。",6400);
        return;}
      showToast(L.name+"："+L.sub+"（近似重建，細節可貢獻）",5200);
      if(typeof advFlag==="function")advFlag("ht:"+L.name);
    },6);
  });
  pGasStation(38,84,"花壇水豚加油站");
  /* village + boundary direction signs */
  [["白沙村",30,300],["橋頭村",-150,180],["灣雅村",-320,60],["三春村",180,360],
   ["長沙村",-40,-190],["花壇村",-60,60],["金墩村",-250,-330]].forEach(function(v){
    pSign(v[0],9,1.7,v[1],3.6,v[2],0,"#2e7d4f","#ffffff","花壇鄉");
    pCyl(0.1,0.1,3.4,0x8a929a,v[1],1.7,v[2]);
  });
  [["往彰化市 ↑",0,-560],["往大村鄉 ↓",40,560],["往秀水鄉 ←",-560,110],
   ["往芬園鄉 →",560,400],["往台中（台74甲）↑",332,-520]].forEach(function(v){
    pSign(v[0],13,1.9,v[1],4.2,v[2],0,"#2e6f8e","#ffffff","鄉界方向");
  });
  /* road name signs */
  [["中山路 台1線",82,-80],["彰員路 137縣道",184,-60],["東彰路",352,-40],
   ["番花路 144縣道",-160,132],["花秀路 54縣道",-160,-212],["三芬路 68縣道",240,352]
  ].forEach(function(v){pSign(v[0],13,1.7,v[1],4.0,v[2],0,"#17301f","#ffd98a");});
  /* traffic lights + bus stops + convenience concept + scooter parking */
  placeState.lights=[];
  [[70,-46],[176,-48],[328,-50],[70,108],[164,110]].forEach(function(p){
    pCyl(0.12,0.12,5.4,0x3a4148,p[0]+9,2.7,p[1]+9);
    var lampM=new THREE.Mesh(new THREE.SphereGeometry(0.42,10,8),
      new THREE.MeshBasicMaterial({color:0x37d67a}));
    lampM.position.set(p[0]+9,5.6,p[1]+9);placeState.group.add(lampM);
    placeState.lights.push(lampM);
    pSign("公車站牌",5,1.4,p[0]-11,2.4,p[1]-8,0,"#2e7d4f","#ffffff","彰化客運（遊戲）");
  });
  pShop(-196,-78,Math.PI/2,"全家便利商店（花壇中正店）","中正路356號");
  pShop(44,140,-Math.PI/2,"屈臣氏花壇門市","中正路176號");
  for(var si=0;si<8;si++)pBox(0.7,1.0,1.9,[0xc94f4f,0x3f6fb5,0xe8e8e8][si%3],-16+si*1.6,0.5,18);
  pSign("機車停車區",7,1.0,-10,2.6,18,0,"#2e6f8e","#ffffff");
  /* moving cars on main roads */
  placeState.cars=[];
  roads.slice(0,5).forEach(function(r,ri){
    for(var ci=0;ci<3;ci++){
      var g=new THREE.Group();
      pBox(2.0,0.65,4.4,[0xe8e8e8,0x3f6fb5,0xc94f4f,0x2b2f36][(ri+ci)%4],0,0.55,0,0,g);
      pBox(1.8,0.6,2.2,0x22303c,0,1.15,-0.2,0,g);
      placeState.group.add(g);
      placeState.cars.push({g:g,r:r,t:Math.random(),speed:(0.008+Math.random()*0.006)*(ci%2?1:-1),
        lane:(ci%2?1:-1)*r.w*0.24});
    }
  });
  pNpcArea(-90,-90,90,90,14,0);
  streamUpdateChunks(true);
}
function huatanChunkKey(cx,cz){return cx+","+cz;}
function huatanBuildChunk(cx,cz){
  var size=240,ox=cx*size,oz=cz*size;
  var g=new THREE.Group();placeState.group.add(g);
  var seed=Math.abs(cx*73856093^cz*19349663)%100000;
  function rnd(){seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;}
  var nearTown=Math.hypot(ox,oz)<330;
  var houses=nearTown?16:6, fields=nearTown?4:9;
  for(var i=0;i<fields;i++){
    var fx=ox+(rnd()-0.5)*200,fz=oz+(rnd()-0.5)*200;
    pFloor(34+rnd()*40,26+rnd()*34,[0x7fae56,0x9cc46a,0xc9d67a,0x6f9e4e][i%4],fx,fz,0.01,g);
  }
  for(var h=0;h<houses;h++){
    var hx=ox+(rnd()-0.5)*205,hz=oz+(rnd()-0.5)*205;
    var hw=7+rnd()*6,hh=3.4+rnd()*4.5,hd=7+rnd()*5;
    var factory=rnd()<0.14;
    pWall(factory?hw*2.2:hw,factory?5:hh,factory?hd*1.8:hd,
      factory?"concrete":["tile","paint","weathered","brick","cement"][h%5],
      hx,(factory?5:hh)/2,hz,rnd()*0.6-0.3,g);
    /* private homes/factories are locked: solid, never enterable */
    placeState.colliders.push({x:hx,z:hz,hw:(factory?hw*1.1:hw/2),
      hd:(factory?hd*0.9:hd/2),tag:"chunk:"+cx+","+cz,off:false});
    pBox((factory?hw*2.2:hw)+1,0.5,(factory?hd*1.8:hd)+1,factory?0x6b7f8e:0x8a5a4a,
      hx,(factory?5:hh)+0.25,hz,0,g);
    if(factory){
      pBox(hw*1.9,1.1,0.16,0x9fc4cc,hx,3.4,hz+hd*0.9+0.08,0,g);
      pBox(3.2,3.4,0.2,0x8a929a,hx,1.7,hz+hd*0.9+0.1,0,g); /* roller door */
      pSign(["磚瓦工廠","食品工廠","機械工廠","紡織工廠","塑膠工廠"][h%5],7,1.1,hx,4.6,hz+hd*0.9+0.25,0,"#374151","#ffffff",null,g);
    }else{
      for(var wy2=0;wy2<Math.max(1,Math.floor(hh/2.8));wy2++)
        for(var wx2=-1;wx2<=1;wx2+=2){
          pBox(1.5,1.3,0.14,0x5c666e,hx+wx2*hw*0.26,1.9+wy2*2.7,hz+hd/2+0.07,0,g);
          pBox(1.3,1.1,0.16,0xbfe3ee,hx+wx2*hw*0.26,1.9+wy2*2.7,hz+hd/2+0.09,0,g);
          pBox(0.95,0.75,0.5,0xdfe6ea,hx+wx2*hw*0.26+1.15,1.55+wy2*2.7,hz+hd/2+0.3,0,g); /* AC unit */
        }
      pBox(1.15,2.25,0.16,0x5c4632,hx,1.13,hz+hd/2+0.09,0,g);      /* front door */
      pBox(1.7,0.16,0.9,0x8a5a4a,hx,2.5,hz+hd/2+0.45,0,g);         /* door canopy */
      pCyl(0.85,0.85,1.15,0xc8ccd0,hx-hw*0.28,hh+1.05,hz,0,g);      /* roof water tank */
      pBox(0.16,hh,0.16,0x9aa2aa,hx+hw/2-0.3,hh/2,hz+hd/2+0.16,0,g); /* drain pipe */
    }
    if(rnd()<0.5)pTree(hx+hw*0.8,hz+hd*0.7,0.9+rnd()*0.5,g);
  }
  for(var t=0;t<10;t++)pTree(ox+(rnd()-0.5)*220,oz+(rnd()-0.5)*220,0.8+rnd()*0.7,g);
  for(var l=0;l<4;l++)pLamp(ox+(rnd()-0.5)*200,oz+(rnd()-0.5)*200,g);
  return g;
}
function streamUpdateChunks(force){
  if(!placeState||!placeState.stream)return;
  var size=240,pcx=Math.round(player.x/size),pcz=Math.round(player.z/size);
  var want={};
  for(var dx=-1;dx<=1;dx++)for(var dz=-1;dz<=1;dz++)
    want[huatanChunkKey(pcx+dx,pcz+dz)]=[pcx+dx,pcz+dz];
  Object.keys(placeState.chunks).forEach(function(k){
    if(!want[k]){
      var g=placeState.chunks[k];
      g.traverse(function(o){if(o.geometry)o.geometry.dispose();});
      placeState.group.remove(g);delete placeState.chunks[k];
      placeState.colliders=placeState.colliders.filter(function(c){
        return c.tag!=="chunk:"+k;});
    }
  });
  Object.keys(want).forEach(function(k){
    if(!placeState.chunks[k]){
      placeState.chunks[k]=(placeState.chunkBuild||huatanBuildChunk)(want[k][0],want[k][1]);
      autoColliders(placeState.chunks[k],placeState.colliders,"chunk:"+k);
    }
  });
}

function placeSpawn(id,spawn){
  if(spawn==="tc-mrt-platform")
    return{x:-240,z:-18,yaw:Math.PI,loc:"捷運綠線高鐵台中站月台",
      sub:"下車 · 往大廳方向走，連通口回高鐵大廳"};
  if(spawn==="platform"&&tcMrtIndex(id)>=0&&id!=="thsr-taichung-station"){
    var tst=TC_MRT_STATIONS[tcMrtIndex(id)];
    return{x:0,z:-18,yaw:Math.PI,loc:"捷運"+tst.name+"站月台",
      sub:"下車 · 往大廳方向走出站"};
  }
  if(spawn==="platform"){
    if(id==="taipei-main-station")return{x:-40,z:-18,yaw:Math.PI,loc:"台北車站高鐵月台",sub:"下車 · 往大廳方向走"};
    if(id==="huatan-township")return{x:0,z:26,yaw:0,loc:"花壇鄉",sub:"家鄉：花壇 · 花壇火車站前"};
    return{x:0,z:-18,yaw:Math.PI};
  }
  if(spawn==="station")return{x:0,z:26,yaw:0,loc:"花壇鄉",sub:"家鄉：花壇 · 花壇火車站前"};
  if(spawn==="town")return{x:-60,z:-30,yaw:0.6,loc:"花壇鄉市區",sub:"家鄉：花壇"};
  if(spawn==="ami")return{x:-64,z:50.5,yaw:Math.PI,loc:"阿美素食",sub:"彰化市陳稜路231號 · 對面彰化鐵路醫院（北側）"};
  if(spawn==="bagua")return{x:264,z:105,yaw:-Math.PI/2,loc:"八卦山大佛風景區",
    sub:"溫泉路31號 · 九龍池 · 天空步道 · 彰化月影燈季"};
  if(id==="changhua-city")return{x:0,z:26,yaw:0,loc:"彰化市",sub:"彰化火車站前 · 三民路1號"};
  if(spawn==="mrt")return{x:238,z:40,yaw:Math.PI,loc:"台北車站捷運轉乘層",sub:"淡水信義線 · 板南線 · K區地下街"};
  if(spawn==="hall")return{x:0,z:56,yaw:0,loc:(placeDef(id)||{}).name,sub:"站前廣場 · 往大廳方向走"};
  if(id==="huatan-township")return{x:0,z:26,yaw:Math.PI};
  return{x:0,z:56,yaw:0}; /* plaza, facing the station hall */
}
function enterPlace(id,spawn){
  var def=placeDef(id);if(!def)return;
  startPlay();closePanels();stopRobbery(true);sitting=null;checkUnpaidLeave();
  var fade=document.getElementById("fade");fade.classList.add("on");
  setTimeout(function(){
    if(placeState)disposePlace();
    /* hide the whole Taipei base scene (101 tower, podium, city) every
       time: a stale first-capture list let the 101 leak into Changhua */
    placeBaseChildren=scene.children.slice();
    placeBaseChildren.forEach(function(o){
      if(o===sky||o.isLight||o===sun.target)o.visible=true;else o.visible=false;
    });
    placeState={id:id,group:new THREE.Group(),colliders:[],interacts:[],
      zones:[],ramps:[],npcs:[],trains:[],cars:[],lights:[],gates:[],
      bounds:{x1:-90,x2:90,z1:-80,z2:100},huatan:false,chunks:{}};
    scene.add(placeState.group);
    buildPlaceById(id);
    autoColliders(placeState.group,placeState.colliders,"auto-place");
    realismPass(placeState.group);
    var sp=placeSpawn(id,spawn);
    player.mode="place";player.placeId=id;player.level=0;
    player.x=sp.x;player.z=sp.z;player.yaw=sp.yaw;player.pitch=0.02;player.vy=0;
    player.velX=0;player.velZ=0;
    player.groundY=placeGroundY();player.y=player.groundY;
    if(spawn==="platform")placeState.trains.forEach(function(tr){tr.t=9;tr.state="dwell";});
    currentSpot=id;zoneState="";
    setLoc(sp.loc||def.name,sp.sub||def.sub);
    fade.classList.remove("on");
    if(typeof advFlag==="function"){
      if(!advState.flags["place:"+id]){
        advFlag("place:"+id);
        wallet.coins+=30;updateWallet();
        if(typeof advPop==="function")advPop("新地點印章："+def.name,"首次抵達 +30 水豚台幣");
      }
    }
    refreshPlaceButtons();
  },380);
}
function disposePlace(){
  if(!placeState)return;
  placeState.group.traverse(function(o){
    if(o.geometry&&!(o.parent&&o.parent.userData&&o.parent.userData.human))
      o.geometry.dispose();
  });
  scene.remove(placeState.group);placeState=null;
}
function exitPlaceWorld(){
  var rb=document.getElementById("rescueBtn");
  if(rb)rb.style.display="none";
  if(player.mode!=="place"&&!placeState)return;
  disposePlace();
  if(placeBaseChildren)placeBaseChildren.forEach(function(o){o.visible=true;});
  player.placeId=null;
}
function goTaipei101(){
  exitPlaceWorld();
  teleport(SPOTS[0]);
}
var STATION_IDS={"taipei-main-station":1,"thsr-taichung-station":1,
  "thsr-changhua-station":1,"changhua-station":1,"huatan-station":1};
TC_MRT_STATIONS.forEach(function(st){STATION_IDS[st.id]=1;});
function rescueToHall(){
  if(player.mode!=="place"||!placeState){
    showToast("目前不在車站，不需要回大廳",3600);return;
  }
  var id=placeState.id;
  var sp=(id==="taipei-main-station")?{x:0,z:30,yaw:0}:
    (id==="changhua-city"||id==="huatan-township")?{x:0,z:26,yaw:Math.PI}:
    {x:0,z:26,yaw:Math.PI};
  player.x=sp.x;player.z=sp.z;player.yaw=sp.yaw;player.pitch=0.02;
  player.velX=0;player.velZ=0;player.vy=0;
  player.groundY=placeGroundY();player.y=player.groundY;
  var def=placeDef(id);
  setLoc(def?def.name:"大廳",STATION_IDS[id]?"大廳 · 出口往站前廣場，閘門往月台":"安全位置");
  showToast("已回到大廳。出口往站前廣場，買票刷閘門可以再搭車離開",4800);
  playTone(880,0.15,"sine",0.05,1180);
}
function syncRescueBtn(){
  var b=document.getElementById("rescueBtn");
  if(b)b.style.display=(player.mode==="place"&&placeState&&STATION_IDS[placeState.id])?"block":"none";
}
function placeUpdate(dt,t){
  if(player.mode!=="place"||!placeState)return;
  /* gates: free exit from the platform side, ticket entry from hall */
  (placeState.gates||[]).forEach(function(g){
    var exitNear=player.z<g.z-0.4&&Math.abs(player.x-g.x)<8;
    g.off=exitNear||Date.now()<(g.manualUntil||0);
  });
  /* safety net: never fall out of the map / get stuck in a void */
  if(!isFinite(player.x)||!isFinite(player.z)||!isFinite(player.y)){
    rescueToHall();
  }else if(STATION_IDS[placeState.id]&&player.z<-72){
    rescueToHall();
    showToast("已回到大廳（月台邊有黃線與欄杆，不會掉下去）",4800);
  }
  syncRescueBtn();
  /* trains: 26s cycle arrive/dwell/depart */
  placeState.trains.forEach(function(tr){
    tr.t=(tr.t+dt)%26;
    var x;
    if(tr.t<6){var k=smooth(tr.t/6);x=tr.cx-320*(1-k);tr.state="arriving";}
    else if(tr.t<16){x=tr.cx;tr.state="dwell";}
    else if(tr.t<22){var k2=smooth((tr.t-16)/6);x=tr.cx+320*k2;tr.state="departing";}
    else{x=tr.cx-320;tr.state="away";}
    tr.g.position.x=x;
  });
  /* NPC walkers */
  placeState.npcs.forEach(function(n){
    var g=n.p.g;
    var dx=n.tx-g.position.x,dz=n.tz-g.position.z,d=Math.hypot(dx,dz);
    n.timer-=dt;
    if(n.fixed){animateHuman(n.p,n.mode,t,dt);g.position.y=n.y;return;}
    if(n.staff){animateHuman(n.p,"idle",t,dt);g.position.y=n.y;return;}
    if(d<0.6||n.timer<0){
      n.tx=lerp(n.x1,n.x2,Math.random());n.tz=lerp(n.z1,n.z2,Math.random());
      n.timer=4+Math.random()*5;
      n.mode=Math.random()<0.22?"phone":(Math.random()<0.15?"photo":"walk");
    }
    if(n.mode==="walk"&&d>0.6){
      var mvx=dx/d*n.speed*dt,mvz=dz/d*n.speed*dt,moved=false;
      if(!collidesAt(g.position.x+mvx,g.position.z,n.y,0.34,false)){
        g.position.x+=mvx;moved=true;}
      if(!collidesAt(g.position.x,g.position.z+mvz,n.y,0.34,false)){
        g.position.z+=mvz;moved=true;}
      if(!moved)n.timer=0;
      g.rotation.y=Math.atan2(dx,dz)-Math.PI/2;
      animateHuman(n.p,"walk",t,dt);
    }else animateHuman(n.p,n.mode==="phone"?"phone":n.mode,t,dt);
    g.position.y=n.y;
  });
  /* township cars + traffic lights + chunk streaming */
  if(placeState.cars)placeState.cars.forEach(function(c){
    c.t+=c.speed*dt;if(c.t>1)c.t-=1;if(c.t<0)c.t+=1;
    var dx=c.r.x2-c.r.x1,dz=c.r.z2-c.r.z1,len=Math.hypot(dx,dz);
    var px=-dz/len,pz=dx/len;
    c.g.position.set(c.r.x1+dx*c.t+px*c.lane,0,c.r.z1+dz*c.t+pz*c.lane);
    c.g.rotation.y=Math.atan2(dx*(c.speed>0?1:-1),dz*(c.speed>0?1:-1));
  });
  if(placeState.lights)placeState.lights.forEach(function(l,i){
    var phase=Math.floor(t/6+i)%3;
    l.material.color.setHex(phase===0?0x37d67a:(phase===1?0xf5c65c:0xe5484d));
  });
  if(placeState.stream){
    placeState.chunkTimer-=dt;
    if(placeState.chunkTimer<0){placeState.chunkTimer=0.8;streamUpdateChunks();}
  }
  if(placeState.fans)placeState.fans.forEach(function(f){f.rotation.z+=dt*14;});
  if(placeState.bagua)baguaUpdate(dt,t);
  if(placeState.steam)placeState.steam.forEach(function(m){
    m.position.y+=dt*0.55;m.position.x+=Math.sin(t*1.7+m.userData.ph)*dt*0.12;
    var k=(m.position.y-m.userData.y0)/1.7;
    m.material.opacity=0.34*(1-k);var sc=0.7+k*0.9;m.scale.set(sc,sc,sc);
    if(k>=1){m.position.y=m.userData.y0;m.position.x=m.userData.x0;}});
}
function placePrompt(){
  if(player.mode!=="place"||!placeState)return null;
  var best=null,bestD=1e9;
  placeState.interacts.forEach(function(it){
    if(it.baguaPhase&&it.baguaPhase!==baguaPhaseNow())return;
    var d=Math.hypot(player.x-it.x,player.z-it.z);
    if(d<it.r&&d<bestD){bestD=d;best=it;}
  });
  return best;
}
/* ---------- place menu + travel/ride DOM ---------- */
function refreshPlaceButtons(){
  document.querySelectorAll("[data-place]").forEach(function(b){
    b.classList.toggle("on",b.dataset.place===(player.placeId||"taipei101"));
  });
}
function buildPlaceDom(){
  var stage=document.getElementById("stage");
  var panel=document.createElement("div");
  panel.id="placePanel";panel.className="panel";
  panel.innerHTML='<button class="panelClose" data-close aria-label="關閉">×</button>'+
    '<h2>地點</h2><p class="panelSub">家鄉：花壇。搭車請到車站買票刷閘門；這裡也可快速前往（跳關）。</p>'+
    '<div id="placeList"></div>';
  stage.appendChild(panel);
  var list=panel.querySelector("#placeList");
  PLACE_DEFS.forEach(function(d){
    if(d.hidden)return;
    var b=document.createElement("button");
    b.className="travelBtn";b.dataset.place=d.id;
    b.innerHTML="<b>"+escHtml(d.name)+(d.home?"（家鄉）":"")+"</b><span>"+escHtml(d.sub)+"</span>";
    b.addEventListener("click",function(){
      closePanels();
      quickTravel(d.id);
    });
    list.appendChild(b);
  });
  panel.querySelector("[data-close]").addEventListener("click",closePanels);
  var travel=document.createElement("div");
  travel.id="travelPanel";travel.className="panel";
  travel.innerHTML='<button class="panelClose" data-close aria-label="關閉">×</button>'+
    '<h2>買車票</h2><p class="panelSub">選目的地後用現金／刷卡／行動支付付款，再刷閘門到月台上車。</p>'+
    '<div id="travelList"></div>';
  stage.appendChild(travel);
  travel.querySelector("[data-close]").addEventListener("click",closePanels);
  var ride=document.createElement("div");
  ride.id="rideOverlay";
  ride.innerHTML='<div class="rideCard"><h2 id="rideTitle">列車行駛中</h2>'+
    '<p id="rideSub">請抓好扶手…</p><div class="rideBar"><div id="rideFill"></div></div></div>';
  stage.appendChild(ride);
  var rescue=document.createElement("button");
  rescue.id="rescueBtn";rescue.type="button";rescue.textContent="回大廳";
  rescue.setAttribute("aria-label","回到大廳（防卡住）");
  rescue.style.display="none";
  rescue.addEventListener("click",function(){rescueToHall();});
  stage.appendChild(rescue);
  var topBtns=document.getElementById("topBtns");
  var pill=document.createElement("button");
  pill.id="placeBtn";pill.className="pill";pill.textContent="地點";
  pill.addEventListener("click",function(){startPlay();openPanel("placePanel");refreshPlaceButtons();});
  topBtns.insertBefore(pill,topBtns.firstChild);
  var startCard=document.getElementById("startCard");
  if(startCard){
    var row=document.createElement("div");row.className="startPlaceRow";
    var home=document.createElement("button");
    home.className="startPlaceBtn";home.textContent="家鄉：花壇";
    home.addEventListener("click",function(){enterPlace("huatan-township","station");});
    var places=document.createElement("button");
    places.className="startPlaceBtn";places.textContent="地點選單（車站/花壇）";
    places.addEventListener("click",function(){startPlay();openPanel("placePanel");});
    row.appendChild(home);row.appendChild(places);startCard.appendChild(row);
  }
}
buildPlaceDom();
window.__placeBridge={
  enter:enterPlace,go101:goTaipei101,defs:PLACE_DEFS,rescue:rescueToHall,
  current:function(){return player.placeId||"taipei101";},
  landmarks:HUATAN_LANDMARKS
};

/* ---------- Changhua City + house numbers + Ami Vegetarian -------
   Public addresses verified 2026-12-27: Changhua Station 三民路1號,
   City Office 光復路74號, Confucius Temple 孔門路30號, Great Buddha
   溫泉路31號, Art Museum 卦山路3號, Arts Hall 中山路二段542號,
   Ami Vegetarian 陳稜路231號 (ami.twcapy.com, family shop).
   Residential house numbers are generated in street order (odd/even
   sides) for wayfinding; no private home is identified. */
var CHANGHUA_LANDMARKS=[
 {name:"彰化火車站",addr:"三民路1號",x:0,z:0,color:0x2e6f8e,enter:"changhua-station"},
 {name:"阿美素食",addr:"陳稜路231號",x:-64,z:64,color:0x2e7d4f,ami:true},
 {name:"彰化市公所",addr:"光復路74號",x:119,z:-16,color:0x6b7f8e},
 {name:"彰化分局",addr:"民生路234號",x:-170,z:130,color:0x2b3a5c,police:true},
 {name:"彰化縣政府",addr:"中山路二段416號",x:184,z:224,color:0x2e6f8e},
 {name:"彰化孔子廟",addr:"孔門路30號",x:156,z:124,color:0xa33b3b},
 {name:"八卦山大佛",addr:"溫泉路31號",x:396,z:105,color:0xc9a227,buddha:true},
 {name:"彰化縣立美術館",addr:"卦山路3號",x:241,z:147,color:0xb08954},
 {name:"彰化藝術館",addr:"中山路二段542號",x:96,z:150,color:0x8a6a4a},
 {name:"扇形車庫",addr:"彰美路一段1號",x:44,z:-151,color:0x5c4a38},
 {name:"中山國小",addr:"中山路二段678號",x:-120,z:150,color:0xc9a227},
 {name:"忠孝國小",addr:"忠誠路61號",x:-230,z:40,color:0xc9a227},
 {name:"華興公園",addr:"彰新路一段117號",x:-160,z:240,color:0x4a7d3c},
 {name:"華陽市場",addr:"彰化市公有市場",x:-40,z:170,color:0xd98a3a}
];
function changhuaRoads(){
  return [
    {x1:-620,z1:0,x2:620,z2:0,w:17,name:"三民路"},
    {x1:-620,z1:96,x2:620,z2:96,w:16,name:"中正路"},
    {x1:-620,z1:196,x2:620,z2:196,w:17,name:"中山路"},
    {x1:-620,z1:-110,x2:620,z2:-110,w:14,name:"民族路"},
    {x1:0,z1:-620,x2:0,z2:620,w:15,name:"光復路"},
    {x1:-148,z1:-420,x2:-134,z2:53,w:12,name:"陳稜路"},
    {x1:150,z1:-420,x2:170,z2:420,w:12,name:"孔門路"},
    {x1:225,z1:-420,x2:285,z2:200,w:13,name:"卦山路"},
    {x1:282,z1:-300,x2:282,z2:300,w:12,name:"溫泉路"},
    {x1:-300,z1:-620,x2:-300,z2:620,w:14,name:"中華西路"}
  ];
}
function pAddressPlate(road,num,x,z,ry,parent){
  pSign(road+" "+num+"號",1.7,0.42,x,2.2,z,ry||0,"#1d4e89","#ffffff",null,parent);
}

/* ===== Bagua Mountain Great Buddha + Changhua Moonlight Festival =====
   Real event (cross-checked 2026-12-27): 彰化月影燈季 at 八卦山大佛
   風景區, 2026/12/12-2027/2/28, lit daily 17:30-22:00, main show
   18:00-21:30 every 30 minutes, 7 zones （雲朵小羊/繪本之門/飛越家鄉/
   天空之城/夢想飛機/夢境天橋/雲上晚安夢） + sky-walkway light corridor.
   Sources: https://news.cts.com.tw/cna/local/202612/202612103110676.html
   https://news.ltn.com.tw/news/Changhua/paper/1781489
   The licensed mascot is NOT copied: every lantern figure here is an
   original capybara / cloud / sheep design. After 2027/2/28 the
   festival is dismantled (fences + workers 3/1-3/14), then fully
   removed and the scenic area returns to its normal look. */
var _baguaClockCache=null,_baguaClockAt=0;
function baguaClock(){
  var now=Date.now();
  if(_baguaClockCache&&now-_baguaClockAt<1000)return _baguaClockCache;
  _baguaClockAt=now;
  var y=2026,mo=12,d=27,h=20,mi=0;
  try{
    var parts=new Intl.DateTimeFormat("en-US",{timeZone:"Asia/Taipei",
      year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",
      minute:"2-digit",hour12:false}).formatToParts(new Date());
    parts.forEach(function(p){
      if(p.type==="year")y=+p.value;else if(p.type==="month")mo=+p.value;
      else if(p.type==="day")d=+p.value;else if(p.type==="hour")h=+p.value%24;
      else if(p.type==="minute")mi=+p.value;});
  }catch(e){}
  var date=y*10000+mo*100+d,mins=h*60+mi;
  var phase="normal";
  if(date>=20261212&&date<=20270228)phase="festival";
  else if(date>=20270301&&date<=20270314)phase="teardown";
  var lit=phase==="festival"&&mins>=1050&&mins<1320;      /* 17:30-22:00 */
  var show=false,showId="";
  if(phase==="festival"&&mins>=1080&&mins<1320){
    var m=mins-1080;
    if(m%30<3&&mins<=1293){show=true;showId=date+"-"+Math.floor(m/30);}
  }
  _baguaClockCache={phase:phase,mins:mins,date:date,lit:lit,show:show,
    showId:showId,h:h,mi:mi};
  return _baguaClockCache;
}
function baguaPhaseNow(){return baguaClock().phase;}
function baguaNextShowText(){
  var c=baguaClock();
  if(c.phase==="teardown")return "燈季已結束，燈飾拆卸中（3/15後恢復平常樣子）";
  if(c.phase!=="festival")return "彰化月影燈季 2026/12/12–2027/2/28";
  if(c.show)return "主燈秀進行中！";
  if(c.mins<1050)return "今天 17:30 亮燈 · 主燈秀 18:00 起每半小時一場";
  if(c.mins<1080)return "已亮燈 · 主燈秀 18:00 開始";
  if(c.mins>=1320)return "今天燈會已熄燈（17:30–22:00）· 明天再來";
  if(c.mins>1293)return "今日主燈秀已結束（最後一場21:30）· 燈飾亮到22:00";
  var next=1080+Math.ceil((c.mins-1080)/30)*30;
  return "下一場主燈秀 "+Math.floor(next/60)+":"+(next%60===0?"00":"30");
}
function buildBaguaMountain(){
  var S={mats:[],glows:[],points:[],movers:[],beams:[],colliders:[],
    lit:0,previewUntil:0,lastPhase:"",lastShowId:"",jets:[],dragons:[],
    water:null,castleLight:null,buddhaLight:null,infoAct:null,mainAct:null};
  placeState.bagua=S;
  var G=new THREE.Group(),F=new THREE.Group(),T=new THREE.Group();
  placeState.group.add(G);placeState.group.add(F);placeState.group.add(T);
  S.festivalGroup=F;S.teardownGroup=T;
  var smoothQ=(typeof quality!=="undefined"&&quality==="smooth");
  /* ---- small builders ---- */
  function M(color){return new THREE.MeshLambertMaterial({color:color});}
  var glowCache={};
  function GM(color){
    if(!glowCache[color]){
      var m=new THREE.MeshLambertMaterial({color:color,
        emissive:color,emissiveIntensity:0.12});
      glowCache[color]=m;
      S.mats.push({m:m,base:new THREE.Color(color),
        day:new THREE.Color(color).multiplyScalar(0.72)});
    }
    return glowCache[color];
  }
  function mesh(parent,geo,mat,x,y,z,rx,ry,rz){
    var m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);
    m.rotation.set(rx||0,ry||0,rz||0);m.receiveShadow=true;
    parent.add(m);return m;
  }
  function bx(parent,w,h,d,color,x,y,z,ry,rz,rx){
    return mesh(parent,new THREE.BoxGeometry(w,h,d),
      typeof color==="object"?color:M(color),x,y,z,rx||0,ry||0,rz||0);
  }
  function sp(parent,r,color,x,y,z,sx,sy,sz){
    var m=mesh(parent,new THREE.SphereGeometry(r,smoothQ?10:14,smoothQ?8:11),
      typeof color==="object"?color:M(color),x,y,z);
    m.scale.set(sx||1,sy||1,sz||1);return m;
  }
  function cy(parent,rt,rb,h,color,x,y,z,seg,rx,rz){
    return mesh(parent,new THREE.CylinderGeometry(rt,rb,h,seg||12),
      typeof color==="object"?color:M(color),x,y,z,rx||0,0,rz||0);
  }
  function cone(parent,r,h,color,x,y,z,seg,rx,rz){
    return mesh(parent,new THREE.ConeGeometry(r,h,seg||12),
      typeof color==="object"?color:M(color),x,y,z,rx||0,0,rz||0);
  }
  function tor(parent,r,tube,color,x,y,z,rx,ry,rz,arc){
    return mesh(parent,new THREE.TorusGeometry(r,tube,8,22,arc||TAU),
      typeof color==="object"?color:M(color),x,y,z,rx||0,ry||0,rz||0);
  }
  var glowTex=null;
  function glow(parent,x,y,z,scale,color){
    if(!glowTex){
      var c=document.createElement("canvas");c.width=c.height=128;
      var g=c.getContext("2d");
      var gr=g.createRadialGradient(64,64,4,64,64,62);
      gr.addColorStop(0,"rgba(255,255,255,0.9)");
      gr.addColorStop(0.4,"rgba(255,255,255,0.35)");
      gr.addColorStop(1,"rgba(255,255,255,0)");
      g.fillStyle=gr;g.fillRect(0,0,128,128);
      glowTex=new THREE.CanvasTexture(c);
    }
    var sm=new THREE.SpriteMaterial({map:glowTex,color:color||0xffd98a,
      transparent:true,opacity:0,depthWrite:false,
      blending:THREE.AdditiveBlending});
    var s=new THREE.Sprite(sm);s.position.set(x,y,z);
    s.scale.set(scale,scale,1);parent.add(s);S.glows.push(sm);return s;
  }
  function fCol(x,z,hw,hd){pCol(x,z,hw,hd,"bagua-festival");
    var c=placeState.colliders[placeState.colliders.length-1];
    c.baguaPhase="festival";S.colliders.push(c);return c;}
  function tCol(x,z,hw,hd){pCol(x,z,hw,hd,"bagua-teardown");
    var c=placeState.colliders[placeState.colliders.length-1];
    c.baguaPhase="teardown";S.colliders.push(c);return c;}
  function fAct(x,z,label,btn,fn,r){pAct(x,z,label,btn,fn,r);
    var it=placeState.interacts[placeState.interacts.length-1];
    it.baguaPhase="festival";return it;}
  function tAct(x,z,label,btn,fn,r){pAct(x,z,label,btn,fn,r);
    var it=placeState.interacts[placeState.interacts.length-1];
    it.baguaPhase="teardown";return it;}
  function markNpcs(from,phase){
    for(var i=from;i<placeState.npcs.length;i++)
      placeState.npcs[i].baguaPhase=phase;
  }
  function zoneStamp(id,name){
    var key="bagua:"+id;
    if(typeof advFlag==="function"&&!advState.flags[key]){
      advFlag(key);
      var ids=["sheep","book","home","castle","plane","bridge","dream"];
      var n=ids.filter(function(k){return advState.flags["bagua:"+k];}).length;
      if(typeof advPop==="function")
        advPop("月影燈季集章："+name,"燈區 "+n+" / 7");
      if(n>=7&&!advState.flags["bagua:all"]){
        advFlag("bagua:all");wallet.coins+=300;updateWallet();
        showToast("🎉 七大燈區全部集滿！獎勵 300 水豚台幣",6400);
        playTone(1046,0.3,"sine",0.07,1568);
      }
    }
  }
  function zoneAct(x,z,id,name,desc){
    return fAct(x,z,"月影燈季 · "+name,"看燈區集章",function(){
      zoneStamp(id,name);
      showToast(name+"："+desc+"（"+baguaNextShowText()+"）",6200);
      playTone(880,0.16,"sine",0.05,1318);
    },7);
  }
  /* ---- original capybara / cloud lantern figures (no licensed IP) ---- */
  function capybara(parent,x,y,z,s,ry,lantern,sleep){
    var g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry||0;
    g.scale.set(s,s,s);parent.add(g);
    var bodyC=lantern?GM(0xc98d5a):0x9a6b43,headC=lantern?GM(0xd8a06a):0xa87a4e;
    sp(g,1,bodyC,0,1.05,0,1.25,0.95,0.95);                 /* body */
    sp(g,0.62,headC,1.25,1.35,0,1.05,0.9,0.85);            /* head */
    bx(g,0.55,0.5,0.72,lantern?GM(0xe3b57e):0xb98a5c,1.78,1.18,0); /* snout */
    sp(g,0.09,0x2b2118,2.02,1.32,0.18);sp(g,0.09,0x2b2118,2.02,1.32,-0.18);
    sp(g,0.1,0x241a12,1.62,1.58,0.34);sp(g,0.1,0x241a12,1.62,1.58,-0.34);
    sp(g,0.2,headC,0.95,1.98,0.42,1,1,0.55);               /* ears */
    sp(g,0.2,headC,0.95,1.98,-0.42,1,1,0.55);
    if(!sleep){
      [[0.75,0.5],[0.75,-0.5],[-0.8,0.5],[-0.8,-0.5]].forEach(function(p){
        cy(g,0.2,0.24,0.85,bodyC,p[0],0.42,p[1],8);});
      sp(g,0.34,lantern?GM(0xf59e0b):0xe8720c,1.15,2.12,0); /* orange */
      cy(g,0.05,0.05,0.22,0x2e7d4f,1.15,2.48,0,6);
    }else{
      sp(g,0.34,lantern?GM(0xf59e0b):0xe8720c,-0.4,2.05,0.3);
    }
    if(lantern)glow(g,0.4,1.3,0,5.2,0xffc98a);
    return g;
  }
  function cloud(parent,x,y,z,s,color){
    var g=new THREE.Group();g.position.set(x,y,z);g.scale.set(s,s,s);
    parent.add(g);
    var m=GM(color||0xf6f1ff);
    sp(g,1,m,0,0,0,1.5,0.72,1);sp(g,0.8,m,-1,0.12,0.2,1.2,0.7,0.9);
    sp(g,0.85,m,1,0.16,-0.15,1.25,0.72,0.95);
    sp(g,0.62,m,0.1,0.42,0.35,1.1,0.7,0.9);
    glow(g,0,0.2,0,5.6,0xdcc8ff);
    return g;
  }
  function lanternBall(parent,x,y,z,r,color){
    var m=sp(parent,r,GM(color),x,y,z,1,0.88,1);
    cy(parent,r*0.34,r*0.34,r*0.3,0xc1272d,x,y+r*0.95,z,8);
    cy(parent,0.035,0.035,r*0.9,0xd9a441,x,y-r*1.25,z,5);
    glow(parent,x,y,z,r*5.2,color);
    return m;
  }
  function stringLights(parent,x1,y1,z1,x2,y2,z2,sag){
    var n=smoothQ?14:24,pos=[],col=[];
    var cols=[[1,0.75,0.35],[1,0.5,0.6],[0.55,0.8,1],[0.6,1,0.75],[1,0.9,0.5]];
    for(var i=0;i<=n;i++){
      var t=i/n;
      pos.push(lerp(x1,x2,t),lerp(y1,y2,t)-Math.sin(t*Math.PI)*(sag||1.2),
        lerp(z1,z2,t));
      var c=cols[i%cols.length];col.push(c[0],c[1],c[2]);
    }
    var geo=new THREE.BufferGeometry();
    geo.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));
    geo.setAttribute("color",new THREE.Float32BufferAttribute(col,3));
    var mat=new THREE.PointsMaterial({size:0.62,vertexColors:true,
      transparent:true,opacity:0.25,sizeAttenuation:true,depthWrite:false});
    var pts=new THREE.Points(geo,mat);parent.add(pts);S.points.push(mat);
    var lg=new THREE.BufferGeometry().setFromPoints(
      pos.reduce(function(a,v,i,arr){
        if(i%3===0)a.push(new THREE.Vector3(arr[i],arr[i+1],arr[i+2]));
        return a;},[]));
    parent.add(new THREE.Line(lg,
      new THREE.LineBasicMaterial({color:0x3a4148,transparent:true,opacity:0.7})));
  }
  function pole(parent,x,z,h,y0){
    cy(parent,0.09,0.12,h,0x3a4148,x,(y0||0)+h/2,z,8);
    sp(parent,0.16,GM(0xffd98a),x,(y0||0)+h+0.15,z);
  }

  /* ================= permanent scenic area ================= */
  /* Bagua hill backdrop (east), flattened ellipsoids — never a cone
     swallowing the plaza */
  [[650,-40,190,58,240],[580,-300,170,48,190],[580,220,170,46,190],
   [520,-190,120,34,130],[520,120,120,32,130]].forEach(function(h){
    sp(G,1,0x46683e,h[0],-6,h[1],h[2],h[3],h[4]);
  });
  for(var ti=0;ti<(smoothQ?26:44);ti++){
    var tx=478+((ti*67)%150),tz=-210+((ti*113)%360);
    if(Math.abs(tz+118)<16&&tx<500)continue;
    var th=1.1+((ti*37)%10)/7;
    cy(G,0.16*th,0.24*th,1.8*th,0x5d4630,tx,0.9*th,tz,7);
    sp(G,1.5*th,ti%3?0x4a7d3c:0x3f7040,tx,2.7*th,tz,1,1.15,1);
  }
  /* entrance plaza + paving */
  pFloor(120,150,0xcfc8b8,330,-40,0.05,G);
  for(var px=0;px<8;px++)for(var pz=0;pz<10;pz++)
    if((px+pz)%2===0)pFloor(7.4,7.4,0xbfb7a4,292+px*8,-96+pz*8,0.065,G);
  pFloor(90,16,0xb9b2a2,320,58,0.05,G);                    /* south walk */
  pFloor(90,14,0xb9b2a2,320,-102,0.05,G);                  /* north walk */
  /* paifang gate （牌樓） facing the city (west) */
  (function(){
    var gx=292,gz=-40;
    [-14,14].forEach(function(off){
      cy(G,0.85,1.0,13,0xa33b3b,gx,6.5,gz+off,12);
      bx(G,2.6,1.1,2.6,0xd8cfbc,gx,0.55,gz+off);
      pCol(gx,gz+off,1.1,1.1);
    });
    [-26,26].forEach(function(off){
      cy(G,0.6,0.72,9.5,0xa33b3b,gx,4.75,gz+off,10);
      bx(G,2,0.9,2,0xd8cfbc,gx,0.45,gz+off);
      pCol(gx,gz+off,0.85,0.85);
    });
    bx(G,1.1,1.5,34,0x7a2e2e,gx,11.4,gz);
    bx(G,1.0,1.1,58,0x7a2e2e,gx,8.6,gz);
    var roof=cone(G,4.6,2.6,0x3f5a52,gx,14.2,gz,4);roof.rotation.y=Math.PI/4;
    roof.scale.set(0.55,1,4.6);
    [-20,20].forEach(function(off){
      var r2=cone(G,3.4,2,0x3f5a52,gx,10.6,gz+off,4);r2.rotation.y=Math.PI/4;
      r2.scale.set(0.55,1,2.6);
    });
    pSign("八卦山大佛風景區",17,2.6,gx-0.8,11.4,gz,-Math.PI/2,
      "#17301f","#ffd98a","溫泉路31號",G);
    pSign("八卦山",6,1.6,gx-0.75,8.6,gz,-Math.PI/2,"#7a2e2e","#ffffff",null,G);
    /* stone lions */
    [-19,19].forEach(function(off){
      bx(G,1.6,1.0,1.6,0xb9b2a2,gx-3,0.5,gz+off);
      sp(G,0.85,0xcac2b0,gx-3,1.75,gz+off,1,1.05,0.9);
      sp(G,0.55,0xcac2b0,gx-3.6,2.55,gz+off);
      sp(G,0.3,0xb9b2a2,gx-4.05,2.35,gz+off,1,0.8,1);
      pCol(gx-3,gz+off,1,1);
    });
    pAct(gx-5,gz,"八卦山大佛風景區 · 溫泉路31號","查看地標",function(){
      showToast("八卦山大佛風景區：牌樓 → 九龍池 → 大佛平台；北邊是天空步道。"+
        baguaNextShowText(),6400);
      if(typeof advFlag==="function")advFlag("ch:八卦山大佛");
    },8);
  })();
  /* nine-dragon pool （九龍池） */
  (function(){
    var cx=322,cz=-40;
    bx(G,27,1.1,47,0xb9b2a2,cx,0.55,cz);
    bx(G,24,0.5,44,0x8a929a,cx,1.05,cz);
    var water=mesh(G,new THREE.PlaneGeometry(23,43),
      new THREE.MeshLambertMaterial({color:0x3d7ea6,transparent:true,opacity:0.88}),
      cx,1.32,cz,-Math.PI/2,0,0);
    S.water=water;
    pCol(cx,cz,13.5,23.5);
    /* central rock + fountain */
    sp(G,2.2,0x8a929a,cx,1.9,cz,1.2,0.8,1);
    sp(G,1.4,0x9aa2aa,cx+1,2.8,cz-1,1,0.9,1);
    for(var j=0;j<7;j++){
      var jet=cone(G,0.32,3.4,new THREE.MeshLambertMaterial({color:0xbfe3ee,
        transparent:true,opacity:0.55}),cx,3.6,cz,8);
      jet.rotation.z=(j-3)*0.16;jet.rotation.x=((j*37)%5-2)*0.08;
      S.jets.push(jet);
    }
    /* nine dragons around the rim (stylised originals) */
    var spots=[[-11,-20],[0,-21.5],[11,-20],[-12.5,-7],[-12.5,7],
      [12.5,-7],[12.5,7],[-11,20],[11,20]];
    spots.forEach(function(s,i){
      var g=new THREE.Group();g.position.set(cx+s[0],1.1,cz+s[1]);
      g.rotation.y=Math.atan2(-s[0],-s[1]);G.add(g);
      var dc=i%2?0x2e7d6b:0x35705c;
      tor(g,0.95,0.3,dc,0,0.75,0,0,0,0.5,Math.PI*1.25);
      cy(g,0.26,0.34,1.5,dc,0.55,1.5,0.25,8,0.5,-0.4);
      sp(g,0.48,dc,0.95,2.25,0.55,1.15,0.85,0.9);          /* head */
      cone(g,0.3,0.85,dc,1.45,2.1,0.55,8,0,-Math.PI/2.3);  /* snout */
      cone(g,0.1,0.55,0xd9a441,0.72,2.75,0.32,6,0.4,0.3);  /* horns */
      cone(g,0.1,0.55,0xd9a441,0.72,2.75,0.78,6,-0.4,0.3);
      sp(g,0.11,0xffffff,1.18,2.42,0.32);sp(g,0.11,0xffffff,1.18,2.42,0.78);
      cone(g,0.22,0.7,0xc1272d,0.45,2.5,0.55,6,0,0.7);     /* mane */
      S.dragons.push(g);
    });
    for(var li=0;li<9;li++)
      sp(G,0.55,0x4a7d3c,cx-8+(li*37)%17,1.38,cz-17+(li*53)%34,1,0.22,1);
    pSign("九龍池",7,1.5,cx-14.5,2.2,cz,-Math.PI/2,"#17301f","#ffd98a",
      "大佛風景區",G);
    pAct(cx-16,cz,"九龍池","看九龍池",function(){
      showToast("九龍池：九條龍圍著水池噴泉，往東上階梯就是大佛平台。",5600);
    },7);
  })();
  /* stairs + terrace platform */
  (function(){
    for(var i=0;i<14;i++)
      bx(G,1.7,0.5+i*0.5,32,0xcac2b0,341+i*1.55,(0.5+i*0.5)/2,-40);
    pRamp(340,-56,362,-24,0,7,"x");
    [-57.5,-22.5].forEach(function(z){
      var rail=bx(G,24,0.5,0.7,0xb9b2a2,351,4.6,z);rail.rotation.z=0.31;
      for(var p=0;p<6;p++)
        bx(G,0.45,1.6,0.45,0xb9b2a2,342+p*3.8,1.4+p*1.15,z);
      pCol(351,z,11.5,0.6);
    });
    bx(G,78,7,86,0xbfb7a4,400,3.5,-40);                    /* terrace */
    pFloor(78,86,0xd8d2c8,400,-40,7.04,G);
    for(var tx2=0;tx2<9;tx2++)for(var tz2=0;tz2<10;tz2++)
      if((tx2+tz2)%2===0)pFloor(7.6,7.6,0xcac2b0,366+tx2*8.4,-78+tz2*8.4,7.07,G);
    pZone(361,-83,439,3,7);
    pCol(361,-69,0.7,14);pCol(361,-11,0.7,14);              /* west edge */
    pCol(400,-83,39,0.7);pCol(400,3,39,0.7);pCol(439,-40,0.7,43);
    /* balustrade */
    function balustrade(x1,z1,x2,z2){
      var len=Math.hypot(x2-x1,z2-z1),n=Math.floor(len/3);
      for(var i=0;i<=n;i++){
        var t=i/n;
        bx(G,0.4,1.15,0.4,0xd8cfbc,lerp(x1,x2,t),7.6,lerp(z1,z2,t));
      }
      var rail=bx(G,len,0.28,0.5,0xcac2b0,(x1+x2)/2,8.25,(z1+z2)/2);
      rail.rotation.y=-Math.atan2(z2-z1,x2-x1);
    }
    balustrade(362,-82,362,-57);balustrade(362,-23,362,2);
    balustrade(362,-82,438,-82);balustrade(362,2,438,2);
    pSign("大佛平台",9,1.7,360.5,5.4,-40,-Math.PI/2,"#17301f","#ffd98a",
      "請保持安靜 · 勿攀爬",G);
  })();
  /* ---- the Great Buddha: seated, lotus seat, robe, mudra, long ears ---- */
  (function(){
    var B=new THREE.Group();B.position.set(396,7,-40);
    B.rotation.y=-Math.PI/2;                                /* faces west */
    G.add(B);
    var stone=0x7e8894,stoneD=0x5f6975,stoneL=0x939da8,robe=0x707c88;
    /* stepped octagonal plinth */
    cy(B,13.5,14.5,1.1,0xb9b2a2,0,0.55,0,8);
    cy(B,11.5,12.5,1.1,0xcac2b0,0,1.6,0,8);
    cy(B,9.8,10.8,1.2,0xb9b2a2,0,2.7,0,8);
    /* lotus seat: two petal rings */
    var petals=smoothQ?14:20;
    for(var i=0;i<petals;i++){
      var a=i/petals*TAU;
      var p1=sp(B,1.55,stoneL,Math.sin(a)*7.6,4.1,Math.cos(a)*7.6,0.85,1.5,0.5);
      p1.rotation.y=a;p1.rotation.x=Math.cos(a)*0.35;p1.rotation.z=-Math.sin(a)*0.35;
      var a2=a+Math.PI/petals;
      var p2=sp(B,1.25,stone,Math.sin(a2)*6.4,5.2,Math.cos(a2)*6.4,0.8,1.35,0.45);
      p2.rotation.y=a2;
    }
    cy(B,6.6,7.4,1.6,stoneD,0,4.6,0,18);
    /* crossed legs under the robe */
    sp(B,4.6,robe,0,6.3,0.4,1.55,0.62,1.05);
    sp(B,2.1,robe,-5.6,6.5,1.2,1,0.75,1.1);                /* knees */
    sp(B,2.1,robe,5.6,6.5,1.2,1,0.75,1.1);
    sp(B,1.05,stoneL,-1.5,7.6,3.6,1.25,0.42,0.8);          /* upturned feet */
    sp(B,1.05,stoneL,1.5,7.6,3.6,1.25,0.42,0.8);
    for(var f=0;f<4;f++)                                    /* robe folds on lap */
      tor(B,4.9-f*0.55,0.14,stoneD,0,6.1+f*0.42,1.1,Math.PI/2.25,0,0,Math.PI*0.9);
    /* torso + shoulders */
    cy(B,3.1,4.5,6.4,robe,0,10.6,-0.2,16);
    sp(B,3.3,robe,0,13.4,-0.2,1.28,0.78,0.92);
    sp(B,2.9,robe,0,11.8,0.55,1.12,1.05,0.85);              /* chest/belly */
    var sash=bx(B,1.7,7.6,0.5,stoneD,-0.9,11.6,2.35);      /* diagonal sash */
    sash.rotation.z=0.62;sash.rotation.x=-0.12;
    for(var f2=0;f2<3;f2++)
      tor(B,3.35-f2*0.3,0.12,stoneD,0,12.6-f2*1.15,0.7,Math.PI/2.3,0,0,Math.PI*0.85);
    /* arms down to the lap, dhyana mudra */
    [-1,1].forEach(function(s){
      var up=cy(B,1.05,1.3,5.2,robe,s*4.35,11.3,0.2,12);
      up.rotation.z=s*0.32;
      sp(B,1.35,robe,s*5.05,8.9,0.7,1,0.9,1);              /* elbow/sleeve */
      var fo=cy(B,0.78,0.95,4.4,stone,s*3.1,8.15,2.1,12);
      fo.rotation.z=s*1.12;fo.rotation.x=-0.35;
    });
    sp(B,1.25,stoneL,0,7.95,3.35,1.35,0.42,1);             /* stacked hands */
    sp(B,1.0,stone,0,8.35,3.4,1.2,0.38,0.9);
    for(var fg=-2;fg<=2;fg++)
      cy(B,0.14,0.14,0.95,stoneL,fg*0.42,8.15,4.35,6,Math.PI/2.2,0);
    /* neck, head, face, long earlobes, ushnisha */
    cy(B,1.35,1.6,1.7,stone,0,15.1,0,14);
    tor(B,1.42,0.16,stoneD,0,14.75,0.15,Math.PI/2.15,0,0,Math.PI*0.9);
    tor(B,1.36,0.14,stoneD,0,15.25,0.15,Math.PI/2.15,0,0,Math.PI*0.9);
    sp(B,2.35,stone,0,17.6,0,0.92,1.08,0.98);               /* head */
    sp(B,1.7,stone,0,16.35,0.75,0.95,0.8,0.85);             /* jaw/cheeks */
    sp(B,0.85,stoneL,0,19.85,-0.15,1,0.85,1);               /* ushnisha */
    var curls=smoothQ?22:40;
    for(var ci=0;ci<curls;ci++){
      var ca=ci*2.39996,cr=0.55+ (ci%5)*0.34;
      var cx2=Math.cos(ca)*cr*1.55,cz2=Math.sin(ca)*cr*1.55-0.25;
      var cy2=19.15-Math.abs(cr)*0.85+((ci*29)%7)*0.05;
      if(cz2>1.15&&cy2<18.6)continue;                       /* keep face clear */
      sp(B,0.3,stoneD,cx2,cy2,cz2);
    }
    [-1,1].forEach(function(s){
      sp(B,0.62,stone,s*2.28,17.15,0,0.42,1.5,0.72);       /* long ears */
      sp(B,0.5,stoneL,s*2.3,15.75,0.05,0.4,1.15,0.62);     /* earlobes */
      tor(B,0.52,0.09,stoneD,s*0.88,18.15,2.02,0.25,s*0.22,s*0.12,Math.PI*0.8);
      tor(B,0.44,0.1,stoneD,s*0.88,17.62,2.1,0.35,s*0.2,Math.PI,s*0.0+Math.PI*0.75);
    });
    var nose=cone(B,0.42,1.5,stoneL,0,17.15,2.28,8);nose.rotation.x=0.22;
    sp(B,0.34,stoneL,0,16.55,2.32,1.15,0.6,0.7);
    tor(B,0.55,0.13,stoneD,0,16.05,2.05,0.5,0,Math.PI,Math.PI*0.8); /* lips */
    sp(B,0.17,0xd8cfbc,0,18.62,2.08);                       /* urna */
    /* incense burner + offering table + stone lamps in front */
    cy(G,1.5,1.1,1.5,0x6b5a43,376,7.85,-40,12);
    cy(G,1.65,1.65,0.35,0x8a6a48,376,8.75,-40,12);
    for(var st2=-2;st2<=2;st2++)
      cy(G,0.045,0.045,1.5,0xc94f4f,376+st2*0.4,9.5,-40+((st2*31)%3-1)*0.3,5,
        ((st2*17)%5-2)*0.05,((st2*23)%5-2)*0.05);
    bx(G,5.5,0.35,1.8,0x8a6a48,372,8.1,-40);
    bx(G,5.5,1.0,1.6,0x6b5a43,372,7.55,-40);
    [-14,14].forEach(function(off){
      bx(G,0.9,2.6,0.9,0xb9b2a2,374,8.3,-40+off);
      bx(G,1.5,0.4,1.5,0xcac2b0,374,9.8,-40+off);
      sp(G,0.42,GM(0xffd98a),374,9.35,-40+off);
      var cap=cone(G,1.25,0.9,0x8a929a,374,10.45,-40+off,4);
      cap.rotation.y=Math.PI/4;
    });
    pCol(396,-40,13,13);
    pAct(368,-40,"八卦山大佛（溫泉路31號）","查看大佛",function(){
      showToast("八卦山大佛：坐姿大佛坐在蓮花座上，雙手結印、長耳垂肩，"+
        "面向彰化市區。平台上請保持安靜。",6800);
      if(typeof advFlag==="function")advFlag("ch:八卦山大佛");
      playTone(523,0.35,"sine",0.05,784);
    },8);
  })();
  /* visitor centre + parking + toilets */
  (function(){
    bx(G,28,7,16,0xe8e2d4,322,3.5,78);
    bx(G,29.5,0.7,17.5,0x3f5a52,322,7.35,78);
    for(var w=0;w<5;w++)bx(G,3.6,2.6,0.25,0x9fc4cc,312+w*5,3.4,69.85);
    bx(G,4.5,3.6,0.3,0x5c4632,322,1.8,69.8);
    pSign("八卦山遊客中心",16,2.2,322,6,69.7,Math.PI,"#17301f","#ffffff",
      "旅遊資訊 · 伴手禮 · 廁所",G);
    pCol(322,78,14,8);
    pAct(322,66,"八卦山遊客中心","看旅遊資訊",function(){
      showToast("遊客中心：八卦山大佛、天空步道、九龍池都在這區。"+
        baguaNextShowText(),6400);
    },7);
    pFloor(46,30,0x6b7280,248,42,0.05,G);
    for(var pk=0;pk<6;pk++)bx(G,0.3,0.06,7,0xffffff,230+pk*7,0.1,42);
    pSign("停車場",8,1.6,248,3.4,25,0,"#1d4e89","#ffffff","大佛風景區",G);
    [[236,48,0xe8e8e8],[250,48,0x3f6fb5],[264,48,0xc94f4f]].forEach(function(c){
      bx(G,2,0.65,4.4,c[2],c[0],0.55,c[1]);
      bx(G,1.8,0.6,2.2,0x22303c,c[0],1.15,c[1]-0.2);
      pCol(c[0],c[1],1.1,2.3);
    });
  })();
  /* sky walkway （天空步道） north, elevated deck + light corridor */
  (function(){
    bx(G,154,0.7,7.4,0x8a6a48,376,8.65,-118);
    pFloor(154,7,0xa87a4e,376,-118,9.03,G);
    pZone(299,-121.5,453,-114.5,9);
    pRamp(272,-121.5,300,-114.5,0,9,"x");
    pRamp(452,-121.5,480,-114.5,9,0,"x");
    for(var i=0;i<14;i++){                                   /* ramp steps */
      bx(G,2.1,0.45,7,0xb08954,274+i*1.95,0.35+i*0.62,-118);
      bx(G,2.1,0.45,7,0xb08954,478-i*1.95,0.35+i*0.62,-118);
    }
    for(var px2=306;px2<=448;px2+=18){                       /* supports */
      cy(G,0.42,0.5,8.4,0x6b7280,px2,4.2,-120.6,10);
      cy(G,0.42,0.5,8.4,0x6b7280,px2,4.2,-115.4,10);
    }
    [-121.3,-114.7].forEach(function(z){                     /* railings */
      bx(G,208,0.16,0.16,0xd8cfbc,376,10.25,z);
      bx(G,208,0.12,0.12,0xd8cfbc,376,9.7,z);
      for(var rp=276;rp<=476;rp+=8)
        bx(G,0.14,1.25,0.14,0xb9b2a2,rp,
          (rp<300? (rp-272)/28*9 : (rp>452? (480-rp)/28*9 : 9))+0.62,z);
      pCol(376,z,104,0.45);
    });
    pSign("八卦山天空步道",15,2.2,268,4.6,-110,-Math.PI/2,"#17301f","#ffd98a",
      "高架步道 · 光廊",G);
    pAct(268,-110,"八卦山天空步道","看步道資訊",function(){
      showToast("天空步道：從西邊斜坡上去，沿著山邊走，東邊斜坡下來。"+
        "燈季期間步道變成夢境天橋光廊。",6400);
    },7);
    pSign("天空步道",10,1.7,376,12.6,-118,-Math.PI/2,"#2e7d4f","#ffffff",
      "請勿攀爬欄杆",G);
  })();
  /* park trees + lamps around plaza (permanent) */
  [[300,18],[300,-98],[352,22],[352,-96],[368,34],[368,-104],
   [286,64],[356,64],[286,-84],[440,26],[440,-104]].forEach(function(p,i){
    pTree(p[0],p[1],1.15+(i%3)*0.18,G);pLamp(p[0]+3,p[1]+3,G);
  });

  /* ================= festival layer ================= */
  /* entrance book gate + festival sign */
  (function(){
    pSign("彰化月影燈季",20,3,290.5,14.9,-40,-Math.PI/2,"#3b2a6b","#ffe9a8",
      "2026/12/12–2027/2/28 · 每日17:30–22:00亮燈",F);
    [-9,9].forEach(function(off){                            /* open book pages */
      var page=bx(F,0.35,7.5,6.5,GM(0xfff3d6),289.5,4.6,-40+off);
      page.rotation.y=off>0?-0.5:0.5;
      for(var ln=0;ln<4;ln++)
        bx(F,0.1,0.22,4.6,0xb08954,289.25,6.4-ln*1.15,-40+off);
    });
    tor(F,6.4,0.34,GM(0xffd98a),290,7.6,-40,0,Math.PI/2,0,Math.PI);
    capybara(F,287,0,-58,1.5,Math.PI/2,true);
    capybara(F,287,0,-22,1.2,-Math.PI/2,true);
    lanternBall(F,288,9.5,-58,1.1,0xff8fab);
    lanternBall(F,288,9.5,-22,1.1,0x8ecae6);
    glow(F,290,12,-40,17,0xffd98a);
    zoneAct(284,-40,"book","繪本之門","牌樓變成打開的繪本，往裡走就是雲朵旅行");
  })();
  /* 1 雲朵小羊 south plaza */
  (function(){
    cloud(F,322,1.1,26,3.4,0xffffff);
    var sheep=new THREE.Group();sheep.position.set(322,2.6,26);F.add(sheep);
    sp(sheep,1.7,GM(0xffffff),0,1.5,0,1.3,1,1);
    for(var w=0;w<8;w++)
      sp(sheep,0.62,GM(0xf6f1ff),-1.5+(w%4)*1,2.35,((w*37)%3-1)*0.75);
    sp(sheep,0.85,GM(0xffe9d6),2.35,1.95,0,1.05,0.9,0.85);
    sp(sheep,0.34,GM(0xffc9d6),2.1,2.45,0.72,1,0.55,0.5);
    sp(sheep,0.34,GM(0xffc9d6),2.1,2.45,-0.72,1,0.55,0.5);
    sp(sheep,0.11,0x241a12,3.02,2.1,0.3);sp(sheep,0.11,0x241a12,3.02,2.1,-0.3);
    tor(sheep,0.42,0.13,GM(0xd9a441),1.95,2.6,0.62,0.4,0.3,0);
    tor(sheep,0.42,0.13,GM(0xd9a441),1.95,2.6,-0.62,-0.4,0.3,0);
    [[1,0.65],[1,-0.65],[-1.1,0.65],[-1.1,-0.65]].forEach(function(p){
      cy(sheep,0.2,0.24,1.5,GM(0xffe9d6),p[0],0.55,p[1],8);});
    S.movers.push({g:sheep,kind:"bob",y:2.6,ph:0});
    cloud(F,308,0.9,36,2.1,0xe8f4ff);cloud(F,337,0.9,35,2.3,0xfff0f6);
    capybara(F,311,0.8,17,1.05,0.6,true);
    lanternBall(F,306,5.4,22,0.95,0xffd98a);
    lanternBall(F,338,5.8,20,0.95,0xa7e8bd);
    pSign("雲朵小羊",10,1.9,322,7.6,17.5,Math.PI,"#3b2a6b","#ffffff",
      "月影燈季燈區",F);
    fCol(322,26,6.5,5.5);
    zoneAct(322,14,"sheep","雲朵小羊","小羊躺在雲朵上，旁邊還有水豚一起看月亮");
  })();
  /* 3 飛越家鄉 north plaza */
  (function(){
    cloud(F,322,2.2,-92,3.6,0xe8f4ff);
    var fly=capybara(F,322,3.6,-92,1.7,Math.PI,true);
    S.movers.push({g:fly,kind:"bob",y:3.6,ph:2.1});
    /* mini hometown skyline silhouette */
    [[306,-104,5],[312,-105,8],[318,-104,6],[330,-105,9],[337,-104,5.5]]
      .forEach(function(b,i){
        bx(F,4.4,b[2],3.4,GM(i%2?0x8ecae6:0xffd98a),b[0],b[2]/2,b[1]);
      });
    sp(F,1.6,GM(0xffe9a8),343,7.5,-100);                     /* moon */
    glow(F,343,7.5,-100,11,0xffe9a8);
    stringLights(F,304,7,-84,340,7,-84,1.6);
    pole(F,304,-84,7);pole(F,340,-84,7);
    pSign("飛越家鄉",10,1.9,322,9.6,-84.5,0,"#3b2a6b","#ffffff",
      "月影燈季燈區 · 彰化夜景",F);
    fCol(322,-94,7,6);
    zoneAct(322,-80,"home","飛越家鄉","水豚乘著雲飛過彰化市區上空");
  })();
  /* 4 天空之城 main lantern + show beams */
  (function(){
    var cx=382,cz=34;
    cloud(F,cx,1.2,cz,5.2,0xf6f1ff);
    cloud(F,cx-11,0.9,cz+4,3,0xe8f4ff);cloud(F,cx+11,0.9,cz+3,3.2,0xfff0f6);
    bx(F,15,7,10,GM(0xffd9ec),cx,5.6,cz);
    [[-8.5,13,0x8ecae6],[0,17.5,0xffb3c7],[8.5,13,0xa7e8bd]].forEach(function(t){
      cy(F,2.9,3.4,t[1],GM(t[2]),cx+t[0],2+t[1]/2,cz,14);
      cone(F,4.1,4.6,GM(0x7a5aa8),cx+t[0],2+t[1]+2.3,cz,14);
      sp(F,0.55,GM(0xffe9a8),cx+t[0],2+t[1]+5,cz);
      glow(F,cx+t[0],2+t[1]+5,cz,7,0xffe9a8);
      for(var wnd=0;wnd<3;wnd++)
        bx(F,1.1,1.6,0.25,GM(0xfff3b0),cx+t[0],5+wnd*3.4,cz-3.15);
    });
    tor(F,2.6,0.4,GM(0xffe9a8),cx,4.2,cz-5.1,0,0,0,Math.PI); /* gate arch */
    bx(F,4.6,4.4,0.4,0x3b2a6b,cx,2.6,cz-5.05);
    capybara(F,cx,9.4,cz-1,1.35,Math.PI,true);
    lanternBall(F,cx-13,6.5,cz-6,1.15,0xff8fab);
    lanternBall(F,cx+13,6.5,cz-6,1.15,0x8ecae6);
    pSign("天空之城",12,2.2,cx,12.8,cz-6.4,Math.PI,"#3b2a6b","#ffe9a8",
      "主燈 · 主燈秀18:00–21:30每半小時",F);
    fCol(cx,cz,11,7.5);
    /* rotating show beams */
    var beamG=new THREE.Group();beamG.position.set(cx,19,cz);F.add(beamG);
    for(var bi=0;bi<4;bi++){
      var beam=mesh(beamG,new THREE.ConeGeometry(3.2,46,10,1,true),
        new THREE.MeshBasicMaterial({color:[0xffd98a,0xff8fab,0x8ecae6,0xa7e8bd][bi],
          transparent:true,opacity:0,depthWrite:false,
          blending:THREE.AdditiveBlending,side:THREE.DoubleSide}),
        Math.cos(bi*Math.PI/2)*13,10,Math.sin(bi*Math.PI/2)*13);
      beam.rotation.z=Math.cos(bi*Math.PI/2)*0.95;
      beam.rotation.x=-Math.sin(bi*Math.PI/2)*0.95;
      S.beams.push(beam.material);
    }
    S.beamGroup=beamG;
    var cl=new THREE.PointLight(0xffc98a,0,95,1.6);
    cl.position.set(cx,15,cz-8);F.add(cl);S.castleLight=cl;
    var bl=new THREE.PointLight(0xffd98a,0,80,1.6);
    bl.position.set(372,20,-40);F.add(bl);S.buddhaLight=bl;
    S.mainAct=fAct(cx,cz-11,"天空之城主燈","看主燈秀資訊",function(){
      zoneStamp("castle","天空之城");
      var c=baguaClock();
      if(c.show)showToast("✨ 主燈秀進行中！天空之城和大佛一起變色，找個好位置拍照。",6400);
      else showToast("天空之城主燈："+baguaNextShowText()+
        "。想先看效果可以到服務台按試燈預覽。",6400);
      playTone(1046,0.25,"sine",0.06,1568);
    },8);
  })();
  /* 5 夢想飛機 southeast */
  (function(){
    var cx=436,cz=38;
    cloud(F,cx,1,cz,4.2,0xe8f4ff);
    var plane=new THREE.Group();plane.position.set(cx,5.4,cz);
    plane.rotation.y=0.5;F.add(plane);
    var fus=cy(plane,1.55,1.55,11,GM(0xffb3c7),0,0,0,14,0,Math.PI/2);
    sp(plane,1.55,GM(0xffb3c7),5.5,0,0);
    sp(plane,1.2,GM(0x8ecae6),3.4,0.85,0,1.3,0.75,0.95);    /* cockpit */
    bx(plane,3.2,0.35,13.5,GM(0x8ecae6),0.4,-0.5,0);        /* wings */
    bx(plane,2.2,2.6,0.35,GM(0xa7e8bd),-5.4,1.2,0);         /* tail fin */
    bx(plane,2,0.3,5.6,GM(0xa7e8bd),-5.4,0.2,0);
    for(var wnd=0;wnd<4;wnd++)
      sp(plane,0.42,GM(0xfff3b0),1.8-wnd*1.7,0.45,1.42,1,1,0.4);
    var prop=new THREE.Group();prop.position.set(7.3,0,0);plane.add(prop);
    bx(prop,0.22,5.6,0.7,GM(0xffe9a8),0,0,0);
    bx(prop,0.22,0.7,5.6,GM(0xffe9a8),0,0,0);
    sp(prop,0.55,GM(0xff8fab),0.25,0,0);
    S.movers.push({g:plane,kind:"bob",y:5.4,ph:4.2,prop:prop});
    capybara(F,cx+3,6.6,cz+1,0.95,0.5,true);
    lanternBall(F,cx-10,5.6,cz-7,1.05,0xffd98a);
    lanternBall(F,cx+10,6.2,cz-6,1.05,0xa7e8bd);
    pSign("夢想飛機",10,1.9,cx,11.4,cz-7,Math.PI,"#3b2a6b","#ffffff",
      "月影燈季燈區",F);
    fCol(cx,cz,8,6);
    zoneAct(cx,cz-11,"plane","夢想飛機","水豚機長開著夢想飛機，螺旋槳會轉喔");
  })();
  /* 6 夢境天橋 sky-walkway light corridor */
  (function(){
    for(var ax=308;ax<=448;ax+=16){
      tor(F,4.1,0.17,GM(ax%32===4?0xff8fab:0x8ecae6),ax,9.1,-118,0,Math.PI/2,0,Math.PI);
      lanternBall(F,ax,12.6,-118,0.62,ax%32===4?0xffd98a:0xa7e8bd);
    }
    stringLights(F,302,12.4,-121,452,12.4,-121,0.7);
    stringLights(F,302,12.4,-115,452,12.4,-115,0.7);
    pSign("夢境天橋",12,2.1,376,14.6,-118,-Math.PI/2,"#3b2a6b","#ffe9a8",
      "天空步道光廊",F);
    zoneAct(376,-118,"bridge","夢境天橋","天空步道變成光廊，慢慢走、慢慢拍");
  })();
  /* 7 雲上晚安夢 east terrace */
  (function(){
    var cx=426,cz=-40;
    cloud(F,cx,8.2,cz,3.6,0xf6f1ff);
    var moon=tor(F,3.6,1.05,GM(0xffe9a8),cx+3,14.5,cz,0,Math.PI/2,0.7,Math.PI*1.35);
    glow(F,cx+3,14.5,cz,16,0xffe9a8);
    S.movers.push({g:moon,kind:"sway",ph:1.3});
    capybara(F,cx-1,9.2,cz,1.55,Math.PI,true,true);
    [[-7,13.5,-8],[6,16.5,7],[-4,17,6],[8,12.5,-6]].forEach(function(s){
      sp(F,0.5,GM(0xfff3b0),cx+s[0],s[1],cz+s[2],1,1,0.45);
      glow(F,cx+s[0],s[1],cz+s[2],4.5,0xfff3b0);
    });
    pSign("雲上晚安夢",10,1.9,cx-2,19.6,cz,-Math.PI/2,"#3b2a6b","#ffffff",
      "月影燈季燈區 · 晚安",F);
    fCol(cx,cz,6,5.5);
    zoneAct(cx-10,cz,"dream","雲上晚安夢","水豚在雲上睡著了，月亮在旁邊守著");
  })();
  /* strings + lantern trees + capybara row along pool/stairs */
  (function(){
    [[296,-72],[296,-8],[356,-72],[356,-8]].forEach(function(p){pole(F,p[0],p[1],8);});
    stringLights(F,296,8,-72,356,8,-72,1.8);
    stringLights(F,296,8,-8,356,8,-8,1.8);
    stringLights(F,296,8,-72,296,8,-8,1.8);
    stringLights(F,356,8,-72,356,8,-8,1.8);
    stringLights(F,362,10,-78,438,10,-78,1.4);
    stringLights(F,362,10,-2,438,10,-2,1.4);
    [[300,18],[352,22],[352,-96],[368,34]].forEach(function(p){
      for(var i=0;i<5;i++)
        lanternBall(F,p[0]+((i*37)%5-2)*1.1,3.4+(i%3)*0.9,p[1]+((i*53)%5-2)*1.1,
          0.5,[0xff8fab,0xffd98a,0x8ecae6,0xa7e8bd,0xffb3c7][i]);
    });
    for(var i=0;i<5;i++)
      capybara(F,306,0,-66+i*13,0.85,Math.PI/2,true);
    for(var j=0;j<6;j++)
      lanternBall(F,322-9+(j*37)%19,1.95,-40-16+(j*53)%32,0.55,
        [0xff8fab,0xffd98a,0xa7e8bd][j%3]);                  /* pool lotus lanterns */
  })();
  /* stalls + service desk + lantern claim + photo points */
  (function(){
    var stalls=[
      {x:304,name:"燈季小吃攤",sub:"熱湯圓 · 烤香腸 · 飲料",item:"燈季熱湯圓",price:60},
      {x:324,name:"水豚紀念品攤",sub:"大佛紀念品 · 明信片",item:"八卦山大佛紀念品",price:299},
      {x:344,name:"燈季遊戲攤",sub:"套圈圈 · 撈金魚（概念）",item:"燈季遊戲獎品小物",price:100}];
    stalls.forEach(function(st,i){
      bx(F,11,3.1,4.6,0xf2ecdd,st.x,1.55,52);
      for(var s2=0;s2<5;s2++)
        bx(F,2.3,0.28,6.2,s2%2?GM(0xff8fab):GM(0xffffff),st.x-4.6+s2*2.3,4.15,51.4);
      bx(F,9.5,0.9,1.1,0xb08954,st.x,1.15,49.6);
      for(var gd=0;gd<6;gd++)
        sp(F,0.42,GM([0xffd98a,0xff8fab,0xa7e8bd,0x8ecae6][gd%4]),
          st.x-3.6+gd*1.45,1.95,49.6);
      pSign(st.name,9.5,1.5,st.x,5.3,49.2,Math.PI,"#7a2e5a","#ffffff",st.sub,F);
      lanternBall(F,st.x-5.6,4.6,49,0.6,0xffd98a);
      lanternBall(F,st.x+5.6,4.6,49,0.6,0xff8fab);
      fCol(st.x,52,5.8,2.6);
      var from=placeState.npcs.length;
      pStaff(st.x,55.6,0,"攤位店員",[0xe8720c,0xdb2777,0x2e7d4f][i],910+i*17);
      markNpcs(from,"festival");
      fAct(st.x,46.5,st.name+"（"+st.sub+"）","買"+st.item+"（"+st.price+"）",
        function(){
          phPay({title:st.name+" · "+st.item,total:st.price,
            methods:["cash","card","mobile"],
            items:[{name:st.item,price:st.price,count:1}],
            onPaid:function(){
              addItem(st.item,i===0?"food":"souvenir",1);
              if(i===0)player.satiety=Math.min(100,player.satiety+18);
              showToast("買到了「"+st.item+"」，放進道具欄了",4800);
            }});
        },6);
    });
    /* service desk: info + free small lantern + test-light preview */
    bx(F,10,3,4.4,0xe8f4ff,364,1.5,52);
    bx(F,11,0.3,5.6,GM(0x8ecae6),364,3.6,51.6);
    pSign("燈季服務台",9,1.5,364,4.9,49.6,Math.PI,"#1d4e89","#ffffff",
      "資訊 · 小提燈 · 試燈預覽",F);
    capybara(F,364,3.75,52,0.8,Math.PI,true);
    fCol(364,52,5.4,2.5);
    var from2=placeState.npcs.length;
    pStaff(364,55.4,0,"服務台人員",0x1d4e89,977);
    markNpcs(from2,"festival");
    S.infoAct=fAct(364,46.5,"彰化月影燈季服務台","看燈會資訊",function(){
      showToast("彰化月影燈季 2026/12/12–2027/2/28 · 每日17:30–22:00亮燈 · "+
        "主燈秀18:00–21:30每半小時一場 · 七大燈區集章有獎勵。"+
        baguaNextShowText(),9000);
    },6.5);
    fAct(358,46.5,"小提燈領取處","領小提燈（免費）",function(){
      var has=inventory.some(function(it){return it.name==="月影燈季小提燈";});
      if(has){showToast("你已經有月影燈季小提燈了，在道具欄裡。",4600);return;}
      addItem("月影燈季小提燈","souvenir",1);
      if(typeof advFlag==="function")advFlag("bagua:lantern");
      showToast("🏮 領到原創水豚雲朵小提燈！放進道具欄，晚上提著逛燈區。",6200);
      playTone(1318,0.25,"sine",0.06,1760);
    },6);
    fAct(370,46.5,"主燈秀試燈","試燈預覽主燈秀（90秒）",function(){
      S.previewUntil=Date.now()+90000;
      showToast("✨ 試燈預覽：燈飾和主燈秀亮90秒（正式亮燈依現實時間17:30–22:00）",6800);
      playTone(1046,0.3,"sine",0.06,1568);
    },6);
    /* photo points */
    [[300,-40,"牌樓與九龍池"],["天空之城前",382,20,"主燈天空之城"],
     [376,-118,"夢境天橋光廊"]].forEach(function(pp){
      var x=typeof pp[0]==="number"?pp[0]:pp[1];
      var z=typeof pp[0]==="number"?pp[1]:pp[2];
      var name=typeof pp[0]==="number"?pp[2]:pp[0];
      bx(F,0.35,3.4,0.35,0x3b2a6b,x-2.6,1.7+(z===-118?9:0),z);
      bx(F,0.35,3.4,0.35,0x3b2a6b,x+2.6,1.7+(z===-118?9:0),z);
      bx(F,5.6,0.4,0.35,GM(0xffd98a),x,3.55+(z===-118?9:0),z);
      pSign("拍照點",4.6,1.1,x,4.35+(z===-118?9:0),z,Math.PI,
        "#3b2a6b","#ffe9a8",name,F);
      fAct(x,z+(z===-118?0:3.4),"拍照點 · "+name,"拍照打卡",function(){
        if(typeof advFlag==="function")advFlag("photo:bagua");
        var c=baguaClock();
        showToast("📸 "+name+"打卡成功！"+(c.lit||S.previewUntil>Date.now()?
          "燈亮著，拍起來最夢幻。":"白天也好拍，17:30亮燈後更夢幻。")+
          "按選單「拍照」可以真的按下快門。",6800);
        playTone(1568,0.18,"sine",0.06,2093);
      },6.5);
    });
  })();
  /* festival crowd */
  (function(){
    var from=placeState.npcs.length;
    pNpcArea(298,6,354,44,12,0);
    pNpcArea(298,-100,354,-72,8,0);
    pNpcArea(364,-78,380,-4,6,7);
    pNpcArea(384,-80,434,-70,5,7);
    pNpcArea(306,-120,446,-116,6,9);
    pNpcArea(356,14,408,24,6,0);
    markNpcs(from,"festival");
  })();

  /* ================= teardown layer (2027/3/1-3/14) ================= */
  (function(){
    pSign("彰化月影燈季拆卸中",18,2.6,290.5,8.6,-40,-Math.PI/2,
      "#111827","#fbbf24","感謝參觀 · 3/15後恢復平常樣子",T);
    [[322,26,26,0],[322,-92,26,0],[382,34,34,0],[436,38,26,0],
     [324,52,70,0]].forEach(function(f){
      var g=pFence(f[0],f[1]-9,0,f[2]);T.add(g);
      var c=placeState.colliders[placeState.colliders.length-1];
      c.baguaPhase="teardown";S.colliders.push(c);
      var g2=pFence(f[0],f[1]+9,0,f[2]);T.add(g2);
      var c2=placeState.colliders[placeState.colliders.length-1];
      c2.baguaPhase="teardown";S.colliders.push(c2);
    });
    /* crates, covered frames, ladder, truck */
    [[312,20],[318,32],[374,26],[392,42],[428,30],[306,-86],[336,-98]]
      .forEach(function(p,i){
        bx(T,3.2,2.2,3.2,0xb08954,p[0],1.1,p[1],i*0.4);
        bx(T,2.4,1.7,2.4,0x9a7a4e,p[0]+1.2,3,p[1]+0.6,i*0.7);
        tCol(p[0],p[1],2,2);
      });
    [[322,-92],[382,34]].forEach(function(p){
      var tarp=sp(T,4.6,0x6b7f8e,p[0],3.4,p[1],1.5,0.85,1.1);
      bx(T,10,0.4,7,0x5c6b78,p[0],0.7,p[1]);
    });
    var lad=bx(T,0.18,7,1.1,0xd9a441,368,3.5,28);lad.rotation.z=0.28;
    bx(T,7.5,2.6,3,0xe8ecee,300,1.9,66);
    bx(T,2.4,2.2,2.9,0x3f6fb5,305.2,1.7,66);
    bx(T,7.7,0.5,3.2,0xe8720c,300,3.45,66);
    pSign("燈飾拆卸工程車",8,1.4,300,2.1,64.4,Math.PI,"#ffffff","#111827",null,T);
    tCol(301,66,5,1.8);
    var from=placeState.npcs.length;
    [[316,14],[330,36],[376,22],[390,44],[318,-82],[364,44]].forEach(
      function(p,i){pStaff(p[0],p[1],0,"拆卸工人",0xe8720c,1200+i*31);});
    markNpcs(from,"teardown");
    tAct(364,44,"月影燈季拆卸現場","問工人",function(){
      showToast("工人：燈季結束了，我們把燈飾拆下來收好，圍籬拆掉後"+
        "八卦山就恢復平常樣子。大佛和天空步道照常開放。",7200);
    },7);
  })();
  baguaUpdate(0.016,0);
}
function baguaUpdate(dt,t){
  if(!placeState||!placeState.bagua)return;
  var S=placeState.bagua,c=baguaClock();
  var preview=c.phase==="festival"&&S.previewUntil>Date.now();
  if(S.festivalGroup)S.festivalGroup.visible=(c.phase==="festival");
  if(S.teardownGroup)S.teardownGroup.visible=(c.phase==="teardown");
  S.colliders.forEach(function(col){col.off=(col.baguaPhase!==c.phase);});
  placeState.npcs.forEach(function(n){
    if(n.baguaPhase)n.p.g.visible=(n.baguaPhase===c.phase);
  });
  if(S.lastPhase&&S.lastPhase!==c.phase){
    if(c.phase==="teardown")
      showToast("🏮 彰化月影燈季結束，工人開始拆卸燈飾了。",7200);
    else if(c.phase==="normal"&&S.lastPhase==="teardown")
      showToast("八卦山燈飾已全部拆掉，恢復平常樣子。",7200);
    else if(c.phase==="festival")
      showToast("🏮 彰化月影燈季開始了！每日17:30亮燈。",7200);
  }
  S.lastPhase=c.phase;
  var target=(c.lit||preview)?1:0;
  S.lit+=(target-S.lit)*Math.min(1,dt*1.6+0.02);
  var show=c.show||preview;
  var pulse=show?(0.82+0.28*Math.sin(t*5.2)):1;
  S.mats.forEach(function(e){
    e.m.emissiveIntensity=(0.1+1.25*S.lit)*pulse;
    e.m.color.copy(e.day).lerp(e.base,S.lit);
  });
  S.glows.forEach(function(g){g.opacity=0.5*S.lit*pulse;});
  S.points.forEach(function(p){
    p.opacity=0.16+0.84*S.lit;p.size=0.5+0.35*S.lit*pulse;});
  S.beams.forEach(function(b,i){
    b.opacity=S.lit*(show?0.34:0.1)*(0.75+0.25*Math.sin(t*3+i*1.7));});
  if(S.beamGroup)S.beamGroup.rotation.y+=dt*(show?0.55:0.12);
  if(S.castleLight)S.castleLight.intensity=S.lit*(show?260:130);
  if(S.buddhaLight){
    S.buddhaLight.intensity=S.lit*(show?300:110);
    if(show)S.buddhaLight.color.setHSL((t*0.07)%1,0.65,0.72);
    else S.buddhaLight.color.setHex(0xffd98a);
  }
  if(show&&c.show&&c.showId&&S.lastShowId!==c.showId){
    S.lastShowId=c.showId;
    if(Math.hypot(player.x-380,player.z+10)<170){
      showToast("✨ 主燈秀開始！天空之城與大佛光雕秀（每半小時一場）",7200);
      [523,659,784,1046].forEach(function(fr,i){
        setTimeout(function(){playTone(fr,0.4,"sine",0.055,fr*1.25);},i*260);});
    }
  }
  S.movers.forEach(function(mv){
    if(mv.kind==="bob")mv.g.position.y=mv.y+Math.sin(t*1.25+mv.ph)*0.32;
    if(mv.kind==="sway")mv.g.rotation.z=0.7+Math.sin(t*0.8+mv.ph)*0.06;
    if(mv.prop)mv.prop.rotation.x+=dt*(2+S.lit*9);
  });
  S.jets.forEach(function(j,i){
    var s=0.85+0.3*Math.sin(t*3.4+i*1.3);j.scale.set(1,s,1);});
  S.dragons.forEach(function(d,i){d.rotation.z=Math.sin(t*1.6+i)*0.03;});
  if(S.water)S.water.material.color.setHex(S.lit>0.5?0x2a5a8a:0x3d7ea6);
  if(S.infoAct)S.infoAct.label="彰化月影燈季服務台 · "+baguaNextShowText();
  if(S.mainAct)S.mainAct.label="天空之城主燈 · "+baguaNextShowText();
}

function buildChanghuaCity(){
  placeState.bounds={x1:-640,x2:640,z1:-640,z2:640};
  placeState.stream=true;placeState.chunks={};placeState.chunkTimer=0;
  placeState.chunkBuild=changhuaBuildChunk;
  pFloor(1400,1400,0xa8b39a,0,0,-0.05);
  var roads=changhuaRoads();placeState.roads=roads;
  roads.forEach(function(r){pRoadSeg(r);});
  /* railway + Bagua hill east */
  pFloor(1300,24,0x555b60,0,-34,0.04);
  for(var i=-2;i<=2;i++)pBox(1300,0.08,0.16,0xb9c0c6,0,0.14,-34+i*1.6);
  pSign("八卦山",13,2.4,266,6,59,-Math.PI/2,"#2e7d4f","#ffffff","大佛 · 天空步道方向");
  CHANGHUA_LANDMARKS.forEach(function(L){
    if(L.ami){buildAmiShopFacingNorth(L.x,L.z);return;}
    if(L.buddha){buildBaguaMountainShifted();return;}
    var big=L.enter;
    pBox(big?36:24,big?9:8,big?18:15,L.color,L.x,(big?9:8)/2,L.z);
    pBox((big?36:24)+2,0.6,(big?18:15)+2,0x5c4a38,L.x,(big?9:8)+0.3,L.z);
    for(var wy=0;wy<3;wy++)pBox((big?32:20),0.95,0.2,0xbfe3ee,L.x,2.2+wy*2,L.z+(big?9:7.5)+0.1);
    pSign(L.name,Math.min(22,L.name.length*2.8),2.2,L.x,(big?9:8)-0.7,L.z+(big?9:7.5)+0.4,0,
      "#17301f","#ffffff",L.addr);
    pAddressPlate(L.addr.replace(/（.*）/,""),"",L.x-8,L.z+(big?10:8.5),0);
    pCol(L.x,L.z,(big?18:12),(big?9:7.5));
    pTree(L.x-16,L.z+13,1.2);pLamp(L.x,L.z+14);
    if(L.police)spawnPolicePost(L.x,L.z+10);
    if(L.enter)pAct(L.x,L.z+14,L.name+"（"+L.addr+"）","進站",function(){enterPlace(L.enter);},7);
    else pAct(L.x,L.z+12,L.name,L.police?"值班台":"查看地標",function(){
      if(L.police){
        showToast("彰化分局值班台（民生路234號）：警察平時在分局值班，接警才到場，處理完就回來，不會站在民宅門口當保安。報案電話110。",6400);
        return;}
      showToast(L.name+"：彰化市"+L.addr+"（近似重建）",5200);
      if(typeof advFlag==="function")advFlag("ch:"+L.name);
    },7);
  });
  pGasStation(-128,150,"彰化水豚加油站");
  [["三民路",-60,12],["中正路",-60,108],["中山路",-60,208],["民族路",-60,-98],
   ["光復路",12,-60],["陳稜路",-84,40],["孔門路",164,60],["卦山路",262,60]
  ].forEach(function(v){pSign(v[0],11,1.7,v[1],4.2,v[2],0,"#17301f","#ffd98a","彰化市");});
  [["往花壇鄉 ↓",-96,520],["往台中 ↑",0,-520],["往鹿港 ←",-520,-110],
   ["往芬園 →",520,196]].forEach(function(v){
    pSign(v[0],13,1.9,v[1],4.2,v[2],0,"#2e6f8e","#ffffff","市界方向");});
  placeState.lights=[];
  [[0,96],[0,196],[-104,96],[160,96]].forEach(function(p){
    pCyl(0.12,0.12,5.4,0x3a4148,p[0]+10,2.7,p[1]+10);
    var lampM=new THREE.Mesh(new THREE.SphereGeometry(0.42,10,8),
      new THREE.MeshBasicMaterial({color:0x37d67a}));
    lampM.position.set(p[0]+10,5.6,p[1]+10);placeState.group.add(lampM);
    placeState.lights.push(lampM);
    pSign("公車站牌",5,1.4,p[0]-12,2.4,p[1]-9,0,"#2e7d4f","#ffffff","彰化客運（遊戲）");
  });
  placeState.cars=[];
  roads.slice(0,6).forEach(function(r,ri){
    for(var ci=0;ci<3;ci++){
      var g=new THREE.Group();
      pBox(2.0,0.65,4.4,[0xe8e8e8,0x3f6fb5,0xc94f4f,0x2b2f36][(ri+ci)%4],0,0.55,0,0,g);
      pBox(1.8,0.6,2.2,0x22303c,0,1.15,-0.2,0,g);
      placeState.group.add(g);
      placeState.cars.push({g:g,r:r,t:Math.random(),
        speed:(0.007+Math.random()*0.006)*(ci%2?1:-1),lane:(ci%2?1:-1)*r.w*0.24});
    }
  });
  pNpcArea(-90,-20,90,130,16,0);
  streamUpdateChunks(true);
}
function changhuaBuildChunk(cx,cz){
  var size=240,ox=cx*size,oz=cz*size;
  var g=new THREE.Group();placeState.group.add(g);
  var seed=Math.abs(cx*2971215073^cz*433494437)%100000;
  function rnd(){seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;}
  var nearCenter=Math.hypot(ox,oz)<380;
  var houses=nearCenter?22:10;
  var roadNames=["三民路","中正路","中山路","民族路","光復路","陳稜路","孔門路"];
  for(var h=0;h<houses;h++){
    var hx=ox+(rnd()-0.5)*210,hz=oz+(rnd()-0.5)*210;
    /* keep landmarks, roads and arrival points clear: a generated house
       must never swallow Ami Vegetarian, the station or a street */
    var blocked=false;
    for(var li=0;li<CHANGHUA_LANDMARKS.length;li++){
      var L=CHANGHUA_LANDMARKS[li];
      if(Math.hypot(hx-L.x,hz-L.z)<(L.ami?20:30)){blocked=true;break;}
    }
    if(!blocked&&Math.hypot(hx+64,hz-42)<22)blocked=true; /* Ami arrival */
    if(!blocked&&hx>-130&&hx<0&&hz>30&&hz<130)blocked=true; /* Ami street block */
    if(!blocked&&Math.hypot(hx,hz-26)<24)blocked=true;    /* station front */
    if(!blocked&&hx>262&&hx<500&&hz>-30&&hz<240)blocked=true; /* Bagua scenic area */
    if(!blocked){
      var roads=changhuaRoads();
      for(var ri=0;ri<roads.length;ri++){
        var r=roads[ri],dx=r.x2-r.x1,dz=r.z2-r.z1;
        var tt=Math.max(0,Math.min(1,((hx-r.x1)*dx+(hz-r.z1)*dz)/(dx*dx+dz*dz)));
        if(Math.hypot(hx-(r.x1+dx*tt),hz-(r.z1+dz*tt))<r.w/2+9){blocked=true;break;}
      }
    }
    if(blocked)continue;
    var hw=7+rnd()*6,hh=4+rnd()*9,hd=7+rnd()*5;
    var shop=rnd()<0.3;
    if(!shop)placeState.colliders.push({x:hx,z:hz,hw:hw/2,hd:hd/2,
      tag:"chunk:"+cx+","+cz,off:false}); /* private home: locked */
    pWall(hw,hh,hd,["tile","paint","weathered","concrete","tile","paint"][h%6],
      hx,hh/2,hz,0,g);
    pBox(hw+0.8,0.5,hd+0.8,0x6b7f8e,hx,hh+0.25,hz,0,g);   /* parapet */
    pBox(hw*0.92,0.9,0.14,0x8a8578,hx,0.45,hz+hd/2+0.05,0,g); /* stone base */
    for(var wy=1;wy<Math.min(4,hh/2.6);wy++){
      pWindowUnit(hx-hw*0.24,1.6+wy*2.4,hz+hd/2+0.1,0,g,1.5,1.25);
      pWindowUnit(hx+hw*0.24,1.6+wy*2.4,hz+hd/2+0.1,0,g,1.5,1.25);
      if(wy===1&&h%2===0){                                  /* balcony */
        pBox(hw*0.62,0.16,1.15,0xd8d2c8,hx,0.95+wy*2.4,hz+hd/2+0.62,0,g);
        for(var br=0;br<7;br++)
          pBox(0.05,0.85,0.05,0x5c666e,hx-hw*0.29+br*hw*0.097,
            1.45+wy*2.4,hz+hd/2+1.16,0,g);
        pBox(hw*0.62,0.07,0.07,0x3a4148,hx,1.9+wy*2.4,hz+hd/2+1.16,0,g);
      }
    }
    /* facade detail: AC units, pipes, roof tank — never a blank box */
    pBox(0.95,0.75,0.5,0xdfe6ea,hx-hw*0.3,2.2,hz+hd/2+0.3,0,g);
    pBox(0.95,0.75,0.5,0xdfe6ea,hx+hw*0.3,4.6,hz+hd/2+0.3,0,g);
    pBox(0.16,hh,0.16,0x9aa2aa,hx+hw/2-0.3,hh/2,hz+hd/2+0.16,0,g);
    pCyl(0.85,0.85,1.15,0xc8ccd0,hx-hw*0.26,hh+1.05,hz,0,g);
    if(shop){
      pBox(hw*0.9,1.1,0.3,0x2e6f8e,hx,3.1,hz+hd/2+0.2,0,g);
      pSign(["便利商店","早餐店","藥局","飲料店","麵包店","五金行","理髮廳","機車行","麵店","雜貨店"][h%10],hw*0.7,0.85,hx,3.1,hz+hd/2+0.4,0,"#6b7280","#ffffff",null,g);
      pBox(hw*0.86,2.3,0.18,0x9fc4cc,hx,1.25,hz+hd/2+0.12,0,g);   /* shopfront glass */
      pBox(hw*0.92,0.16,1.5,0xc94f4f,hx,2.62,hz+hd/2+0.75,0,g);   /* awning */
      for(var sh2=0;sh2<3;sh2++){
        pBox(hw*0.7,0.09,0.4,0x8a6a48,hx,0.65+sh2*0.62,hz+hd/2+0.35,0,g);
        for(var pd2=0;pd2<5;pd2++)
          pBox(0.42,0.5,0.3,[0xc1272d,0x2e7d4f,0xf2c94c,0x2e6f8e,0xe88bb0][pd2],
            hx-hw*0.28+pd2*hw*0.14,0.95+sh2*0.62,hz+hd/2+0.35,0,g); /* products */
      }
    }else{
      pBox(1.15,2.25,0.16,0x5c4632,hx,1.13,hz+hd/2+0.09,0,g);
      pBox(1.7,0.16,0.9,0x8a5a4a,hx,2.5,hz+hd/2+0.45,0,g);
    }
    /* generated house number in street order: odd/even by side */
    var road=roadNames[Math.abs(Math.round(hx/60)+Math.round(hz/60))%roadNames.length];
    var num=Math.max(1,Math.round(Math.abs(hx+hz)/6)*2+(hz>0?1:0));
    pAddressPlate(road,num,hx-hw/2+1.2,hz+hd/2+0.3,0,g);
    if(rnd()<0.4)pTree(hx+hw*0.8,hz+hd*0.7,0.9,g);
  }
  for(var t=0;t<7;t++)pTree(ox+(rnd()-0.5)*220,oz+(rnd()-0.5)*220,0.85,g);
  for(var l=0;l<4;l++)pLamp(ox+(rnd()-0.5)*200,oz+(rnd()-0.5)*200,g);
  return g;
}
/* ---------- Ami Vegetarian （陳稜路231號, family shop) ---------- */
function amiMenuBoard(x,y,z,ry){
  var c=document.createElement("canvas");c.width=1024;c.height=512;
  var g=c.getContext("2d");
  g.fillStyle="#ffffff";g.fillRect(0,0,1024,512);
  g.strokeStyle="#c1272d";g.lineWidth=10;g.strokeRect(8,8,1008,496);
  var items=[["意麵","45"],["米粉","45"],["麵線","45"],["冬粉","45"],
    ["刀削麵","50"],["香椿麵","55"],["麻醬麵","55"],["什錦麵","90"],
    ["素圓","40"],["豆包","20"],["涼圓","35"],["什錦湯","60"]];
  g.textAlign="center";g.textBaseline="middle";
  items.forEach(function(it,i){
    var ix=960-i*82;
    g.fillStyle=i%2?"#1d4e89":"#c1272d";
    g.font="900 44px 'PingFang TC','Microsoft JhengHei',sans-serif";
    var chars=it[0].split("");
    chars.forEach(function(ch,ci){g.fillText(ch,ix,70+ci*52);});
    g.font="900 34px sans-serif";
    g.fillText(it[1],ix,452);
  });
  var tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
  var m=new THREE.Mesh(new THREE.PlaneGeometry(5.2,1.25),
    new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}));
  m.position.set(x,y,z);m.rotation.y=ry||0;placeState.group.add(m);return m;
}
/* Map/street-view checked 2026-12-28: Chenling Rd runs E-W here;
   Ami (231, odd) is on the SOUTH side facing north, the railway
   hospital (228, even) is across the street on the north side, and
   house numbers increase WESTWARD (203 east ... 247 west). The
   shop model was built facing south, so rotate the finished street
   180 degrees around the shop centre and transform colliders,
   interacts and NPC bounds to match. Facts only; no street-view
   imagery copied. */
function buildAmiShopFacingNorth(x,z){
  var g0=placeState.group.children.length;
  var c0=placeState.colliders.length,i0=placeState.interacts.length;
  var n0=placeState.npcs.length;
  var s0=placeState.steam?placeState.steam.length:0;
  buildAmiShop(x,z);
  var pivot=new THREE.Group();pivot.position.set(x,0,z);
  placeState.group.add(pivot);pivot.updateMatrixWorld(true);
  var kids=placeState.group.children.slice(g0).filter(function(k){return k!==pivot;});
  kids.forEach(function(k){pivot.attach(k);});
  pivot.rotation.y=Math.PI;pivot.updateMatrixWorld(true);
  /* NPCs and steam keep world-space logic: detach them back out */
  for(var ni=n0;ni<placeState.npcs.length;ni++){
    var n=placeState.npcs[ni];
    placeState.group.attach(n.p.g);n.p.g.rotation.y+=Math.PI;
    n.x1=2*x-n.x1;n.x2=2*x-n.x2;n.z1=2*z-n.z1;n.z2=2*z-n.z2;
    n.tx=2*x-n.tx;n.tz=2*z-n.tz;
    var txx=n.x1;n.x1=Math.min(n.x1,n.x2);n.x2=Math.max(txx,n.x2);
    var tzz=n.z1;n.z1=Math.min(n.z1,n.z2);n.z2=Math.max(tzz,n.z2);
  }
  if(placeState.steam)for(var si=s0;si<placeState.steam.length;si++){
    var m=placeState.steam[si];placeState.group.attach(m);
    m.userData.x0=2*x-m.userData.x0;
  }
  for(var ci=c0;ci<placeState.colliders.length;ci++){
    var c=placeState.colliders[ci];c.x=2*x-c.x;c.z=2*z-c.z;
  }
  for(var ii=i0;ii<placeState.interacts.length;ii++){
    var it=placeState.interacts[ii];it.x=2*x-it.x;it.z=2*z-it.z;
  }
  /* Chenling Rd surface in front (north side), narrow E-W street */
  pRoadSeg({x1:x-78,z1:z-11,x2:x+78,z2:z-11,w:9,name:"陳稜路"});
  pSign("陳稜路",9,1.4,x-52,3.8,z-11,0,"#17301f","#ffd98a","彰化美食一條街 · 門牌往西變大");
  pCyl(0.09,0.09,3.8,0x6a7278,x-52,1.9,z-11);
  pSign("彰化火車站 →",9,1.3,x+52,3.8,z-11,0,"#17301f","#ffd98a","步行約5分鐘");
  pCyl(0.09,0.09,3.8,0x6a7278,x+52,1.9,z-11);
}
/* Bagua scenic area sits EAST-SOUTHEAST of Changhua Station on the
   real map; the model was built north-east, so translate it south. */
function buildBaguaMountainShifted(){
  var g0=placeState.group.children.length;
  var c0=placeState.colliders.length,i0=placeState.interacts.length;
  var n0=placeState.npcs.length,dz=145;
  buildBaguaMountain();
  for(var gi=g0;gi<placeState.group.children.length;gi++)
    placeState.group.children[gi].position.z+=dz;
  for(var ci=c0;ci<placeState.colliders.length;ci++)placeState.colliders[ci].z+=dz;
  for(var ii=i0;ii<placeState.interacts.length;ii++)placeState.interacts[ii].z+=dz;
  for(var ni=n0;ni<placeState.npcs.length;ni++){
    var n=placeState.npcs[ni];
    n.z1+=dz;n.z2+=dz;n.tz+=dz;n.p.g.position.z+=dz;
  }
}
function buildAmiShop(x,z){
  /* Ami Vegetarian, 陳稜路231號: ONE small open-front Taiwan snack
     shophouse at human scale (NPC = 1.75m). Shopfront ~14m wide incl.
     arcade, ground floor 3.4m, one upper floor, modest signs: main
     sign 5x0.85m, menu board 3.6x1.8m, counter 0.95m high. Front
     faces +z (south) onto narrow 陳稜路; neighbours continue the
     street wall on both sides and across the street. */
  function sph(r,color,sx,sy,sz,px,py,pz,op){
    var mat=op?new THREE.MeshStandardMaterial({color:color,roughness:0.25,
      transparent:true,opacity:op}):pM(color);
    var m=new THREE.Mesh(new THREE.SphereGeometry(r,12,9),mat);
    m.scale.set(sx||1,sy||1,sz||1);m.position.set(px,py,pz);
    placeState.group.add(m);return m;
  }
  function steam(px,py,pz,n){
    if(!placeState.steam)placeState.steam=[];
    for(var i=0;i<(n||4);i++){
      var m=sph(0.13,0xffffff,1,1,1,px+(i%3-1)*0.14,py+i*0.17,pz,0.3);
      m.material=m.material.clone();
      m.userData={x0:m.position.x,y0:py,ph:i*1.7};
      placeState.steam.push(m);
    }
  }
  /* floor + shell: back/side walls, upper floor with real windows */
  pFloor(14,13,0xd8d2c8,x,z,0.04);
  for(var tx=-3;tx<4;tx++)for(var tz=-3;tz<4;tz++)
    if((tx+tz)%2===0)pFloor(1.8,1.8,0xc4beb2,x+tx*1.9,z+tz*1.9,0.055);
  pWall(14,6.6,0.35,"tile",x,3.3,z-6);pCol(x,z-6,7,0.3);
  pWall(0.35,6.6,12,"weathered",x-7,3.3,z);pCol(x-7,z,0.3,6);
  pWall(0.35,6.6,12,"tile",x+7,3.3,z);pCol(x+7,z,0.3,6);
  /* upper-floor front wall (above the open shopfront) + windows + AC */
  pBox(14,3.0,0.35,0xded4c2,x,5.1,z+6);
  for(var wx=-5.2;wx<=5.2;wx+=2.6){
    pBox(1.5,1.5,0.14,0x9fc4cc,x+wx,5.3,z+6.22);
    pBox(1.6,0.1,0.18,0x8a929a,x+wx,4.52,z+6.24);
  }
  pBox(0.85,0.65,0.45,0xdfe6ea,x+4.6,4.15,z+6.35);
  pBox(0.14,6.6,0.14,0x9aa2aa,x+6.7,3.3,z+6.25);
  pBox(14.6,0.35,13,0x7a5c48,x,6.85,z); /* thin roof slab, small overhang */
  pCyl(0.7,0.7,0.95,0xc8ccd0,x-4.5,7.5,z-2);
  /* arcade （騎樓）: pillars + slab at 3.4m, open shopfront behind */
  [-6.6,-2.2,2.2,6.6].forEach(function(px){
    pBox(0.42,3.4,0.42,0xd8d2c8,x+px,1.7,z+6);pCol(x+px,z+6,0.3,0.3);});
  pBox(14.4,0.32,2.6,0xc9b8a3,x,3.55,z+5.2);
  /* modest signs, real snack-shop sizes, none covering the shopfront */
  pSign("阿美素食",5.0,0.85,x-1.2,4.25,z+6.35,0,"#2e7d4f","#ffffff",
    "中央里陳稜路231號 · 原尚展素食");
  pSign("素食",0.55,1.9,x+6.9,2.7,z+6.5,Math.PI/2,"#c1272d","#ffffff");
  pAddressPlate("陳稜路",231,x-6.4,z+6.3,0);
  pSign("10:00–19:30 · 週三休息",2.7,0.42,x+4.3,3.05,z+6.3,0,
    "#ffffff","#2e7d4f");
  pSign("只收現金",1.25,0.4,x+4.3,2.55,z+6.3,0,"#c1272d","#ffffff");
  pSign("招牌手工香菇素圓",3.2,0.5,x-3.4,3.05,z+6.3,0,"#fff7e0","#b91c1c");
  /* small direction signs at street level */
  pSign("彰化火車站 →",2.6,0.45,x-10.5,2.4,z+9.5,0,"#17301f","#ffd98a");
  pSign("← 對面：彰化鐵路醫院",3.4,0.45,x+11,2.4,z+9.5,0,"#17301f","#ffd98a");
  pCyl(0.05,0.05,2.4,0x6a7278,x-10.5,1.2,z+9.5);
  pCyl(0.05,0.05,2.4,0x6a7278,x+11,1.2,z+9.5);
  /* railway hospital: across the street, set back east, never in front
     of the shop or over the street */
  var hx=x+38,hz=z+27;
  pBox(19,9,12,0xeef2f4,hx,4.5,hz);pBox(19.6,0.4,12.6,0x8a929a,hx,9.2,hz);
  for(var wy=0;wy<3;wy++){
    pBox(16,1.0,0.16,0x9fc4cc,hx,2.2+wy*2.5,hz-6.08);
    pBox(0.16,1.0,9,0x9fc4cc,hx-9.58,2.2+wy*2.5,hz);
  }
  pBox(0.16,2.6,0.75,0xc1272d,hx-9.62,7.6,hz);pBox(0.16,0.75,2.6,0xc1272d,hx-9.62,7.6,hz);
  pSign("彰化鐵路醫院",5.2,0.9,hx-9.7,5.9,hz,-Math.PI/2,"#ffffff","#1d4e89","方向");
  pCol(hx,hz,9.5,6);

  /* Neighbouring shophouses: continuous street wall, human scale.
     Real Chenling Rd shop names/plates from public listings. */
  function neighbourShop(nx,nz,plate,ry,col,signCol,shopName){
    var g=new THREE.Group();g.position.set(nx,0,nz);g.rotation.y=ry;
    placeState.group.add(g);
    var floors=2+(Math.abs(plate)%3);
    pBox(11,floors*3.0,11,col,0,floors*1.5,-3.5,0,g);
    pBox(11.5,0.4,11.5,0x6b7f8e,0,floors*3.0+0.2,-3.5,0,g);
    for(var fy=1;fy<floors;fy++)for(var wx2=-3.4;wx2<=3.4;wx2+=3.4){
      pBox(1.5,1.4,0.14,0x9fc4cc,wx2,1.9+fy*3.0,2.08,0,g);
      pBox(0.8,0.6,0.4,0xdfe6ea,wx2+1.1,1.15+fy*3.0,2.25,0,g);
    }
    [-5,-1.7,1.7,5].forEach(function(px){pBox(0.42,3.3,0.42,0xd8d2c8,px,1.65,5.6,0,g);});
    pBox(11.4,0.32,4.0,0xc9b8a3,0,3.45,4.0,0,g);
    pBox(9.6,2.9,0.2,0x9fc4cc,0,1.55,2.05,0,g);
    pBox(1.05,2.2,0.14,0x5c4632,-2.8,1.1,2.18,0,g);
    pBox(3.6,0.85,0.8,0xb08954,2.2,0.43,3.4,0,g);
    for(var pd=0;pd<4;pd++)
      pBox(0.34,0.42,0.26,[0xc1272d,0x2e7d4f,0xf2c94c,0x2e6f8e][pd],
        0.9+pd*0.85,1.08,3.4,0,g);
    pSign(shopName||"小吃店",5.2,0.68,0,4.05,6.05,0,signCol,"#ffffff","陳稜路"+plate+"號",g);
    pAddressPlate("陳稜路",plate,-4.9,6.05,0,g);
    if(ry===0)pCol(nx,nz-1,5.6,6.5);else pCol(nx,nz+1,5.6,6.5);
    pAct(nx,nz+(ry===0?7.6:-7.6),(shopName||"小吃店")+" · 陳稜路"+plate+"號","查看",
      function(){showToast((shopName||"小吃店")+"（陳稜路"+plate+"號）：陳稜路小吃街，位置近似重建",4600);},4.2);
  }
  neighbourShop(x-12.8,z-0.6,223,0,0xe8dcc4,"#2e6f8e","貓鼠麵");
  neighbourShop(x-24.3,z-0.6,209,0,0xd9e2e8,"#7a4a63","肯納兒烘焙坊");
  neighbourShop(x-35.8,z-0.6,203,0,0xe3d5c2,"#2e7d4f","正彰化肉圓");
  neighbourShop(x+12.8,z-0.6,233,0,0xd8cfbc,"#8a5a2a","河馬品粥棧");
  neighbourShop(x+24.3,z-0.6,245,0,0xc9d4dc,"#5a4a7a","銅鐘圓仔冰");
  neighbourShop(x+35.8,z-0.6,247,0,0xe8e2d4,"#2e6f8e","菱角酥");
  /* opposite side of the narrow street (fronts at about z+17) */
  neighbourShop(x-24,z+23.5,216,Math.PI,0xdcc7a8,"#6b7280","糯米炸");
  neighbourShop(x-12.5,z+23.5,220,Math.PI,0xe8dcc4,"#2e7d4f","天公壇爌肉飯");
  neighbourShop(x-1,z+23.5,204,Math.PI,0xd9e2e8,"#7a1f24","老担阿璋肉圓");
  neighbourShop(x+10.5,z+23.5,238,Math.PI,0xe3d5c2,"#2e6f8e","85度C");
  /* utility poles along the street */
  [-30,-16,16,30].forEach(function(px){
    pCyl(0.11,0.14,7.5,0x6a7278,x+px,3.75,z+10.5);
    pBox(2.0,0.11,0.11,0x6a7278,x+px,7.15,z+10.5);
  });
  /* parked scooters + bicycles at the curb, real size */
  pFloor(20,0.35,0xc1272d,x,z+9.2,0.06);
  for(var sc=0;sc<4;sc++){
    var sx=x-5.4+sc*1.15,sz=z+8.3;
    pBox(0.5,0.5,1.75,[0xc94f4f,0x3f6fb5,0xe8e8e8,0x2b2f36][sc],sx,0.52,sz,0.1);
    pBox(0.44,0.14,0.7,0x22262b,sx,0.85,sz-0.3,0.1);
    pBox(0.42,0.42,0.42,0x3a4148,sx,1.05,sz+0.68,0.1);
    [[-0.68],[0.68]].forEach(function(w){
      var wm=new THREE.Mesh(new THREE.CylinderGeometry(0.27,0.27,0.1,12),pM(0x181818));
      wm.rotation.z=Math.PI/2;wm.position.set(sx,0.27,sz+w[0]);
      placeState.group.add(wm);});
    pBox(0.46,0.05,0.55,0x333333,sx,0.34,sz+0.05,0.1);
    pBox(0.56,0.05,0.05,0x333333,sx,1.08,sz-0.72,0.1);
    pBox(0.16,0.11,0.04,0x222222,sx-0.34,1.22,sz-0.72,0.1);
    pBox(0.16,0.11,0.04,0x222222,sx+0.34,1.22,sz-0.72,0.1);
    pCyl(0.07,0.09,0.55,0xb9c4c9,sx+0.3,0.3,sz+0.55).rotation.x=Math.PI/2;
    pCol(sx,sz,0.4,0.95);
  }
  [[x+4.9,0x2e7d32],[x+6.6,0x8a4a2a]].forEach(function(bk){
    var bike=makeBicycle(bk[1]);
    bike.position.set(bk[0],0,z+8.35);bike.rotation.y=Math.PI/2+0.12;
    bike.rotation.z=0.06;placeState.group.add(bike);
    pCol(bk[0],z+8.35,0.85,0.4);
  });
  /* stainless noodle stall: 0.95m counter, burners, small exhaust fan */
  pBox(6.4,0.95,1.5,0xc8ccd0,x-2.6,0.48,z+3.4);pCol(x-2.6,z+3.4,3.3,0.85);
  pBox(6.4,0.07,1.6,0xe8ecee,x-2.6,0.99,z+3.4);
  for(var bi=0;bi<3;bi++)pCyl(0.34,0.34,0.12,0x3a4148,x-4.6+bi*1.7,1.08,z+3.4);
  /* two large square exhaust fans above the stall, like the photo */
  if(!placeState.fans)placeState.fans=[];
  [-4.7,-1.5].forEach(function(fx){
    pBox(1.15,1.15,0.22,0xe8ecee,x+fx,2.28,z+3.55);
    var guard=new THREE.Mesh(new THREE.TorusGeometry(0.47,0.025,8,28),pM(0x9aa2aa));
    guard.position.set(x+fx,2.28,z+3.72);placeState.group.add(guard);
    var fan=new THREE.Group();fan.position.set(x+fx,2.28,z+3.68);
    placeState.group.add(fan);
    for(var fb=0;fb<3;fb++){
      var blade=pBox(0.24,0.42,0.04,0xc9d2d8,0,0.24,0,0,fan);
      var holder=new THREE.Group();holder.rotation.z=fb*Math.PI*2/3;
      fan.remove(blade);holder.add(blade);fan.add(holder);
    }
    pCyl(0.09,0.09,0.08,0x8a929a,x+fx,2.28,z+3.74).rotation.x=Math.PI/2;
    placeState.fans.push(fan);
    /* red greens basket beside each fan */
    pBox(0.62,0.24,0.42,0xd83a26,x+fx+1.05,1.62,z+3.6);
    for(var lf=0;lf<5;lf++)sph(0.11,0x3f8a3a,1,0.75,1,
      x+fx+0.85+(lf%3)*0.2,1.82,z+3.5+Math.floor(lf/3)*0.2);
  });
  /* white menu board with red/blue vertical items on the stall front */
  amiMenuBoard(x-2.6,1.28,z+4.24,0);
  for(var hole=0;hole<6;hole++)
    pCyl(0.055,0.055,0.04,0x22262b,x-5.2+hole*1.05,0.34,z+4.18).rotation.x=Math.PI/2;
  /* big red water basin + stainless sink, front-left like the photo */
  pCyl(0.68,0.52,0.58,0xe5482e,x-5.6,0.42,z+6.9);pCol(x-5.6,z+6.9,0.72,0.72);
  pCyl(0.62,0.62,0.05,0x9fd4e8,x-5.6,0.68,z+6.9);
  pCyl(0.4,0.34,0.16,0xd83a26,x-5.6,0.08,z+6.9);
  pBox(1.5,0.85,0.8,0xc8ccd0,x-6.9,0.45,z+4.9);pCol(x-6.9,z+4.9,0.8,0.45);
  pBox(1.3,0.1,0.62,0x9aa2aa,x-6.9,0.9,z+4.9);
  pCyl(0.035,0.035,0.42,0x8a929a,x-7.4,1.12,z+4.7);
  for(var bw=0;bw<5;bw++)pCyl(0.17-bw*0.012,0.11,0.09,0x9aa2aa,x+0.15,1.08+bw*0.085,z+3.2);
  pBox(0.85,0.3,0.55,0xc94f4f,x-5.6,1.18,z+3.0);
  for(var gr=0;gr<6;gr++)sph(0.13,0x3f8a3a,1,0.8,1,x-5.9+gr*0.14,1.38,z+3.0+(gr%2)*0.16);
  pBox(0.5,3.4,0.5,0xb8b2a6,x+1.9,1.7,z+6);pCol(x+1.9,z+6,0.32,0.32);
  pSign("禁菸",0.46,0.46,x+1.9,2.25,z+6.28,0,"#ffffff","#c1272d","NO SMOKING");
  /* glass entrance door on the right, propped open like the photo */
  var doorG=new THREE.Group();doorG.position.set(x+6.7,0,z+6);
  doorG.rotation.y=-0.85;placeState.group.add(doorG);
  var glass=new THREE.Mesh(new THREE.PlaneGeometry(1.05,2.5),
    new THREE.MeshStandardMaterial({color:0xbfe0ea,transparent:true,opacity:0.38,
      roughness:0.1,metalness:0.2,side:THREE.DoubleSide}));
  glass.position.set(-0.55,1.3,0);doorG.add(glass);
  pBox(1.14,0.09,0.07,0x6a7278,-0.55,2.58,0,0,doorG);
  pBox(1.14,0.09,0.07,0x6a7278,-0.55,0.06,0,0,doorG);
  pBox(0.07,2.6,0.07,0x6a7278,-1.1,1.32,0,0,doorG);
  pBox(0.05,0.7,0.05,0x8a929a,-0.98,1.15,0.09,0,doorG);
  pBox(2.6,0.14,0.16,0xe8ecee,x+4.4,2.95,z+5.2); /* fluorescent light */
  /* interior: long table + wooden stools along the right wall,
     wall menu/plaques, wall fan, kitchen at the back */
  pBox(0.85,0.07,5.2,0xb08954,x+6.15,0.78,z-1.2);pCol(x+6.15,z-1.2,0.5,2.7);
  [-3.4,-1.2,1.0].forEach(function(lz){
    pBox(0.07,0.75,0.07,0xe8ecee,x+5.85,0.38,z+lz);
    pBox(0.07,0.75,0.07,0xe8ecee,x+6.45,0.38,z+lz);
  });
  for(var sto=0;sto<4;sto++){
    var stz=z-3.2+sto*1.35;
    pCyl(0.19,0.19,0.06,0x7a4a2a,x+5.35,0.56,stz);
    [[-0.13,-0.13],[0.13,-0.13],[-0.13,0.13],[0.13,0.13]].forEach(function(off){
      pBox(0.05,0.54,0.05,0x5c3a21,x+5.35+off[0],0.27,stz+off[1]);});
    pCyl(0.13,0.09,0.09,0x9aa2aa,x+6.15,0.87,stz+0.2);
  }
  pSign("阿美素食",1.7,0.55,x+6.78,2.35,z-2.6,-Math.PI/2,"#5c2e1e","#ffd98a","原尚展素食");
  pSign("招牌手工香菇素圓",1.9,0.5,x+6.78,2.3,z+0.6,-Math.PI/2,"#fff7e0","#b91c1c");
  var wfan=new THREE.Group();wfan.position.set(x+6.6,2.7,z-4.6);
  wfan.rotation.y=-Math.PI/2;placeState.group.add(wfan);
  var wguard=new THREE.Mesh(new THREE.TorusGeometry(0.3,0.02,8,24),pM(0x9aa2aa));
  wfan.add(wguard);
  for(var wf=0;wf<3;wf++){
    var wblade=pBox(0.15,0.26,0.03,0xd88a4a,0,0.15,0,0,wfan);
    var wholder=new THREE.Group();wholder.rotation.z=wf*Math.PI*2/3;
    wfan.remove(wblade);wholder.add(wblade);wfan.add(wholder);
  }
  if(!placeState.fans)placeState.fans=[];
  placeState.fans.push(wfan);
  /* steamer of 素圓 + plated 素圓 with two-tone sauce, on the counter */
  for(var st=0;st<3;st++)pCyl(0.34,0.31,0.15,0xd9b380,x-4.6,1.12+st*0.16,z+3.75);
  for(var sy=0;sy<5;sy++)
    sph(0.105,0xf6ead2,1,0.82,1,x-4.78+(sy%3)*0.19,1.62,z+3.62+Math.floor(sy/3)*0.2,0.94);
  steam(x-4.6,1.75,z+3.75,5);
  pCyl(0.3,0.22,0.05,0xffffff,x-3.3,1.06,z+3.85);
  [[-0.11,0],[0.11,0.03],[0,-0.12]].forEach(function(off){
    sph(0.11,0xf6ead2,1,0.8,1,x-3.3+off[0],1.15,z+3.85+off[1],0.95);
    sph(0.09,0xffffff,1,0.32,1,x-3.34+off[0],1.23,z+3.85+off[1],0.96);
    sph(0.08,0x9a5a2e,1,0.3,1,x-3.25+off[0],1.24,z+3.88+off[1],0.96);
  });
  pSign("素圓：筍子黑胡椒 · 猴頭菇 · 香菇",2.5,0.34,x-3.9,1.98,z+4.1,0,
    "#fff7e0","#7c3f10");
  /* soup pot: 豆包湯, refillable */
  pCyl(0.38,0.32,0.4,0xb9c0c6,x-1.5,1.24,z+3.8);
  pCyl(0.34,0.34,0.04,0xe8d9a8,x-1.5,1.45,z+3.8);
  for(var tp=0;tp<4;tp++)pBox(0.1,0.07,0.1,0xfff6e0,
    x-1.68+(tp%2)*0.34,1.49,z+3.66+Math.floor(tp/2)*0.24,tp*0.5);
  steam(x-1.5,1.58,z+3.8,4);
  pSign("豆包湯 · 湯可續",1.7,0.34,x+0.3,1.55,z+4.1,0,"#ffffff","#2e7d4f");
  /* homemade chili jar */
  pCyl(0.09,0.09,0.2,0xc1272d,x-0.55,1.14,z+3.9);
  pCyl(0.1,0.1,0.04,0x8a1f24,x-0.55,1.26,z+3.9);
  /* fried 豆包 tray + noodle bowl + greens, right side counter */
  pBox(2.6,0.9,1.3,0xc8ccd0,x+3.6,0.45,z+3.4);pCol(x+3.6,z+3.4,1.4,0.75);
  pBox(2.6,0.07,1.4,0xe8ecee,x+3.6,0.94,z+3.4);
  for(var fd=0;fd<9;fd++)
    pBox(0.3,0.14,0.21,0xd9a44e,x+2.9+(fd%3)*0.38,1.05+Math.floor(fd/3)*0.14,
      z+3.25+(fd%2)*0.2,fd*0.4);
  pSign("炸豆包 · 內餡竹筍",1.8,0.34,x+3.3,0.58,z+4.12,0,"#ffffff","#c1272d");
  pCyl(0.19,0.12,0.13,0x2e6f8e,x+4.55,1.05,z+3.7);
  pCyl(0.17,0.17,0.05,0xf2e3b8,x+4.55,1.13,z+3.7);
  for(var gv=0;gv<4;gv++)sph(0.07,0x3f8a3a,1,0.7,1,
    x+4.44+(gv%2)*0.16,1.19,z+3.62+Math.floor(gv/2)*0.15);
  for(var tb2=0;tb2<3;tb2++)
    pBox(0.24,0.36,0.18,0xf6ead2,x+5.35,1.16,z+3.05+tb2*0.34,tb2*0.2);
  pSign("外帶先打電話預訂",2.0,0.36,x+4.2,2.15,z+4.15,0,"#17301f","#ffd98a");
  pSign("收銀",0.8,0.36,x+5.2,2.15,z+4.15,0,"#17301f","#ffd98a");
  /* ~10 seats: five small tables, two pink chairs each, numbered */
  var tables=[[-4.6,-0.6],[-1.6,-0.6],[1.4,-0.6],[-3.1,-3.4],[0.2,-3.4]];
  tables.forEach(function(tp2,ti){
    var tx2=x+tp2[0],tz2=z+tp2[1];
    pBox(1.15,0.06,0.8,0xe8ecee,tx2,0.72,tz2);pCol(tx2,tz2,0.62,0.45);
    [[-0.48,-0.3],[0.48,-0.3],[-0.48,0.3],[0.48,0.3]].forEach(function(off){
      pBox(0.05,0.7,0.05,0x8a929a,tx2+off[0],0.35,tz2+off[1]);});
    pSign(String(ti+1),0.2,0.2,tx2-0.42,0.92,tz2+0.42,0,"#1f2937","#ffffff");
    pCyl(0.045,0.045,0.11,0xc1272d,tx2+0.34,0.81,tz2-0.2);
    pCyl(0.035,0.035,0.16,0x5c3a21,tx2+0.46,0.84,tz2-0.02);
    [-0.3,0.3].forEach(function(off){
      pBox(0.42,0.05,0.42,0xe88bb0,tx2+off,0.45,tz2+0.72);
      pBox(0.42,0.45,0.05,0xe88bb0,tx2+off,0.72,tz2+0.93);
      pBox(0.42,0.05,0.42,0xe88bb0,tx2+off,0.45,tz2-0.72);
      pBox(0.42,0.45,0.05,0xe88bb0,tx2+off,0.72,tz2-0.93);
    });
    if(ti===0||ti===3){
      pCyl(0.16,0.11,0.1,0x2e6f8e,tx2-0.3,0.8,tz2+0.18);
      pCyl(0.145,0.145,0.04,0xf2e3b8,tx2-0.3,0.86,tz2+0.18);
      sph(0.07,0x3f8a3a,1,0.7,1,tx2-0.3,0.9,tz2+0.18);
      var eater=makeHuman({seed:410+ti*17,shortSleeve:ti===0});
      eater.g.userData.human=true;
      eater.g.position.set(tx2-0.3,-0.42,tz2+0.72);
      eater.g.rotation.y=Math.PI/2;
      placeState.group.add(eater.g);
      placeState.npcs.push({p:eater,x1:tx2,z1:tz2,x2:tx2,z2:tz2,y:-0.42,
        tx:tx2,tz:tz2,timer:9,speed:0,mode:"eat",fixed:true});
    }
  });
  pBox(3.4,0.9,1.1,0xb9c0c6,x+4.6,0.45,z-4.6);pCol(x+4.6,z-4.6,1.8,0.65);
  pSign("備餐區",1.1,0.36,x+4.6,1.35,z-4.0,0,"#ffffff","#2e7d4f");
  pSign("座位約十個 · 外帶也很快",2.8,0.4,x-2.2,2.5,z-5.78,0,"#ffffff","#2e7d4f");
  /* staff behind the counter, clerk at the till */
  var staff=makeHuman({seed:77,apron:0x2e7d4f});staff.g.userData.human=true;
  staff.g.position.set(x-2.6,0,z+2.3);staff.g.rotation.y=Math.PI/2;
  placeState.group.add(staff.g);
  placeState.npcs.push({p:staff,x1:x-4.4,z1:z+2.3,x2:x-0.8,z2:z+2.3,y:0,
    tx:x-2.6,tz:z+2.3,timer:2,speed:0.9,mode:"scan"});
  var clerk=makeHuman({seed:131,apron:0xc1272d,shortSleeve:true});
  clerk.g.userData.human=true;
  clerk.g.position.set(x+4.6,0,z+2.4);clerk.g.rotation.y=-Math.PI/2;
  placeState.group.add(clerk.g);
  placeState.npcs.push({p:clerk,x1:x+4.6,z1:z+2.4,x2:x+4.6,z2:z+2.4,y:0,
    tx:x+4.6,tz:z+2.4,timer:9,speed:0,mode:"scan",fixed:true});
  /* queue in the arcade, mostly takeaway */
  [[-3.6,5.1,"idle",301],[-1.2,5.4,"phone",317],[3.2,5.1,"idle",331]]
    .forEach(function(q){
      var cust=makeHuman({seed:q[3],bag:true,shortSleeve:q[3]%2===0});
      cust.g.userData.human=true;
      cust.g.position.set(x+q[0],0,z+q[1]);cust.g.rotation.y=Math.PI/2;
      placeState.group.add(cust.g);
      pBox(0.24,0.34,0.18,0xf6ead2,x+q[0]+0.3,0.62,z+q[1]-0.15,0.2);
      placeState.npcs.push({p:cust,x1:x+q[0],z1:z+q[1],x2:x+q[0],z2:z+q[1],
        y:0,tx:x+q[0],tz:z+q[1],timer:9,speed:0,mode:q[2],fixed:true});
    });
  var trav=makeHuman({seed:347,backpack:true,phone:true});
  trav.g.userData.human=true;
  trav.g.position.set(x-6.2,0,z+7.6);trav.g.rotation.y=Math.PI/2;
  placeState.group.add(trav.g);
  pBox(0.42,0.66,0.28,0x3f6fb5,x-5.7,0.38,z+7.9,0.15);
  pBox(0.04,0.4,0.04,0x8a929a,x-5.7,0.88,z+7.9);
  placeState.npcs.push({p:trav,x1:x-6.2,z1:z+7.6,x2:x-6.2,z2:z+7.6,y:0,
    tx:x-6.2,tz:z+7.6,timer:9,speed:0,mode:"phone",fixed:true});
  pNpcArea(x-9,z+11,x+9,z+14,3,0);
  /* interactions */
  /* shop laptop on the prep counter (own-shop computer) */
  pBox(0.32,0.02,0.22,0x2a3038,x+5.9,0.99,z-4.6,0.3);
  var amiScr=pBox(0.32,0.21,0.012,0x14181c,x+5.83,1.09,z-4.7,0.3);
  amiScr.rotation.x=-0.2;
  var amiDisp=pBox(0.295,0.185,0.006,0x2e6f8e,x+5.845,1.09,z-4.685,0.3);
  amiDisp.rotation.x=-0.2;
  pAct(x+5.9,z-3.4,"阿美素食店面電腦","開機使用（監視器/瀏覽器/網站/銀行/文件）",
    function(){openComputerPanel("阿美素食店面電腦");},4.2);
  pAct(x-1.6,z+5.2,"阿美素食櫃台（陳稜路231號）","點餐",openAmiMenu,4.2);
  pAct(x+4.2,z+5.2,"阿美素食外帶","外帶豆包/素圓/涼圓",openAmiMenu,4.2);
  var chatIdx=0;
  var chatLines=[
    "店員：來啦！今天素圓剛蒸好，皮透又有厚度，要不要配一碗豆包湯？湯可以續喔。",
    "店員：我們下午不休息，趕火車的人常常外帶豆包跟素圓，速度很快，不用等太久。",
    "店員：辣椒是自己做的，小辣就很香。口味清淡，麵裡都有加綠色蔬菜，份量很夠。",
    "店員：座位不多，大概十個而已。附近鄰居跟車站旅客最多，週三我們休息喔。",
    "店員：只收現金啦，價格平實。涼圓只有非冬季的六日才有，冬天停售喔。"];
  pAct(x+4.2,z+4.6,"阿美素食店員","聊天",function(){
    showToast(chatLines[chatIdx%chatLines.length],6200);chatIdx++;
    playTone(784,0.14,"sine",0.045,988);
  },4.0);
  pAct(x-4.6,z+5.0,"蒸籠裡的招牌素圓","看素圓",function(){
    showToast("招牌手工香菇素圓：皮透有厚度，淋雙色醬、花生香帶一點小辣；內餡有筍子黑胡椒、猴頭菇和香菇。",6400);
    playTone(880,0.15,"sine",0.05,1175);
  },4.0);
  pAct(x-1.5,z+5.0,"豆包湯大鍋","續湯",function(){
    wallet.satiety=Math.min(100,wallet.satiety+6);updateWallet();
    showToast("店員幫你續了一碗熱湯：豆腐、豆包、紫菜、豆皮都在裡面，飽足 +6。湯可續，慢慢喝。",5600);
    playTone(660,0.16,"sine",0.05,880);
  },4.0);
  pAct(x-0.55,z+5.0,"自製辣椒罐","加一點辣椒",function(){
    showToast("自製辣椒加下去了：小辣、很香，不搶素圓和麵的清淡味。",4800);
    playTone(1046,0.12,"sine",0.045,1318);
  },3.8);
  pAct(x-3,z+0.6,"店內座位（約十個，粉紅塑膠椅）","坐下吃",function(){
    wallet.satiety=Math.min(100,wallet.satiety+18);updateWallet();
    showToast("坐下來慢慢吃。阿嬤手感的大份量、清淡口味，飽足 +18。",5200);
    playTone(880,0.18,"sine",0.05,1180);
  },4.0);
  pAct(x+11,z+9.5,"對面彰化鐵路醫院方向","看方向",function(){
    showToast("阿美素食在彰化火車站附近、陳稜路231號，對面是彰化鐵路醫院方向；路不寬，招牌不大，認素圓蒸籠就對了。",6200);
  },4.5);
}

var AMI_MENU=[
 {cat:"麵類（可選乾/湯）",noodle:true,items:[["意麵",45],["米粉",45],["麵線",45],["冬粉",45],["刀削麵",50],["刀削香椿麵",55],["香椿麵",55],["麻醬麵",55],["什錦麵",90]]},
 {cat:"小菜",items:[["豆包",20],["素肉飯",35],["素圓",40],["涼圓（限六日販售）",35,"weekend"],["燙青菜",35],["素粽",50]]},
 {cat:"湯品",items:[["豆腐湯",35],["豆雞湯",35],["豆皮湯",35],["豆包湯",35],["菜頭湯",35],["什錦湯",60]]},
 {cat:"外帶組合",items:[["豆包(10)",200],["涼圓(10)（限六日販售）",350,"weekend"],["素圓(10)",400]]}];
function amiTaipeiNow(){try{return new Date(new Date().toLocaleString("en-US",{timeZone:"Asia/Taipei"}));}catch(e){return new Date();}}
var AMI_DESC={
 "意麵":"份量大 · 加綠色蔬菜","米粉":"份量大 · 加綠色蔬菜",
 "麵線":"清淡順口 · 加綠色蔬菜","冬粉":"清淡順口 · 加綠色蔬菜",
 "刀削麵":"手工口感 · 加綠色蔬菜","刀削香椿麵":"香椿香 · 加綠色蔬菜",
 "香椿麵":"香椿香 · 加綠色蔬菜","麻醬麵":"麻醬濃香 · 加綠色蔬菜",
 "什錦麵":"配料豐富 · 大份量","豆包":"內餡竹筍","素肉飯":"家常清淡",
 "素圓":"招牌手工香菇素圓 · 皮透有厚度 · 雙色醬花生香小辣",
 "涼圓（限六日販售）":"非冬季週末限定","燙青菜":"大份燙青菜","素粽":"手工素粽",
 "豆腐湯":"清淡熱湯 · 可續","豆雞湯":"清淡熱湯 · 可續",
 "豆皮湯":"清淡熱湯 · 可續","豆包湯":"豆腐·豆包·紫菜·豆皮 · 湯可續",
 "菜頭湯":"清淡熱湯 · 可續","什錦湯":"配料豐富 · 湯可續",
 "豆包(10)":"外帶組合 · 內餡竹筍","涼圓(10)（限六日販售）":"外帶組合 · 非冬季週末",
 "素圓(10)":"外帶組合 · 招牌手工香菇素圓"};
function openAmiMenu(){
  var panel=document.getElementById("travelPanel"),list=document.getElementById("travelList");
  panel.querySelector("h2").textContent="阿美素食 · 點餐單";
  var now=amiTaipeiNow(),day=now.getDay(),hour=now.getHours()+now.getMinutes()/60;
  var closed=(day===3)||hour<10||hour>=19.5, weekend=(day===0||day===6), winter=(now.getMonth()===11||now.getMonth()<=1);
  var mode="內用",table=1,order={},addChili=false,refillSoup=false;
  function render(){
    var total=0,count=0;Object.keys(order).forEach(function(k){total+=order[k].price*order[k].qty;count+=order[k].qty;});
    var h='<div style="background:#e9d5ff;border:2px solid #1f2937;border-radius:10px;padding:10px;color:#111827;text-align:left">'
      +'<div style="font-weight:900;font-size:20px">阿美素食 <span style="font-size:12px">招牌手工香菇素圓</span></div>'
      +'<div style="font-size:12px">彰化火車站附近 · 陳稜路231號（對面彰化鐵路醫院方向）· 座位約十個 · 電話 04-7286495</div>'
      +'<div style="font-size:12px">10:00–19:30 下午不休息（星期三休息）· 份量大 · 口味清淡 · 湯可續 · <b style="color:#b91c1c">本店只收現金</b></div>'
      +(closed?'<div style="background:#fecaca;border-radius:6px;padding:6px;margin:6px 0;font-weight:800">目前休息中（星期三休息／營業時間外），遊戲內仍可先看菜單，點餐付款暫停。</div>':"")
      +'<div style="display:flex;gap:6px;margin:8px 0"><button data-m="內用" style="flex:1;padding:8px;border-radius:8px;font-weight:900;background:'+(mode==="內用"?"#1f2937":"#fff")+';color:'+(mode==="內用"?"#fff":"#111")+'">內用</button>'
      +'<button data-m="外帶" style="flex:1;padding:8px;border-radius:8px;font-weight:900;background:'+(mode==="外帶"?"#1f2937":"#fff")+';color:'+(mode==="外帶"?"#fff":"#111")+'">外帶</button>'
      +(mode==="內用"?'<label style="display:flex;align-items:center;gap:4px;font-weight:800">桌號 <select id="amiTable">'+[1,2,3,4,5].map(function(n){return '<option'+(n===table?" selected":"")+'>'+n+'</option>';}).join("")+'</select></label>':"")
      +'</div>';
    h+='<div style="display:flex;gap:6px;flex-wrap:wrap;margin:2px 0 4px">'
      +'<button data-preset="0" style="flex:1;padding:7px 4px;border-radius:8px;font-weight:800;background:#fff">常客：素圓＋豆包湯</button>'
      +'<button data-preset="1" style="flex:1;padding:7px 4px;border-radius:8px;font-weight:800;background:#fff">常客：乾意麵＋燙青菜＋豆包</button>'
      +'<button data-preset="2" style="flex:1;padding:7px 4px;border-radius:8px;font-weight:800;background:#fff">常客：麻醬麵＋素圓</button></div>'
      +'<div style="display:flex;gap:6px;margin:2px 0 4px">'
      +'<button data-opt="chili" style="flex:1;padding:7px;border-radius:8px;font-weight:800;background:'+(addChili?"#c1272d":"#fff")+';color:'+(addChili?"#fff":"#111")+'">加自製辣椒（小辣）'+(addChili?" ✓":"")+'</button>'
      +'<button data-opt="refill" '+(mode!=="內用"?"disabled":"")+' style="flex:1;padding:7px;border-radius:8px;font-weight:800;background:'+(refillSoup&&mode==="內用"?"#16a34a":"#fff")+';color:'+(refillSoup&&mode==="內用"?"#fff":"#111")+'">內用湯可續'+(refillSoup&&mode==="內用"?" ✓":"")+'</button></div>';
    AMI_MENU.forEach(function(sec,si){
      h+='<div style="background:#1f2937;color:#fff;font-weight:900;padding:4px 8px;margin-top:8px">'+sec.cat+'</div>';
      sec.items.forEach(function(it,ii){
        var key=si+"_"+ii,o=order[key],dis=it[2]==="weekend"&&(!weekend||winter);
        h+='<div style="display:flex;align-items:center;gap:6px;padding:5px 4px;border-bottom:1px solid #a78bfa;'+(dis?"opacity:.45":"")+'">'
          +'<span style="flex:1;font-weight:700">'+it[0]+(it[2]==="weekend"&&winter?' <span style="color:#b91c1c">涼圓冬季停售</span>':"")
          +(AMI_DESC[it[0]]?'<br><span style="font-size:11px;font-weight:600;color:#4b5563">'+AMI_DESC[it[0]]+'</span>':"")+'</span><span style="font-weight:900">'+it[1]+'</span>'
          +(sec.noodle&&o?'<button data-dry="'+key+'" style="padding:4px 8px;border-radius:6px;font-weight:800">'+o.style+'</button>':"")
          +'<button data-dec="'+key+'" '+(dis?"disabled":"")+' style="width:34px;height:34px;border-radius:8px;font-weight:900">−</button>'
          +'<span style="min-width:22px;text-align:center;font-weight:900">'+(o?o.qty:0)+'</span>'
          +'<button data-inc="'+key+'" '+(dis?"disabled":"")+' style="width:34px;height:34px;border-radius:8px;font-weight:900;background:#1f2937;color:#fff">＋</button></div>';
      });
    });
    h+='<div style="display:flex;justify-content:space-between;font-weight:900;font-size:18px;margin-top:10px"><span>總計金額</span><span>'+total+' 水豚台幣（'+count+' 項）</span></div>'
      +'<button id="amiPay" '+(closed||!count?"disabled":"")+' style="width:100%;padding:12px;margin-top:8px;border-radius:10px;background:#16a34a;color:#fff;font-weight:900;font-size:16px">'+(closed?"休息中，無法點餐":count?"送出點餐單並付款":"請先選餐點")+'</button></div>';
    list.innerHTML=h;
    list.querySelectorAll("[data-m]").forEach(function(b){b.onclick=function(){mode=b.getAttribute("data-m");render();};});
    list.querySelectorAll("[data-opt]").forEach(function(b){b.onclick=function(){
      if(b.getAttribute("data-opt")==="chili")addChili=!addChili;else refillSoup=!refillSoup;
      render();};});
    list.querySelectorAll("[data-preset]").forEach(function(b){b.onclick=function(){
      var presets=[[[1,2,1],[2,3,1]],[[0,0,1,"乾"],[1,4,1],[1,0,1]],
        [[0,7,1,"乾"],[1,2,1]]];
      order={};
      presets[+b.getAttribute("data-preset")].forEach(function(pick){
        var it=AMI_MENU[pick[0]].items[pick[1]];
        order[pick[0]+"_"+pick[1]]={name:it[0],price:it[1],qty:pick[2],
          style:pick[3]||"乾"};});
      render();};});
    var tb=list.querySelector("#amiTable");if(tb)tb.onchange=function(){table=+tb.value;};
    list.querySelectorAll("[data-inc]").forEach(function(b){b.onclick=function(){var k=b.getAttribute("data-inc").split("_"),it=AMI_MENU[+k[0]].items[+k[1]],key=k.join("_");
      if(!order[key])order[key]={name:it[0],price:it[1],qty:0,style:"乾"};order[key].qty=Math.min(20,order[key].qty+1);render();};});
    list.querySelectorAll("[data-dec]").forEach(function(b){b.onclick=function(){var key=b.getAttribute("data-dec");if(order[key]){order[key].qty--;if(order[key].qty<=0)delete order[key];}render();};});
    list.querySelectorAll("[data-dry]").forEach(function(b){b.onclick=function(){var o=order[b.getAttribute("data-dry")];if(o)o.style=o.style==="乾"?"湯":"乾";render();};});
    var pay=list.querySelector("#amiPay");
    if(pay)pay.onclick=function(){
      var items=Object.keys(order).map(function(k){var o=order[k];return{name:o.name+(AMI_MENU[+k.split("_")[0]].noodle?"（"+o.style+"）":"")+"×"+o.qty,price:o.price*o.qty,count:1};});
      var label="阿美素食（"+(mode==="內用"?"內用桌號"+table:"外帶")+"）";
      panel.classList.remove("show");
      phPay({title:label,items:items,total:total,methods:["cash"],note:"本店只收現金。現金不足請先去 ATM 領錢（彰化市區／101 1F 台北富邦銀行）。",shop:"阿美素食 陳稜路231號",onPaid:function(){
        addItem("阿美素食餐點","food",1);
        var gain=Math.min(45,18+count*7);
        wallet.satiety=Math.min(100,wallet.satiety+gain);updateWallet();
        advFlag("amiEat");
        showToast("🍜 "+label+" 出餐了！店員手腳很快：份量大、口味清淡"
          +(addChili?"，自製辣椒小辣很香":"")
          +(refillSoup&&mode==="內用"?"，湯喝完可以續":"")
          +"。飽足 +"+gain,6400);}});
    };
  }
  render();panel.classList.add("show");
}
/* ===== Full ride scene: carriage interior, doors, scenery, classes,
   onboard toilet, food cart, announcements (2026-12-27) =====
   Boarding is shown, not skipped: doors open at the platform, close
   with a chime, the train accelerates past moving scenery, announces
   the next stop, decelerates, doors open, player walks out. */
var RIDE_Y=-80,RIDE_CZ=-520,rideState=null;
function rideMat(c,r){return new THREE.MeshStandardMaterial({color:c,roughness:r==null?0.6:r});}
var TRAIN_TYPES={
 thsr:{name:"台灣高鐵",body:0xf4f4f6,stripe:0xe8720c,seat:0x3a5a7a,hasToilet:true,cart:true},
 tra:{name:"台鐵",body:0xe8edf0,stripe:0x2e6f8e,seat:0x2e5e8e,hasToilet:true,cart:true},
 mrt:{name:"台北捷運",body:0xe8edf0,stripe:0xc1272d,seat:0x7a9ab5,hasToilet:false,cart:false},
 "tc-mrt":{name:"台中捷運綠線",body:0xe8edf0,stripe:0x2e7d4f,seat:0x8ab59a,hasToilet:false,cart:false},
 bus:{name:"公車",body:0xf2e6c8,stripe:0x2e7d4f,seat:0x4a7a9a,hasToilet:false,cart:false},
 taxi:{name:"計程車",body:0xf7c948,stripe:0x222222,seat:0x3a3a42,hasToilet:false,cart:false}
};
var TRA_CLASSES=[
 {id:"local",label:"區間車",mul:0.85,stripe:0x2e6f8e,seat:0x5a8ab5,note:"站站停 · 通勤電車"},
 {id:"localfast",label:"區間快車",mul:0.95,stripe:0x2e8e6f,seat:0x5a9a8a,note:"停靠站較少"},
 {id:"chukuang",label:"莒光號",mul:1.05,stripe:0xe8720c,seat:0x9a6a3a,note:"橘色車身 · 對號座"},
 {id:"tzechiang",label:"自強號",mul:1.15,stripe:0xc1272d,seat:0x7a3a4a,note:"紅白車身 · 對號座"},
 {id:"emu3000",label:"新自強號 EMU3000",mul:1.2,stripe:0x22282e,seat:0x3a4a5a,note:"黑白紅 · 新型電聯車"},
 {id:"tengyun",label:"騰雲座艙（新自強號）",mul:1.9,stripe:0x8a6a2a,seat:0x6a4a2a,note:"大座位 · 附餐點飲料"},
 {id:"puyuma",label:"普悠瑪號",mul:1.25,stripe:0xd42a2a,seat:0x8a2a3a,note:"紅白流線型 · 傾斜式"},
 {id:"taroko",label:"太魯閣號",mul:1.25,stripe:0xe88a2a,seat:0x4a6a8a,note:"白橘流線型 · 傾斜式"}
];
var THSR_CLASSES=[
 {id:"standard",label:"標準車廂",mul:1,note:"2+3 座位"},
 {id:"business",label:"商務車廂",mul:1.65,note:"2+1 大座位 · 飲料點心 · 報紙"}
];
function classOptions(system){
  if(system==="thsr")return THSR_CLASSES;
  if(system==="tra")return TRA_CLASSES;
  return null;
}
function timetableRows(system){
  /* Game timetable from public headway concepts; exact official times
     are 待貢獻 — never presented as live/real-time data. */
  var now=new Date(new Date().toLocaleString("en-US",{timeZone:"Asia/Taipei"}));
  var mins=now.getHours()*60+now.getMinutes();
  var headway=system==="thsr"?30:system==="tra"?24:(system==="bus"?20:7);
  var rows=[];
  for(var i=0;i<3;i++){
    var dep=Math.ceil((mins+4)/headway)*headway+i*headway;
    var hh=Math.floor(dep/60)%24,mm=dep%60;
    var no=system==="thsr"?(600+((dep/headway)%18)*2):
      system==="tra"?(100+((dep/headway)%40)*2):"";
    rows.push({no:no,time:(hh<10?"0":"")+hh+":"+(mm<10?"0":"")+mm});
  }
  return rows;
}
function startRideScene(ticket){
  closePanels();startPlay();sitting=null;
  var sys=ticket.system||"tra";
  var def=TRAIN_TYPES[sys]||TRAIN_TYPES.tra;
  var cls=ticket.cls||"standard";
  var premium=(cls==="business"||cls==="tengyun");
  var traCls=null;
  TRA_CLASSES.forEach(function(c){if(c.id===cls)traCls=c;});
  var stripe=traCls?traCls.stripe:def.stripe;
  var seatCol=premium?0x6a4a2a:(traCls?traCls.seat:def.seat);
  var dest=placeDef(ticket.to);
  var destName=dest?dest.name:ticket.toName;
  var G=new THREE.Group();scene.add(G);
  var Y=RIDE_Y,CZ=RIDE_CZ;
  var isBus=sys==="bus",isTaxi=sys==="taxi";
  var L=isTaxi?7:(isBus?16:36),W=isTaxi?3.4:(isBus?4.4:5.6);
  var x1=-L/2,x2=L/2;
  /* carriage shell: floor, ceiling, window bands, pillars, glass */
  box(L,0.18,W,rideMat(0x8a929a,0.8),0,Y-0.09,CZ,G,false);
  box(L,0.16,W,rideMat(0xe8e4da,0.9),0,Y+3.1,CZ,G,false);
  for(var lx=x1+3;lx<x2;lx+=6)box(3.4,0.08,0.7,new THREE.MeshBasicMaterial({color:0xfff6da}),lx,Y+2.98,CZ,G,false);
  [-1,1].forEach(function(side){
    var wz=CZ+side*(W/2);
    box(L,0.95,0.14,rideMat(def.body,0.5),0,Y+0.48,wz,G,false);
    box(L,0.55,0.14,rideMat(def.body,0.5),0,Y+2.82,wz,G,false);
    box(L,0.3,0.16,rideMat(stripe,0.45),0,Y+1.02,wz,G,false);
    var glass=new THREE.Mesh(new THREE.PlaneGeometry(L,1.55),
      new THREE.MeshStandardMaterial({color:0xbfe0ea,transparent:true,opacity:0.28,roughness:0.08,metalness:0.4,side:THREE.DoubleSide}));
    glass.position.set(0,Y+1.95,wz);G.add(glass);
    for(var px=x1+1.5;px<x2;px+=3)box(0.22,1.6,0.16,rideMat(def.body,0.5),px,Y+1.95,wz,G,false);
  });
  box(0.16,3.1,W,rideMat(def.body,0.6),x1,Y+1.55,CZ,G,false);
  box(0.16,3.1,W,rideMat(def.body,0.6),x2,Y+1.55,CZ,G,false);
  /* route map + LED next-stop sign above the door */
  var routeText=sys==="thsr"?"台北 — 板橋 — 桃園 — 新竹 — 苗栗 — 台中 — 彰化 — 雲林 — 嘉義 — 台南 — 左營":
    sys==="tc-mrt"?"北屯總站 — 松竹 — 文心崇德 — 市政府 — 文心森林公園 — 大慶 — 高鐵台中站":
    sys==="mrt"?"淡水 — 台北車站 — 大安 — 台北101／世貿 — 象山":
    sys==="tra"?"台北 — 板橋 — 桃園 — 中壢 — 新竹 — 苗栗 — 台中 — 彰化 — 花壇 — 員林":
    isBus?"彰化 — 花壇 — 高鐵彰化站（田中）":"計程車 · 依跳表計費";
  var rmap=signPlane("路線圖",Math.min(15,L-4),1.15,"#101820","#7ee2a8",routeText);
  rmap.position.set(0,Y+2.62,CZ-W/2+0.12);G.add(rmap);
  var led=signPlane("下一站："+destName,Math.min(11,L-6),0.95,"#101820","#ffb84d",
    (ticket.clsLabel||def.name)+" · "+(ticket.carNo||1)+"車 "+(ticket.seatNo||"自由座"));
  led.position.set(0,Y+2.62,CZ+W/2-0.12);led.rotation.y=Math.PI;G.add(led);
  /* sliding doors (platform side), open at boarding/arrival */
  var doorL=box(1.5,2.5,0.1,rideMat(0xc8d2da,0.35),x2-3.4,Y+1.25,CZ+W/2-0.05,G,false);
  var doorR=box(1.5,2.5,0.1,rideMat(0xc8d2da,0.35),x2-1.9,Y+1.25,CZ+W/2-0.05,G,false);
  var doorSign=signPlane(isBus?"下車門":isTaxi?"車門":"車門 Door",3.2,0.8,premium?"#8a6a2a":"#17301f","#ffffff",
    premium?(cls==="business"?"商務車廂":"騰雲座艙"):"請勿倚靠車門");
  doorSign.position.set(x2-2.65,Y+2.75,CZ+W/2-0.15);doorSign.rotation.y=Math.PI;G.add(doorSign);
  /* platform strip outside the door + moving scenery */
  var plat=box(26,0.5,4.5,rideMat(0xb9b3a4,0.9),x2-2.65,Y-0.28,CZ+W/2+2.4,G,false);
  box(26,0.06,0.5,rideMat(0xf2c94c,0.8),x2-2.65,Y+0.0,CZ+W/2+0.6,G,false);
  var platSign=signPlane(destName,9,1.5,"#17301f","#ffffff","月台 Platform · 出口往大廳");
  platSign.position.set(x2-2.65,Y+3.4,CZ+W/2+4.4);platSign.rotation.y=Math.PI;G.add(platSign);
  var scenery=new THREE.Group();scenery.userData.noCol=true;G.add(scenery);
  var ground=new THREE.Mesh(new THREE.PlaneGeometry(240,90),rideMat(0x7fae62,1));
  ground.rotation.x=-Math.PI/2;ground.position.set(0,Y-0.55,CZ);scenery.add(ground);
  var scItems=[];
  for(var si=0;si<46;si++){
    var sx=-110+si*4.8,side2=si%2?1:-1;
    var kind=si%5;
    var item;
    if(kind===0){item=box(0.22,6.5,0.22,rideMat(0x6a7278),sx,Y+2.7,CZ+side2*(W/2+3.2),scenery,false);}
    else if(kind===1){item=box(4.5,3+((si*7)%9),4,rideMat([0x9aa6b0,0xb0a696,0x8a97a3,0xc2b49a][si%4]),sx,Y+2.2,CZ+side2*(W/2+13),scenery,false);}
    else if(kind===2){item=cyl(0.16,0.22,2.6,rideMat(0x6a4a2a),sx,Y+0.8,CZ+side2*(W/2+6),scenery,8);
      var crown=new THREE.Mesh(new THREE.SphereGeometry(1.5,10,8),rideMat(0x3e7a3a,0.9));
      crown.position.set(0,2.6,0);item.add(crown);}
    else if(kind===3){item=box(6,0.5,7,rideMat(si%10<5?0x9ac46a:0xc9d46a,1),sx,Y-0.25,CZ+side2*(W/2+9),scenery,false);}
    else{item=box(3.6,1.5,1.8,rideMat([0xc1272d,0x2e6f8e,0xe8e4da,0x3a3a42][si%4],0.4),sx,Y+0.5,CZ+side2*(W/2+5.4),scenery,false);}
    scItems.push(item);
  }
  /* seats: premium 2+1 wide, standard 2+2 / 2+3, MRT longitudinal */
  var seatRows=[];
  function seat(x,z,ry,wide,col){
    var g=new THREE.Group();g.position.set(x,Y,z);g.rotation.y=ry;G.add(g);
    var wdt=wide?0.95:0.72;
    box(wdt,0.16,0.78,rideMat(col,0.85),0,0.52,0,g,false);
    box(0.16,1.05,wdt,rideMat(col,0.85),-0.36,1.05,0,g,false);
    box(0.1,0.3,wdt*0.7,rideMat(0xe8e4da,0.9),-0.36,1.62,0,g,false);
    box(0.5,0.45,0.5,rideMat(0x4a5258,0.7),0,0.24,0,g,false);
    if(wide){box(0.7,0.07,0.3,rideMat(0x8a6a48,0.6),0.45,0.78,0,g,false);
      box(0.5,0.12,0.6,rideMat(0x5a4632,0.8),0.55,0.18,0,g,false);}
    seatRows.push({x:x,z:z,yaw:ry===0?Math.PI/2:-Math.PI/2});
    return g;
  }
  var mySeat=null;
  if(sys==="mrt"||sys==="tc-mrt"){
    for(var mx=x1+2.4;mx<x2-4.5;mx+=1.15){
      seat(mx,CZ-W/2+0.75,Math.PI/2,false,mx%4<1.2?0xc94a6a:seatCol);
      seat(mx,CZ+W/2-0.75,-Math.PI/2,false,mx%4<1.2?0xc94a6a:seatCol);
    }
    for(var hx=x1+3;hx<x2-4;hx+=1.6){
      cyl(0.035,0.035,0.55,rideMat(0x8a929a),hx,Y+2.55,CZ,G,6).castShadow=false;
      var ring=new THREE.Mesh(new THREE.TorusGeometry(0.14,0.035,8,16),rideMat(0xe8e4da,0.7));
      ring.position.set(hx,Y+2.2,CZ);G.add(ring);
    }
    cyl(0.045,0.045,L-7,matSteel,0,Y+2.85,CZ,G,8).rotation.z=Math.PI/2;
    mySeat={x:2,z:CZ-W/2+0.75,yaw:0};
  }else if(isTaxi){
    seat(1.6,CZ-0.85,0,false,seatCol);seat(1.6,CZ+0.85,0,false,seatCol);
    seat(-1.7,CZ-0.85,0,true,seatCol);seat(-1.7,CZ+0.85,0,true,seatCol);
    box(0.5,0.9,W-0.6,rideMat(0x2a2e34,0.7),x2-0.7,Y+1.0,CZ,G,false);
    var wheel=new THREE.Mesh(new THREE.TorusGeometry(0.34,0.05,8,20),rideMat(0x181818,0.6));
    wheel.position.set(x2-1.25,Y+1.25,CZ-0.85);wheel.rotation.y=Math.PI/2;G.add(wheel);
    var meter=signPlane("跳表",1.7,0.8,"#101820","#ffb84d","起跳 85 · 依里程計費");
    meter.position.set(x2-0.95,Y+1.75,CZ+0.4);meter.rotation.y=-Math.PI/2;G.add(meter);
    mySeat={x:-1.7,z:CZ+0.85,yaw:Math.PI/2};
  }else{
    var cols=premium?[-1.85,-0.75,1.55]:[-2.0,-1.15,1.15,2.0];
    if(sys==="thsr"&&!premium)cols=[-2.05,-1.3,-0.55,1.3,2.05];
    for(var rx=x1+4.2;rx<x2-5;rx+=premium?2.3:1.75){
      cols.forEach(function(cz2){seat(rx,CZ+cz2*(W/5.6),0,premium,seatCol);});
    }
    /* luggage rack + ads */
    [-1,1].forEach(function(sd){
      box(L-9,0.08,0.8,rideMat(0x9aa6b0,0.6),-1,Y+2.45,CZ+sd*(W/2-0.55),G,false);
      var ad=signPlane(premium?"商務服務 · 飲料點心":"水豚台幣 · 車上販售",6,0.9,premium?"#8a6a2a":"#2e6f8e","#ffffff");
      ad.position.set(-4,Y+2.15,CZ+sd*(W/2-0.12));if(sd>0)ad.rotation.y=Math.PI;G.add(ad);
    });
    mySeat={x:1.2,z:CZ+(ticket.seatPref==="aisle"?1.15:2.0)*(W/5.6),yaw:Math.PI/2};
    if(premium)mySeat.z=CZ+1.55*(W/5.6);
  }
  /* driver / attendant / passengers */
  var npcs=[];
  function rideNpc(x,z,ry,seed,mode,label){
    var p=makeHuman({seed:seed,skirt:seed%4===0,shortSleeve:seed%2===0,label:label||null,
      vest:label?stripe:null});
    p.g.userData.human=true;p.g.position.set(x,Y,z);p.g.rotation.y=ry;G.add(p.g);
    var n={p:p,x:x,z:z,ry:ry,mode:mode||"sit"};npcs.push(n);return n;
  }
  if(isBus||isTaxi)rideNpc(x2-1.7,CZ-0.85,0,71,"sit",isTaxi?"計程車司機":"公車司機");
  if(!isTaxi){
    rideNpc(-6,CZ-1.5*(W/5.6),0,72,"sit");rideNpc(-2.5,CZ+1.5*(W/5.6),0,73,"sit");
    rideNpc(5,CZ-1.5*(W/5.6),0,74,"sit");rideNpc(8.5,CZ+1.5*(W/5.6),0,75,"phone");
    if(sys==="mrt"||sys==="tc-mrt")rideNpc(-4,CZ,0,76,"idle");
  }
  /* food cart + attendant (THSR / TRA) */
  var cart=null,cartNpc=null;
  if(def.cart){
    cart=new THREE.Group();cart.userData.moving=true;cart.position.set(-11,Y,CZ);G.add(cart);
    box(1.5,1.05,0.85,rideMat(0xe8ecee,0.4),0,0.72,0,cart,false);
    box(1.5,0.3,0.85,rideMat(stripe,0.5),0,1.38,0,cart,false);
    [[-0.55,-0.3],[0.55,-0.3],[-0.55,0.3],[0.55,0.3]].forEach(function(wp){
      var w=cyl(0.14,0.14,0.08,rideMat(0x222222),wp[0],0.14,wp[1],cart,10);
      w.rotation.x=Math.PI/2;});
    for(var bi=0;bi<4;bi++)box(0.3,0.22,0.5,rideMat([0xc1272d,0x2e7d4f,0xf2c94c,0x2e6f8e][bi],0.6),-0.5+bi*0.34,1.62,0,cart,false);
    var cs=signPlane(sys==="thsr"?"推車販售":"台鐵便當 · 推車",2.6,0.8,"#7a1f24","#ffffff","飲料 · 點心 · 便當");
    cs.position.set(0,2.15,0);cart.add(cs);
    cartNpc=rideNpc(-12.1,CZ,0,77,"walk","服務人員");
  }
  /* onboard toilet (THSR / TRA only; MRT/bus/taxi have none) */
  var toiletDoor=null;
  if(def.hasToilet){
    box(2.6,2.9,0.14,rideMat(0xdfe9e6,0.6),x1+1.6,Y+1.45,CZ+W/2-1.15,G,false);
    toiletDoor=box(1.15,2.35,0.1,rideMat(0x3e6b7a,0.55),x1+1.6,Y+1.18,CZ+W/2-1.05,G,false);
    var ts=signPlane("廁所 WC",2.0,0.75,"#14424a","#ffffff","車上廁所 · 使用中請稍候");
    ts.position.set(x1+1.6,Y+2.72,CZ+W/2-1.22);ts.rotation.y=Math.PI;G.add(ts);
  }else if(!isTaxi){
    var ns=signPlane(sys==="bus"?"車上無廁所":"捷運車廂無廁所",3.4,0.85,"#5a4632","#ffffff","請在車站先上洗手間");
    ns.position.set(x1+2.2,Y+2.5,CZ-W/2+0.12);G.add(ns);
  }
  /* premium tray: drink + snack + newspaper on my seat */
  if(premium&&mySeat){
    box(0.55,0.06,0.4,rideMat(0xe8e4da,0.7),mySeat.x+0.55,Y+0.82,mySeat.z,G,false);
    cyl(0.09,0.07,0.24,rideMat(0xc1272d,0.5),mySeat.x+0.45,Y+0.97,mySeat.z-0.1,G,10).castShadow=false;
    box(0.34,0.05,0.26,rideMat(0xf2e6c8,0.9),mySeat.x+0.65,Y+0.88,mySeat.z+0.1,G,false);
  }
  doorL.userData.noCol=true;doorR.userData.noCol=true;
  if(toiletDoor)toiletDoor.userData.noCol=true;
  rideState={ticket:ticket,sys:sys,def:def,cls:cls,premium:premium,G:G,Y:Y,CZ:CZ,
    L:L,W:W,x1:x1,x2:x2,doorL:doorL,doorR:doorR,doorOpen:1,plat:plat,platSign:platSign,
    scenery:scenery,scItems:scItems,npcs:npcs,cart:cart,cartNpc:cartNpc,cartDir:1,
    toiletDoor:toiletDoor,mySeat:mySeat,destName:destName,phase:"boarding",t:0,
    speed:0,announced:{},drinkServed:false,dur:sys==="thsr"?24:sys==="tra"?26:20};
  rideState.colliders=[];
  autoColliders(G,rideState.colliders,"auto-ride");
  player.mode="train";player.x=x2-2.65;player.z=CZ+0.6;player.yaw=Math.PI/2;player.pitch=0.02;
  player.vy=0;player.floorY=Y;player.groundY=Y;player.y=Y;player.velX=0;player.velZ=0;
  zoneState="";updateZones(true);
  setLoc(def.name+" · "+(ticket.clsLabel||"車廂"),"往"+destName+" · "+(ticket.carNo||1)+"車 "+(ticket.seatNo||""));
  showToast("上車了："+(ticket.clsLabel||def.name)+"，你的座位在車廂中段。可以走走、坐下"+
    (def.hasToilet?"、去車尾上廁所":"")+(def.cart?"，等推車來買便當飲料":""),6200);
  playTone(880,0.2,"sine",0.06,660);
}
function rideAnnounce(key,text){
  if(!rideState||rideState.announced[key])return;
  rideState.announced[key]=true;
  showToast("🔊 "+text,5600);playTone(1046,0.16,"sine",0.05,880);
  setLoc(TRAIN_TYPES[rideState.sys].name+" · "+(rideState.ticket.clsLabel||"車廂"),
    "往"+rideState.destName+" · "+text);
}
function trainUpdate(dt,t){
  if(!rideState)return;
  var r=rideState;r.t+=dt;
  var targetSpeed=0;
  if(r.phase==="boarding"){
    r.doorOpen=Math.min(1,r.doorOpen+dt*1.6);
    if(r.t>3){r.phase="closing";r.t=0;
      rideAnnounce("close","車門即將關閉，請勿倚靠車門。列車即將出發");
      playTone(1318,0.22,"sine",0.06,1318);setTimeout(function(){playTone(1318,0.22,"sine",0.06,1318);},350);}
  }else if(r.phase==="closing"){
    r.doorOpen=Math.max(0,r.doorOpen-dt*1.4);
    if(r.doorOpen<=0&&r.t>1.2){r.phase="running";r.t=0;
      r.plat.visible=false;r.platSign.visible=false;
      rideAnnounce("depart","列車出發，往"+r.destName+"。請抓好扶手，座位上方有路線圖");}
  }else if(r.phase==="running"){
    var p=r.t/r.dur;
    targetSpeed=p<0.18?p/0.18:(p>0.82?Math.max(0,(1-p)/0.18):1);
    if(p>0.35)rideAnnounce("mid",r.sys==="mrt"||r.sys==="tc-mrt"?"下一站即將抵達，請準備下車":
      "列車行駛中，車上廁所在車尾"+(r.def.cart?"，推車販售飲料點心便當":""));
    if(p>0.78)rideAnnounce("soon","即將到站："+r.destName+"，請攜帶隨身物品準備下車");
    if(p>=1){r.phase="arrived";r.t=0;r.plat.visible=true;r.platSign.visible=true;
      rideAnnounce("arrive",r.destName+"到了，車門開啟，下車請小心月台間隙");
      playTone(1046,0.3,"sine",0.07,1568);}
  }else if(r.phase==="arrived"){
    r.doorOpen=Math.min(1,r.doorOpen+dt*1.6);
    if(r.t>14)finishRide();
  }
  r.speed+=(targetSpeed-r.speed)*Math.min(1,dt*1.2);
  var scroll=r.speed*dt*(r.sys==="thsr"?46:r.sys==="tra"?30:22);
  r.scItems.forEach(function(it){
    it.position.x-=scroll;
    if(it.position.x<-115)it.position.x+=230;
  });
  var sway=r.speed>0.05?Math.sin(t*7)*0.012*r.speed:0;
  r.G.position.y=sway;
  var doorBaseX=r.x2-2.65;
  r.doorL.position.x=doorBaseX-0.75-r.doorOpen*1.35;
  r.doorR.position.x=doorBaseX+0.75+r.doorOpen*1.35;
  r.npcs.forEach(function(n){
    animateHuman(n.p,n.mode==="phone"?"phone":n.mode,t,dt);
    if(n.mode==="sit")n.p.g.position.y=r.Y-0.52;
  });
  if(r.cart&&r.phase==="running"){
    r.cart.position.x+=r.cartDir*dt*0.85;
    if(r.cart.position.x>10)r.cartDir=-1;
    if(r.cart.position.x<-11)r.cartDir=1;
    if(r.cartNpc){
      r.cartNpc.x=r.cart.position.x-r.cartDir*1.15;r.cartNpc.z=r.CZ;
      r.cartNpc.ry=r.cartDir>0?0:Math.PI;
      r.cartNpc.p.g.position.set(r.cartNpc.x,r.Y,r.cartNpc.z);
      r.cartNpc.p.g.rotation.y=r.cartNpc.ry;
    }
  }
}
function finishRide(){
  if(!rideState)return;
  var ticket=rideState.ticket,destName=rideState.destName;
  scene.remove(rideState.G);
  rideState.G.traverse(function(o){if(o.geometry)o.geometry.dispose();});
  rideState=null;placeTicket=null;sitting=null;
  if(ticket.to==="taipei101"){
    exitPlaceWorld();
    teleport(SPOTS.filter(function(s){return s.id==="mrt";})[0]||SPOTS[0]);
    showToast("台北101／世貿站到了，出站往台北101廣場",4600);
  }else{
    enterPlace(ticket.to,ticket.spawn);
    showToast(destName+"到了，下車出站往大廳（出口閘門自動開啟）",5200);
  }
}
function ridePrompt(){
  if(player.mode!=="train"||!rideState)return null;
  var r=rideState;
  if(r.phase==="arrived"&&Math.hypot(player.x-(r.x2-2.65),player.z-r.CZ)<4.5)
    return{act:"trainExit",label:r.destName+" · 車門已開啟",btn:"下車出站"};
  if(r.cart&&Math.hypot(player.x-r.cart.position.x,player.z-r.CZ)<3.2)
    return{act:"trainCart",label:(r.sys==="thsr"?"高鐵推車販售":"台鐵推車販售")+" · 飲料/點心/便當",btn:"買東西"};
  if(r.def.hasToilet&&Math.hypot(player.x-(r.x1+1.6),player.z-(r.CZ+r.W/2-1.6))<3.4)
    return{act:"trainToilet",label:"車上廁所 WC · 尿意 "+Math.round(wallet.bladder||0),btn:"上廁所"};
  if(sitting&&r.premium&&!r.drinkServed)
    return{act:"trainDrink",label:(r.cls==="business"?"商務車廂服務":"騰雲座艙服務")+" · 飲料點心報紙",btn:"享用飲料點心"};
  if(!sitting&&r.mySeat&&Math.hypot(player.x-r.mySeat.x,player.z-r.mySeat.z)<2.6)
    return{act:"trainSeat",label:"你的座位 "+(r.ticket.seatNo||"")+"（"+(r.ticket.clsLabel||"")+"）",btn:"坐下看窗外"};
  if(r.phase==="running"&&Math.hypot(player.x-(r.x2-2.65),player.z-r.CZ)<3)
    return{act:"trainDoor",label:"車門 · 下一站 "+r.destName,btn:"看路線圖"};
  return null;
}
function trainDoAction(act){
  var r=rideState;if(!r)return;
  if(act==="trainExit"){finishRide();return;}
  if(act==="trainSeat"&&r.mySeat){
    sitting={seat:{x:r.mySeat.x,z:r.mySeat.z,yaw:r.mySeat.yaw},px:player.x,pz:player.z};
    player.x=r.mySeat.x;player.z=r.mySeat.z;player.yaw=r.mySeat.yaw;player.pitch=0.05;
    showToast("坐好了，看窗外風景移動。按移動鍵或「站起來」起身",4600);return;
  }
  if(act==="trainDrink"){
    r.drinkServed=true;wallet.satiety=Math.min(100,wallet.satiety+16);
    wallet.bladder=Math.min(100,(wallet.bladder||0)+8);updateWallet();
    addItem(r.cls==="business"?"商務艙點心":"騰雲座艙餐點","food",1);
    showToast("服務人員送上飲料、點心和報紙（已含在票價內），慢慢享用",5600);
    playTone(880,0.16,"sine",0.05,1175);return;
  }
  if(act==="trainDoor"){
    showToast("下一站："+r.destName+"。車門上方有路線圖與到站顯示",4600);return;
  }
  if(act==="trainToilet"){
    if(wcBusy)return;wcBusy=true;
    showToast("進車上廁所，關門上鎖中…",3200);
    playTone(520,0.12,"sine",0.04,660);
    setTimeout(function(){
      wallet.bladder=0;wcBusy=false;updateWallet();
      showToast("沖水、洗手完成，尿意歸零。回到座位休息",4800);
      playTone(784,0.16,"sine",0.05,1046);
    },3000);
    return;
  }
  if(act==="trainCart"){
    var items=r.sys==="thsr"?
      [["高鐵便當",100],["咖啡",60],["氣泡水",45],["餅乾點心",50],["果汁",55]]:
      [["台鐵便當（排骨）",80],["台鐵便當（雞腿）",90],["礦泉水",20],["餅乾",35],["咖啡",45]];
    var panel=document.getElementById("travelPanel"),list=document.getElementById("travelList");
    panel.querySelector("h2").textContent=r.sys==="thsr"?"高鐵推車販售":"台鐵推車販售";
    list.innerHTML="";
    items.forEach(function(it){
      var b=document.createElement("button");b.className="travelBtn";
      b.innerHTML="<b>"+escHtml(it[0])+"</b><span>"+it[1]+" 水豚台幣 · 現金/刷卡/行動支付</span>";
      b.addEventListener("click",function(){
        closePanels();
        phPay({title:"推車販售 · "+it[0],total:it[1],txnType:"purchase",
          methods:["cash","card","mobile"],
          onPaid:function(){addItem(it[0],"food",1);
            wallet.satiety=Math.min(100,wallet.satiety+30);updateWallet();
            showToast("買了"+it[0]+"，在座位上慢慢吃",4600);},
          onCancel:function(){showToast("先不買，推車等一下還會再來",3600);}});
      });
      list.appendChild(b);
    });
    openPanel("travelPanel");
    return;
  }
}
/* taxi: hail at taxi zones, metered ride in the same cabin scene */
function openTaxiPanel(){
  var panel=document.getElementById("travelPanel"),list=document.getElementById("travelList");
  panel.querySelector("h2").textContent="計程車 · 跳表計費";
  var dests=[["taipei101","台北101",320],["taipei-main-station","台北車站",300],
    ["thsr-taichung-station","高鐵台中站",900],["changhua-station","彰化火車站",650],
    ["huatan-township","花壇鄉（家鄉）",700],["changhua-city","彰化市 · 阿美素食",680]];
  list.innerHTML='<p style="text-align:left;font-size:12.5px">起跳 85 水豚台幣，依里程跳表（遊戲估價）。上車後看司機開車、窗外街景與跳表。</p>';
  dests.forEach(function(d){
    var b=document.createElement("button");b.className="travelBtn";
    b.innerHTML="<b>計程車 → "+escHtml(d[1])+"</b><span>約 "+d[2]+" 水豚台幣 · 現金/刷卡/行動支付</span>";
    b.addEventListener("click",function(){
      closePanels();
      phPay({title:"計程車 · 往"+d[1],total:d[2],txnType:"ticket",
        methods:["cash","card","mobile"],
        onPaid:function(){
          rideTrain({to:d[0],toName:d[1],system:"taxi",clsLabel:"計程車",
            spawn:d[0]==="huatan-township"?"town":"hall",carNo:"",seatNo:"後座"});
        },
        onCancel:function(){showToast("已取消叫車",3000);}});
    });
    list.appendChild(b);
  });
  openPanel("travelPanel");
}
/* quick travel (level skip) pays the in-between fare */
var PLACE_KM={"taipei101":0,"taipei-main-station":6,"thsr-taichung-station":165,
 "thsr-changhua-station":200,"changhua-station":205,"huatan-station":212,
 "huatan-township":212,"changhua-city":205};
function placeKm(id){
  if(PLACE_KM[id]!=null)return PLACE_KM[id];
  if(id&&id.indexOf("tc-mrt")===0)return 168;
  return 100;
}
function quickTravel(id,spawn){
  var cur=player.placeId||"taipei101";
  if(cur===id||(id==="taipei101"&&player.mode!=="place")){
    if(id==="taipei101")goTaipei101();else enterPlace(id,spawn);return;
  }
  var km=Math.abs(placeKm(id)-placeKm(cur));
  /* cheapest in-between fare: MRT / local train / bus combo, never
     THSR or taxi prices */
  var cheapRoute=km<=12?"捷運最低票價":km<=45?"區間車／公車最低票價":
    km<=120?"區間車＋公車轉乘（最省組合）":"區間車長途＋公車接駁（最省組合）";
  var fare=km<=12?25:Math.max(30,Math.round(km*0.5/5)*5);
  var def=placeDef(id);
  var name=id==="taipei101"?"台北101":(def?def.name:id);
  phPay({title:"快速移動交通費（最省）· 往"+name,total:fare,txnType:"ticket",
    methods:["cash","card","mobile"],
    note:"跳關付中途最省交通費："+cheapRoute+"，約 "+km+" 公里 ≈ "+fare+
      " 水豚台幣（只算大眾運輸最省票價，不算走路免費、不算開車油錢/停車費、不算騎摩托車，也不算高鐵/計程車價）。沒錢就真的搭車慢慢去。",
    onPaid:function(){
      if(id==="taipei101")goTaipei101();else enterPlace(id,spawn);
      showToast("已付交通費 "+fare+" 水豚台幣，抵達"+name,4600);
    },
    onCancel:function(){showToast("已取消快速移動（未扣款）",3400);}});
}


/* ===== CCTV: buy cameras for your own home/shop/vehicle, bound to
   phone/computer. Live view + anomaly scanning only — NO recording,
   no stored video. BRAND RULE (user): only the 水豚政府牌 (Capybara
   Government brand) scan event records have legal effect and can be
   given to police/court as evidence. Every other brand is live-view
   + notifications only and can NEVER be used as evidence; this is
   labelled clearly before purchase and on every event record. ===== */
var CCTV_BRANDS=[
 {id:"gov",name:"水豚政府牌",price:7990,legal:true,
  desc:"政府認證 · 掃描事件紀錄有法律證據作用，可交警察/法院"},
 {id:"shanshui",name:"山水牌",price:4990,legal:false,
  desc:"一般品牌 · 只能即時看+通知，無法律作用，不能當證據"},
 {id:"nightking",name:"夜視王",price:3490,legal:false,
  desc:"夜視清楚 · 只能即時看+通知，無法律作用，不能當證據"},
 {id:"xiaozhai",name:"小宅牌",price:2990,legal:false,
  desc:"便宜入門 · 只能即時看+通知，無法律作用，不能當證據"}];
function cctvBrand(id){
  for(var i=0;i<CCTV_BRANDS.length;i++)
    if(CCTV_BRANDS[i].id===id)return CCTV_BRANDS[i];
  return {id:"old",name:"舊款（品牌不明）",price:0,legal:false,
    desc:"舊款監視器 · 無法律作用，不能當證據，可升級水豚政府牌"};
}
var cctvScanT=0;
function cctvState(){
  if(!phState.cctv)phState.cctv={cams:[],events:[]};
  return phState.cctv;
}
function cctvLocations(){
  var out=[];
  if(typeof HOUSE_LISTINGS!=="undefined")HOUSE_LISTINGS.forEach(function(h){
    if(houseOwned(h.id))out.push({id:"home:"+h.id,label:"我的家 · "+h.name,
      placeId:h.placeId,x:h.x,z:h.z+10});
  });
  out.push({id:"ami",label:"阿美素食店面（自家店）",placeId:"changhua-city",x:-64,z:50});
  if(typeof VEH!=="undefined"&&VEH.owned&&Object.keys(VEH.owned).length)
    out.push({id:"vehicle",label:"我的車輛（行車監視）",placeId:null,x:0,z:0});
  return out;
}
function cctvAppHtml(){
  var st=cctvState(),locs=cctvLocations();
  var html='<div class="phCard"><h3>監視器（不錄影）</h3><p>只能裝在自己合法擁有的房子、店面、車輛。'+
    '綁定手機/電腦即時看畫面；只即時掃描奇怪東西/異常移動並跳通知，不儲存錄影檔。</p>'+
    '<p><b>⚖️ 只有「水豚政府牌」的掃描事件紀錄有法律證據作用</b>，可以交給警察/法院；'+
    '其他品牌只能即時看和通知，<b>不能當證據</b>。購買前請看清楚品牌標示。</p></div>';
  html+='<div class="phSec">購買安裝（選品牌，含安裝）</div>';
  locs.forEach(function(l){
    var cam=st.cams.filter(function(c){return c.id===l.id;})[0];
    html+='<div class="phCard"><h3>'+phEsc(l.label)+'</h3>';
    if(cam){
      var br=cctvBrand(cam.brand);
      html+='<p>已安裝 · '+phEsc(br.name)+' · 掃描中<br>'+
        (br.legal?'⚖️ 有法律證據作用（事件紀錄可交警察/法院）'
                 :'⚠️ 無法律作用（只能即時看+通知，不能當證據）')+'</p>'+
        '<button class="phBtn" data-cctv="view:'+l.id+'">即時畫面</button>';
      if(!br.legal)
        html+='<button class="phBtn" data-cctv="buy:gov:'+l.id+'">'+
          '升級換水豚政府牌 7,990（有法律作用）</button>';
    }else{
      html+='<p>尚未安裝，請選品牌：</p>'+CCTV_BRANDS.map(function(br){
        return '<button class="phBtn" data-cctv="buy:'+br.id+':'+l.id+'" '+
          'style="display:block;width:100%;text-align:left;margin:5px 0">'+
          (br.legal?'⚖️ ':'⚠️ ')+phEsc(br.name)+' · '+br.price.toLocaleString()+
          ' 水豚台幣<br><span style="font-size:12px">'+phEsc(br.desc)+'</span></button>';
      }).join("");
    }
    html+='</div>';
  });
  if(!locs.length)html+='<div class="phEmpty">先買房子或車輛，才能安裝監視器。</div>';
  html+='<div id="cctvView"></div>';
  html+='<div class="phSec">掃描事件紀錄（不含錄影）</div>';
  html+=st.events.length?st.events.slice(0,20).map(function(e){
    var legal=!!e.legal;
    return '<div class="phMsg full"><b>'+phEsc(e.type)+'<span>'+phTime(e.t)+'</span></b><p>'+
      phEsc(e.loc)+" · "+phEsc(e.detail)+"<br>"+
      (legal?'⚖️ 水豚政府牌 · 有法律證據作用'+
          (e.submitted?' · 已交警察/法院存證（'+phEsc(e.submitted)+'）'
            :' <button class="phBtn" data-cctv="submit:'+e.t+'">交給警察/法院存證</button>')
        :'⚠️ '+(e.brandName?phEsc(e.brandName):"舊款")+
          ' · 無法律作用，不能當證據（只能即時看+通知）')+
      "</p></div>";
  }).join(""):'<div class="phEmpty">還沒有掃描到異常。闖入、搶劫、奇怪移動會即時通知。</div>';
  return html;
}
function cctvAction(act){
  var parts=act.split(":"),kind=parts[0];
  var st=cctvState();
  if(kind==="submit"){
    var ev=st.events.filter(function(e){return String(e.t)===parts[1];})[0];
    if(!ev)return;
    if(!ev.legal){
      showToast("⚠️ 這支不是水豚政府牌，掃描紀錄無法律作用，不能當證據。",5600);
      return;
    }
    ev.submitted="存證編號 GOV-"+String(ev.t).slice(-8);
    phSave();openPhone("cctv");
    showToast("⚖️ 已交給警察/法院存證："+ev.submitted+"（水豚政府牌事件紀錄）",6400);
    phNotify("監視器存證","水豚政府牌事件紀錄已存證："+ev.submitted,"cctv");
    return;
  }
  var brandId=kind==="buy"?parts[1]:null;
  var id=kind==="buy"?parts.slice(2).join(":"):parts.slice(1).join(":");
  var loc=cctvLocations().filter(function(l){return l.id===id;})[0];
  if(!loc)return;
  if(kind==="buy"){
    var br=cctvBrand(brandId);
    if(!br.price)return;
    closePhone();
    phPay({title:br.name+"監視器安裝 · "+loc.label,total:br.price,txnType:"purchase",
      methods:["cash","card","mobile"],
      note:"品牌："+br.name+"。"+br.desc+
        "。只裝自己合法擁有的地方；不錄影，只即時掃描異常並通知綁定裝置。",
      onPaid:function(){
        st.cams=st.cams.filter(function(c){return c.id!==loc.id;});
        st.cams.push({id:loc.id,label:loc.label,placeId:loc.placeId,
          x:loc.x,z:loc.z,brand:br.id,legal:br.legal});
        phSave();
        showToast(br.name+"監視器裝好了，綁定手機掃描中（不錄影）"+
          (br.legal?"⚖️ 事件紀錄有法律作用":"⚠️ 無法律作用，不能當證據"),6200);
        phNotify("監視器","「"+loc.label+"」"+br.name+"監視器已上線，即時掃描中。"+
          (br.legal?"事件紀錄有法律證據作用。":"提醒：此品牌無法律作用，不能當證據。"),"cctv");
        openPhone("cctv");
      },
      onCancel:function(){showToast("已取消安裝",3000);}});
    return;
  }
  if(kind==="view"){
    var host=document.getElementById("cctvView");
    if(!host)return;
    var samePlace=loc.placeId&&player.placeId===loc.placeId;
    if(loc.id==="vehicle"&&typeof VEH!=="undefined"&&VEH.type){
      host.innerHTML='<div class="phCard"><h3>'+phEsc(loc.label)+'</h3>'+
        '<p>即時掃描中：車輛周邊異常移動會通知。畫面不儲存。</p></div>';
      return;
    }
    if(!samePlace){
      host.innerHTML='<div class="phCard"><h3>'+phEsc(loc.label)+'</h3>'+
        '<p>即時掃描中（你不在同一區域，畫面以掃描狀態顯示；異常會跳通知）。不錄影、不存檔。</p></div>';
      return;
    }
    /* live frame: render once from the camera POV, show, discard */
    var savedPos=camera.position.clone(),savedRot=camera.rotation.clone();
    camera.position.set(loc.x,4.6,loc.z+7);
    camera.lookAt(loc.x,1.4,loc.z-6);
    renderer.render(scene,camera);
    var url="";
    try{url=renderer.domElement.toDataURL("image/jpeg",0.72);}catch(e){}
    camera.position.copy(savedPos);camera.rotation.copy(savedRot);
    host.innerHTML='<div class="phCard"><h3>'+phEsc(loc.label)+' · 即時畫面</h3>'+
      (url?'<img alt="監視器即時畫面" style="width:100%;border-radius:10px" src="'+url+'">':
        '<p>畫面讀取中…</p>')+
      '<p class="phMeta">即時掃描 · 不錄影 · 不儲存畫面</p></div>';
  }
}
function cctvScanTick(dt){
  var st=cctvState();
  if(!st.cams.length)return;
  cctvScanT+=dt;
  if(cctvScanT<4)return;
  cctvScanT=0;
  var anomaly=null;
  if(typeof robbery!=="undefined"&&robbery)
    anomaly={type:"搶劫/警鈴異常",detail:"掃描到警鈴與追捕移動"};
  else if(phState.trespass&&Math.random()<0.3)
    anomaly={type:"闖入異常移動",detail:"掃描到門口異常停留/移動"};
  else if(Math.random()<0.04)
    anomaly={type:"奇怪東西掃描",detail:"掃描到不明移動物體，已通知綁定裝置（未錄影）"};
  if(!anomaly)return;
  var cam=st.cams[Math.floor(Math.random()*st.cams.length)];
  var br=cctvBrand(cam.brand);
  var legal=br.legal===true;
  var ev={t:Date.now(),loc:cam.label,type:anomaly.type,
    detail:anomaly.detail+(legal?"（水豚政府牌紀錄，可當證據）"
      :"（"+br.name+"，無法律作用，不能當證據）"),
    brand:br.id,brandName:br.name,legal:legal};
  st.events.unshift(ev);
  if(st.events.length>40)st.events.length=40;
  phSave();
  phNotify("監視器掃描",cam.label+"（"+br.name+"）："+anomaly.type+
    (legal?"（⚖️ 事件紀錄有法律作用，可交警察/法院，不錄影）"
          :"（⚠️ 無法律作用，只能即時看+通知，不錄影）"),"cctv");
}

/* ===== Vehicles + weather + tutorial + address search (2026-12-27) ===== */
var VEH={type:null,fuel:100,mesh:null,owned:(phState.vehicles&&phState.vehicles.owned)||{},lastX:0,lastZ:0,violCd:0};
var VEH_DEFS={bike:{name:"腳踏車",rent:150,buy:12800,mul:2.1,kmh:20,color:0x2e7d32,fuelName:"電量"},
 scooter:{name:"摩托車",rent:800,buy:88000,mul:3.8,kmh:50,color:0xc62828,fuelName:"油量"},
 car:{name:"汽車",rent:2500,buy:850000,mul:5.2,kmh:60,color:0x1565c0,fuelName:"油量"}};
function vehMesh(type){
  var g=new THREE.Group(),d=VEH_DEFS[type];
  function M(c,r){return new THREE.MeshStandardMaterial({color:c,roughness:r==null?0.45:r,metalness:0.25});}
  function B(w,h,dep,c,x,y,z,ry){var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,dep),M(c));
    m.position.set(x,y,z);if(ry)m.rotation.y=ry;g.add(m);return m;}
  if(type==="car"){
    B(1.82,0.52,4.35,d.color,0,0.58,0);                 /* body */
    B(1.66,0.5,2.15,0x1c2a38,0,1.08,0.12);              /* glass cabin */
    B(1.7,0.1,2.3,d.color,0,1.36,0.12);                 /* roof */
    B(1.84,0.16,0.5,0x2a2e34,0,0.34,-2.05);             /* front bumper */
    B(1.84,0.16,0.5,0x2a2e34,0,0.34,2.05);
    B(0.42,0.16,0.08,0xfff2c4,-0.6,0.72,-2.19);B(0.42,0.16,0.08,0xfff2c4,0.6,0.72,-2.19); /* headlights */
    B(0.42,0.14,0.08,0xc1272d,-0.6,0.74,2.19);B(0.42,0.14,0.08,0xc1272d,0.6,0.74,2.19);   /* taillights */
    B(0.34,0.2,0.1,d.color,-1.02,1.02,-0.85);B(0.34,0.2,0.1,d.color,1.02,1.02,-0.85);     /* mirrors */
    B(0.9,0.28,0.06,0xf4f4f6,0,0.5,-2.2);               /* plate */
  }else if(type==="scooter"){
    B(0.52,0.55,1.15,d.color,0,0.62,0.32);               /* body */
    B(0.56,0.75,0.16,d.color,0,0.82,-0.62);              /* leg shield */
    B(0.44,0.14,0.85,0x222222,0,0.98,0.42);              /* seat */
    B(0.62,0.06,0.06,0x333333,0,1.22,-0.72);             /* handlebar */
    B(0.2,0.14,0.05,0x222222,-0.42,1.38,-0.72);B(0.2,0.14,0.05,0x222222,0.42,1.38,-0.72); /* mirrors */
    B(0.3,0.2,0.08,0xfff2c4,0,1.05,-0.74);               /* headlight */
    B(0.34,0.12,0.06,0xc1272d,0,0.78,0.92);              /* taillight */
    B(0.5,0.08,0.6,0x333333,0,0.38,-0.05);               /* floorboard */
  }else{
    g.add(makeBicycle(d.color));
    return g;
  }
  var wg=new THREE.CylinderGeometry(type==="car"?0.35:0.31,type==="car"?0.35:0.31,type==="car"?0.22:0.09,16);
  var wm=M(0x161616,0.85),hub=M(0xb9c4c9,0.35);
  var pos=type==="car"?[[-0.88,-1.45],[0.88,-1.45],[-0.88,1.45],[0.88,1.45]]:[[0,-0.82],[0,0.82]];
  pos.forEach(function(pp){var w=new THREE.Mesh(wg,wm);w.rotation.z=Math.PI/2;
    w.position.set(pp[0],type==="car"?0.35:0.31,pp[1]);g.add(w);
    var h=new THREE.Mesh(new THREE.CylinderGeometry(0.15,0.15,(type==="car"?0.24:0.11),12),hub);
    h.rotation.z=Math.PI/2;h.position.copy(w.position);g.add(h);});
  return g;
}
function vehMount(type){
  vehDismount(true);VEH.type=type;
  VEH.fuel=VEH.owned[type]&&phState.vehicles&&typeof phState.vehicles.fuel[type]==="number"?
    phState.vehicles.fuel[type]:100;
  window.__vehMul=VEH_DEFS[type].mul;
  window.__vehSpeed=VEH.fuel>0?VEH_DEFS[type].kmh/3.6:0;
  VEH.mesh=vehMesh(type);scene.add(VEH.mesh);vehChip();
  showToast("🚲 已騎上"+VEH_DEFS[type].name+"（市區速限約 "+VEH_DEFS[type].kmh+" km/h，注意紅綠燈與行人）");
}
function vehDismount(silent){
  if(VEH.mesh){scene.remove(VEH.mesh);VEH.mesh=null;}
  if(VEH.type&&!silent)showToast("已停好"+VEH_DEFS[VEH.type].name+"並下車（停車費 20 水豚台幣）");
  if(VEH.type&&!silent){wallet.coins=Math.max(0,wallet.coins-20);renderWallet();}
  VEH.type=null;window.__vehMul=0;window.__vehSpeed=0;vehChip();
  if(typeof vehCockpit==="function")vehCockpit();
}
function vehSyncSave(){
  if(!phState.vehicles)phState.vehicles={owned:{},fuel:{}};
  phState.vehicles.owned=VEH.owned;
  if(VEH.type)phState.vehicles.fuel[VEH.type]=Math.round(VEH.fuel);
  phSave();
}
function openRefuelPanel(){
  var panel=document.getElementById("travelPanel"),list=document.getElementById("travelList");
  panel.querySelector("h2").textContent="加油站 · 自己加油";
  if(!VEH.type){
    list.innerHTML='<p style="text-align:left;line-height:1.7">先騎上自己的汽車/摩托車（或電動腳踏車）再來加油。自己買的車油量會保存，沒油不能開，要推車、叫拖吊或買油桶。</p>';
    openPanel("travelPanel");return;
  }
  var d=VEH_DEFS[VEH.type],isElec=VEH.type==="bike";
  var unitPrice=isElec?8:31,tank=isElec?2:(VEH.type==="car"?45:6);
  var need=Math.max(0,(100-VEH.fuel)/100*tank);
  list.innerHTML='<p style="text-align:left;line-height:1.7">'+d.name+" · "+d.fuelName+" "+
    Math.round(VEH.fuel)+"%（油箱約 "+tank+(isElec?" 度":" 公升")+"，"+
    (isElec?"充電約 8/度":"95無鉛遊戲油價約 31 水豚台幣/公升")+"）</p>";
  [[0.5,"加半箱"],[1,"加滿"]].forEach(function(opt){
    var amt=need*opt[0],cost=Math.max(10,Math.round(amt*unitPrice));
    var b=document.createElement("button");b.className="travelBtn";
    b.innerHTML="<b>"+(isElec?"充電":"加油")+" · "+opt[1]+"</b><span>約 "+
      amt.toFixed(1)+(isElec?" 度":" 公升")+" · "+cost+" 水豚台幣</span>";
    b.addEventListener("click",function(){
      closePanels();
      phPay({title:(isElec?"充電":"加油")+" · "+d.name,total:cost,txnType:"purchase",
        methods:["cash","card","mobile"],
        onPaid:function(){
          VEH.fuel=Math.min(100,VEH.fuel+(100-VEH.fuel)*opt[0]);
          window.__vehSpeed=d.kmh/3.6;vehSyncSave();vehChip();
          showToast((isElec?"充好電了":"加好油了")+"，"+d.fuelName+" "+Math.round(VEH.fuel)+"%",4600);
          playTone(880,0.18,"sine",0.05,1175);
        },
        onCancel:function(){showToast("已取消加油",3000);}});
    });
    list.appendChild(b);
  });
  openPanel("travelPanel");
}
function vehCockpit(){
  var el=document.getElementById("vehCockpit");
  if(!el){el=document.createElement("div");el.id="vehCockpit";
    el.style.cssText="position:absolute;left:0;right:0;bottom:0;z-index:38;pointer-events:none;display:none";
    document.getElementById("stage").appendChild(el);}
  if(!VEH.type){el.style.display="none";return;}
  var d=VEH_DEFS[VEH.type];
  var spd=Math.round(Math.hypot(player.velX||0,player.velZ||0)*3.6);
  var wheel=VEH.type==="car"?
    '<div style="width:118px;height:118px;border:13px solid #1c1f24;border-radius:50%;margin:0 auto;transform:rotate('+Math.round(((keys["KeyA"]||joyVec.x<-0.3)?-38:(keys["KeyD"]||joyVec.x>0.3)?38:0))+'deg);background:radial-gradient(circle,#2a2e34 0 26%,transparent 27%)"></div>':
    '<div style="width:190px;height:14px;background:#1c1f24;border-radius:999px;margin:26px auto 0;position:relative">'+
    '<span style="position:absolute;left:-16px;top:-26px;width:34px;height:22px;background:#9fc4cc;border:3px solid #1c1f24;border-radius:6px"></span>'+
    '<span style="position:absolute;right:-16px;top:-26px;width:34px;height:22px;background:#9fc4cc;border:3px solid #1c1f24;border-radius:6px"></span></div>';
  el.style.display="block";
  el.innerHTML='<div style="display:flex;justify-content:center;gap:10px;padding:0 12px 2px">'+
    '<span style="background:rgba(17,24,39,.75);color:#cfe4ea;border:2px solid #2a2e34;border-radius:8px;padding:3px 12px;font-size:11px">後照鏡 · 後方道路</span></div>'+
    '<div style="background:linear-gradient(180deg,rgba(28,31,36,.92),rgba(16,18,22,.97));border-top:3px solid #3a4048;padding:8px 14px calc(var(--hud-b,0px) + 10px);display:flex;align-items:flex-end;gap:14px;color:#fff">'+
    '<div style="text-align:center;min-width:92px"><div style="font-size:30px;font-weight:900;line-height:1">'+spd+'</div>'+
    '<div style="font-size:11px;opacity:.8">km/h · 速限約 '+d.kmh+'</div></div>'+
    '<div style="flex:1">'+wheel+'</div>'+
    '<div style="text-align:center;min-width:92px"><div style="font-size:20px;font-weight:900">'+Math.round(VEH.fuel)+'%</div>'+
    '<div style="font-size:11px;opacity:.8">'+d.fuelName+' · '+d.name+'</div></div></div>';
}
function vehChip(){
  var el=document.getElementById("vehChip");
  if(!el){el=document.createElement("div");el.id="vehChip";
    el.style.cssText="position:absolute;left:50%;transform:translateX(-50%);bottom:calc(var(--hud-b,0px) + 118px);z-index:40;background:rgba(17,24,39,.88);color:#fff;border-radius:999px;padding:6px 12px;font-weight:800;font-size:13px;display:none;gap:8px;align-items:center";
    document.getElementById("stage").appendChild(el);}
  if(!VEH.type){el.style.display="none";return;}
  el.style.display="flex";
  el.innerHTML="<span>"+VEH_DEFS[VEH.type].name+" · "+VEH_DEFS[VEH.type].fuelName+" "+Math.round(VEH.fuel)+"%</span>"+
   (VEH.fuel<=0?
    '<button id="vehPush" style="background:#37d67a;border:0;border-radius:999px;padding:4px 10px;font-weight:900">推車</button>'+
    '<button id="vehTow" style="background:#f59e0b;border:0;border-radius:999px;padding:4px 10px;font-weight:900">拖吊800</button>'+
    '<button id="vehCan" style="background:#c1272d;color:#fff;border:0;border-radius:999px;padding:4px 10px;font-weight:900">油桶300</button>':"")+
   '<button id="vehOff" style="background:#f59e0b;border:0;border-radius:999px;padding:4px 10px;font-weight:900">下車停車</button>';
  document.getElementById("vehOff").onclick=function(){vehSyncSave();vehDismount(false);};
  var pb=document.getElementById("vehPush");
  if(pb)pb.onclick=function(){window.__vehSpeed=1.1;
    showToast("推著車慢慢走（步行速度），到加油站再加油",5200);};
  var tb=document.getElementById("vehTow");
  if(tb)tb.onclick=function(){phPay({title:"拖吊到加油站",total:800,txnType:"purchase",
    onPaid:function(){VEH.fuel=40;window.__vehSpeed=VEH_DEFS[VEH.type].kmh/3.6;
      vehSyncSave();vehChip();showToast("拖吊車把你送到加油站，油量補到 40%",5200);}});};
  var cb=document.getElementById("vehCan");
  if(cb)cb.onclick=function(){phPay({title:"買油桶（應急）",total:300,txnType:"purchase",
    onPaid:function(){VEH.fuel=30;window.__vehSpeed=VEH_DEFS[VEH.type].kmh/3.6;
      vehSyncSave();vehChip();showToast("油桶加進去了，油量 30%，快去加油站加滿",5200);}});};
}
function openVehiclePanel(){
  var panel=document.getElementById("travelPanel"),list=document.getElementById("travelList");
  panel.querySelector("h2").textContent="車輛租借 / 購買（水豚台幣 ≈ 新台幣）";
  list.innerHTML=Object.keys(VEH_DEFS).map(function(k){var d=VEH_DEFS[k];
    return '<div style="display:flex;gap:6px;align-items:center;padding:8px 0;border-bottom:1px solid #ddd;text-align:left">'
     +'<b style="flex:1">'+d.name+(VEH.owned[k]?"（已擁有）":"")+'</b>'
     +(VEH.owned[k]?'<button data-veh-use="'+k+'" style="padding:8px 12px;border-radius:8px;font-weight:900;background:#16a34a;color:#fff">騎乘</button>'
       :'<button data-veh-rent="'+k+'" style="padding:8px 12px;border-radius:8px;font-weight:900">租借 '+d.rent+'</button>'
        +'<button data-veh-buy="'+k+'" style="padding:8px 12px;border-radius:8px;font-weight:900">購買 '+d.buy.toLocaleString()+'</button>')
     +'</div>';}).join("")
   +'<p style="font-size:12px;text-align:left">租借為本次騎乘費用（滿油交車）；自己買的車要自己去加油站加油/充電（花壇、彰化市有水豚加油站），油量保存。沒油不能開，可推車/拖吊/買油桶。闖紅燈、撞人撞車會被警察開罰單（約 600–1,800 水豚台幣）。流暢模式車流較少。</p>';
  panel.classList.add("show");
  list.querySelectorAll("[data-veh-rent]").forEach(function(b){b.onclick=function(){var k=b.getAttribute("data-veh-rent");
    panel.classList.remove("show");phPay({title:"租借"+VEH_DEFS[k].name,total:VEH_DEFS[k].rent,
     items:[{name:"租借"+VEH_DEFS[k].name,price:VEH_DEFS[k].rent,count:1}],
     onPaid:function(){vehMount(k);}});};});
  list.querySelectorAll("[data-veh-buy]").forEach(function(b){b.onclick=function(){var k=b.getAttribute("data-veh-buy");
    panel.classList.remove("show");phPay({title:"購買"+VEH_DEFS[k].name,total:VEH_DEFS[k].buy,
     items:[{name:VEH_DEFS[k].name,price:VEH_DEFS[k].buy,count:1}],
     onPaid:function(){VEH.owned[k]=true;
      if(!phState.vehicles)phState.vehicles={owned:{},fuel:{}};
      phState.vehicles.fuel[k]=100;vehMount(k);vehSyncSave();
      showToast("🎉 已購買"+VEH_DEFS[k].name+"（滿油交車，之後自己去加油站加油）");}});};});
  list.querySelectorAll("[data-veh-use]").forEach(function(b){b.onclick=function(){
    panel.classList.remove("show");vehMount(b.getAttribute("data-veh-use"));};});
}
setInterval(function(){
  if(typeof vehCockpit==="function")vehCockpit();
  if(VEH.type&&VEH.mesh){
    VEH.mesh.position.set(player.x,player.groundY,player.z);
    VEH.mesh.rotation.y=player.yaw+Math.PI;
    var moved=Math.hypot(player.x-VEH.lastX,player.z-VEH.lastZ);
    if(moved>0.4&&VEH.fuel>0){VEH.fuel=Math.max(0,VEH.fuel-moved*0.012);
      if(Math.random()<0.2){vehChip();vehSyncSave();}
      if(VEH.fuel<=15&&VEH.fuel>0&&Math.random()<0.05)
        showToast("油量只剩 "+Math.round(VEH.fuel)+"%，快去加油站自己加油",5200);
      if(VEH.fuel<=0){window.__vehSpeed=0;vehSyncSave();vehChip();
        showToast("沒油了，車停下來了：推車慢慢走、叫拖吊（800）或買油桶（300）",6400);}
      /* collision/violation: sudden stop at speed */
      if(VEH.violCd<=0&&moved>3.2&&Math.abs(player.velX||0)+Math.abs(player.velZ||0)<1.2){
        VEH.violCd=30;var fine=VEH.type==="car"?1800:VEH.type==="scooter"?1200:600;
        showToast("🚓 警察：撞擊/違規！罰單 "+fine+" 水豚台幣（警察開單）");
        phState.pendingFine=(phState.pendingFine||0)+fine;phSave();
        phNotify("警察罰單","違規罰單 "+fine+" 水豚台幣，可在錢包 App 繳納。","fine");}
    }
    if(VEH.violCd>0)VEH.violCd-=0.25;
  }
  VEH.lastX=player.x;VEH.lastZ=player.z;
},250);
/* weather cycle */
var WEATHERS=["晴天","多雲","毛毛雨","晴天","晚霞"],weatherIdx=0;
setInterval(function(){weatherIdx=(weatherIdx+1)%WEATHERS.length;
  var w=WEATHERS[weatherIdx];
  if(w==="晚霞"&&TIMES[timeIdx].id==="night")w="晴天";
  showToast("天氣："+w+(w==="毛毛雨"?"，騎車小心路滑":""),2600);},150000);
/* tutorial + vehicle pill + address search */
(function(){
  var top=document.querySelector(".topbar")||document.getElementById("topbar");
  function pill(label,fn){var b=document.createElement("button");b.className="pill";b.textContent=label;
    b.addEventListener("click",function(){startPlay();fn();});
    if(top)top.appendChild(b);return b;}
  pill("車輛",openVehiclePanel);
  pill("教學",function(){
    var panel=document.getElementById("travelPanel"),list=document.getElementById("travelList");
    panel.querySelector("h2").textContent="新手教學";
    list.innerHTML='<div style="text-align:left;line-height:1.7">'
     +'<b>移動</b>：左搖桿走路、拖曳看風景、跳/快跑按鈕；電腦 WASD + 空白鍵。<br>'
     +'<b>橫向</b>：按「橫向」轉橫畫面，HUD 會自動縮小分區。<br>'
     +'<b>手機</b>：道具欄拿手機，接工作賺水豚台幣、看地圖與錢包。<br>'
     +'<b>廁所</b>：尿意會慢慢增加（吃喝更快），到商場1F/2F、89樓或車站洗手間，進隔間上廁所→沖水→洗手。<br>'
     +'<b>購物</b>：拿商品進購物籃，到收銀台用現金/刷卡/行動支付。<br>'
     +'<b>交通</b>：買票選車種/車廂（高鐵商務艙、台鐵騰雲座艙等）→閘門→月台→上車看車廂/窗外/廣播→下車出站；高鐵台鐵車上有廁所與推車販售，捷運公車無廁所。跳關快速移動要付中途交通費。<br>'
     +'<b>家鄉</b>：花壇是家鄉重點區；彰化市阿美素食（陳稜路231號）只收現金。<br>'
     +'<b>車輛</b>：上方「車輛」租借/購買腳踏車、摩托車、汽車，注意油量與罰單。<br>'
     +'<b>帳號</b>：登入後進度自動保存；管理員登入後多「後台」按鈕。<br>'
     +'<b>貢獻</b>：看到「待貢獻」招牌可投稿真實店名，審核後上招牌。<br>'
     +'<b>平台</b>：目前裝置 '+(navigator.maxTouchPoints>0?"手機/觸控（搖桿+滑動視角）":"電腦（WASD+滑鼠拖曳視角）")+
     '；帳號/存檔/貢獻/後台/Docker/本地多人房間碼跨平台共用，之後可打包 Electron/Tauri 電腦版（Linux 優先）與 Android/iOS/PWA 手機版。</div>';
    panel.classList.add("show");});
  /* address search inside place panel */
  var pp=document.getElementById("placePanel");
  if(pp){var wrap=document.createElement("div");
    wrap.innerHTML='<input id="addrSearch" placeholder="搜尋地址/地標，如：陳稜路231號、阿美、花壇" style="width:100%;padding:10px;border-radius:10px;border:1px solid #ccc;margin:6px 0">'
     +'<div id="addrResults" style="text-align:left"></div>';
    pp.insertBefore(wrap,pp.children[1]||null);
    var LANDMARKS=[["阿美素食","彰化市中央里陳稜路231號","changhua-city","ami"],
     ["彰化火車站","彰化市三民路1號","changhua-station",""],
     ["彰化市公所","彰化市光復路74號","changhua-city",""],
     ["彰化孔子廟","彰化市孔門路30號","changhua-city",""],
     ["八卦山大佛","彰化市溫泉路31號","changhua-city","bagua"],
     ["彰化月影燈季","八卦山大佛風景區 · 2026/12/12–2027/2/28 每日17:30亮燈","changhua-city","bagua"],
     ["八卦山光影燈會","八卦山大佛風景區 · 主燈秀18:00–21:30每半小時","changhua-city","bagua"],
     ["花壇鄉公所","花壇鄉彰員路二段586號","huatan-township",""],
     ["花壇鄉立圖書館","花壇鄉中正路72號","huatan-township",""],
     ["茉莉花壇夢想館","花壇火車站旁","huatan-station",""],
     ["星展銀行市府分行","台北市信義區松智路1號1樓","taipei101",""],
     ["中國信託站前分行","台北市中正區忠孝西路一段4號","taipei-main-station",""],
     ["臺北火車站郵局","台北市中正區北平西路3號（站內）","taipei-main-station",""],
     ["彰化中央路郵局","彰化市中央路270號","changhua-city",""],
     ["彰化銀行彰化分行","彰化市和平路57號","changhua-city",""],
     ["花壇郵局","花壇鄉中正路316號","huatan-township",""],
     ["彰化六信花壇分社","花壇鄉花壇街332號","huatan-township",""],
     ["台北101","台北市信義區","taipei101",""],
     ["台北車站","台北市中正區","taipei-main-station",""],
     ["高鐵台中站","台中市烏日區","thsr-taichung-station",""],
     ["捷運市政府站","台中市西屯區文心路/台灣大道口","tc-mrt-city-hall",""],
     ["捷運文心森林公園站","台中市南屯區文心路/向上路口","tc-mrt-forest-park",""],
     ["捷運北屯總站","台中市北屯區松竹路二段","tc-mrt-beitun-main",""],
     ["高鐵彰化站（田中）","彰化縣田中鎮","thsr-changhua-station",""]];
    wrap.querySelector("#addrSearch").addEventListener("input",function(e){
      var q=e.target.value.trim(),box=wrap.querySelector("#addrResults");
      if(!q){box.innerHTML="";return;}
      box.innerHTML=LANDMARKS.filter(function(l){return (l[0]+l[1]).indexOf(q)>=0;})
       .map(function(l){return '<button data-addr="'+l[2]+'|'+l[3]+'" style="display:block;width:100%;text-align:left;padding:8px;border-radius:8px;margin:4px 0"><b>'+l[0]+'</b> · '+l[1]+'</button>';})
       .join("")||'<p style="font-size:12px">找不到這個地址，可以到現場看門牌，或用貢獻資料投稿。</p>';
      box.querySelectorAll("[data-addr]").forEach(function(b){b.onclick=function(){
        var parts=b.getAttribute("data-addr").split("|");
        closePanels();quickTravel(parts[0],parts[1]||undefined);};});
    });}
})();


/* ===== Capycash binding + C-ELEVEN top-up ===== */
document.getElementById("phoneBody").addEventListener("click",function(e){
  var b=e.target.closest("[data-bind]");if(!b)return;
  if(b.getAttribute("data-bind")==="card"&&!phState.accounts.card){
    showToast("尚未開通信用卡：先申請銀行帳號開戶，再去銀行分行櫃檯或手機申請信用卡",6200);return;}
  if(b.getAttribute("data-bind")!=="card"&&!phState.accounts.bank){
    showToast("預設沒有銀行帳號：先去銀行分行櫃檯開戶或申請手機數位帳戶",6200);return;}
  phState.payBind=b.getAttribute("data-bind")==="card"
    ?{type:"card",label:"水豚銀行信用卡 •••• 1010"}
    :{type:"bank",label:"水豚銀行帳號 •••• 2310"};
  phSave();renderPhone();
  showToast("✅ 電子支付已綁定："+phState.payBind.label);
});
function openSevenPanel(){
  var panel=document.getElementById("travelPanel"),list=document.getElementById("travelList");
  panel.querySelector("h2").textContent="C-ELEVEN · Capycash 儲值";
  list.innerHTML=(phState.accounts.capycash?"":'<button data-apply-capycash="1" style="display:block;width:100%;padding:12px;margin:6px 0;border-radius:10px;font-weight:900;background:#0e7a5e;color:#fff">申請開通 Capycash（預設沒有）</button>')
   +'<p style="text-align:left">Capycash 餘額 <b>'+phState.capycash+' 水豚台幣</b> · 現金 '+wallet.coins+
   ' 水豚台幣<br>只有 Capycash 可以在 C-ELEVEN 用現金儲值；電子支付請綁定信用卡或銀行帳號。</p>'
   +[100,300,500,1000].map(function(a){
     return '<button data-topup="'+a+'" style="display:block;width:100%;padding:12px;margin:6px 0;border-radius:10px;font-weight:900">現金儲值 '+a+' 水豚台幣</button>';}).join("")
   +'<button data-seven-buy="1" style="display:block;width:100%;padding:12px;margin:6px 0;border-radius:10px;font-weight:900;background:#16a34a;color:#fff">買御飯糰＋飲料 85 水豚台幣</button>'
   +'<p style="font-size:12px;text-align:left">門市也有 ATM、取貨/寄件服務（概念）。門市位置為近似重建，位置為近似重建。</p>';
  panel.classList.add("show");
  var ap=list.querySelector("[data-apply-capycash]");
  if(ap)ap.onclick=function(){phApplyAccount("capycash","C-ELEVEN 商店");openSevenPanel();};
  list.querySelectorAll("[data-topup]").forEach(function(b){b.onclick=function(){
    if(!phState.accounts.capycash){showToast("Capycash 尚未開通，先在 C-ELEVEN 申請");return;}
    var a=+b.getAttribute("data-topup");
    if(wallet.coins<a){showToast(phState.accounts.bank
      ?"現金不足，先去 ATM 從銀行領錢"
      :"現金不足：先去工作賺現金，或申請帳號開戶領普發一萬",6200);return;}
    wallet.coins-=a;phState.capycash+=a;renderWallet();
    phTxn("topup","C-ELEVEN Capycash 儲值",a,"現金");
    showToast("✅ Capycash 已儲值 "+a+"，餘額 "+phState.capycash+" 水豚台幣");
    openSevenPanel();};});
  var buy=list.querySelector("[data-seven-buy]");
  if(buy)buy.onclick=function(){panel.classList.remove("show");
    phPay({title:"C-ELEVEN 御飯糰＋飲料",total:85,
     items:[{name:"御飯糰＋飲料",price:85,count:1}],
     onPaid:function(){addItem("御飯糰","food",1);player.satiety=Math.min(100,player.satiety+15);renderWallet();}});};
}
var _enterPlaceOrig=enterPlace;
enterPlace=function(id,spawn){
  _enterPlaceOrig(id,spawn);
  if((id==="changhua-city"||id==="huatan-township")&&placeState){
    var sx=id==="changhua-city"?-30:26,sz=id==="changhua-city"?96:70;
    pBox(16,4.4,10,0xf3f4f6,sx,2.2,sz);
    pBox(16.4,0.6,10.4,0x16a34a,sx,4.7,sz);
    pSign("C-ELEVEN",10,1.6,sx,3.6,sz+5.2,0,"#ffffff","#166534","Capycash 儲值 · ATM · 取貨寄件");
    pCol(sx,sz,8,5);
    pAct(sx,sz+8,"C-ELEVEN 櫃台","Capycash 現金儲值 / 購物",openSevenPanel,6);
  }
};


/* ===== Parody convenience stores (original names/design) ===== */
var PARODY_STORES=[
 ["水豚家 CapyFamily-Mart",0x2563eb,"鮮食 · 咖啡 · ATM · 取貨寄件"],
 ["CapyLife 水豚生活",0xdb2777,"鮮食 · ATM · 取貨寄件"],
 ["CapyOK 水豚OK",0xea580c,"日用品 · ATM · 取貨寄件"],
 ["水豚廉社 CapySimple-Mart",0x65a30d,"平價日用品 · 食品"],
 ["水豚聯 CapyUnion-Mart",0x0891b2,"生鮮超市 · 日用品"],
 ["水豚氏 CapyCare",0x7c3aed,"藥妝 · 保養"],
 ["水豚美 CapyBeauty",0xc026d3,"藥妝 · 美妝"]];
function openParodyStore(name){
  var panel=document.getElementById("travelPanel"),list=document.getElementById("travelList");
  panel.querySelector("h2").textContent=name;
  list.innerHTML='<p style="text-align:left">原創水豚便利商店（戲仿名稱，非真實品牌）。可買商品、ATM、取貨/寄件；<b>不能儲值 Capycash</b>（只有 C-ELEVEN 可以）。門市位置為近似重建。</p>'
   +[["御飯糰",39],["水豚咖啡",45],["鮮食便當",79],["瓶裝水",20]].map(function(it){
     return '<button data-store-buy="'+it[0]+'|'+it[1]+'" style="display:block;width:100%;padding:11px;margin:6px 0;border-radius:10px;font-weight:900;text-align:left">'+it[0]+' · '+it[1]+' 水豚台幣</button>';}).join("");
  panel.classList.add("show");
  list.querySelectorAll("[data-store-buy]").forEach(function(b){b.onclick=function(){
    var parts=b.getAttribute("data-store-buy").split("|");
    panel.classList.remove("show");
    phPay({title:name+" "+parts[0],total:+parts[1],
     items:[{name:parts[0],price:+parts[1],count:1}],
     onPaid:function(){addItem(parts[0],"food",1);player.satiety=Math.min(100,player.satiety+12);renderWallet();}});};});
}
var lastPostName="郵局",lastPostAddr="";
var lastBankName="星展銀行市府分行",lastBankAddr="台北市信義區松智路1號1樓";
function openBankPanel(name,addr){
  if(name)lastBankName=name;if(addr)lastBankAddr=addr;
  var panel=document.getElementById("travelPanel"),list=document.getElementById("travelList");
  var btn='style="display:block;width:100%;padding:12px;margin:6px 0;border-radius:10px;font-weight:900"';
  panel.querySelector("h2").textContent=lastBankName+" · 櫃檯";
  list.innerHTML='<p style="text-align:left">🏦 '+lastBankName+'（'+lastBankAddr+'）<br>'+
    '櫃檯服務時間平日 09:00–15:30（遊戲內可辦理）。開戶、信用卡、貸款在分行櫃檯辦理；'+
    'ATM只能查餘額、領錢、存款、轉帳，不能申請帳號。也可以用手機錢包申請數位帳戶。</p>'+
    '<p style="text-align:left">🏦 銀行帳號：'+(phState.accounts.bank
      ?("•••• 2310，<b>"+phState.bank+"</b> 水豚台幣")
      :"<b>尚未開戶</b>（預設沒有）")+
    '<br>📮 郵局帳號：'+(phState.accounts.post
      ?("•••• 3708，<b>"+phState.post+"</b> 水豚台幣")
      :"<b>尚未開戶</b>（去彰化／花壇郵局櫃檯或手機數位帳戶申請）")+'</p>'
    +(phState.accounts.bank?""
      :'<button data-bank-apply="bank" '+btn+'>在分行櫃檯申請銀行帳號開戶</button>')
    +(phGrantClaimed()
      ?'<p>✅ 普發一萬已領取（每人只領一次）。</p>'
      :'<p>普發一萬：開戶後用手機錢包領取存入帳號，或去彰化／花壇郵局普發櫃檯領，只領一次。</p>')
    +(phState.accounts.bank
      ?((phState.accounts.card?"":'<button data-bank-apply="card" '+btn+'>在分行櫃檯申請信用卡</button>')
        +(phState.accounts.capypay?"":'<button data-bank-apply="capypay" '+btn+'>申請 Capy Pay 綁定</button>')
        +(phState.accounts.twqr?"":'<button data-bank-apply="twqr" '+btn+'>申請 TWQR 電子支付綁定</button>'))
      :'<p>信用卡與電子支付預設都沒有，開戶後才能申請。</p>')
    +(phState.accounts.bank
      ?'<p>貸款借錢（信用分數 '+phState.creditScore+'，撥款到銀行帳號）：</p>'
        +'<button data-bank-loan="credit|50000|12" '+btn+'>信貸 5萬/12期 年利率8.88%</button>'
        +'<button data-bank-loan="car|300000|36" '+btn+'>車貸 30萬/36期 年利率4.5%（需有車）</button>'
        +'<button data-bank-loan="house|1000000|240" '+btn+'>房貸 100萬/240期 年利率2.2%（需有房）</button>'
      :'<p>貸款借錢：先在分行櫃檯開戶，再申請信貸/車貸/房貸。</p>')
    +'<p style="font-size:12px">Capycash 去 C-ELEVEN 商店申請；郵局帳號去郵局櫃檯開戶。分行位置為近似重建，名稱地址依公開資料。</p>';
  panel.classList.add("show");
  list.querySelectorAll("[data-bank-apply]").forEach(function(b){
    b.onclick=function(){phApplyAccount(b.getAttribute("data-bank-apply"),lastBankName+"櫃檯");
      openBankPanel();};});
  list.querySelectorAll("[data-bank-loan]").forEach(function(b){
    b.onclick=function(){
      var lp=b.getAttribute("data-bank-loan").split("|");
      if(phApplyLoan(lp[0],parseInt(lp[1],10),parseInt(lp[2],10),"bank",lastBankName+"櫃檯"))
        openBankPanel();};});
}
function openPostPanel(name,addr){
  if(name)lastPostName=name;if(addr)lastPostAddr=addr;
  var panel=document.getElementById("travelPanel"),list=document.getElementById("travelList");
  var btn='style="display:block;width:100%;padding:12px;margin:6px 0;border-radius:10px;font-weight:900"';
  panel.querySelector("h2").textContent=lastPostName+" · 櫃檯開戶／普發櫃檯／電子支付";
  list.innerHTML='<p style="text-align:left">📮 '+lastPostName+(lastPostAddr?("（"+lastPostAddr+"）"):"")+
    '<br>櫃檯開戶、普發櫃檯領取、電子支付與貸款都在這裡辦理；ATM不能開戶。位置為近似重建，名稱地址依公開資料。</p>'+
    '<p style="text-align:left">📮 郵局帳號：'+(phState.accounts.post
      ?("•••• 3708，<b>"+phState.post+"</b> 水豚台幣")
      :"<b>尚未開戶</b>（預設沒有）")+
    '<br>🏦 銀行帳號：'+(phState.accounts.bank
      ?("•••• 2310，<b>"+phState.bank+"</b> 水豚台幣")
      :"<b>尚未開戶</b>（去星展銀行市府分行櫃檯或用手機數位帳戶申請）")+'</p>'
    +(phState.accounts.post?""
      :'<button data-post-apply="post" '+btn+'>在郵局櫃檯申請郵局帳號開戶</button>')
    +(phGrantClaimed()
      ?'<p>✅ 普發一萬已領取（每人只領一次）。</p>'
      :(phState.accounts.post
        ?'<button data-post-claim="1" '+btn+' style="display:block;width:100%;padding:12px;margin:6px 0;border-radius:10px;font-weight:900;background:#166534;color:#fff">普發櫃檯領取普發一萬 · 存入郵局帳號</button>'
        :'<p>普發一萬：先申請開戶，再到普發櫃檯領取 10,000 存入帳號，或用手機錢包領。</p>'))
    +((phState.accounts.bank||phState.accounts.post)
      ?((phState.accounts.capypay?"":'<button data-post-apply="capypay" '+btn+'>申請 Capy Pay 綁定</button>')
        +(phState.accounts.twqr?"":'<button data-post-apply="twqr" '+btn+'>申請 TWQR 電子支付綁定</button>')
        +(phState.accounts.capypay&&phState.accounts.twqr?'<p>Capy Pay 與 TWQR 都已開通。</p>':""))
      :'<p>電子支付預設都沒有，開戶後才能在這裡申請綁定。</p>')
    +(phState.accounts.post
      ?'<p>貸款借錢（信用分數 '+phState.creditScore+'，撥款到郵局帳號）：</p>'
        +'<button data-post-loan="credit|50000|12" '+btn+'>信貸 5萬/12期 年利率8.88%</button>'
        +'<button data-post-loan="car|300000|36" '+btn+'>車貸 30萬/36期 年利率4.5%（需有車）</button>'
        +'<button data-post-loan="house|1000000|240" '+btn+'>房貸 100萬/240期 年利率2.2%（需有房）</button>'
      :'<p>貸款借錢：先申請郵局帳號開戶，再申請信貸/車貸/房貸。</p>')
    +'<p style="font-size:12px">信用卡去銀行分行櫃檯或手機申請；Capycash 去 C-ELEVEN 商店申請。</p>';
  panel.classList.add("show");
  list.querySelectorAll("[data-post-apply]").forEach(function(b){
    b.onclick=function(){phApplyAccount(b.getAttribute("data-post-apply"),lastPostName+"櫃檯");
      openPostPanel();};});
  list.querySelectorAll("[data-post-loan]").forEach(function(b){
    b.onclick=function(){
      var lp=b.getAttribute("data-post-loan").split("|");
      if(phApplyLoan(lp[0],parseInt(lp[1],10),parseInt(lp[2],10),"post",lastPostName+"櫃檯"))
        openPostPanel();};});
  var claim=list.querySelector("[data-post-claim]");
  if(claim)claim.onclick=function(){
    if(phClaimGrant("post",lastPostName+"普發櫃檯"))openPostPanel();};
}

/* Walk-up counter building for a real bank branch / post office:
   facade + sign with real name/address, glass front, counter desk and
   queue poles in front; interact at the counter to open accounts. */
function pCounterBuilding(x,z,name,addr,color,sub,fn){
  /* Enterable: doorway gap in the glass front, counter desk inside;
     the interact point is at the indoor counter. */
  pBox(16,0.25,10,0xe8e2d4,x,0.12,z);
  pWall(16,5.2,0.4,"tile",x,2.6,z-5);pCol(x,z-5,8,0.35);
  pWall(0.4,5.2,10,"tile",x-8,2.6,z);pCol(x-8,z,0.35,5);
  pWall(0.4,5.2,10,"tile",x+8,2.6,z);pCol(x+8,z,0.35,5);
  pWall(6,3.4,0.3,"glass",x-5,1.7,z+5);pCol(x-5,z+5,3,0.35);
  pWall(6,3.4,0.3,"glass",x+5,1.7,z+5);pCol(x+5,z+5,3,0.35);
  [-7.6,-2.2,2.2,7.6].forEach(function(dx){
    pWall(0.5,4.1,0.5,"cement",x+dx,2.05,z+5.6);pCol(x+dx,z+5.6,0.32,0.32);});
  pAcUnit(x-6.5,4.5,z-4.6,0);pAcUnit(x+6.5,4.5,z-4.6,0);
  pBox(0.18,5.2,0.18,0x9aa2aa,x+7.7,2.6,z-4.7);           /* drain pipe */
  pBox(1.1,1.5,0.25,0x8a929a,x-7.4,1.1,z+4.6);            /* meter box */
  pBox(16.6,0.7,10.6,color,x,5.55,z);
  pBox(16.6,0.35,3.2,color,x,4.1,z+6.2);
  pSign(name,13,1.9,x,4.85,z+5.35,0,"#ffffff","#123a6d",addr);
  pSign(sub,12,1.2,x,3.35,z+5.3,0,"#123a6d","#ffffff");
  pBox(11,1.12,1.3,0x8a6a4a,x,0.56,z-2.8);pCol(x,z-2.8,5.5,0.85);
  pBox(11.4,0.12,1.6,0xf3ead8,x,1.18,z-2.8);
  pSign("櫃檯",7,1.2,x,3.1,z-4.6,0,"#123a6d","#ffffff","開戶 · 普發 · 貸款");
  [-4.5,4.5].forEach(function(dx){pCyl(0.09,0.09,0.95,0xb9c4c9,x+dx,0.48,z+1.2);});
  pBox(9,0.08,0.08,0xc1272d,x,0.9,z+1.2);
  pAct(x,z-0.4,name+"櫃檯","在櫃檯開戶／普發／貸款／申請",fn,5.5);
}
var _enterPlaceOrig2=enterPlace;
enterPlace=function(id,spawn){
  _enterPlaceOrig2(id,spawn);
  if(id==="taipei-main-station"&&placeState){
    /* 臺北火車站郵局 is inside the station (北平西路3號);
       中國信託站前分行 faces the station on 忠孝西路一段4號. */
    pCounterBuilding(-34,30,"臺北火車站郵局","北平西路3號（站內）",0x1d7a4f,
      "郵局櫃檯開戶 · 普發櫃檯 · 電子支付",
      function(){openPostPanel("臺北火車站郵局","台北市中正區北平西路3號（台北火車站內）");});
    pCounterBuilding(52,62,"中國信託站前分行","忠孝西路一段4號",0x1d4e89,
      "分行櫃檯開戶 · 信用卡 · 貸款",
      function(){openBankPanel("中國信託站前分行","台北市中正區忠孝西路一段4號");});
  }
  if((id==="changhua-city"||id==="huatan-township")&&placeState){
    PARODY_STORES.forEach(function(st,i){
      var sx=(id==="changhua-city"?-120:60)+i*34,sz=id==="changhua-city"?150:-90;
      pBox(14,4.2,9,0xf8fafc,sx,2.1,sz);
      pBox(14.4,0.6,9.4,st[1],sx,4.5,sz);
      pSign(st[0],9,1.5,sx,3.5,sz+4.7,0,"#ffffff","#1f2937",st[2]);
      pCol(sx,sz,7,4.5);
      (function(name){pAct(sx,sz+7,name,"進店購物",function(){openParodyStore(name);},6);})(st[0]);
    });
    /* Real bank branch + post office counters (public name/address;
       building position is an approximate reconstruction). Opening,
       普發櫃檯 claim, e-pay and loans happen at these counters --
       never at an ATM. Nothing is pre-opened. */
    if(id==="changhua-city"){
      pBusShelter(-28,74,0,"彰化火車站公車站");
      pCounterBuilding(-86,96,"彰化中央路郵局","彰化市中央路270號",0x1d7a4f,
        "郵局櫃檯開戶 · 普發櫃檯 · 電子支付",
        function(){openPostPanel("彰化中央路郵局","彰化縣彰化市中央路270號");});
      pCounterBuilding(-56,96,"彰化銀行彰化分行","彰化市和平路57號",0x1d4e89,
        "分行櫃檯開戶 · 信用卡 · 貸款",
        function(){openBankPanel("彰化銀行彰化分行","彰化縣彰化市和平路57號");});
    }else{
      pBusShelter(20,58,0,"花壇公車站");
      pCounterBuilding(96,-40,"花壇郵局","花壇鄉中正路316號",0x1d7a4f,
        "郵局櫃檯開戶 · 普發櫃檯 · 電子支付",
        function(){openPostPanel("花壇郵局","彰化縣花壇鄉中正路316號");});
      pCounterBuilding(62,-40,"彰化六信花壇分社","花壇鄉花壇街332號",0x7a3b2e,
        "櫃檯開戶 · 信用卡 · 貸款",
        function(){openBankPanel("彰化六信花壇分社","彰化縣花壇鄉花壇街332號");});
    }
  }
};


/* ===== Capy Chat actions + TWQR stands (paper/acrylic/electronic) ===== */
document.getElementById("phoneBody").addEventListener("click",function(e){
  var b=e.target.closest("[data-chat]");if(!b)return;
  var act=b.getAttribute("data-chat");
  if(act==="loc"){showToast("📍 已在 Capy Chat 傳送位置："+((placeDef(player.placeId||"taipei101")||{}).name||"台北101"));}
  else if(act==="pay"){
    if(!phState.accounts.capypay){showToast("Capy Pay 尚未開通：開戶後用手機或去分行／郵局櫃檯申請綁定",5600);return;}
    if(phState.bank<100){showToast("銀行餘額不足，無法 Capy Pay 轉帳");return;}
    phState.bank-=100;phTxn("transfer","Capy Pay 轉帳給水豚好友",-100,"Capy Pay");
    showToast("✅ Capy Pay 已轉帳 100 水豚台幣");renderPhone();}
  else if(act==="req"){showToast("🧾 Capy Pay 收款碼已傳到 Capy Chat，好友掃碼後入帳銀行");}
});
function twqrStand(x,z,shop,kind){
  pBox(0.7,1.1,0.08,0xffffff,x,0.85,z);
  pBox(0.5,0.08,0.4,0x374151,x,0.28,z);
  pSign("TWQR",0.62,0.62,x,0.95,z+0.06,0,"#ffffff","#111827",kind);
  pAct(x,z+1.6,shop+" TWQR "+kind,"手機掃碼付款",function(){
    phPay({title:shop+"（TWQR "+kind+"）",total:60,methods:["twqr","capycash","mobile"],
     twqrKind:kind==="電子版"?"電子版 POS 螢幕 · 金額自動帶入":kind+" · 請確認金額",
     items:[{name:"店內商品",price:60,count:1}],
     onPaid:function(){addItem("店內商品","food",1);showToast("✅ TWQR 付款完成，電子收據已存入錢包");}});
  },5);
}
var _enterPlaceOrig3=enterPlace;
enterPlace=function(id,spawn){
  _enterPlaceOrig3(id,spawn);
  if((id==="changhua-city"||id==="huatan-township")&&placeState){
    var bx=id==="changhua-city"?-30:26,bz=id==="changhua-city"?96:70;
    twqrStand(bx+6,bz+7,"C-ELEVEN","壓克力立牌");
    twqrStand(bx-6,bz+7,"C-ELEVEN","紙本貼紙");
    twqrStand(bx,bz+7.5,"C-ELEVEN","電子版");
  }
};


/* ===== Unfinished-area boundaries: fences + 尚未完成，敬請期待 ===== */
var _enterPlaceOrig4=enterPlace;
enterPlace=function(id,spawn){
  _enterPlaceOrig4(id,spawn);
  /* enterPlace builds after a fade; add fences once the new place
     exists. Real fence (posts/rails/mesh/striped blocks) + sign,
     never a solid orange plane that looks like a void. */
  setTimeout(function(){
    if(!placeState||placeState.id!==id||!placeState.bounds)return;
    if(placeState._fenced)return;placeState._fenced=true;
    var b=placeState.bounds;
    var edges=[[0,b.z1+5,0],[0,b.z2-5,Math.PI],
      [b.x1+5,0,Math.PI/2],[b.x2-5,0,-Math.PI/2]];
    edges.forEach(function(e){
      if(Math.abs(e[0])>400||Math.abs(e[1])>400)return;
      pFence(e[0],e[1],e[2],30);
      pSign("尚未完成，敬請期待",12,1.8,e[0],2.6,e[1],e[2],
        "#111827","#fbbf24","此區域施工中 · 請勿進入");
    });
  },560);
};
var _boundToastAt=0;
setInterval(function(){
  if(player.mode==="place"&&placeState&&placeState.bounds){
    var b=placeState.bounds;
    if(player.x<b.x1+7||player.x>b.x2-7||player.z<b.z1+7||player.z>b.z2-7){
      if(Date.now()-_boundToastAt>8000){_boundToastAt=Date.now();
        showToast("🚧 尚未完成，敬請期待（前方區域施工中，已在邊界攔下）");}
    }
  }
},600);


/* ===== Real time + real weather (Open-Meteo public API) ===== */
var WX_COORDS={"taipei101":[25.033,121.565,"台北市信義區"],"taipei-main-station":[25.047,121.517,"台北市中正區"],
 "thsr-taichung-station":[24.111,120.615,"台中市烏日區"],"thsr-changhua-station":[23.874,120.575,"彰化縣田中鎮"],
 "changhua-station":[24.081,120.538,"彰化市"],"changhua-city":[24.081,120.538,"彰化市"],
 "huatan-station":[24.029,120.571,"彰化縣花壇鄉"],"huatan-township":[24.029,120.571,"彰化縣花壇鄉"]};
TC_MRT_STATIONS.forEach(function(st){
  if(!WX_COORDS[st.id])WX_COORDS[st.id]=[24.147,120.674,"台中市"];});
function wxText(code){
  if(code===0)return "晴天";if(code<=2)return "晴時多雲";if(code===3)return "陰天";
  if(code===45||code===48)return "霧";if(code>=51&&code<=57)return "毛毛雨";
  if(code>=61&&code<=67)return "雨天";if(code>=80&&code<=82)return "陣雨";
  if(code>=95)return "雷雨";return "多雲";}
function loadWeather(){
  var card=document.getElementById("wxCard");if(!card)return;
  var c=WX_COORDS[player.placeId||"taipei101"]||WX_COORDS.taipei101;
  var url="https://api.open-meteo.com/v1/forecast?latitude="+c[0]+"&longitude="+c[1]+
    "&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m"+
    "&hourly=precipitation_probability&daily=sunrise,sunset,uv_index_max&timezone=Asia%2FTaipei&forecast_days=1";
  fetch(url).then(function(r){return r.json();}).then(function(d){
    if(!d||d.error||!d.current)throw new Error("weather unavailable");
    var cur=d.current||{},daily=d.daily||{};
    var now=new Date(new Date().toLocaleString("en-US",{timeZone:"Asia/Taipei"}));
    var rainP=(d.hourly&&d.hourly.precipitation_probability)?d.hourly.precipitation_probability[now.getHours()]:"—";
    card.innerHTML="<h3>"+c[2]+" · "+wxText(cur.weather_code)+"</h3><p>"+
      "現實時間："+now.toLocaleString("zh-TW")+"（Asia/Taipei）<br>"+
      "溫度 "+cur.temperature_2m+"°C · 體感 "+cur.apparent_temperature+"°C · 濕度 "+cur.relative_humidity_2m+"%<br>"+
      "降雨機率 "+rainP+"% · 雨量 "+cur.precipitation+" mm · 風速 "+cur.wind_speed_10m+" km/h<br>"+
      "紫外線指數（今日最高）"+((daily.uv_index_max||[])[0]??"—")+"<br>"+
      "日出 "+String((daily.sunrise||[])[0]||"").slice(11,16)+" · 日落 "+String((daily.sunset||[])[0]||"").slice(11,16)+"<br>"+
      "資料來源：Open-Meteo 公開氣象 · 更新時間 "+String(cur.time||"").replace("T"," ")+"</p>";
    if(scene.fog)scene.fog.density=(cur.weather_code>=51)?0.005:(cur.weather_code===45||cur.weather_code===48)?0.007:0.0016;
  }).catch(function(){
    card.innerHTML="<h3>天氣資料暫時無法更新</h3><p>公開氣象來源連線失敗，稍後再試；不會顯示捏造的即時天氣。</p>";
  });
}
/* HUD real clock chip */
(function(){
  var el=document.createElement("div");el.id="realClock";
  el.style.cssText="position:absolute;right:10px;top:calc(var(--hud-t,0px) + 64px);z-index:30;background:rgba(17,24,39,.75);color:#fff;border-radius:999px;padding:4px 10px;font-size:12px;font-weight:700;pointer-events:none";
  document.getElementById("stage").appendChild(el);
  function tick(){
    var now=new Date(new Date().toLocaleString("en-US",{timeZone:"Asia/Taipei"}));
    var days=["日","一","二","三","四","五","六"];
    el.textContent=(now.getMonth()+1)+"/"+now.getDate()+"（"+days[now.getDay()]+"） "+
      String(now.getHours()).padStart(2,"0")+":"+String(now.getMinutes()).padStart(2,"0")+" 現實時間";
  }
  tick();setInterval(tick,30000);
})();


/* ================= consolidated menu + live DOM translation =================
   Screen keeps only: joystick, jump/run, interact prompt, hotbar,
   phone button and this menu. Every other pill (quests, places,
   landscape, contribute, account, admin, multiplayer, vehicles,
   tutorial, quality, sound, fireworks...) lives inside the menu;
   the original buttons are moved, so their handlers stay intact. */
(function(){
  var stage=document.getElementById("stage");
  var topBtns=document.getElementById("topBtns");
  if(!stage||!topBtns)return;
  var menuBtn=document.createElement("button");
  menuBtn.className="pill";menuBtn.id="menuBtn";menuBtn.type="button";
  menuBtn.setAttribute("aria-haspopup","dialog");menuBtn.setAttribute("aria-expanded","false");
  menuBtn.textContent="選單";
  topBtns.appendChild(menuBtn);
  var panel=document.createElement("div");
  panel.id="menuPanel";panel.setAttribute("role","dialog");panel.setAttribute("aria-label","功能選單");
  panel.innerHTML=
    '<div class="menuHead"><b>功能選單</b>'+
    '<button type="button" id="menuClose" aria-label="關閉">✕ 關閉</button></div>'+
    '<p class="menuSub">所有功能都收在這裡，畫面只留搖桿、跳／快跑、互動、手機與選單。</p>'+
    '<div class="menuLangLabel">語言</div><div id="menuLangs"></div>'+
    '<div id="menuGrid"></div>';
  stage.appendChild(panel);
  var grid=panel.querySelector("#menuGrid");
  var langsBox=panel.querySelector("#menuLangs");
  LANGS.forEach(function(l){
    var b=document.createElement("button");
    b.type="button";b.className="menuLang";b.textContent=l[1];b.dataset.lang=l[0];
    b.setAttribute("aria-label","語言 "+l[1]);
    b.addEventListener("click",function(){setLang(l[0]);});
    langsBox.appendChild(b);
  });
  var REACT_PILLS={accountBtn:1,adminBtn:1,mpBtn:1};
  function collectPills(){
    Array.prototype.slice.call(document.querySelectorAll("#topbar .pill")).forEach(function(b){
      if(b.id==="phoneBtn"||b.id==="menuBtn")return;
      if(REACT_PILLS[b.id]){
        /* React-owned: keep node in place (hidden), proxy it in menu */
        if(b.dataset.proxied)return;
        b.dataset.proxied="1";b.style.display="none";
        var proxy=document.createElement("button");
        proxy.type="button";proxy.className="pill menuItem";
        proxy.id=b.id+"Proxy";
        proxy.textContent=b.textContent;
        proxy.addEventListener("click",function(){b.click();});
        grid.appendChild(proxy);
        new MutationObserver(function(){
          if(!document.body.contains(b)){proxy.style.display="none";return;}
          proxy.style.display="";proxy.textContent=b.textContent;
          if(curLang!=="zh-TW")translateDom(panel);
        }).observe(b,{childList:true,subtree:true,characterData:true});
        return;
      }
      b.classList.add("menuItem");grid.appendChild(b);
    });
    var fw=document.getElementById("fireworksBtn");
    if(fw&&fw.parentNode!==grid){fw.classList.add("menuItem");grid.appendChild(fw);}
  }
  collectPills();
  [["設定",function(){startPlay();if(window.__ph)window.__ph.openPhone("settings");}],
   ["家鄉：花壇",function(){if(window.__placeBridge)window.__placeBridge.enter("huatan-township","station");}],
   ["回到大廳（防卡住）",function(){if(window.__placeBridge)window.__placeBridge.rescue();}],
   [(window.__qualityBridge?window.__qualityBridge.resCapLabel():"解析度上限：自動"),
    function(){if(window.__qualityBridge)window.__qualityBridge.cycleResCap();}]
  ].forEach(function(def){
    var b=document.createElement("button");
    b.type="button";b.className="pill menuItem";b.textContent=def[0];
    b.addEventListener("click",def[1]);grid.appendChild(b);
  });
  new MutationObserver(collectPills).observe(document.getElementById("topbar"),{childList:true,subtree:true});
  function setMenu(open){
    panel.classList.toggle("show",open);
    menuBtn.setAttribute("aria-expanded",open?"true":"false");
    if(open)translateDom(stage);
  }
  menuBtn.addEventListener("click",function(){
    setMenu(!panel.classList.contains("show"));
  });
  panel.querySelector("#menuClose").addEventListener("click",function(){setMenu(false);});
  grid.addEventListener("click",function(e){
    if(e.target.closest("button"))setMenu(false);
  });
  /* --- live translation of rendered DOM (HUD/phone/quests/jobs/pay/
         account/admin/contribute). Originals kept in WeakMap so
         switching back to 繁體中文 restores exact text. --- */
  var origText=new WeakMap(),translating=false;
  function translateNode(node){
    if(node.nodeType===3){
      var raw=node.nodeValue;
      if(!raw||!raw.trim())return;
      if(!origText.has(node))origText.set(node,raw);
      var src=origText.get(node);
      var out=curLang==="zh-TW"?src:tr(src);
      if(node.nodeValue!==out)node.nodeValue=out;
      return;
    }
    if(node.nodeType!==1)return;
    var tag=node.tagName;
    if(tag==="SCRIPT"||tag==="STYLE"||tag==="CANVAS")return;
    ["placeholder","aria-label","title"].forEach(function(attr){
      var v=node.getAttribute&&node.getAttribute(attr);
      if(!v)return;
      var key="data-i18n-"+attr;
      if(!node.hasAttribute(key))node.setAttribute(key,v);
      var src=node.getAttribute(key);
      node.setAttribute(attr,curLang==="zh-TW"?src:tr(src));
    });
    Array.prototype.slice.call(node.childNodes).forEach(translateNode);
  }
  function translateDom(root){
    if(translating)return;translating=true;
    try{translateNode(root);}finally{translating=false;}
    langsBox.querySelectorAll(".menuLang").forEach(function(b){
      b.classList.toggle("on",b.dataset.lang===curLang);
    });
  }
  var pending=false;
  new MutationObserver(function(){
    if(translating||pending||curLang==="zh-TW")return;
    pending=true;
    requestAnimationFrame(function(){pending=false;translateDom(stage);});
  }).observe(stage,{childList:true,subtree:true,characterData:true});
  function setLang(l){
    curLang=l;
    try{localStorage.setItem("taipei101-lang",l);}catch(e){}
    try{if(typeof phState!=="undefined"){phState.lang=l;phSave();}}catch(e){}
    document.documentElement.lang=l;
    translateDom(stage);
    showToast("語言 · "+(LANGS.filter(function(x){return x[0]===l;})[0]||[])[1]);
  }
  window.__setGameLang=setLang;
  document.documentElement.lang=curLang;
  if(curLang!=="zh-TW")translateDom(stage);
})();


/* security rooms: guards wait here until the alarm sends them out */
(function(){
  try{
    [[62,-40,0,"保安室"],[-52,136,-12,"保安室"]].forEach(function(cfg){
      var g=new THREE.Group();g.position.set(cfg[0],cfg[2],cfg[1]);scene.add(g);
      var wall=new THREE.MeshStandardMaterial({color:0x2b3a44,roughness:0.8});
      box(7,3.4,0.4,wall,0,1.7,-2.6,g,false);
      box(0.4,3.4,5.6,wall,-3.5,1.7,0,g,false);
      box(0.4,3.4,5.6,wall,3.5,1.7,0,g,false);
      box(7.4,0.35,6,wall,0,3.55,0,g,false);
      var glass=new THREE.MeshStandardMaterial({color:0x9fd4e8,roughness:0.15,
        metalness:0.3,transparent:true,opacity:0.55});
      box(6.6,2.2,0.15,glass,0,1.9,2.6,g,false);
      var sign=signPlane(tr("保安室"),4.6,1.3,"#10222c","#ffd98a","SECURITY");
      sign.position.set(0,4.4,2.7);g.add(sign);
    });
  }catch(e){}
})();
/* ================= cartoon robbery: NPCs / registers / players =================
   Rob cash or items from human NPCs, shop registers, or other players
   (multiplayer). Always cartoon: victim is startled, flees or calls
   for help, the alarm sounds, security chases first, then the Taiwan
   police car arrives and only police ticket/settle. Caught = loot and
   cash returned + fine; escape = keep it. Cooldowns + per-target
   protection prevent infinite farming. Amounts in Capy TWD ~ TWD. */
(function(){
  var stage=document.getElementById("stage");
  if(!stage)return;
  var btn=document.createElement("button");
  btn.id="robBtn";btn.type="button";btn.style.display="none";
  btn.setAttribute("aria-label","搶錢或物品（卡通玩法）");
  stage.appendChild(btn);
  var globalCdUntil=0,target=null;
  var registerCd={},peerCd={};
  function nearTarget(){
    if(!started||robbery||Date.now()<globalCdUntil)return null;
    var best=null,bd=3.2;
    if(typeof crowdPool!=="undefined")crowdPool.forEach(function(a){
      if(a.state==="off"||!a.p.g.visible)return;
      if(a.robbedUntil&&Date.now()<a.robbedUntil)return;
      var d=Math.hypot(a.x-player.x,a.z-player.z);
      if(d<bd){bd=d;best={kind:"npc",a:a,label:"搶路人的錢包"};}
    });
    if(typeof CHECKOUTS!=="undefined")CHECKOUTS.forEach(function(c){
      var key=c.area+"|"+c.label;
      if(registerCd[key]&&Date.now()<registerCd[key])return;
      var d=Math.hypot(c.x-player.x,c.z-player.z);
      if(d<3.6&&d<bd+0.4){bd=d;best={kind:"register",c:c,key:key,
        label:"搶"+c.label+"收銀機"};}
    });
    if(typeof mpPeers!=="undefined")Object.keys(mpPeers).forEach(function(id){
      var rec=mpPeers[id];
      if(!rec.p.g.visible)return;
      if(peerCd[id]&&Date.now()<peerCd[id])return;
      var d=Math.hypot(rec.p.g.position.x-player.x,rec.p.g.position.z-player.z);
      if(d<bd){bd=d;best={kind:"peer",id:id,rec:rec,label:"搶其他玩家的現金"};}
    });
    return best;
  }
  var surrender=document.createElement("button");
  surrender.id="surrenderBtn";surrender.type="button";
  surrender.style.display="none";
  surrender.textContent="🏳 "+tr("投降歸還");
  surrender.setAttribute("aria-label","投降歸還");
  stage.appendChild(surrender);
  surrender.addEventListener("click",function(){
    if(!robbery)return;
    var cash=robbery.cash||0;
    (robbery.items||[robbery.item]).forEach(function(it){
      removeItem(it.name,it.count||1);});
    if(cash)wallet.coins=Math.max(0,wallet.coins-cash);
    var fine=Math.round(Math.min(3000,100+cash*0.5)/2);
    stopRobbery();
    showToast("你投降了：贓款贓物全數歸還，警察罰單減半 "+fine+" 水豚台幣（卡通遊戲）",6000);
    if(window.__phPayFine)window.__phPayFine(fine,"投降歸還");
    updateWallet();
  });
  setInterval(function(){
    surrender.style.display=robbery?"block":"none";
    target=nearTarget();
    if(target){
      btn.textContent="💰 "+tr(target.label);
      btn.style.display="block";
    }else btn.style.display="none";
  },300);
  btn.addEventListener("click",function(){
    if(!target||robbery)return;
    var now=Date.now();
    globalCdUntil=now+30000; /* 30s between robberies */
    btn.style.display="none";
    if(target.kind==="npc"){
      var a=target.a;
      a.robbedUntil=now+180000; /* this person is protected for 3 min */
      var cash=100+Math.floor(Math.random()*16)*50; /* 100–850 */
      var item=Math.random()<0.4
        ?{name:Math.random()<0.5?"橘子":"購物袋",kind:"food",count:1}
        :{name:"錢包",kind:"misc",count:1};
      /* victim startles, flees and shouts for help */
      a.state="walk";a.queue=null;a.timer=0;
      var fx=a.x-player.x,fz=a.z-player.z,fd=Math.max(0.5,Math.hypot(fx,fz));
      a.tx=a.x+fx/fd*26;a.tz=a.z+fz/fd*26;a.speed=3.4;
      showToast("路人嚇了一跳，邊跑邊喊：「搶劫啊！快報警！」",4200);
      startRobbery(item,[item],cash);
      setChaseBanner("警鈴大作 · 保安追捕中");
      showToast("搶到 "+cash+" 水豚台幣與「"+item.name+"」！目擊者已報警，保安追來了——快跑！",5600);
    }else if(target.kind==="register"){
      registerCd[target.key]=now+180000;
      var rcash=800+Math.floor(Math.random()*23)*100; /* 800–3000 */
      var ritem={name:"收銀機現金袋",kind:"misc",count:1};
      showToast("店員按下警鈴：「搶劫！警察快來！」",4200);
      startRobbery(ritem,[ritem],rcash);
      setChaseBanner("警鈴大作 · 保安追捕中");
      showToast("搶到收銀機 "+rcash+" 水豚台幣！警鈴響了，保安追來了——快跑！",5600);
    }else{
      peerCd[target.id]=now+90000; /* 90s protection per player */
      var pcash=100+Math.floor(Math.random()*5)*50; /* 100–300, capped */
      var pitem={name:"玩家掉落的橘子",kind:"food",count:1};
      startRobbery(pitem,[pitem],pcash);
      setChaseBanner("警鈴大作 · 保安追捕中");
      showToast("搶到其他玩家 "+pcash+" 水豚台幣與掉落物品！對方已報警，保安追來了（90 秒內不能再搶同一人）",5600);
    }
    target=null;
    if(typeof phNotify==="function")
      phNotify("搶劫警報","警鈴響了，保安追捕中；被警察抓到要歸還贓款贓物並付罰單。","fine");
  });
})();


/* ================= homes: trespass law + buy a house + furniture ====
   Rules (user): private homes cannot be entered directly — doors are
   locked; forcing entry triggers owner/neighbour alarm, police
   arrival, trespass fine + compensation + court settlement, and the
   player is escorted out. Public shops/buildings/stations/school
   public areas and the player's own home / invited visits are fine.
   Listings use generic generated addresses only (never a real private
   home, never the player's home); unknown details stay 待貢獻.
   Prices in Capy TWD ~ TWD. Owned homes, mortgage, furniture and
   placement persist in the phone save + account progress. */
var HOUSE_LISTINGS=[
 {id:"huatan-townhouse",placeId:"huatan-township",x:-70,z:-20,
  name:"花壇市區透天",addr:"花壇鄉中正路128號（遊戲生成門牌）",type:"透天厝",
  ping:42,rooms:"4房2廳3衛",price:8800000,mgmt:0,tax:12000,color:0xe8dcc4},
 {id:"huatan-oldhouse",placeId:"huatan-township",x:-150,z:40,
  name:"花壇老屋翻新",addr:"花壇鄉花壇街66號（遊戲生成門牌）",type:"透天厝",
  ping:28,rooms:"3房2廳2衛",price:4600000,mgmt:0,tax:7200,color:0xdcc7a8},
 {id:"huatan-dongzhang",placeId:"huatan-township",x:210,z:-40,
  name:"東彰路大透天",addr:"花壇鄉東彰路210號（遊戲生成門牌）",type:"透天厝",
  ping:55,rooms:"5房2廳4衛",price:12800000,mgmt:0,tax:16800,color:0xe3d5c2},
 {id:"changhua-apartment",placeId:"changhua-city",x:-70,z:140,
  name:"彰化市區公寓",addr:"彰化市中正路二段88號（遊戲生成門牌）",type:"公寓",
  ping:32,rooms:"3房2廳2衛",price:6800000,mgmt:1800,tax:9600,color:0xd9e2e8},
 {id:"changhua-studio",placeId:"changhua-city",x:40,z:-70,
  name:"彰化小資套房",addr:"彰化市民生路45號（遊戲生成門牌）",type:"套房",
  ping:15,rooms:"1房1廳1衛",price:2980000,mgmt:900,tax:4800,color:0xe8e2d4},
 {id:"changhua-guashan",placeId:"changhua-city",x:200,z:-160,
  name:"卦山路景觀宅",addr:"彰化市卦山路120號（遊戲生成門牌）",type:"透天厝",
  ping:48,rooms:"4房2廳3衛",price:11600000,mgmt:0,tax:14400,color:0xd8cfbc}
];
var PRIVATE_HOUSES=[
 {id:"priv-ht1",placeId:"huatan-township",x:-46,z:-20,color:0xd8cfbc},
 {id:"priv-ht2",placeId:"huatan-township",x:-94,z:-20,color:0xc9b8a3},
 {id:"priv-ht3",placeId:"huatan-township",x:150,z:60,color:0xe3d5c2},
 {id:"priv-ch1",placeId:"changhua-city",x:-94,z:140,color:0xd9e2e8},
 {id:"priv-ch2",placeId:"changhua-city",x:-46,z:140,color:0xe8e2d4},
 {id:"priv-ch3",placeId:"changhua-city",x:80,z:-70,color:0xc9b8a3}
];
var FURN_DEFS={
 sofa:{name:"三人布沙發",price:25800,dims:"寬220×深95×高85cm",desc:"高密度泡棉座墊、實木腳"},
 armchair:{name:"單人扶手椅",price:8900,dims:"寬85×深90×高95cm",desc:"布面扶手椅"},
 table:{name:"實木餐桌椅組",price:16800,dims:"桌160×90×高74cm＋4椅",desc:"橡木桌面"},
 bed:{name:"雙人床組",price:32800,dims:"160×210cm＋床頭櫃",desc:"獨立筒床墊、棉質床包"},
 wardrobe:{name:"四門衣櫃",price:28900,dims:"寬180×深60×高210cm",desc:"緩衝鉸鏈、吊衣桿"},
 bookshelf:{name:"實木書櫃",price:12400,dims:"寬120×深32×高180cm",desc:"五層可調層板"},
 desk:{name:"書桌椅組",price:9800,dims:"桌140×70×高75cm",desc:"附抽屜與螢幕架"},
 lamp:{name:"立燈",price:3600,dims:"高160cm",desc:"布燈罩、三段調光"},
 fridge:{name:"雙門冰箱",price:34900,dims:"寬90×深70×高190cm",desc:"變頻、自動除霜"},
 tv:{name:"電視＋電視櫃",price:42900,dims:"55吋電視＋櫃180cm",desc:"4K顯示、木質電視櫃"},
 plant:{name:"室內盆栽",price:1280,dims:"高120cm",desc:"龜背芋造型盆栽"},
 rug:{name:"客廳地毯",price:5600,dims:"200×290cm",desc:"短毛絨地毯"},
 pc:{name:"桌上型電腦組",price:32900,dims:"27吋螢幕61×36cm＋主機20×45×42cm＋電腦桌120×60×75cm",
   desc:"含鍵盤滑鼠與椅子；可綁監視器、瀏覽器架網站、銀行與文件"},
 laptop:{name:"筆記型電腦",price:28900,dims:"14吋 32×22cm＋小桌",
   desc:"輕薄筆電；可綁監視器、瀏覽器架網站、銀行與文件"}
};
function fmtMoney(n){return Math.round(n).toLocaleString("en-US");}
function houseDef(id){
  for(var i=0;i<HOUSE_LISTINGS.length;i++)
    if(HOUSE_LISTINGS[i].id===id)return HOUSE_LISTINGS[i];
  return null;
}
function houseState(id){
  if(!phState.houses)phState.houses={};
  if(!phState.houses[id])phState.houses[id]={owned:false,loan:0,monthly:0,
    payments:0,placed:[],storage:[],guestsOpen:false,respawn:false};
  var h=phState.houses[id];
  if(!h.placed)h.placed=[];if(!h.storage)h.storage=[];
  return h;
}
function houseOwned(id){return !!(phState.houses&&phState.houses[id]&&
  phState.houses[id].owned);}
/* --- police / hired guard rules (user 2026-12-28) ---
   Police stay at the station （花壇分駐所 / 彰化分局） and only come
   out when called; after handling a case they walk away and leave.
   Nobody stands guard outside a bought home unless the player
   hires a private guard （保全） for that house. */
var GUARD_PRICE=48000,GUARD_DAYS=30;
function houseGuardActive(def){
  var h=phState.houses&&phState.houses[def.id];
  return !!(h&&h.owned&&h.guardUntil&&h.guardUntil>Date.now());
}
function npcLeave(entry,destX,destZ,removeAfterMs){
  if(!entry||entry.leaving)return;
  entry.leaving=true;entry.staff=false;entry.fixed=false;
  entry.mode="walk";entry.speed=2.3;entry.timer=999;
  entry.x1=entry.x2=destX;entry.z1=entry.z2=destZ;
  entry.tx=destX;entry.tz=destZ;
  var ps=placeState;
  setTimeout(function(){
    if(!ps)return;
    var i=ps.npcs.indexOf(entry);
    if(i>=0)ps.npcs.splice(i,1);
    if(entry.p&&entry.p.g&&entry.p.g.parent)
      entry.p.g.parent.remove(entry.p.g);
  },removeAfterMs||9000);
}
function makePoliceNpc(x,z,seed){
  var p=makeHuman({seed:seed,role:"police",shirt:0x16264a,
    pants:0x101c38,vest:0x1c3468,reflective:true,belt:true,radio:true,
    cap:0x101c38,label:"警察"});
  p.g.userData.human=true;
  p.g.position.set(x,0,z);p.g.rotation.y=-Math.PI/2; /* face +z */
  placeState.group.add(p.g);
  var entry={p:p,x1:x,z1:z,x2:x,z2:z,y:0,tx:x,tz:z,timer:9,speed:0,
    mode:"idle",staff:true};
  placeState.npcs.push(entry);
  return entry;
}
/* duty post in front of a police station: two officers + patrol car.
   This is the ONLY place police stand around; homes get none. */
function spawnPolicePost(x,z){
  makePoliceNpc(x-3.2,z,901);
  makePoliceNpc(x+3.2,z,914);
  var g=new THREE.Group();g.position.set(x+10.5,0,z+1.5);
  g.rotation.y=Math.PI/2;placeState.group.add(g);
  pBox(1.85,0.62,4.5,0xf4f6f8,0,0.58,0,0,g);
  pBox(1.7,0.55,2.3,0x22303c,0,1.12,-0.25,0,g);
  pBox(1.9,0.2,4.52,0x1d4e89,0,0.52,0,0,g);
  pBox(1.9,0.12,4.52,0xc1272d,0,0.38,0,0,g);
  pBox(1.2,0.18,0.5,0xc1272d,0,1.5,-0.25,0,g);
  pBox(1.2,0.18,0.5,0x2e6f8e,0,1.5,0.3,0,g);
  [[-0.85,1.45],[0.85,1.45],[-0.85,-1.45],[0.85,-1.45]].forEach(function(w){
    var wh=new THREE.Mesh(new THREE.CylinderGeometry(0.34,0.34,0.24,12),
      pM(0x14181c));
    wh.rotation.z=Math.PI/2;wh.position.set(w[0],0.34,w[1]);g.add(wh);});
  pSign("警察",2.6,0.8,0,0.62,2.28,0,"#f4f6f8","#16264a",null,g);
  pCol(x+10.5,z+1.5,2.4,1.2);
}
function spawnHouseGuard(def){
  if(!placeState||placeState.id!==def.placeId)return;
  var refs=placeState._houseRefs&&placeState._houseRefs[def.id];
  if(!refs||refs.guardNpc)return;
  var p=makeHuman({seed:733,role:"security",shirt:0x2b2f36,
    pants:0x23282e,vest:0x3a4148,reflective:true,belt:true,radio:true,
    cap:0x23282e,label:"保全"});
  p.g.userData.human=true;
  p.g.position.set(def.x-3.4,0,def.z+9.4);
  p.g.rotation.y=-Math.PI/2; /* face the street */
  placeState.group.add(p.g);
  var entry={p:p,x1:def.x-3.4,z1:def.z+9.4,x2:def.x-3.4,z2:def.z+9.4,
    y:0,tx:def.x-3.4,tz:def.z+9.4,timer:9,speed:0,mode:"idle",
    staff:true,houseGuard:def.id};
  placeState.npcs.push(entry);
  refs.guardNpc=entry;
}
function removeHouseGuard(def){
  var refs=placeState&&placeState._houseRefs&&
    placeState._houseRefs[def.id];
  if(refs&&refs.guardNpc){
    npcLeave(refs.guardNpc,def.x-16,def.z+16,9000);
    refs.guardNpc=null;
  }
}
/* tear down the 待售 strip the moment the house is bought */
function refreshHouseSign(def){
  var refs=placeState&&placeState._houseRefs&&
    placeState._houseRefs[def.id];
  if(!refs)return;
  var owned=houseOwned(def.id);
  if(refs.sign){
    refs.sign.material.map=signTex(owned?"已售出 · 我的家":"待售",
      owned?"#166534":"#b45309","#ffffff",def.name,6.5/1.1);
    refs.sign.material.needsUpdate=true;
  }
  if(refs.parkSign){
    refs.parkSign.material.map=signTex("我的停車位","#2e6f8e","#ffffff",
      owned?"自家停車免費":"買下後可停車",4.6/0.9);
    refs.parkSign.material.needsUpdate=true;
  }
  if(refs.interact)refs.interact.btn=owned?"回家 / 管理房子":"看屋 / 買房子";
}
function mortgageMonthly(principal){
  var r=0.021/12,n=240;
  return Math.round(principal*r/(1-Math.pow(1+r,-n)));
}
/* --- furniture models: real proportions/materials, not blocks --- */
function buildFurnitureMesh(itemId,x,z,rot){
  var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rot||0;
  placeState.group.add(g);
  function fb(w,h,d,c,fx,fy,fz,ry){return pBox(w,h,d,c,fx,fy,fz,ry||0,g);}
  function fc(rt,rb,h,c,fx,fy,fz){return pCyl(rt,rb,h,c,fx,fy,fz,g);}
  var wood=0x8a6a4a,woodD=0x6b4f35,fabric=0x3f7d7a,fabricL=0x5da39e;
  if(itemId==="sofa"||itemId==="armchair"){
    var W=itemId==="sofa"?2.2:0.95;
    fb(W,0.42,0.95,fabric,0,0.42,0);
    fb(W,0.72,0.24,fabric,0,0.92,-0.36);
    fb(0.26,0.62,0.95,fabric,-W/2+0.13,0.72,0);
    fb(0.26,0.62,0.95,fabric,W/2-0.13,0.72,0);
    var n=itemId==="sofa"?3:1;
    for(var i=0;i<n;i++){
      var cx=(i-(n-1)/2)*(W-0.52)/n;
      fb((W-0.56)/n,0.17,0.78,fabricL,cx,0.7,0.04);
      fb((W-0.56)/n,0.5,0.16,fabricL,cx,0.98,-0.24);
    }
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(p){
      fc(0.035,0.03,0.22,woodD,p[0]*(W/2-0.12),0.11,p[1]*0.38);});
  }else if(itemId==="table"){
    fb(1.6,0.07,0.9,wood,0,0.74,0);
    [[-0.72,-0.36],[0.72,-0.36],[-0.72,0.36],[0.72,0.36]].forEach(function(p){
      fb(0.07,0.72,0.07,woodD,p[0],0.36,p[1]);});
    [[-0.45,-0.78,0],[0.45,-0.78,0],[-0.45,0.78,Math.PI],[0.45,0.78,Math.PI]]
    .forEach(function(c){
      var cg=new THREE.Group();cg.position.set(c[0],0,c[1]);cg.rotation.y=c[2];g.add(cg);
      pBox(0.45,0.05,0.44,wood,0,0.46,0,0,cg);
      pBox(0.45,0.5,0.05,wood,0,0.72,-0.2,0,cg);
      [[-0.19,-0.18],[0.19,-0.18],[-0.19,0.18],[0.19,0.18]].forEach(function(p){
        pBox(0.045,0.46,0.045,woodD,p[0],0.23,p[1],0,cg);});
    });
    fc(0.16,0.12,0.06,0xd8cfbc,0,0.81,0); /* fruit bowl */
    [[-0.07,0],[0.07,0.05],[0,-0.08]].forEach(function(p){
      var o=new THREE.Mesh(new THREE.SphereGeometry(0.055,10,8),pM(0xf59e0b));
      o.position.set(p[0],0.87,p[1]);g.add(o);});
  }else if(itemId==="bed"){
    fb(1.7,0.32,2.2,woodD,0,0.28,0);
    fb(1.7,1.05,0.12,wood,0,0.72,-1.08);
    fb(1.6,0.26,2.05,0xf4f1ea,0,0.56,0.02);
    fb(1.62,0.1,1.25,0x7a9e7e,0,0.66,0.42);
    fb(0.62,0.14,0.4,0xffffff,-0.42,0.72,-0.78);
    fb(0.62,0.14,0.4,0xffffff,0.42,0.72,-0.78);
    fb(0.45,0.5,0.4,wood,1.15,0.25,-0.85);
    fc(0.05,0.07,0.3,0x3a4148,1.15,0.65,-0.85);
    fc(0.13,0.17,0.2,0xfff2c4,1.15,0.88,-0.85);
  }else if(itemId==="wardrobe"){
    fb(1.8,2.1,0.6,wood,0,1.05,0);
    for(var dI=0;dI<4;dI++){
      fb(0.42,1.96,0.04,0x9a7a56,-0.66+dI*0.44,1.05,0.31);
      fc(0.02,0.02,0.34,0xc9a227,-0.66+dI*0.44+(dI%2?-0.14:0.14),1.05,0.35);
    }
    fb(1.86,0.08,0.66,woodD,0,2.14,0);
  }else if(itemId==="bookshelf"){
    fb(0.05,1.8,0.32,wood,-0.6,0.9,0);fb(0.05,1.8,0.32,wood,0.6,0.9,0);
    fb(1.25,0.05,0.32,wood,0,1.8,0);fb(1.25,0.05,0.32,wood,0,0.05,0);
    var bookCols=[0xc94f4f,0x3f6fb5,0x2e7d4f,0xc9a227,0x8a5aa8,0xe8734a];
    for(var sh=0;sh<4;sh++){
      var sy=0.42+sh*0.42;
      fb(1.16,0.04,0.3,wood,0,sy-0.2,0);
      for(var bk=0;bk<9;bk++)
        fb(0.07,0.26+((bk*7+sh*3)%5)*0.02,0.2,
          bookCols[(bk+sh*2)%bookCols.length],-0.48+bk*0.11,sy,0);
    }
  }else if(itemId==="desk"){
    fb(1.4,0.06,0.7,wood,0,0.74,0);
    fb(0.45,0.68,0.62,woodD,-0.45,0.37,0);
    for(var dr=0;dr<3;dr++)fb(0.38,0.16,0.03,wood,-0.45,0.18+dr*0.22,0.32);
    fb(0.06,0.72,0.62,woodD,0.64,0.36,0);
    fb(0.62,0.38,0.04,0x16222c,0.1,1.08,-0.18);
    fb(0.56,0.32,0.02,0x7fb3c8,0.1,1.08,-0.15);
    fb(0.45,0.03,0.16,0x3a4148,0.1,0.79,0.12);
    fb(0.48,0.06,0.46,0x3a4148,0.1,0.47,0.62);
    fb(0.48,0.55,0.06,0x3a4148,0.1,0.78,0.85);
    fc(0.03,0.03,0.45,0x8a929a,0.1,0.23,0.62);
  }else if(itemId==="lamp"){
    fc(0.17,0.2,0.04,0x3a4148,0,0.02,0);
    fc(0.025,0.025,1.45,0x8a929a,0,0.76,0);
    fc(0.2,0.28,0.36,0xfff2c4,0,1.62,0);
    var bulb=new THREE.Mesh(new THREE.SphereGeometry(0.07,10,8),
      new THREE.MeshBasicMaterial({color:0xfff6da}));
    bulb.position.set(0,1.55,0);g.add(bulb);
  }else if(itemId==="fridge"){
    fb(0.9,1.9,0.7,0xc8ccd0,0,0.95,0);
    fb(0.86,0.03,0.03,0x8a929a,0,1.28,0.36);
    fc(0.02,0.02,0.5,0x6b7280,0.36,1.55,0.38);
    fc(0.02,0.02,0.4,0x6b7280,0.36,0.95,0.38);
    fb(0.2,0.28,0.02,0x22303c,-0.22,1.55,0.36);
  }else if(itemId==="tv"){
    fb(1.8,0.45,0.45,wood,0,0.28,0);
    fb(0.84,0.34,0.03,woodD,-0.44,0.28,0.24);
    fb(0.84,0.34,0.03,woodD,0.44,0.28,0.24);
    fb(1.5,0.86,0.06,0x10151c,0,1.12,-0.05);
    fb(1.42,0.78,0.02,0x2e6f8e,0,1.12,-0.01);
    fb(0.9,0.07,0.09,0x23282e,0,0.56,0.12);
  }else if(itemId==="plant"){
    fc(0.24,0.18,0.42,0xb08954,0,0.21,0);
    fc(0.035,0.05,0.7,0x5d4630,0,0.75,0);
    [[0,1.35,0,0.42],[-0.3,1.1,0.12,0.3],[0.3,1.15,-0.1,0.32],
     [0.05,1.05,0.3,0.27]].forEach(function(p){
      var leaf=new THREE.Mesh(new THREE.SphereGeometry(p[3],10,8),pM(0x4a7d3c));
      leaf.position.set(p[0],p[1],p[2]);leaf.scale.y=0.78;g.add(leaf);});
  }else if(itemId==="pc"){
    /* desk 120x60x75cm, 27" monitor, tower, keyboard, mouse, chair */
    fb(1.2,0.05,0.6,wood,0,0.74,0);
    fb(0.06,0.72,0.54,woodD,-0.55,0.36,0);fb(0.06,0.72,0.54,woodD,0.55,0.36,0);
    fb(0.62,0.38,0.035,0x14181c,0,1.12,-0.14);            /* monitor bezel */
    fb(0.58,0.34,0.015,0x2e6f8e,0,1.12,-0.12);            /* screen */
    fb(0.5,0.06,0.012,0x9fd4e8,0,1.24,-0.11);             /* screen header */
    fb(0.07,0.3,0.05,0x23282e,0,0.88,-0.16);              /* stand neck */
    fb(0.26,0.03,0.2,0x23282e,0,0.78,-0.12);              /* stand foot */
    fb(0.2,0.45,0.42,0x1c2128,0.78,0.24,-0.02);           /* tower beside desk */
    fb(0.02,0.36,0.34,0x2e7d9e,0.885,0.26,-0.02);         /* glass side */
    fc(0.055,0.055,0.02,0x3a4148,0.78,0.34,0.2);
    fb(0.36,0.025,0.13,0x23282e,-0.04,0.78,0.14);         /* keyboard */
    for(var kr=0;kr<3;kr++)fb(0.32,0.008,0.028,0x4a5560,-0.04,0.795,0.1+kr*0.04);
    var mouse=new THREE.Mesh(new THREE.SphereGeometry(0.035,10,8),pM(0x23282e));
    mouse.scale.set(0.85,0.55,1.35);mouse.position.set(0.24,0.785,0.14);g.add(mouse);
    fb(0.46,0.06,0.45,0x3a4148,0,0.47,0.66);              /* chair */
    fb(0.46,0.56,0.06,0x3a4148,0,0.82,0.9);
    fc(0.03,0.03,0.44,0x8a929a,0,0.23,0.66);
    fb(0.5,0.04,0.08,0x23282e,0,0.04,0.66);
  }else if(itemId==="laptop"){
    fb(0.9,0.05,0.55,wood,0,0.72,0);                      /* small desk */
    [[-0.4,-0.22],[0.4,-0.22],[-0.4,0.22],[0.4,0.22]].forEach(function(pp){
      fb(0.05,0.7,0.05,woodD,pp[0],0.35,pp[1]);});
    fb(0.32,0.02,0.22,0x2a3038,0,0.76,0.02);              /* laptop base 32x22 */
    fb(0.28,0.006,0.1,0x4a5560,0,0.772,-0.02);            /* keyboard deck */
    fb(0.1,0.006,0.07,0x39424c,0,0.772,0.08);             /* touchpad */
    var scr=fb(0.32,0.21,0.012,0x14181c,0,0.86,-0.1);     /* 14" screen */
    scr.rotation.x=-0.22;
    var disp=fb(0.295,0.185,0.006,0x2e6f8e,0,0.86,-0.093);
    disp.rotation.x=-0.22;
    fb(0.42,0.05,0.42,0x6b4f35,0,0.45,0.58);              /* stool/chair */
    fb(0.42,0.48,0.05,0x6b4f35,0,0.72,0.8);
    [[-0.18,0.42],[0.18,0.42],[-0.18,0.74],[0.18,0.74]].forEach(function(pp){
      fb(0.045,0.45,0.045,woodD,pp[0],0.22,pp[1]);});
  }else if(itemId==="rug"){
    fb(2.0,0.03,2.9,0xa85751,0,0.02,0);
    fb(1.7,0.035,2.6,0xc9a38a,0,0.025,0);
  }
  return g;
}
/* --- house structure (listing / private neighbour) --- */
var HOUSE_SLOTS=[[-1.6,2.6],[0.9,3.4],[-1.8,-0.6],[0.8,-1.2],
  [-4.6,-1.8],[1.4,0.6],[-0.4,-4.4],[1.55,4.6]];
/* Taiwan townhouse （透天厝）: 1F 車庫+客廳+廚房+廁所，樓梯沿西牆，
   2-4F 房間+浴室+前陽台，頂樓露台+水塔+鐵皮棚。磁磚地板、
   窗戶採光、附基本家具。進門是客廳，不卡牆。 */
var _houseTileMat=null;
function houseTileMat(){
  if(_houseTileMat)return _houseTileMat;
  var tex=makeTex(256,256,function(g,w,h){
    g.fillStyle="#e8e2d4";g.fillRect(0,0,w,h);
    for(var ty=0;ty<4;ty++)for(var tx=0;tx<4;tx++){
      g.fillStyle=(tx+ty)%2?"#e2dac8":"#ede6d8";
      g.fillRect(tx*64+2,ty*64+2,60,60);
      g.fillStyle="rgba(120,110,90,0.25)";
      for(var sp=0;sp<14;sp++)
        g.fillRect(tx*64+4+((sp*37+tx*11)%54),ty*64+4+((sp*53+ty*7)%54),2,2);
    }
    g.strokeStyle="#b8ae98";g.lineWidth=3;
    for(var i=0;i<=4;i++){
      g.beginPath();g.moveTo(i*64,0);g.lineTo(i*64,h);g.stroke();
      g.beginPath();g.moveTo(0,i*64);g.lineTo(w,i*64);g.stroke();}
  },7,6);
  _houseTileMat=new THREE.MeshLambertMaterial({map:tex});
  return _houseTileMat;
}
function buildHouseStructure(def,isListing){
  var x=def.x,z=def.z,W=14,D=12,FH=3.1;
  var floors=def.floors||(isListing?
    (def.type==="套房"?2:(def.type==="公寓"?3:4)):3);
  var H=floors*FH,owned=isListing&&houseOwned(def.id);
  function B(w,h,d,c,dx,y,dz,ry){return pBox(w,h,d,c,x+dx,y,z+dz,ry||0);}
  function WALL(w,h,d,kind,dx,y,dz){return pWall(w,h,d,kind,x+dx,y,z+dz);}
  function COL(dx,dz,hw,hd,y0,y1){
    placeState.colliders.push({x:x+dx,z:z+dz,hw:hw,hd:hd,
      y0:y0,y1:y1,tag:"house:"+def.id,off:false});}
  function WIN(dx,y,dz,ry,w,h,grille){
    var g=new THREE.Group();g.position.set(x+dx,y,z+dz);
    g.rotation.y=ry||0;placeState.group.add(g);
    pBox(w+0.14,h+0.14,0.46,0xf4f1ea,0,0,0,0,g);      /* frame */
    pBox(w,h,0.48,0xa8c8d8,0,0,0,0,g);                /* glass */
    pBox(0.06,h,0.5,0xf4f1ea,0,0,0,0,g);              /* mullion */
    pBox(w,0.06,0.5,0xf4f1ea,0,0,0,0,g);
    if(grille)for(var gi=0;gi<5;gi++)                  /* 鐵窗 */
      pBox(0.045,h+0.1,0.045,0x8a929a,-w/2+0.2+gi*(w-0.4)/4,0,0.3,0,g);
    return g;
  }
  function SIGN(text,dx,y,dz,ry){
    return pSign(text,1.7,0.5,x+dx,y,z+dz,ry||0,"#374151","#ffffff");}
  function LIGHT(dx,y,dz){
    var m=new THREE.Mesh(new THREE.BoxGeometry(1.1,0.06,0.5),
      new THREE.MeshBasicMaterial({color:0xfff3d0}));
    m.position.set(x+dx,y,z+dz);placeState.group.add(m);}
  function BED(dx,y,dz,ry,blanket){
    var g=new THREE.Group();g.position.set(x+dx,y,z+dz);
    g.rotation.y=ry||0;placeState.group.add(g);
    pBox(1.6,0.3,2.1,0x6b4f35,0,0.22,0,0,g);
    pBox(1.6,0.95,0.12,0x8a6a4a,0,0.62,-1.02,0,g);
    pBox(1.52,0.24,2.0,0xf4f1ea,0,0.48,0.02,0,g);
    pBox(1.54,0.1,1.25,blanket||0x7a9e7e,0,0.58,0.4,0,g);
    pBox(0.6,0.14,0.38,0xffffff,-0.4,0.64,-0.72,0,g);
    pBox(0.6,0.14,0.38,0xffffff,0.4,0.64,-0.72,0,g);
    COL(dx,dz,ry?1.1:0.85,ry?0.85:1.1,y,y+0.68);
  }
  function DESK(dx,y,dz,ry){
    var g=new THREE.Group();g.position.set(x+dx,y,z+dz);
    g.rotation.y=ry||0;placeState.group.add(g);
    pBox(1.35,0.06,0.65,0x8a6a4a,0,0.74,0,0,g);
    pBox(0.45,0.7,0.58,0x6b4f35,-0.42,0.37,0,0,g);
    pBox(0.06,0.72,0.58,0x6b4f35,0.62,0.36,0,0,g);
    pBox(0.56,0.36,0.04,0x16222c,0.05,1.06,-0.16,0,g);
    pBox(0.44,0.05,0.44,0x3a4148,0.05,0.46,0.62,0,g);
    pBox(0.44,0.52,0.06,0x3a4148,0.05,0.76,0.84,0,g);
    COL(dx,dz,0.72,0.5,y,y+0.8);
  }
  function WARDROBE(dx,y,dz,ry){
    var g=new THREE.Group();g.position.set(x+dx,y,z+dz);
    g.rotation.y=ry||0;placeState.group.add(g);
    pBox(1.8,2.1,0.6,0x8a6a4a,0,1.05,0,0,g);
    pBox(0.04,1.9,0.04,0x6b4f35,-0.3,1.05,0.31,0,g);
    pBox(0.04,1.9,0.04,0x6b4f35,0.3,1.05,0.31,0,g);
    COL(dx,dz,ry?0.36:0.95,ry?0.95:0.36,y,y+2.1);
  }
  function BATH(dx,y,dz){
    /* toilet + sink + shower corner, dx/dz = room centre */
    B(0.46,0.42,0.62,0xf4f6f8,dx+0.85,y+0.21,dz-0.95);
    B(0.46,0.55,0.16,0xe8ecee,dx+0.85,y+0.62,dz-1.28);
    B(0.62,0.12,0.5,0xf4f6f8,dx-0.75,y+0.82,dz-1.05);
    B(0.16,0.8,0.16,0xd8dee2,dx-0.75,y+0.4,dz-1.05);
    B(0.5,0.7,0.05,0xbfe3ee,dx-0.75,y+1.55,dz-1.32);
    B(1.05,0.08,1.05,0xd8dee2,dx-0.72,y+0.04,dz+0.55);
    var glass=B(0.05,1.95,1.05,0x9fc4cc,dx-0.18,y+0.98,dz+0.55);
    glass.material=new THREE.MeshLambertMaterial({color:0x9fc4cc,
      transparent:true,opacity:0.45});
    B(0.22,0.08,0.22,0xc8ccd0,dx-0.95,y+2.05,dz+0.2);
    COL(dx+0.85,dz-0.95,0.3,0.38,y,y+0.9);
    COL(dx-0.75,dz-1.05,0.36,0.3,y,y+0.9);
  }
  function slab(fy,roof){
    var mat=roof?pM(0xb9b3a4):houseTileMat();
    function piece(w,d,dx,dz){
      var m=new THREE.Mesh(new THREE.BoxGeometry(w,0.18,d),mat);
      m.position.set(x+dx,fy-0.09,z+dz);m.receiveShadow=true;
      placeState.group.add(m);}
    piece(12.7,12,0.65,0);                 /* main, east of stairwell */
    piece(1.3,2.4,-6.35,-4.8);             /* landing strip (back) */
    piece(1.3,1.8,-6.35,5.1);              /* front strip */
    if(fy>0)pZone(x-6.9,z-5.9,x+6.9,z+5.9,fy,true);
  }

  /* ---- yard / front ---- */
  pFloor(W+8,D+14,0x9db98a,x,z+3,0.01);
  pFloor(4.5,7,0xb9b3a4,x+4.6,z+10,0.03);          /* parking pad */
  B(4.4,0.06,3.4,0xa8a29a,4.4,0.03,7.6);           /* garage apron */
  var saleSign=pSign(isListing?(owned?"已售出 · 我的家":"待售")
      :"私人住宅",
    6.5,1.1,x-3.4,FH+1.62,z+7.82,0,
    isListing?(owned?"#166534":"#b45309"):"#374151","#ffffff",
    isListing?def.name:"未經邀請請勿進入");
  if(isListing)pAddressPlate(
    def.addr.split("（")[0].replace(/^[^鄉市]+[鄉市]/,""),
    "",x-1.75,z+D/2+0.35,0);
  B(0.65,0.95,0.22,0x8a929a,1.65,1.35,6.32);       /* meter box */
  B(0.5,0.36,0.24,0xc1272d,-1.65,1.05,6.32);       /* mailbox */
  B(2.6,0.16,1.2,0x8a5a4a,0,2.62,6.65);            /* door canopy */
  B(2.4,0.16,1.1,0xb9b3a4,0,0.08,6.6);             /* door step */
  [-6.4,-4.6,6.4].forEach(function(dx){
    pCyl(0.06,0.06,1.05,0x5c666e,x+dx,0.53,z+9.6);});
  B(3.6,0.08,0.08,0x5c666e,-5.5,1.02,9.6);
  pTree(x-W/2-2.4,z+D/2+2.6,1.15);pLamp(x+W/2+1.6,z+D/2+3);

  /* ---- shell: side + back walls full height ---- */
  WALL(0.4,H,D,"tile",-W/2,H/2,0);COL(-W/2,0,0.35,D/2,0,H);
  WALL(0.4,H,D,"tile",W/2,H/2,0);COL(W/2,0,0.35,D/2,0,H);
  WALL(W,H,0.4,"tile",0,H/2,-D/2);COL(0,-D/2,W/2,0.35,0,H);
  B(W,0.85,0.14,0x8a8578,0,0.43,6.24);             /* stone base */
  B(0.16,H,0.16,0x9aa2aa,6.55,H/2,6.3);            /* drain pipes */
  B(0.16,H,0.16,0x9aa2aa,-6.55,H/2,6.3);
  slab(0.06,false);                                /* 1F tile floor */

  for(var f=0;f<floors;f++){
    var fy=f*FH;
    /* front wall segments */
    if(f===0){
      WALL(6,FH,0.4,"tile",-4,fy+FH/2,6);COL(-4,6,3,0.35,fy,fy+FH);
      WALL(1.3,FH,0.4,"tile",1.65,fy+FH/2,6);COL(1.65,6,0.7,0.35,fy,fy+FH);
      WALL(0.5,FH,0.4,"tile",6.75,fy+FH/2,6);COL(6.75,6,0.3,0.35,fy,fy+FH);
      WALL(2,FH-2.3,0.4,"tile",0,fy+2.3+(FH-2.3)/2,6);
      WALL(4.2,FH-2.5,0.4,"tile",4.4,fy+2.5+(FH-2.5)/2,6);
      WIN(-4.2,fy+1.85,6,0,2.2,1.5,true);
      B(0.55,1.5,0.06,0xe8dcc4,-5.15,fy+1.85,5.72);
      B(0.55,1.5,0.06,0xe8dcc4,-3.25,fy+1.85,5.72);
    }else{
      WALL(2.8,FH,0.4,"tile",-5.6,fy+FH/2,6);COL(-5.6,6,1.45,0.35,fy,fy+FH);
      WALL(8.8,FH,0.4,"tile",2.6,fy+FH/2,6);COL(2.6,6,4.45,0.35,fy,fy+FH);
      WALL(2.4,FH-2.2,0.4,"tile",-3,fy+2.2+(FH-2.2)/2,6);
      /* sliding glass door to balcony (one panel open) */
      B(1.2,2.2,0.1,0xa8c8d8,-3.6,fy+1.1,6);
      B(0.08,2.2,0.14,0xf4f1ea,-3.0,fy+1.1,6);
      COL(-3.6,6,0.65,0.2,fy,fy+2.2);
      WIN(4.0,fy+1.8,6,0,2.4,1.5,true);
      B(0.55,1.5,0.06,0xe8dcc4,3.05,fy+1.8,5.72);
      B(0.55,1.5,0.06,0xe8dcc4,4.95,fy+1.8,5.72);
      /* front balcony: slab, railing, plants, laundry */
      B(13.6,0.16,1.8,0xcac2ae,0,fy-0.08,6.9);
      pZone(x-6.8,z+6.05,x+6.8,z+7.75,fy,true);
      B(13.6,0.07,0.07,0x5c666e,0,fy+1.05,7.74);
      B(13.6,0.05,0.05,0x5c666e,0,fy+0.55,7.74);
      for(var bp=-6.6;bp<=6.6;bp+=1.65)
        B(0.055,1.05,0.055,0x5c666e,bp,fy+0.53,7.74);
      COL(0,7.74,6.85,0.14,fy,fy+1.15);
      B(0.07,0.07,1.8,0x5c666e,-6.76,fy+1.05,6.9);
      B(0.07,0.07,1.8,0x5c666e,6.76,fy+1.05,6.9);
      COL(-6.76,6.9,0.14,0.95,fy,fy+1.15);
      COL(6.76,6.9,0.14,0.95,fy,fy+1.15);
      B(0.5,0.42,0.5,0xb08954,5.9,fy+0.21,7.25);
      var leaf=new THREE.Mesh(new THREE.SphereGeometry(0.42,10,8),
        pM(0x4a7d3c));
      leaf.position.set(x+5.9,fy+0.78,z+7.25);leaf.scale.y=0.8;
      placeState.group.add(leaf);
      if(f>=2){ /* 曬衣架 */
        B(0.05,1.5,0.05,0x8a929a,1.2,fy+0.75,7.3);
        B(0.05,1.5,0.05,0x8a929a,3.4,fy+0.75,7.3);
        B(2.3,0.05,0.05,0x8a929a,2.3,fy+1.5,7.3);
        B(0.55,0.75,0.04,0x7fb3c8,1.7,fy+1.1,7.3);
        B(0.55,0.65,0.04,0xe8b4c8,2.45,fy+1.15,7.3);
        B(0.5,0.8,0.04,0xf4f1ea,3.1,fy+1.08,7.3);
      }
    }
    /* side + back windows, AC, ceiling lights */
    WIN(-7,fy+1.8,-1.5,Math.PI/2,1.5,1.3,false);
    WIN(7,fy+1.8,0.5,Math.PI/2,1.5,1.3,true);
    WIN(-3.4,fy+1.8,-6,0,1.8,1.3,false);
    WIN(3.6,fy+1.8,-6,0,1.8,1.3,false);
    pAcUnit(x+5.9,fy+2.55,z+6.5,0);
    if(f>0)pAcUnit(x-5.9,fy+2.55,z+6.5,0);
    LIGHT(-3,fy+FH-0.22,3.4);LIGHT(3.4,fy+FH-0.22,-3.2);
    if(f>0)slab(fy,false);
  }

  /* ---- stairs: west wall, every floor up to the roof ---- */
  for(var sf=0;sf<floors;sf++){
    var sy=sf*FH;
    for(var si=0;si<14;si++){
      var st=si/13;
      B(1.2,0.16,0.64,0xcac2ae,-6.3,sy+0.12+st*(FH-0.24),4.0-st*7.4);
    }
    pRamp(x-6.9,z-3.6,x-5.7,z+4.2,sy+FH,sy,"z",true);
    var rail=B(0.06,0.06,8.5,0x8a6a4a,-5.62,sy+FH/2+0.95,0.3);
    rail.rotation.x=Math.atan2(FH,7.8);
    [-2.6,0.3,3.2].forEach(function(rz){
      var ry=sy+FH*(4.2-rz)/7.8;
      B(0.05,0.95,0.05,0x5c666e,-5.62,ry+0.45,rz);});
    if(sf>0){ /* stairwell guard on this floor, gaps at both ends */
      B(0.06,0.06,5.6,0x8a6a4a,-5.62,sy+1.0,0.3);
      B(0.05,0.05,5.6,0x5c666e,-5.62,sy+0.55,0.3);
      COL(-5.62,0.3,0.1,2.85,sy,sy+1.1);
    }
  }

  /* ---- 1F: 車庫 / 客廳 / 廚房 / 餐廳 / 廁所 ---- */
  /* garage roller door: open for listings, closed for private */
  if(isListing){
    B(4.2,0.55,0.18,0xb9c0c6,4.4,2.28,6.05);
    for(var gs=0;gs<3;gs++)B(4.2,0.05,0.2,0x8a929a,4.4,2.1+gs*0.18,6.05);
  }else{
    for(var gs2=0;gs2<9;gs2++)
      B(4.2,0.26,0.14,gs2%2?0xaab2ba:0xb9c0c6,4.4,0.16+gs2*0.27,6.05);
    COL(4.4,6.05,2.15,0.25,0,2.5);
  }
  B(0.14,2.5,0.14,0x6b7280,2.32,1.25,6.05);
  B(0.14,2.5,0.14,0x6b7280,6.48,1.25,6.05);
  /* garage partition with side door */
  WALL(0.18,3.1,1.2,"paint",2.3,1.55,0.6);COL(2.3,0.6,0.16,0.65,0,3.1);
  WALL(0.18,3.1,3.8,"paint",2.3,1.55,4.1);COL(2.3,4.1,0.16,1.95,0,3.1);
  WALL(0.18,0.9,1.0,"paint",2.3,2.65,1.7);
  SIGN("車庫",4.4,2.15,0.4,0);
  B(0.5,1.7,2.6,0x8a6a4a,6.55,0.85,2.6);           /* garage shelves */
  B(0.55,0.5,0.55,0xc9a86a,6.5,0.25,4.6);
  B(0.45,0.4,0.45,0xb08954,6.5,0.72,4.6);
  var bike=makeBicycle(0x2e7d32);
  bike.position.set(x+3.4,0,z+4.4);bike.rotation.y=0.5;
  placeState.group.add(bike);
  COL(6.55,2.6,0.32,1.35,0,1.7);
  /* living room */
  SIGN("客廳",-3.8,2.5,5.68,Math.PI);
  B(2.3,0.45,0.95,0x3f7d7a,-3.8,0.42,0.9);         /* sofa */
  B(2.3,0.75,0.24,0x3f7d7a,-3.8,0.85,0.48);
  B(0.26,0.65,0.95,0x356b68,-4.85,0.62,0.9);
  B(0.26,0.65,0.95,0x356b68,-2.75,0.62,0.9);
  COL(-3.8,0.9,1.2,0.55,0,0.95);
  B(1.15,0.08,0.6,0x8a6a4a,-3.8,0.42,2.15);        /* coffee table */
  B(1.9,0.42,0.45,0x6b4f35,-3.8,0.26,4.95);        /* TV stand */
  B(1.55,0.9,0.07,0x10151c,-3.8,1.15,5.05);
  B(1.45,0.8,0.03,0x2e6f8e,-3.8,1.15,5.0);
  COL(-3.8,4.95,1.0,0.32,0,0.6);
  B(0.9,1.05,0.35,0x8a6a4a,-1.62,0.53,5.55);       /* shoe cabinet 玄關 */
  COL(-1.62,5.55,0.5,0.24,0,1.05);
  /* kitchen + dining (back) */
  SIGN("廚房",3.4,2.5,-5.68,0);
  B(6.0,0.92,0.68,0xd8cfbc,3.4,0.46,-5.55);        /* counter */
  B(6.0,0.07,0.74,0x8a929a,3.4,0.96,-5.55);
  B(0.68,0.92,2.8,0xd8cfbc,6.55,0.46,-3.9);
  B(0.9,0.06,0.55,0x3a4148,2.2,1.02,-5.55);        /* stove */
  B(0.85,0.1,0.5,0xb9c0c6,4.6,1.0,-5.55);          /* sink */
  B(4.6,0.85,0.4,0xe8e2d4,3.4,2.35,-5.72);         /* wall cabinets */
  B(0.92,1.9,0.72,0xc8ccd0,-0.15,0.95,-5.5);       /* fridge */
  COL(3.4,-5.55,3.05,0.42,0,1.0);COL(6.55,-3.9,0.42,1.45,0,1.0);
  COL(-0.15,-5.5,0.52,0.42,0,1.9);
  B(1.7,0.08,1.05,0x8a6a4a,1.1,0.76,-2.7);         /* dining table */
  [[-0.55,-0.85],[0.55,-0.85],[-0.55,0.85],[0.55,0.85]].forEach(function(cp){
    B(0.46,0.06,0.44,0x6b4f35,1.1+cp[0],0.46,-2.7+cp[1]);
    B(0.46,0.55,0.06,0x6b4f35,1.1+cp[0],0.78,-2.7+cp[1]+(cp[1]>0?0.2:-0.2));
  });
  COL(1.1,-2.7,0.9,0.6,0,0.85);
  /* 1F toilet beside the stairs */
  WALL(0.16,3.1,2.6,"paint",-3.2,1.55,-4.7);COL(-3.2,-4.7,0.14,1.35,0,3.1);
  WALL(1.0,3.1,0.16,"paint",-5.2,1.55,-3.4);COL(-5.2,-3.4,0.55,0.14,0,3.1);
  WALL(0.8,3.1,0.16,"paint",-3.6,1.55,-3.4);COL(-3.6,-3.4,0.45,0.14,0,3.1);
  SIGN("廁所",-4.4,2.35,-3.28,0);
  BATH(-4.45,0.06,-4.75);
  if(owned)pAct(x-4.4,z-2.7,"自家廁所","上廁所",function(){enterWc();},3.2);

  /* ---- 2F-4F: 房間 + 浴室 + 陽台 ---- */
  for(var uf=1;uf<floors;uf++){
    var uy=uf*FH,top=uf===floors-1;
    /* partitions with door gaps */
    WALL(3.1,3.1,0.16,"paint",-4.15,uy+1.55,1.2);COL(-4.15,1.2,1.6,0.14,uy,uy+3.1);
    WALL(4.9,3.1,0.16,"paint",0.75,uy+1.55,1.2);COL(0.75,1.2,2.5,0.14,uy,uy+3.1);
    WALL(2.9,3.1,0.16,"paint",5.55,uy+1.55,1.2);COL(5.55,1.2,1.5,0.14,uy,uy+3.1);
    WALL(0.9,0.95,0.16,"paint",-2.15,uy+2.62,1.2);
    WALL(0.9,0.95,0.16,"paint",3.65,uy+2.62,1.2);
    WALL(0.16,3.1,4.8,"paint",0.5,uy+1.55,3.6);COL(0.5,3.6,0.14,2.45,uy,uy+3.1);
    WALL(0.16,3.1,5.2,"paint",0,uy+1.55,-3.4);COL(0,-3.4,0.14,2.65,uy,uy+3.1);
    WALL(0.16,3.1,1.2,"paint",0,uy+1.55,0.6);COL(0,0.6,0.14,0.65,uy,uy+3.1);
    WALL(0.16,3.1,3.2,"paint",4.2,uy+1.55,-4.4);COL(4.2,-4.4,0.14,1.65,uy,uy+3.1);
    WALL(0.6,3.1,0.16,"paint",4.5,uy+1.55,-2.8);COL(4.5,-2.8,0.35,0.14,uy,uy+3.1);
    WALL(1.4,3.1,0.16,"paint",6.3,uy+1.55,-2.8);COL(6.3,-2.8,0.75,0.14,uy,uy+3.1);
    SIGN("浴室",5.2,uy+2.35,-2.68,0);
    BATH(5.6,uy+0.02,-4.45);
    if(top&&floors>=4){
      /* 4F 神明廳 */
      SIGN("神明廳",-3.4,uy+2.5,5.68,Math.PI);
      B(2.2,0.95,0.7,0x7a2e22,-3.4,uy+0.48,5.3);
      B(1.5,0.75,0.08,0xc1272d,-3.4,uy+1.75,5.78);
      B(0.16,0.3,0.16,0xc9a227,-4.1,uy+1.1,5.3);
      B(0.16,0.3,0.16,0xc9a227,-2.7,uy+1.1,5.3);
      COL(-3.4,5.3,1.15,0.42,uy,uy+1.0);
      BED(-4.6,uy,2.9,0,0x8a7ab8);
    }else{
      SIGN(uf===1?"主臥":"房間",-3.4,uy+2.5,5.68,Math.PI);
      BED(-4.55,uy,3.6,0,uf===1?0x7a9e7e:0x7fb3c8);
      WARDROBE(-1.15,uy,1.62,0);
    }
    SIGN("房間",4.0,uy+2.5,5.68,Math.PI);
    BED(5.7,uy,4.3,0,0xe8b4c8);
    DESK(1.9,uy,5.35,Math.PI);
    /* back room: study / storage */
    if(top){
      SIGN("儲藏室",-3,uy+2.5,-5.68,0);
      B(0.7,0.55,0.7,0xc9a86a,-4.6,uy+0.28,-5.2);
      B(0.6,0.45,0.6,0xb08954,-4.6,uy+0.78,-5.2);
      B(0.7,0.55,0.7,0xb08954,-3.7,uy+0.28,-5.2);
      DESK(-1.6,uy,-5.35,0);
    }else{
      SIGN("書房",-3,uy+2.5,-5.68,0);
      DESK(-3.4,uy,-5.35,0);
      B(1.25,1.8,0.34,0x6b4f35,-5.15,uy+0.9,-5.6);
      [0xc94f4f,0x3f6fb5,0x2e7d4f,0xc9a227].forEach(function(bc,bi){
        B(1.05,0.3,0.2,bc,-5.15,uy+0.45+bi*0.42,-5.42);});
      COL(-5.15,-5.6,0.68,0.24,uy,uy+1.8);
      BED(-1.35,uy,-4.5,0,0xf2c94c);
    }
    SIGN("陽台",3.2,uy+1.45,7.68,Math.PI);
  }

  /* ---- roof terrace: parapet, water tower, 鐵皮棚, 曬衣 ---- */
  var ry2=H;
  slab(ry2,true);
  WALL(W,1.05,0.3,"tile",0,ry2+0.53,5.85);COL(0,5.85,W/2,0.22,ry2,ry2+1.1);
  WALL(W,1.05,0.3,"tile",0,ry2+0.53,-5.85);COL(0,-5.85,W/2,0.22,ry2,ry2+1.1);
  WALL(0.3,1.05,D,"tile",-6.85,ry2+0.53,0);COL(-6.85,0,0.22,D/2,ry2,ry2+1.1);
  WALL(0.3,1.05,D,"tile",6.85,ry2+0.53,0);COL(6.85,0,0.22,D/2,ry2,ry2+1.1);
  SIGN("頂樓露台",0,ry2+1.55,5.62,Math.PI);
  pCyl(0.95,0.95,1.3,0xc8ccd0,x+4.9,ry2+1.95,z-3.9);
  [[-0.7,-0.7],[0.7,-0.7],[-0.7,0.7],[0.7,0.7]].forEach(function(pp){
    B(0.12,1.35,0.12,0x6b7280,4.9+pp[0],ry2+0.68,-3.9+pp[1]);});
  COL(4.9,-3.9,1.05,1.05,ry2,ry2+2.6);
  var shed=B(6.4,0.1,3.8,0x7d8a94,0.8,ry2+2.55,3.6);
  shed.rotation.x=0.14;
  [[-2.2,2.0],[3.8,2.0],[-2.2,5.2],[3.8,5.2]].forEach(function(pp){
    B(0.1,2.5,0.1,0x6b7280,pp[0],ry2+1.25,pp[1]);});
  B(0.05,1.6,0.05,0x8a929a,-4.6,ry2+0.8,-1.5);
  B(0.05,1.6,0.05,0x8a929a,-1.8,ry2+0.8,-1.5);
  B(2.9,0.05,0.05,0x8a929a,-3.2,ry2+1.6,-1.5);
  B(0.6,0.85,0.04,0xffffff,-3.9,ry2+1.15,-1.5);
  B(0.6,0.75,0.04,0x7fb3c8,-3.1,ry2+1.2,-1.5);
  B(0.55,0.9,0.04,0xe8b4c8,-2.35,ry2+1.12,-1.5);

  /* ---- entrance door ---- */
  var door=B(1.7,2.3,0.16,0x6b4f35,0,1.15,6);
  door.userData.noCol=true;
  if(owned){door.rotation.y=-1.15;door.position.x=x-0.95;}
  var knob=new THREE.Mesh(new THREE.SphereGeometry(0.07,8,6),pM(0xc9a227));
  knob.position.set(x+0.65,1.1,z+6.14);placeState.group.add(knob);
  var doorCol={x:x,z:z+6,hw:1.0,hd:0.45,tag:"door:"+def.id,off:!!owned};
  placeState.colliders.push(doorCol);

  var parkSign=null;
  if(isListing){
    parkSign=pSign("我的停車位",4.6,0.9,x+4.6,2.4,z+11.9,0,
      "#2e6f8e","#ffffff",owned?"自家停車免費":"買下後可停車");
    pCyl(0.06,0.06,2.4,0x5c666e,x+2.7,1.2,z+11.9);
    pCyl(0.06,0.06,2.4,0x5c666e,x+6.5,1.2,z+11.9);
    var furnGroup=new THREE.Group();placeState.group.add(furnGroup);
    (placeState._furnGroups=placeState._furnGroups||{})[def.id]=furnGroup;
    rebuildHouseFurniture(def);
  }
  var refs=(placeState._houseRefs=placeState._houseRefs||{});
  refs[def.id]={door:door,doorCol:doorCol,def:def,isListing:isListing,
    sign:saleSign,parkSign:parkSign,guardNpc:null};
  pAct(x,z+D/2+2.4,isListing?def.name:"私人住宅",
    owned?"回家 / 管理房子":(isListing?"看屋 / 買房子":"按門鈴"),
    function(){
      if(isListing)openHousePanel(def);
      else openPrivatePanel(def);
    },4.6);
  refs[def.id].interact=
    placeState.interacts[placeState.interacts.length-1];
  /* a guard stands at the door ONLY if the player hired one */
  if(isListing&&houseGuardActive(def))spawnHouseGuard(def);
  return refs[def.id];
}
function rebuildHouseFurniture(def){
  if(placeState)placeState.colliders=placeState.colliders.filter(function(c){
    return c.tag!=="furn:"+def.id;});
  if(!placeState||placeState.id!==def.placeId)return;
  var grp=placeState._furnGroups&&placeState._furnGroups[def.id];
  if(!grp)return;
  while(grp.children.length){
    var c=grp.children[0];grp.remove(c);
    c.traverse(function(o){if(o.geometry)o.geometry.dispose();});
  }
  placeState.interacts=placeState.interacts.filter(function(it){
    return it.label.indexOf("我的電腦")!==0;});
  houseState(def.id).placed.forEach(function(pl){
    if(pl.itemId==="pc"||pl.itemId==="laptop"){
      var cslot=HOUSE_SLOTS[pl.slot%HOUSE_SLOTS.length];
      (function(cx2,cz2,nm){
        pAct(cx2,cz2+1.6,"我的電腦 · "+nm,"開機使用（監視器/瀏覽器/網站/銀行/文件）",
          function(){openComputerPanel(def.name+"的電腦");},4.2);
      })(def.x+cslot[0],def.z+cslot[1],FURN_DEFS[pl.itemId].name);
    }
    var slot=HOUSE_SLOTS[pl.slot%HOUSE_SLOTS.length];
    /* build into the furniture group so it can be rebuilt live */
    var holder={group:grp};
    var realGroup=placeState.group;
    placeState.group=grp;
    var mesh=buildFurnitureMesh(pl.itemId,def.x+slot[0],def.z+slot[1],
      (pl.rot||0)*Math.PI/2);
    placeState.group=realGroup;
    if(mesh&&mesh.parent!==grp){/* already added via placeState.group swap */}
  });
  _furnAuto(def);
}
/* --- computer: CCTV / browser / website / bank / documents --- */
function openComputerPanel(where){
  var html='<p style="text-align:left"><b>💻 '+escHtml(where||"電腦")+'</b><br>'+
    "綁定你的監視器、瀏覽器與網站、銀行帳號和文件。"+
    "手機 App 未安裝時會先帶你去 App Store 下載。</p>";
  html+=hBtn("pc-cctv","📹 監視器（自己房子/店面/車輛即時掃描）",true);
  html+=hBtn("pc-browser","🌐 瀏覽器（遊戲網站 / 現實網址）");
  html+=hBtn("pc-site","🛠 架網站（買 .capy 網址、開店/房仲/家具/個人站）");
  html+=hBtn("pc-bank","🏦 銀行（錢包/帳號/普發/貸款/信用卡）");
  html+=hBtn("pc-docs","📄 文件（新增/編輯/保存 "+(phState.docs||[]).length+" 份）");
  html+=hBtn("pc-store","🛒 買電腦（家具店：桌上型/筆記型，真實比例）");
  html+=hBtn("close","關機離開");
  housePanelHtml("電腦 · "+(where||""),html);
}
function openComputerDocs(editIdx){
  if(!Array.isArray(phState.docs))phState.docs=[];
  var editing=(editIdx!=null&&phState.docs[editIdx])?phState.docs[editIdx]:null;
  var html='<p style="text-align:left">文件保存在你的帳號存檔，換電腦也看得到。</p>';
  phState.docs.forEach(function(d,i){
    html+='<div style="text-align:left;margin:8px 0"><b>'+escHtml(d.title)+
      "</b> <span style='font-size:12px'>"+
      new Date(d.updatedAt).toLocaleString("zh-TW")+"</span><br>"+
      escHtml(String(d.content||"").slice(0,90))+"</div>"+
      hBtn("pc-doc-edit:"+i,"編輯「"+escHtml(d.title)+"」")+
      hBtn("pc-doc-del:"+i,"刪除「"+escHtml(d.title)+"」");
  });
  html+='<label style="display:block;text-align:left;font-weight:900;margin-top:10px">'+
    (editing?"編輯文件":"新增文件")+'標題'+
    '<input id="pcDocTitle" aria-label="文件標題" maxlength="60" value="'+
    escHtml(editing?editing.title:"")+'" placeholder="例如：阿美素食進貨清單" '+
    'style="width:100%;padding:11px;border-radius:10px;border:1px solid #bbb;margin:4px 0"></label>'+
    '<label style="display:block;text-align:left;font-weight:900">內容'+
    '<textarea id="pcDocBody" aria-label="文件內容" rows="6" maxlength="4000" '+
    'placeholder="打字記錄…" style="width:100%;padding:11px;border-radius:10px;'+
    'border:1px solid #bbb;margin:4px 0">'+
    escHtml(editing?editing.content:"")+"</textarea></label>"+
    '<p id="pcDocErr" style="color:#c1272d;text-align:left;font-weight:900"></p>'+
    hBtn("pc-doc-save:"+(editing?editIdx:"new"),"💾 保存文件",true)+
    hBtn("pc-back","回電腦主畫面");
  housePanelHtml("電腦 · 文件",html);
}
document.getElementById("travelList").addEventListener("click",function(e){
  var b=e.target.closest("[data-hact]");if(!b)return;
  var act=b.dataset.hact;
  if(act.indexOf("pc-")!==0)return;
  if(act==="pc-cctv"){closePanels();openPhone("cctv");}
  else if(act==="pc-browser"){closePanels();openPhone("browser");}
  else if(act==="pc-bank"){closePanels();openPhone("wallet");}
  else if(act==="pc-site"){
    closePanels();
    if(phAppInstalled("browser")){openPhone("browser");
      setTimeout(function(){browserGo("url.gov.capy");},60);}
    else openPhone("browser");
  }
  else if(act==="pc-docs")openComputerDocs(null);
  else if(act==="pc-back")openComputerPanel("電腦");
  else if(act==="pc-store"){
    closePanels();
    showToast("家具店有桌上型電腦組與筆記型電腦展示（真實比例），彰化店可配送安裝、花壇店自取",6200);
    openPhone("houses");
  }
  else if(act.indexOf("pc-doc-edit:")===0)
    openComputerDocs(Number(act.split(":")[1]));
  else if(act.indexOf("pc-doc-del:")===0){
    var di=Number(act.split(":")[1]);
    if(phState.docs[di]){phState.docs.splice(di,1);phSave();
      showToast("文件已刪除",3200);}
    openComputerDocs(null);
  }
  else if(act.indexOf("pc-doc-save:")===0){
    var title=(document.getElementById("pcDocTitle")||{}).value||"";
    var body=(document.getElementById("pcDocBody")||{}).value||"";
    if(!title.trim()){
      var err=document.getElementById("pcDocErr");
      if(err)err.textContent="標題不能空白，先填文件標題再保存。";
      return;
    }
    var key=act.split(":")[1];
    if(key==="new")phState.docs.push({title:title.trim(),content:body,updatedAt:Date.now()});
    else if(phState.docs[Number(key)])
      phState.docs[Number(key)]={title:title.trim(),content:body,updatedAt:Date.now()};
    phSave();showToast("💾 文件「"+title.trim()+"」已保存",3600);
    openComputerDocs(null);
  }
});
/* --- panels --- */
function _furnAuto(def){
  var grp=placeState&&placeState._furnGroups&&placeState._furnGroups[def.id];
  if(grp)autoColliders(grp,placeState.colliders,"furn:"+def.id);
}
function housePanelHtml(title,inner){
  var panel=document.getElementById("travelPanel"),
      list=document.getElementById("travelList");
  panel.querySelector("h2").textContent=title;
  list.innerHTML=inner;
  openPanel("travelPanel");
}
function hBtn(act,label,primary){
  return '<button data-hact="'+act+'" style="display:block;width:100%;'+
    'padding:11px;margin:6px 0;border-radius:10px;font-weight:900;'+
    'text-align:left;'+(primary?"background:#16a34a;color:#fff;":"")+'">'+
    label+"</button>";
}
function openHousePanel(def){
  var h=houseState(def.id),owned=h.owned;
  var html='<p style="text-align:left"><b>'+def.name+"</b> · "+def.type+"<br>"+
    def.addr+"<br>"+def.ping+"坪 · "+def.rooms+"<br>售價 <b>"+
    fmtMoney(def.price)+" 水豚台幣</b>"+
    (def.mgmt?"<br>管理費 "+fmtMoney(def.mgmt)+"／月":"<br>管理費 無")+
    "<br>房屋稅約 "+fmtMoney(def.tax)+"／年（概念）<br>"+
    "<span style='font-size:12px'>遊戲生成門牌與格局，非真實住家。"+
    (def.type==="透天厝"?"格局：1F車庫/客廳/廚房/廁所，樓梯上2-4F房間/浴室/陽台，4F神明廳，頂樓露台曬衣。":
     def.type==="公寓"?"格局：1F客廳/廚房，樓梯上2-3F房間/浴室/陽台，頂樓露台。":
     "格局：1F客廳/廚房，樓梯上2F房間/浴室/陽台，頂樓露台。")+"</span></p>";
  if(!owned){
    var down=Math.round(def.price*0.1),loan=def.price-down;
    html+=hBtn("buy-cash:"+def.id,"現金一次付清 "+fmtMoney(def.price)+
      "（現金 "+fmtMoney(wallet.coins)+"）");
    html+=hBtn("buy-bank:"+def.id,"銀行轉帳 "+fmtMoney(def.price)+
      "（銀行 "+fmtMoney(phState.bank)+"）");
    html+=hBtn("buy-loan:"+def.id,"房貸分期：頭期款 "+fmtMoney(down)+
      "（銀行扣款）＋貸款 "+fmtMoney(loan)+"，月付約 "+
      fmtMoney(mortgageMonthly(loan))+"／240期",true);
    html+=hBtn("force:"+def.id,"強行闖入（違法：會被告闖民宅）");
  }else{
    html+='<p style="text-align:left">這是你的家，可合法進出。'+
      (h.loan>0?"房貸剩餘 "+fmtMoney(h.loan)+"，月付 "+
        fmtMoney(h.monthly)+"（已繳 "+h.payments+" 期）。":"房貸已清償。")+"</p>";
    if(h.loan>0)html+=hBtn("pay-loan:"+def.id,"繳一期房貸 "+
      fmtMoney(h.monthly)+"（銀行扣款）",true);
    html+=hBtn("rest:"+def.id,"在家休息（飽足全滿）");
    html+=hBtn("respawn:"+def.id,(h.respawn?"已設為重生點":"設為重生點 / 回家地點"));
    html+=hBtn("guests:"+def.id,h.guestsOpen?
      "訪客模式：開放（點我改為未受邀闖入報警）":
      "訪客模式：未受邀闖入會報警（點我開放訪客）");
    html+=hBtn("park:"+def.id,"停車（自家停車位免費）");
    if(houseGuardActive(def)){
      html+='<p style="text-align:left">🛡 你雇的保全站在門口，合約到 '+
        new Date(h.guardUntil).toLocaleDateString("zh-TW")+
        "。警察不會站門口當保安，警察在派出所值班、接警才到場。</p>";
      html+=hBtn("hire-guard:"+def.id,"續約保全 "+GUARD_DAYS+" 天 "+
        fmtMoney(GUARD_PRICE)+"（銀行扣款）");
      html+=hBtn("dismiss-guard:"+def.id,"解雇保全（門口不再站人）");
    }else{
      html+='<p style="text-align:left">門口沒有站警察/保安：警察在派出所值班、接警才到場，處理完就離開。想要門口有人看守，可以自己雇保全。</p>';
      html+=hBtn("hire-guard:"+def.id,"雇保全站門口 "+GUARD_DAYS+" 天 "+
        fmtMoney(GUARD_PRICE)+"（銀行扣款）");
    }
    (phState.deliveries||[]).forEach(function(o){
      if(o.houseId!==def.id||o.status==="done")return;
      if(o.status==="arrived")
        html+=hBtn("deliver-confirm:"+o.id,"🚚 確認收貨「"+
          FURN_DEFS[o.itemId].name+"」（配送員在門口，含安裝）",true);
      else
        html+='<p style="text-align:left">🚚 配送中：「'+
          FURN_DEFS[o.itemId].name+"」約 "+
          Math.max(0,Math.ceil((o.etaAt-Date.now())/1000))+
          " 秒送達（含搬上樓與安裝）</p>";
    });
    html+='<p style="text-align:left"><b>家具</b>（到家具店購買配送）</p>';
    if(!phState.furnitureStorage.length&&!h.placed.length)
      html+='<p style="text-align:left;font-size:13px">還沒有家具。彰化市/花壇鄉有「水豚家具」可走進去挑。</p>';
    phState.furnitureStorage.forEach(function(itemId,i){
      html+=hBtn("furn-place:"+def.id+":"+i,"擺放「"+
        FURN_DEFS[itemId].name+"」到家裡");
    });
    h.placed.forEach(function(pl,i){
      html+=hBtn("furn-rotate:"+def.id+":"+i,"旋轉「"+
        FURN_DEFS[pl.itemId].name+"」");
      html+=hBtn("furn-retrieve:"+def.id+":"+i,"收回「"+
        FURN_DEFS[pl.itemId].name+"」到家具倉庫");
    });
    html+='<p style="text-align:left"><b>置物</b></p>';
    inventory.forEach(function(it){
      if(it.kind!=="phone")
        html+=hBtn("store-put:"+def.id+":"+encodeURIComponent(it.name),
          "放「"+it.name+"」x1 到家裡置物櫃");
    });
    h.storage.forEach(function(it,i){
      html+=hBtn("store-take:"+def.id+":"+i,"拿回「"+it.name+"」x"+it.count);
    });
  }
  html+=hBtn("close","離開");
  housePanelHtml(def.name+(owned?"（我的家）":"（待售）"),html);
}
function openPrivatePanel(def){
  housePanelHtml("私人住宅",
    '<p style="text-align:left">這是私人住宅，門鎖著。<b>未經屋主邀請直接進去會被告闖民宅</b>：'+
    "屋主/鄰居報警、警察到場、罰單＋賠償＋法院結算，並被帶出門外。<br>"+
    "公開店家、公共建築、車站、學校公共區可以進；民宅要受邀或任務授權才可以。</p>"+
    hBtn("doorbell:"+def.id,"按門鈴（禮貌詢問）",true)+
    hBtn("force:"+def.id,"強行闖入（違法）")+
    hBtn("close","離開"));
}
var FURN_STORES={
 changhua:{id:"changhua",name:"水豚家具 彰化店",delivery:true,fee:800,
  etaSec:90,install:true,
  policySign:"沙發 · 床 · 櫃子 · 燈具 · 家電 · 可配送到家",
  counterText:"店員：本店可配送到你的房子，配送費 800 水豚台幣，約 90 秒送達（遊戲時間），含搬上樓與安裝；配送員與貨車會到家門口，你確認收貨後家具進屋。也可以自取。"},
 huatan:{id:"huatan",name:"水豚家具 花壇店",delivery:false,fee:0,
  etaSec:0,install:false,
  policySign:"沙發 · 床 · 櫃子 · 電腦 · 家電 · 僅自取",
  counterText:"店員：本店沒有配送，只能自取；大型家具要自己開車載（先買/租汽車），小型家具可直接帶走。要配送到家請到彰化店。"}
};
var FURN_LARGE={sofa:1,bed:1,wardrobe:1,table:1,fridge:1,tv:1,bookshelf:1};
function openFurnPanel(itemId,storeId){
  var d=FURN_DEFS[itemId];
  var store=FURN_STORES[storeId]||FURN_STORES.changhua;
  var ownedList=HOUSE_LISTINGS.filter(function(h){return houseOwned(h.id);});
  var html='<p style="text-align:left"><b>'+d.name+"</b>（"+store.name+"）<br>尺寸 "+
    d.dims+"<br>"+d.desc+"<br>價格 <b>"+fmtMoney(d.price)+" 水豚台幣</b><br>"+
    "銀行餘額 "+fmtMoney(phState.bank)+" · 現金 "+fmtMoney(wallet.coins)+"<br>"+
    (store.delivery
      ?"配送：可配送到你的房子，配送費 "+fmtMoney(store.fee)+
       "，約 "+store.etaSec+" 秒送達（遊戲時間），含搬上樓與安裝。"
      :"配送：本店不配送，僅自取"+(FURN_LARGE[itemId]
        ?"；這是大型家具，要自己開車載。":"；小型家具可直接帶走。"))+"</p>";
  if(store.delivery){
    if(ownedList.length)ownedList.forEach(function(def){
      html+=hBtn("furn-deliver:"+store.id+":"+itemId+":"+def.id,
        "刷卡購買＋配送到「"+def.name+"」（含配送費 "+
        fmtMoney(d.price+store.fee)+"）",true);
    });
    else html+='<p style="text-align:left;font-size:13px">還沒有房子：可先自取存家具倉庫，買房後再擺放。</p>';
    html+=hBtn("furn-pickup:"+store.id+":"+itemId,
      "刷卡購買，自取到家具倉庫 "+fmtMoney(d.price));
  }else{
    if(FURN_LARGE[itemId])
      html+=hBtn("furn-carry:"+store.id+":"+itemId,
        "刷卡購買，自己開車載走 "+fmtMoney(d.price),true);
    else
      html+=hBtn("furn-pickup:"+store.id+":"+itemId,
        "刷卡購買，自取帶走 "+fmtMoney(d.price),true);
    html+='<p style="text-align:left;font-size:13px">要配送到家（含安裝）請到水豚家具彰化店。</p>';
  }
  html+=hBtn("close","繼續逛");
  housePanelHtml(store.name+" · "+d.name,html);
}
function furnPay(amount,label){
  if(!phState.accounts.card){
    showToast("尚未開通信用卡：先申請銀行帳號開戶，再去銀行分行櫃檯或手機申請信用卡",6200);
    return false;}
  if(phState.bank<amount){
    showToast("銀行餘額不足 "+fmtMoney(amount)+"，先去工作賺錢或存錢吧",4800);
    return false;}
  phState.bank-=amount;
  phTxn("furniture",label,-amount,"刷卡");
  phSave();updateWallet();
  return true;
}
function spawnDeliveryScene(order){
  var def=houseDef(order.houseId);
  if(!def||!placeState||placeState.id!==def.placeId)return;
  if(!placeState._deliverySpawned)placeState._deliverySpawned={};
  if(placeState._deliverySpawned[order.id])return;
  placeState._deliverySpawned[order.id]=true;
  delete order._spawnedIn;
  /* delivery truck at the door */
  var g=new THREE.Group();g.position.set(def.x+6,0,def.z+14);
  g.rotation.y=Math.PI/2;placeState.group.add(g);
  pBox(2.4,2.6,6.5,0xf4f6f8,0,1.7,-0.6,0,g);
  pBox(2.3,1.5,1.9,0x3f6fb5,0,1.05,3.4,0,g);
  pBox(2.1,0.8,0.1,0x16222c,0,1.45,4.36,0,g);
  [[-1.05,2.6],[1.05,2.6],[-1.05,-2.4],[1.05,-2.4]].forEach(function(p){
    var w=new THREE.Mesh(new THREE.CylinderGeometry(0.48,0.48,0.3,14),pM(0x14181c));
    w.rotation.z=Math.PI/2;w.position.set(p[0],0.48,p[1]);g.add(w);});
  pSign("水豚家具配送",5,1.1,0,2.2,0.75,0,"#7c3f10","#ffffff","含安裝",g);
  var p=makeHuman({seed:555,role:"staff",vest:0xb45309,reflective:true,
    label:"配送員",cap:0x7c3f10});
  p.g.userData.human=true;
  p.g.position.set(def.x+1.8,0,def.z+8.6);
  placeState.group.add(p.g);
  var dEntry={p:p,x1:def.x+1.8,z1:def.z+8.6,x2:def.x+1.8,
    z2:def.z+8.6,y:0,tx:def.x+1.8,tz:def.z+8.6,timer:9,speed:0,
    mode:"idle",staff:true};
  placeState.npcs.push(dEntry);
  (placeState._deliveryScene=placeState._deliveryScene||{})[order.id]=
    {entry:dEntry,truck:g};
  pAct(def.x+1.8,def.z+9.6,"配送員 · "+FURN_DEFS[order.itemId].name,
    "確認收貨（搬進屋安裝）",function(){
      houseAction("deliver-confirm:"+order.id);
    },4.6);
  showToast("🚚 配送員與貨車到家門口了：「"+FURN_DEFS[order.itemId].name+
    "」請確認收貨，含搬上樓與安裝",6200);
  playTone(880,0.18,"sine",0.05,1175);
}
setInterval(function(){
  if(!phState.deliveries)return;
  var changed=false;
  phState.deliveries.forEach(function(o){
    if(o.status==="shipping"&&Date.now()>=o.etaAt){
      o.status="arrived";changed=true;
      phNotify("家具配送到達","「"+FURN_DEFS[o.itemId].name+
        "」已送到你的家門口，配送員等你確認收貨（含安裝）。","houses");
      showToast("🚚 家具配送到家門口了，回家確認收貨",5600);
    }
    if(o.status==="arrived"&&player.mode==="place")
      spawnDeliveryScene(o);
  });
  if(changed)phSave();
},2000);

/* --- trespass settlement --- */
var trespassBusy=false;
function trespass(def,isListing){
  if(trespassBusy){showToast("警察已經在路上了！",3600);return;}
  trespassBusy=true;
  phState.trespass=(phState.trespass||0)+1;phSave();
  var refs=placeState&&placeState._houseRefs&&placeState._houseRefs[def.id];
  if(refs){refs.doorCol.off=true;refs.door.rotation.y=-1.2;
    refs.door.position.x=def.x-0.95;}
  setChaseBanner("闖民宅警報 · 屋主/鄰居已報警");
  playTone(880,0.3,"square",0.03,660);
  showToast("屋主大喊：「有人闖進我家！」鄰居已報警，警車出動中——這是闖民宅，會被告！",6200);
  phNotify("闖民宅警報","你強行進入私人住宅，屋主已報警提告。警察到場將開罰單並結算賠償。","wallet");
  var placeAtStart=player.placeId;
  setTimeout(function(){
    trespassBusy=false;setChaseBanner(null);
    var fine=3000+Math.min(6000,(phState.trespass-1)*1500);
    var comp=2000,court=1000,total=fine+comp+court;
    phState.pendingFine=(phState.pendingFine||0)+total;phSave();
    if(refs&&placeState&&placeState.id===placeAtStart&&
       !(isListing&&houseOwned(def.id))){
      /* door is locked again after the settlement */
      refs.doorCol.off=false;refs.door.rotation.y=0;
      refs.door.position.x=def.x;}
    if(player.mode==="place"&&player.placeId===placeAtStart&&placeState){
      /* police arrive on call, escort the player out, settle —
         then walk away back to the station. They never stay
         standing at the door as guards. */
      for(var i=0;i<2;i++){
        var entry=makePoliceNpc(def.x+(i?2.4:-2.4),def.z+10.5,900+i*13);
        entry.trespassPolice=def.id;
        (function(en,side){
          setTimeout(function(){
            npcLeave(en,def.x+side*20,def.z+20,10000);
          },9000);
        })(entry,i?1:-1);
      }
      player.x=def.x;player.z=def.z+11.5;player.yaw=0;
      player.velX=0;player.velZ=0;player.groundY=placeGroundY();
      player.y=player.groundY;
    }
    housePanelHtml("警察結算 · 闖民宅",
      '<p style="text-align:left">警察到場了。你未經邀請闖入私人住宅，屋主提告。<br>'+
      "闖民宅罰單 "+fmtMoney(fine)+" 水豚台幣<br>屋主賠償 "+fmtMoney(comp)+
      "<br>法院結算費 "+fmtMoney(court)+"<br><b>合計 "+fmtMoney(total)+
      " 水豚台幣</b>（已列入待繳罰單，警察開單）<br>"+
      "你已被帶出門外，警察處理完就離開回派出所了，不會站在門口當保安。下次先按門鈴，受邀或買下房子再進去。</p>"+
      hBtn("pay-fine-now","現在繳納罰單（現金/刷卡/行動支付）",true)+
      hBtn("close","稍後在手機錢包繳納"));
    playTone(392,0.3,"sine",0.06,262);
  },7000);
}
/* --- purchase / mortgage / home actions --- */
function buyHouse(def,method){
  var h=houseState(def.id);
  if(h.owned){showToast("這間已經是你的家了");return;}
  if(method!=="cash"&&!phState.accounts.bank){
    showToast("預設沒有銀行帳號：先去銀行分行櫃檯開戶或申請手機數位帳戶，領普發一萬後再買房",6200);return;}
  if(method==="cash"&&wallet.coins<def.price){
    showToast("現金不足 "+fmtMoney(def.price)+"，可改銀行轉帳或房貸分期（頭期款一成）",5600);return;}
  if(method==="bank"&&phState.bank<def.price){
    showToast("銀行餘額不足 "+fmtMoney(def.price)+"，可改房貸分期（頭期款一成）",5600);return;}
  var down=Math.round(def.price*0.1);
  if(method==="loan"&&phState.bank<down){
    showToast("頭期款需要 "+fmtMoney(down)+"（銀行餘額 "+fmtMoney(phState.bank)+
      "），先去工作賺錢或存錢吧",5600);return;}
  if(method==="cash"){wallet.coins-=def.price;
    phTxn("house","買房子 · "+def.name,-def.price,"現金");}
  else if(method==="bank"){phState.bank-=def.price;
    phTxn("house","買房子 · "+def.name,-def.price,"銀行轉帳");}
  else{phState.bank-=down;
    h.loan=def.price-down;h.monthly=mortgageMonthly(h.loan);h.payments=0;
    phTxn("house","買房子頭期款 · "+def.name,-down,"房貸分期");}
  h.owned=true;h.respawn=true;phSave();updateWallet();
  var refs=placeState&&placeState._houseRefs&&placeState._houseRefs[def.id];
  if(refs&&placeState.id===def.placeId){
    refs.doorCol.off=true;refs.door.rotation.y=-1.15;
    refs.door.position.x=def.x-0.95;
  }
  /* 待售條子撕掉，換上已售出；門口不會站警察/保安，
     除非你自己雇保全（房子面板可雇） */
  refreshHouseSign(def);
  if(placeState&&placeState.id===def.placeId)
    placeState.npcs.slice().forEach(function(n){
      if(n.trespassPolice===def.id)
        npcLeave(n,def.x+(n.p.g.position.x<def.x?-18:18),def.z+18,9000);
    });
  phNotify("恭喜買房","「"+def.name+"」（"+def.addr+"）已過戶成為你的家，待售條子已撕掉換成「已售出 · 我的家」。可合法進出、放家具、停車；門口不會站警察，要保全可在房子面板自己雇。","houses");
  showToast("🎉 買下「"+def.name+"」了！待售條子撕掉了，招牌換成「已售出 · 我的家」，門口不會站警察/保安",6800);
  playTone(1046,0.25,"sine",0.06,1568);
  openHousePanel(def);
}
function goHome(def){
  var arrive=function(){
    player.x=def.x-1.2;player.z=def.z+3.4;player.yaw=0.35;
    player.velX=0;player.velZ=0;player.groundY=placeGroundY();
    player.y=player.groundY;
    setLoc(def.name+"（我的家）",def.addr);
    showToast("回到家了。家具、置物、休息、停車都在門口面板管理",5200);
  };
  if(player.mode==="place"&&player.placeId===def.placeId)arrive();
  else{enterPlace(def.placeId);setTimeout(arrive,900);}
}
function houseAction(act){
  var parts=act.split(":"),kind=parts[0];
  if(kind==="close"){closePanels();return;}
  if(kind==="pay-fine-now"){closePanels();phPayFine();return;}
  var def=houseDef(parts[1]);
  var priv=PRIVATE_HOUSES.filter(function(p){return p.id===parts[1];})[0];
  if(kind==="doorbell"&&priv){
    closePanels();
    if(Math.random()<0.4){
      var refs=placeState&&placeState._houseRefs&&placeState._houseRefs[priv.id];
      if(refs){refs.doorCol.off=true;refs.door.rotation.y=-1.1;
        refs.door.position.x=priv.x-0.95;
        setTimeout(function(){if(refs.doorCol){refs.doorCol.off=false;
          refs.door.rotation.y=0;refs.door.position.x=priv.x;}},90000);}
      showToast("屋主開門：「進來坐坐吧，參觀一下沒關係。」受邀進入不違法（90秒）",6200);
      playTone(880,0.15,"sine",0.05,1175);
    }else{
      showToast("屋主：「不好意思，現在不方便。」私人住宅未受邀不能進去喔",5200);
      playTone(660,0.15,"sine",0.04,520);
    }
    return;
  }
  if(kind==="force"){
    closePanels();
    var target=def||priv;
    if(target)trespass(target,!!def);
    return;
  }
  if(kind==="furn-pickup"||kind==="furn-carry"||kind==="furn-deliver"){
    var store=FURN_STORES[parts[1]]||FURN_STORES.changhua;
    var itemId=parts[2],d=FURN_DEFS[itemId];
    if(!d)return;
    if(kind==="furn-carry"){
      var hasCar=(typeof VEH!=="undefined")&&(VEH.type==="car"||VEH.owned.car);
      if(!hasCar){
        showToast("大型家具要自己開車載：先到車輛面板買/租汽車，或到彰化店配送到家",6200);
        return;}
    }
    if(kind==="furn-deliver"){
      var def2=houseDef(parts[3]);
      if(!def2||!houseOwned(def2.id)){
        showToast("先買一間房子，才能配送到家",4800);return;}
      if(!furnPay(d.price+store.fee,"家具配送 · "+d.name+" → "+def2.name))
        return;
      if(!phState.deliveries)phState.deliveries=[];
      var order={id:"DL"+Date.now().toString(36),itemId:itemId,
        houseId:def2.id,store:store.id,fee:store.fee,install:store.install,
        status:"shipping",etaAt:Date.now()+store.etaSec*1000,
        createdAt:Date.now()};
      phState.deliveries.push(order);phSave();
      closePanels();
      phNotify("家具配送訂單","「"+d.name+"」配送到「"+def2.name+
        "」，約 "+store.etaSec+" 秒送達，含搬上樓與安裝。配送員到門口會通知你確認收貨。","houses");
      showToast("🚚 已下單配送「"+d.name+"」到「"+def2.name+
        "」，約 "+store.etaSec+" 秒送達（含安裝）",6200);
      playTone(1046,0.18,"sine",0.05,1568);
      return;
    }
    if(!furnPay(d.price,"家具自取 · "+d.name))return;
    if(!phState.furnitureStorage)phState.furnitureStorage=[];
    phState.furnitureStorage.push(itemId);phSave();
    showToast(kind==="furn-carry"
      ?"🚗 已自己開車載走「"+d.name+"」，存入家具倉庫，回家擺放"
      :"🛋 已自取「"+d.name+"」，存入家具倉庫，回家擺放",5600);
    playTone(1046,0.18,"sine",0.05,1568);
    openFurnPanel(itemId,store.id);
    return;
  }
  if(kind==="deliver-confirm"){
    var order2=(phState.deliveries||[]).filter(function(o){
      return o.id===parts[1];})[0];
    if(!order2||order2.status!=="arrived"){
      showToast("配送還沒到達，或已收貨",4200);return;}
    var def3=houseDef(order2.houseId),h3=houseState(order2.houseId);
    order2.status="done";order2.doneAt=Date.now();
    /* install included: auto-place if a slot is free */
    var used2={};h3.placed.forEach(function(pl){used2[pl.slot]=1;});
    var slot2=-1;
    for(var si2=0;si2<HOUSE_SLOTS.length;si2++)
      if(!used2[si2]){slot2=si2;break;}
    if(order2.install&&slot2>=0){
      h3.placed.push({itemId:order2.itemId,slot:slot2,rot:0});
      rebuildHouseFurniture(def3);
      showToast("✅ 已確認收貨，配送員把「"+FURN_DEFS[order2.itemId].name+
        "」搬進屋安裝好了，可旋轉/收回",6200);
    }else{
      if(!phState.furnitureStorage)phState.furnitureStorage=[];
      phState.furnitureStorage.push(order2.itemId);
      showToast("✅ 已確認收貨，「"+FURN_DEFS[order2.itemId].name+
        "」進屋存入家具倉庫，可擺放",6200);
    }
    phSave();closePanels();
    /* delivery crew + truck leave once received */
    var dsc=placeState&&placeState._deliveryScene&&
      placeState._deliveryScene[order2.id];
    if(dsc&&def3){
      npcLeave(dsc.entry,def3.x+18,def3.z+18,9000);
      var truck=dsc.truck;
      setTimeout(function(){if(truck.parent)truck.parent.remove(truck);},
        2500);
      delete placeState._deliveryScene[order2.id];
      if(placeState._deliverySpawned)
        delete placeState._deliverySpawned[order2.id];
    }
    playTone(1046,0.2,"sine",0.06,1568);
    return;
  }
  if(kind==="goto-house"&&def){closePhone();closePanels();
    enterPlace(def.placeId);
    setTimeout(function(){
      player.x=def.x;player.z=def.z+11;player.yaw=0;
      player.groundY=placeGroundY();player.y=player.groundY;
      showToast(houseOwned(def.id)
        ?"到家了「"+def.name+"」（已售出 · 我的家），門口點面板管理房子"
        :"到了待售屋「"+def.name+"」門口，點門口看屋/買房子",5200);
    },900);
    return;}
  if(kind==="goto-store"){closePhone();closePanels();
    enterPlace(parts[1]);
    setTimeout(function(){
      var st=parts[1]==="changhua-city"?[24,168]:[72,100];
      player.x=st[0];player.z=st[1];player.yaw=0;
      player.groundY=placeGroundY();player.y=player.groundY;
      showToast("到了水豚家具門口，走進去挑沙發、床、櫃子、燈具、家電",5600);
    },900);
    return;}
  if(!def)return;
  var h=houseState(def.id);
  if(kind==="buy-cash")buyHouse(def,"cash");
  else if(kind==="buy-bank")buyHouse(def,"bank");
  else if(kind==="buy-loan")buyHouse(def,"loan");
  else if(kind==="go-home"){closePhone();closePanels();goHome(def);}
  else if(kind==="pay-loan"){
    if(h.loan<=0){showToast("房貸已清償");return;}
    if(!phState.accounts.bank){
      showToast("預設沒有銀行帳號：先去銀行分行櫃檯開戶或申請手機數位帳戶",6200);return;}
    var mortgageDebt=phState.bank<h.monthly;
    phState.bank-=h.monthly;h.payments++;
    h.loan=Math.max(0,h.loan-Math.round(h.monthly*0.92));
    phTxn("mortgage","房貸月付 · "+def.name,-h.monthly,"銀行扣款");
    phSave();updateWallet();
    showToast("房貸已繳第 "+h.payments+" 期，剩餘 "+fmtMoney(h.loan)+
      (mortgageDebt?"（銀行餘額不足，差額已變欠款負餘額）":""),6200);
    if(phOpen)renderPhone();else openHousePanel(def);
  }
  else if(kind==="hire-guard"){
    if(!phState.accounts.bank){
      showToast("預設沒有銀行帳號：先開戶再雇保全（銀行扣款）",5600);return;}
    if(phState.bank<GUARD_PRICE){
      showToast("銀行餘額不足 "+fmtMoney(GUARD_PRICE)+"，雇保全要先有錢",5600);
      return;}
    phState.bank-=GUARD_PRICE;
    var base=Math.max(Date.now(),h.guardUntil||0);
    h.guardUntil=base+GUARD_DAYS*86400000;
    phTxn("guard","雇保全 · "+def.name+"（"+GUARD_DAYS+"天）",
      -GUARD_PRICE,"銀行轉帳");
    phSave();updateWallet();
    spawnHouseGuard(def);
    showToast("🛡 保全到門口站崗了，合約到 "+
      new Date(h.guardUntil).toLocaleDateString("zh-TW")+
      "。這是你雇的保全，不是警察",6400);
    playTone(880,0.2,"sine",0.05,1175);
    if(phOpen)renderPhone();else openHousePanel(def);
  }
  else if(kind==="dismiss-guard"){
    h.guardUntil=0;phSave();
    removeHouseGuard(def);
    showToast("保全已解雇離開，門口不再站人",4800);
    if(phOpen)renderPhone();else openHousePanel(def);
  }
  else if(kind==="rest"){
    wallet.satiety=100;updateWallet();closePanels();
    showToast("在家休息好了，飽足全滿。這是你的家，合法進出",4800);
    playTone(880,0.2,"sine",0.05,1180);
  }
  else if(kind==="respawn"){
    HOUSE_LISTINGS.forEach(function(o){houseState(o.id).respawn=false;});
    h.respawn=true;phSave();openHousePanel(def);
    showToast("已把「"+def.name+"」設為回家/重生地點",4200);
  }
  else if(kind==="guests"){
    h.guestsOpen=!h.guestsOpen;phSave();openHousePanel(def);
    showToast(h.guestsOpen?"訪客模式開放：朋友可進來參觀":
      "訪客模式關閉：未受邀玩家闖入會觸發警報",4800);
  }
  else if(kind==="park"){
    closePanels();
    if(typeof VEH!=="undefined"&&VEH.type){
      vehDismount(true);
      showToast("車停在自家停車位，免費",4200);
    }else showToast("這是你的停車位，騎車/開車來這裡下車免費停車",4800);
  }
  else if(kind==="furn-place"){
    var idx=+parts[2],itemId2=phState.furnitureStorage[idx];
    if(!itemId2)return;
    var used={};h.placed.forEach(function(pl){used[pl.slot]=1;});
    var slot=-1;
    for(var si=0;si<HOUSE_SLOTS.length;si++)if(!used[si]){slot=si;break;}
    if(slot<0){showToast("家裡擺滿了，先收回一件家具",4200);return;}
    phState.furnitureStorage.splice(idx,1);
    h.placed.push({itemId:itemId2,slot:slot,rot:0});
    phSave();rebuildHouseFurniture(def);
    showToast("已擺放「"+FURN_DEFS[itemId2].name+"」到家裡",4200);
    if(phOpen)renderPhone();else openHousePanel(def);
  }
  else if(kind==="furn-rotate"){
    var pl=h.placed[+parts[2]];if(!pl)return;
    pl.rot=((pl.rot||0)+1)%4;phSave();rebuildHouseFurniture(def);
    showToast("已旋轉「"+FURN_DEFS[pl.itemId].name+"」",3600);
    if(phOpen)renderPhone();else openHousePanel(def);
  }
  else if(kind==="furn-retrieve"){
    var pl2=h.placed[+parts[2]];if(!pl2)return;
    h.placed.splice(+parts[2],1);
    phState.furnitureStorage.push(pl2.itemId);
    phSave();rebuildHouseFurniture(def);
    showToast("已收回「"+FURN_DEFS[pl2.itemId].name+"」到家具倉庫",4200);
    if(phOpen)renderPhone();else openHousePanel(def);
  }
  else if(kind==="store-put"){
    var name=decodeURIComponent(parts.slice(2).join(":"));
    var it=inventory.filter(function(i){return i.name===name;})[0];
    if(!it){showToast("道具欄裡沒有這個物品");return;}
    removeItem(name,1);
    var ex=h.storage.filter(function(i){return i.name===name;})[0];
    if(ex)ex.count++;else h.storage.push({name:name,kind:it.kind,count:1});
    phSave();openHousePanel(def);
    showToast("已把「"+name+"」放進家裡置物櫃",4200);
  }
  else if(kind==="store-take"){
    var sit=h.storage[+parts[2]];if(!sit)return;
    addItem(sit.name,sit.kind,sit.count);
    h.storage.splice(+parts[2],1);phSave();openHousePanel(def);
    showToast("已拿回「"+sit.name+"」",4200);
  }
}
document.addEventListener("click",function(e){
  var b=e.target.closest&&e.target.closest("[data-hact]");
  if(b)houseAction(b.getAttribute("data-hact"));
});
/* --- furniture store (walk-in, original parody brand) --- */
function buildFurnitureStore(cx,cz,storeId){
  var store=FURN_STORES[storeId]||FURN_STORES.changhua;
  var W=36,D=26,H=6;
  pFloor(W+16,D+18,0xb9b3a4,cx,cz+4,0.01);
  pFloor(W,D,0xe6ddcb,cx,cz,0.04);
  for(var gx=-W/2+4;gx<W/2;gx+=4)pFloor(0.09,D-1,0xcac2ae,cx+gx,cz,0.05);
  pWall(W,H,0.4,"paint",cx,H/2,cz-D/2);pCol(cx,cz-D/2,W/2,0.35);
  pWall(0.4,H,D,"tile",cx-W/2,H/2,cz);pCol(cx-W/2,cz,0.35,D/2);
  pWall(0.4,H,D,"tile",cx+W/2,H/2,cz);pCol(cx+W/2,cz,0.35,D/2);
  /* glass curtain front with wide entrance */
  pWall(13,H,0.25,"glass",cx-11.5,H/2,cz+D/2);pCol(cx-11.5,cz+D/2,6.5,0.35);
  pWall(13,H,0.25,"glass",cx+11.5,H/2,cz+D/2);pCol(cx+11.5,cz+D/2,6.5,0.35);
  [-16,-8,8,16].forEach(function(dx){
    pWall(0.6,H,0.6,"cement",cx+dx,H/2,cz+D/2+0.4);pCol(cx+dx,cz+D/2+0.4,0.36,0.36);});
  pAcUnit(cx-W/2+1.2,4.6,cz-D/2+0.7,0);pAcUnit(cx+W/2-1.2,4.6,cz-D/2+0.7,0);
  pCyl(1.1,1.1,1.4,0xc8ccd0,cx-13,H+1.1,cz-8);            /* roof water tower */
  pBox(0.18,H,0.18,0x9aa2aa,cx+W/2-0.5,H/2,cz+D/2+0.3);   /* drain pipe */
  pBox(W,0.4,D,0xc7ced4,cx,H+0.2,cz);
  pBox(W,1.5,0.5,0xb45309,cx,H-0.4,cz+D/2+0.2);
  pSign("水豚家具 CapyHome",20,2.2,cx,H-0.4,cz+D/2+0.55,0,"#7c3f10",
    "#ffffff",store.policySign);
  pSign("家具店",8,1.2,cx,4.2,cz+D/2+0.4,0,"#b45309","#ffffff",
    store.delivery?"可配送到家 · 含安裝":"僅自取 / 自己開車載");
  for(var lx=-W/2+6;lx<W/2;lx+=9)pBox(4,0.12,1.1,0xfff6da,cx+lx,H-0.25,cz);
  /* display zones with real-proportion models + price signs */
  var displays=[
    ["sofa",-12,-7,0],["armchair",-7.5,-7,0],["rug",-10,-3.4,0],
    ["table",-1,-7,0],["bed",8.5,-7.5,0],["wardrobe",15,-8,0],
    ["bookshelf",-14.5,1.5,Math.PI/2],["desk",-8,2,0],["lamp",-3.5,2,0],
    ["fridge",2.5,1.5,0],["tv",8,2,0],["plant",13.5,2,0],
    ["pc",-12,7.2,0],["laptop",-6.5,7.2,0]];
  displays.forEach(function(dsp){
    var itemId=dsp[0],dx=cx+dsp[1],dz=cz+dsp[2];
    buildFurnitureMesh(itemId,dx,dz,dsp[3]);
    var d=FURN_DEFS[itemId];
    pSign(d.name+" "+fmtMoney(d.price),5.2,0.85,dx,2.55,dz+1.9,0,
      "#7c3f10","#ffffff",d.dims);
    pAct(dx,dz+2.6,d.name+" · "+d.dims,"看價格 / 購買",function(){
      openFurnPanel(itemId,storeId);},4.2);
  });
  /* counter + staff */
  pBox(8,1.1,1.3,0x8a6a4a,cx+10,0.55,cz+8.5);pCol(cx+10,cz+8.5,4,0.8);
  pSign("收銀 / 配送櫃台",8,1.0,cx+10,2.5,cz+9.2,0,"#7c3f10","#ffffff");
  pAct(cx+10,cz+11,"家具店櫃台","詢問配送",function(){
    showToast(store.counterText,6800);
  },4.6);
  pStaff(cx+10,cz+7,0,"家具店員",0xb45309,777);
  pNpcArea(cx-14,cz+4,cx+14,cz+10,5,0);
}
/* --- phone 房仲 app --- */
function houseAppHtml(){
  var html='<div class="phCard"><h3>住宅規則</h3><p>私人住宅門鎖著，'+
    "<b>未受邀直接進去會被告闖民宅</b>（屋主/鄰居報警、警察罰單＋賠償＋法院結算）。"+
    "公開店家、公共建築、車站、學校公共區可進；自己的家、受邀、任務授權可進民宅。</p></div>";
  var owned=HOUSE_LISTINGS.filter(function(h){return houseOwned(h.id);});
  if(owned.length){
    html+='<div class="phSec">我的家</div>';
    owned.forEach(function(def){
      var h=houseState(def.id);
      html+='<div class="phCard"><h3>'+def.name+(h.respawn?"（重生點）":"")+
        "</h3><p>"+def.addr+"<br>"+def.ping+"坪 · "+def.rooms+
        (h.loan>0?"<br>房貸剩餘 "+fmtMoney(h.loan)+"，月付 "+
          fmtMoney(h.monthly):"<br>房貸已清償")+
        "<br>已擺家具 "+h.placed.length+" 件 · 置物 "+h.storage.length+" 項"+
        (houseGuardActive(def)
          ?"<br>🛡 保全站門口，合約到 "+
            new Date(h.guardUntil).toLocaleDateString("zh-TW")
          :"<br>門口無人站崗（警察在派出所，接警才到場）")+"</p>"+
        '<div class="phRow"><button class="phBtn" data-hact="go-home:'+def.id+
        '">回家</button>'+
        (h.loan>0?'<button class="phBtn ghost" data-hact="pay-loan:'+def.id+
          '">繳一期房貸</button>':"")+"</div>"+
        '<div class="phRow"><button class="phBtn ghost" data-hact="hire-guard:'+
        def.id+'">'+(houseGuardActive(def)?"續約保全":"雇保全站門口")+" "+
        fmtMoney(GUARD_PRICE)+"/"+GUARD_DAYS+'天</button>'+
        (houseGuardActive(def)
          ?'<button class="phBtn ghost" data-hact="dismiss-guard:'+def.id+
            '">解雇保全</button>':"")+"</div>";
      h.placed.forEach(function(pl,i){
        html+='<div class="phRow"><span style="flex:1">'+
          FURN_DEFS[pl.itemId].name+'</span>'+
          '<button class="phMini" data-hact="furn-rotate:'+def.id+":"+i+'">旋轉</button>'+
          '<button class="phMini" data-hact="furn-retrieve:'+def.id+":"+i+'">收回</button></div>';
      });
      html+="</div>";
    });
  }
  if(phState.furnitureStorage&&phState.furnitureStorage.length){
    html+='<div class="phSec">家具倉庫（配送到家後擺放）</div>';
    phState.furnitureStorage.forEach(function(itemId,i){
      html+='<div class="phCard"><h3>'+FURN_DEFS[itemId].name+"</h3><p>"+
        FURN_DEFS[itemId].dims+"</p>"+
        (owned.length?owned.map(function(def){
          return '<button class="phBtn" data-hact="furn-place:'+def.id+":"+i+
            '">擺放到'+def.name+"</button>";}).join(" ")
          :"<p>先買一間房子，再把家具擺進去。</p>")+"</div>";
    });
  }
  html+='<div class="phCard"><h3>水豚家具 CapyHome</h3><p>可走進去的家具店：'+
    "沙發、桌椅、床、衣櫃、書櫃、書桌、立燈、冰箱、電視、盆栽、地毯、桌上型電腦與筆記型電腦（真實比例模型），"+
    "實體模型展示、標價與尺寸。彰化店可配送到家（配送費800、約90秒、含搬上樓與安裝，配送員到門口確認收貨）；花壇店僅自取，大型家具自己開車載。</p>"+
    '<div class="phRow"><button class="phBtn" data-hact="goto-store:changhua-city">'+
    '彰化市家具店</button><button class="phBtn ghost" '+
    'data-hact="goto-store:huatan-township">花壇鄉家具店</button></div></div>';
  if(phState.deliveries&&phState.deliveries.some(function(o){
      return o.status!=="done";})){
    html+='<div class="phSec">家具配送訂單</div>';
    phState.deliveries.forEach(function(o){
      if(o.status==="done")return;
      var hd=houseDef(o.houseId);
      html+='<div class="phCard"><h3>'+FURN_DEFS[o.itemId].name+" → "+
        (hd?hd.name:"")+"</h3><p>狀態："+
        (o.status==="arrived"?"已到家門口，等你確認收貨":
          "配送中，約 "+Math.max(0,Math.ceil((o.etaAt-Date.now())/1000))+" 秒送達")+
        "<br>配送費 "+fmtMoney(o.fee)+" · 含搬上樓與安裝</p>"+
        (o.status==="arrived"
          ?'<button class="phBtn" data-hact="deliver-confirm:'+o.id+
           '">確認收貨（搬進屋安裝）</button>'
          :hd?'<button class="phBtn ghost" data-hact="go-home:'+hd.id+
           '">先回家等配送</button>':"")+"</div>";
    });
  }
  var forSale=HOUSE_LISTINGS.filter(function(d){return !houseOwned(d.id);});
  html+='<div class="phSec">待售房屋（遊戲生成門牌，非真實住家）</div>';
  if(!forSale.length)
    html+='<div class="phCard"><p>待售房屋已全部售出，買下的房子在上面「我的家」。</p></div>';
  forSale.forEach(function(def){
    var h=houseState(def.id),down=Math.round(def.price*0.1);
    html+='<div class="phCard"><h3>'+def.name+
      '<span class="phPay">'+fmtMoney(def.price)+"</span></h3><p>"+def.addr+
      "<br>"+def.type+" · "+def.ping+"坪 · "+def.rooms+
      (def.mgmt?"<br>管理費 "+fmtMoney(def.mgmt)+"／月":"")+
      "<br>房屋稅約 "+fmtMoney(def.tax)+"／年 · 房貸頭期款一成 "+
      fmtMoney(down)+"，月付約 "+
      fmtMoney(mortgageMonthly(def.price-down))+"</p>"+
      '<div class="phRow"><button class="phBtn" data-hact="goto-house:'+
      def.id+'">前往看屋</button></div></div>';
  });
  return html;
}
/* --- build homes/stores when entering township/city places --- */
var _houseRuleToastShown=false;
var _enterPlaceOrigHouse=enterPlace;
enterPlace=function(id,spawn){
  _enterPlaceOrigHouse(id,spawn);
  if(id!=="huatan-township"&&id!=="changhua-city")return;
  setTimeout(function(){
    if(!placeState||placeState.id!==id||placeState._housesBuilt)return;
    placeState._housesBuilt=true;
    HOUSE_LISTINGS.forEach(function(def){
      if(def.placeId===id)buildHouseStructure(def,true);});
    PRIVATE_HOUSES.forEach(function(def){
      if(def.placeId===id)buildHouseStructure(def,false);});
    buildFurnitureStore(id==="changhua-city"?24:72,
      id==="changhua-city"?152:84,id==="changhua-city"?"changhua":"huatan");
    if(!_houseRuleToastShown){
      _houseRuleToastShown=true;
      showToast("住宅規則：私人住宅不可直接進去，強闖會被告闖民宅。待售屋可看屋買房，家具店可走進去挑家具",6800);
    }
  },650);
};
/* uninvited multiplayer peer inside my home -> alarm */
var _peerAlarmAt={};
setInterval(function(){
  /* expired guard contract: guard leaves, door stands empty again */
  if(player.mode==="place"&&placeState&&placeState._houseRefs)
    HOUSE_LISTINGS.forEach(function(def){
      var refs=placeState._houseRefs[def.id];
      if(refs&&refs.guardNpc&&!houseGuardActive(def)){
        removeHouseGuard(def);
        showToast("保全合約到期已離開，「"+def.name+"」門口不再站人",5200);
      }
    });
  if(player.mode!=="place"||typeof mpPeers==="undefined")return;
  HOUSE_LISTINGS.forEach(function(def){
    if(def.placeId!==player.placeId||!houseOwned(def.id))return;
    if(houseState(def.id).guestsOpen)return;
    Object.keys(mpPeers).forEach(function(pid){
      var rec=mpPeers[pid];
      if(rec.area!==def.placeId)return;
      var px=rec.p.g.position.x,pz=rec.p.g.position.z;
      if(Math.abs(px-def.x)<7&&Math.abs(pz-def.z)<6){
        if(_peerAlarmAt[pid]&&Date.now()-_peerAlarmAt[pid]<60000)return;
        _peerAlarmAt[pid]=Date.now();
        setChaseBanner("住家警報 · 未受邀玩家闖入你的家");
        showToast("🚨 住家警報：有未受邀玩家闖入「"+def.name+
          "」，已報警！對方將面臨闖民宅罰單與賠償",6200);
        phNotify("住家警報","未受邀玩家闖入「"+def.name+"」，已自動報警。","houses");
        playTone(880,0.3,"square",0.03,660);
        setTimeout(function(){setChaseBanner(null);},5000);
      }
    });
  });
},2000);



/* ================= phone browser: virtual sites + real URLs =======
   Virtual in-game sites (房仲/家具/時刻表/天氣/新聞/菜單/貢獻） with
   address bar, back/forward, reload, bookmarks and tabs. Real URLs
   can be typed: a confirmation warns about leaving the virtual web,
   nothing is auto-filled and no real personal data is stored; sites
   that block embedding get an external-browser button. */
var BROWSER_SITES={
 "capyhome.tw":{title:"水豚房仲",desc:"待售房屋、房貸試算、我的家"},
 "capyfurniture.tw":{title:"水豚家具",desc:"家具型錄、配送政策"},
 "thsr.capy.tw":{title:"高鐵時刻表（遊戲）",desc:"高鐵/台鐵/捷運班次概念"},
 "mrt.capy.tw":{title:"台中捷運綠線",desc:"18站路線與票價"},
 "weather.capy.tw":{title:"水豚天氣",desc:"現實天氣同步說明"},
 "news.capy.tw":{title:"水豚新聞",desc:"遊戲內新聞"},
 "ami.capy.tw":{title:"阿美素食（遊戲內頁）",desc:"菜單與營業時間"},
 "contrib.capy.tw":{title:"貢獻資料",desc:"待貢獻櫃位與審核說明"},
 "url.gov.capy":{title:"買網址 · 網址註冊",desc:"查詢、購買、續費 .capy 虛擬網址"}
};
var browserState={tabs:[{stack:["capyhome.tw"],idx:0}],active:0,
  pendingReal:null,iframeUrl:null,siteCache:{},siteList:null,checkResult:null};
function browserCurTab(){return browserState.tabs[browserState.active];}
function browserCurUrl(){
  var t=browserCurTab();return t.stack[t.idx]||"capyhome.tw";}
function browserGo(url){
  var t=browserCurTab();
  t.stack=t.stack.slice(0,t.idx+1);t.stack.push(url);t.idx++;
  browserState.pendingReal=null;browserState.iframeUrl=null;
  renderPhone();
}
function browserSitePrice(label){
  return label.length<=4?50000:(label.length<=6?20000:8000);
}

function siteExpiryText(st){
  if(!st||!st.expiresAt)return "";
  var d=new Date(st.expiresAt);
  var ds=d.getFullYear()+"/"+(d.getMonth()+1)+"/"+d.getDate();
  return st.expired?(" · <b>已到期（"+ds+"）</b>"):(" · 到期 "+ds);
}
function browserRegistrarPage(){
  /* url.gov.capy: official in-game registrar for .capy domains */
  if(browserState.siteList===null&&window.__siteBridge){
    browserState.siteList=[];
    window.__siteBridge.list().then(function(r){
      browserState.siteList=r.items||[];
      if(phOpen&&phApp==="browser")renderPhone();
    },function(){});
  }
  var cr=browserState.checkResult;
  var html='<div class="phCard"><h3>買網址 · 網址註冊</h3><p>'+
    "url.gov.capy 是遊戲官方網址註冊入口。.capy 是遊戲專用網域後綴，"+
    "買下後其他玩家可用手機瀏覽器輸入你的網址開啟你的網站（商店/房仲/家具/個人頁）。"+
    "<br>虛擬網址只在遊戲內存在，不會真的註冊現實網域，也不可冒充政府、銀行或現實品牌；"+
    "新網站送後台審核，核准後公開。買下後一年期，到期可續費。</p>"+
    '<div class="phRow"><input id="regDomain" type="text" aria-label="查詢虛擬網址" '+
    'placeholder="輸入想買的網址，例如 myshop.capy" value="'+
    phEsc(cr?cr.domain:"")+'" '+
    'style="flex:1;min-width:0;padding:10px;border-radius:10px;border:1px solid #ccc">'+
    '<button class="phBtn" data-browser-check="1">查詢可用性</button></div>';
  if(cr){
    if(cr.available)
      html+="<p>✅ <b>"+phEsc(cr.domain)+"</b> 可以購買，年費 <b>"+
        fmtMoney(cr.price)+" 水豚台幣/年</b>。填好下面資料即可購買。</p>";
    else
      html+="<p>❌ <b>"+phEsc(cr.domain)+"</b> 不能購買："+
        phEsc(cr.reason||"已被買走")+
        (cr.price?("（年費 "+fmtMoney(cr.price)+" 水豚台幣）"):"")+"</p>";
  }
  html+="<p>年費：7字以上 8,000／5–6字 20,000／4字以下 50,000 水豚台幣"+
    "（銀行扣款，需登入帳號，每帳號最多 5 個）</p></div>";
  /* buy form (same ids the buy handler reads) */
  html+='<div class="phCard"><h3>購買虛擬網址並建立網站</h3>'+
    '<input id="siteDomain" type="text" aria-label="虛擬網址" '+
    'placeholder="例如 myshop.capy" value="'+
    phEsc(cr&&cr.available?cr.domain:"")+'" '+
    'style="width:100%;padding:10px;border-radius:10px;border:1px solid #ccc;margin:4px 0">'+
    '<input id="siteTitle" type="text" aria-label="網站標題" '+
    'placeholder="網站標題（不可冒充品牌/政府/銀行）" style="width:100%;padding:10px;border-radius:10px;border:1px solid #ccc;margin:4px 0">'+
    '<select id="siteKind" aria-label="網站類型" '+
    'style="width:100%;padding:10px;border-radius:10px;border:1px solid #ccc;margin:4px 0">'+
    '<option value="shop">商店</option><option value="realestate">房仲</option>'+
    '<option value="furniture">家具</option><option value="personal">個人頁</option></select>'+
    '<input id="siteDesc" type="text" aria-label="網站簡介" '+
    'placeholder="簡介" style="width:100%;padding:10px;border-radius:10px;border:1px solid #ccc;margin:4px 0">'+
    '<textarea id="siteContent" aria-label="網站內容" rows="3" '+
    'placeholder="網站內容：商品、價格、介紹…" '+
    'style="width:100%;padding:10px;border-radius:10px;border:1px solid #ccc;margin:4px 0"></textarea>'+
    '<button class="phBtn" data-browser-buy="1">購買虛擬網址（一年期）並建立網站</button></div>';
  /* my sites: manage + renew */
  var mine=(browserState.siteList||[]).filter(function(st){return st.mine;});
  html+='<div class="phSec">我的網站</div>';
  if(!mine.length)
    html+='<div class="phCard"><p>還沒有你的網站（需登入帳號購買）。'+
      "買下後這裡可以開啟、編輯內容與續費。</p></div>";
  else html+=mine.map(function(st){
    var price=browserSitePrice(st.domain.slice(0,-5));
    return '<div class="phCard"><h3><button class="phMini" '+
      'data-browser-go="'+phEsc(st.domain)+'">'+phEsc(st.title)+
      "</button></h3><p>"+phEsc(st.domain)+
      (st.status!=="approved"?" · 待後台審核":" · 已核准公開")+
      siteExpiryText(st)+"<br>"+phEsc(st.description||"")+"</p>"+
      '<div class="phRow"><button class="phBtn" data-browser-go="'+
      phEsc(st.domain)+'">開啟 / 編輯內容</button>'+
      '<button class="phBtn ghost" data-browser-renew="'+phEsc(st.domain)+
      '">續費一年 '+fmtMoney(price)+"</button></div></div>";
  }).join("");
  return html;
}
function browserPlayerSitePage(host){
  var cached=browserState.siteCache[host];
  if(cached===undefined){
    browserState.siteCache[host]=null;
    if(window.__siteBridge){
      window.__siteBridge.get(host).then(function(r){
        browserState.siteCache[host]=r;
        if(phOpen&&phApp==="browser")renderPhone();
      },function(){
        browserState.siteCache[host]={ok:false,error:"讀取失敗，請重新整理"};
        if(phOpen&&phApp==="browser")renderPhone();
      });
    }else{
      browserState.siteCache[host]={ok:false,error:"網站服務載入中，請重新整理"};
    }
    return '<div class="phCard"><h3>'+phEsc(host)+'</h3><p>載入玩家網站中…</p></div>';
  }
  if(!cached||!cached.ok||!cached.site){
    return '<div class="phCard"><h3>'+phEsc(host)+'</h3><p>'+
      phEsc((cached&&cached.error)||"找不到這個虛擬網址")+
      "<br>虛擬網址只在遊戲瀏覽器存在，不會真的註冊現實網域。</p></div>";
  }
  var st=cached.site;
  var kindName={shop:"商店",realestate:"房仲",furniture:"家具",
    personal:"個人頁"}[st.kind]||st.kind;
  var html='<div class="phCard"><h3>'+phEsc(st.title)+"</h3><p>"+phEsc(host)+
    " · "+kindName+" · 站主 "+phEsc(st.ownerName)+
    (st.status!=="approved"?" · <b>待後台審核（只有你看得到）</b>":"")+
    siteExpiryText(st)+
    "<br>"+phEsc(st.description||"")+"</p>"+
    (st.mine?'<button class="phBtn ghost" data-browser-renew="'+phEsc(host)+
      '">續費一年 '+fmtMoney(browserSitePrice(host.slice(0,-5)))+
      "</button>":"")+"</div>";
  html+='<div class="phCard"><h3>網站內容</h3><p>'+
    phEsc(st.content||"（站主還沒寫內容）").split("\n").join("<br>")+"</p></div>";
  if(st.mine){
    html+='<div class="phCard"><h3>編輯我的網站</h3>'+
      '<input id="siteEditTitle" type="text" value="'+phEsc(st.title)+
      '" aria-label="網站標題" style="width:100%;padding:10px;border-radius:10px;border:1px solid #ccc;margin:4px 0">'+
      '<input id="siteEditDesc" type="text" value="'+phEsc(st.description||"")+
      '" aria-label="網站簡介" style="width:100%;padding:10px;border-radius:10px;border:1px solid #ccc;margin:4px 0">'+
      '<textarea id="siteEditContent" aria-label="網站內容" rows="4" '+
      'style="width:100%;padding:10px;border-radius:10px;border:1px solid #ccc;margin:4px 0">'+
      phEsc(st.content||"")+"</textarea>"+
      '<button class="phBtn" data-browser-site-update="'+phEsc(host)+
      '">儲存（重新送後台審核）</button></div>';
  }
  return html;
}
function browserVirtualPage(url){
  var host=url.split("/")[0].replace(/^www\./,"");
  if(host==="url.gov.capy")return browserRegistrarPage();
  if(/\.capy$/.test(host))return browserPlayerSitePage(host);
  var site=BROWSER_SITES[host];
  if(!site){
    /* search results over virtual sites */
    var q=url.replace(/^search:/,"");
    var hits=Object.keys(BROWSER_SITES).filter(function(h){
      var st=BROWSER_SITES[h];
      return (h+st.title+st.desc).indexOf(q)>=0;});
    if(!hits.length)hits=Object.keys(BROWSER_SITES);
    return '<div class="phCard"><h3>搜尋「'+phEsc(q)+'」</h3>'+
      "<p>遊戲內網站結果（輸入現實網址可開啟外部網站，開啟前會提示）。</p></div>"+
      hits.map(function(h){
        return '<div class="phCard"><h3><button class="phMini" '+
          'data-browser-go="'+h+'">'+BROWSER_SITES[h].title+"</button></h3>"+
          "<p>"+h+" · "+BROWSER_SITES[h].desc+"</p></div>";}).join("");
  }
  var body="";
  if(host==="capyhome.tw"){
    body=HOUSE_LISTINGS.map(function(def){
      var down=Math.round(def.price*0.1),sold=houseOwned(def.id);
      return '<div class="phCard"><h3>'+def.name+(sold?"（已售出 · 我的家）":"（待售）")+
        '<span class="phPay">'+fmtMoney(def.price)+"</span></h3><p>"+
        def.addr+"<br>"+def.type+" · "+def.ping+"坪 · "+def.rooms+
        (sold?"<br>這間已售出，是你的家，待售條子已撕掉。"
          :"<br>房貸頭期款一成 "+fmtMoney(down)+"，月付約 "+
            fmtMoney(mortgageMonthly(def.price-down)))+
        '</p><button class="phBtn" data-hact="'+
        (sold?"go-home:":"goto-house:")+def.id+'">'+
        (sold?"回家":"前往看屋")+"</button></div>";}).join("");
  }else if(host==="capyfurniture.tw"){
    body='<div class="phCard"><h3>配送政策</h3><p>彰化店：可配送到你的房子，'+
      "配送費 800，約 90 秒送達（遊戲時間），含搬上樓與安裝，配送員到門口確認收貨。<br>"+
      "花壇店：不配送，僅自取；大型家具自己開車載。</p>"+
      '<div class="phRow"><button class="phBtn" data-hact="goto-store:changhua-city">彰化店</button>'+
      '<button class="phBtn ghost" data-hact="goto-store:huatan-township">花壇店</button></div></div>'+
      Object.keys(FURN_DEFS).map(function(id){
        var d=FURN_DEFS[id];
        return '<div class="phCard"><h3>'+d.name+
          '<span class="phPay">'+fmtMoney(d.price)+"</span></h3><p>"+
          d.dims+" · "+d.desc+"</p></div>";}).join("");
  }else if(host==="thsr.capy.tw"){
    body='<div class="phCard"><h3>遊戲班表概念</h3><p>高鐵台北↔台中↔彰化（田中）、'+
      "台鐵台北↔彰化↔花壇、台北捷運台北車站↔台北101/世貿、台中捷運綠線全線18站。<br>"+
      "遊戲內列車約每26秒一班：到車站買票、刷閘門、月台上車。</p></div>";
  }else if(host==="mrt.capy.tw"){
    body='<div class="phCard"><h3>台中捷運綠線 18站</h3><p>'+
      TC_MRT_STATIONS.map(function(st){
        return st.code+" "+st.name;}).join(" → ")+
      "<br>票價 20–50 水豚台幣（高鐵台中→文心森林公園25、市政府30、北屯總站50）。"+
      "高鐵台中站西側連通口轉乘。</p></div>";
  }else if(host==="weather.capy.tw"){
    body='<div class="phCard"><h3>現實天氣同步</h3><p>手機「天氣」App 依目前遊戲地點'+
      "所在城市/鄉鎮查詢公開氣象（Open-Meteo），不使用你的精確定位。</p>"+
      '<button class="phBtn" data-ph="weather">打開天氣App</button></div>';
  }else if(host==="news.capy.tw"){
    body='<div class="phCard"><h3>水豚新聞</h3><p>台中捷運綠線轉乘開通：高鐵台中站連通口直達月台。<br>'+
      "花壇/彰化待售房屋上架，房貸頭期款一成。<br>"+
      "私人住宅不可闖入，強闖將被告闖民宅。<br>"+
      "水豚家具彰化店推出配送到家含安裝。</p></div>";
  }else if(host==="ami.capy.tw"){
    body='<div class="phCard"><h3>阿美素食（原尚展素食）</h3><p>'+
      "彰化火車站附近 · 中央里陳稜路231號（對面彰化鐵路醫院方向）<br>"+
      "10:00–19:30 下午不休息 · 星期三休息 · 只收現金 · 座位約十個<br>"+
      "招牌手工香菇素圓皮透有厚度、雙色醬花生香小辣；麵份量大加綠色蔬菜；"+
      "豆包內餡竹筍、燙青菜大份、豆包湯配料豐富而且湯可續；自製辣椒、口味清淡、價格平實。<br>"+
      "意麵/米粉45、刀削麵50、香椿麵/麻醬麵55、什錦麵90、"+
      "素圓40、涼圓35（非冬季週末，冬天停售）、豆包20、什錦湯60。</p>"+
      '<button class="phBtn" data-placego="ami">前往阿美素食</button></div>';
  }else if(host==="contrib.capy.tw"){
    body='<div class="phCard"><h3>貢獻資料</h3><p>不知道名稱的櫃位/辦公室標「待貢獻」，'+
      "填表送出 JSON 存伺服器待審核，核准後招牌換上真實名稱。</p>"+
      '<button class="phBtn" data-ph="openContrib">打開貢獻表單</button></div>';
  }
  return '<div class="phCard"><h3>'+site.title+"</h3><p>"+host+" · "+
    site.desc+"（遊戲內虛擬網站）</p></div>"+body;
}
function browserAppHtml(){
  var url=browserCurUrl(),t=browserCurTab();
  var host=url.split("/")[0].replace(/^www\./,"");
  var isVirtual=!!BROWSER_SITES[host]||url.indexOf("search:")===0||/\.capy$/.test(host);
  var bookmarked=(phState.bookmarks||[]).indexOf(url)>=0;
  var html='<div class="phRow" style="flex-wrap:wrap">'+
    browserState.tabs.map(function(tab,i){
      var u=tab.stack[tab.idx]||"";
      var title=BROWSER_SITES[u.split("/")[0].replace(/^www\./,"")]
        ?BROWSER_SITES[u.split("/")[0].replace(/^www\./,"")].title:u;
      return '<button class="phMini" data-browser-tab="'+i+'"'+
        (i===browserState.active?' style="background:#2563eb;color:#fff"':"")+
        ">分頁"+(i+1)+" · "+phEsc(String(title).slice(0,10))+"</button>";
    }).join("")+
    '<button class="phMini" data-browser-newtab="1">＋新分頁</button></div>';
  html+='<div class="phRow">'+
    '<button class="phMini" data-browser-back="1"'+(t.idx<=0?" disabled":"")+'>‹ 上一頁</button>'+
    '<button class="phMini" data-browser-fwd="1"'+
      (t.idx>=t.stack.length-1?" disabled":"")+'>下一頁 ›</button>'+
    '<button class="phMini" data-browser-reload="1">重新整理</button>'+
    '<button class="phMini" data-browser-bookmark="1">'+
      (bookmarked?"★ 已書籤":"☆ 書籤")+"</button></div>";
  html+='<div class="phRow"><input id="browserUrl" type="text" '+
    'value="'+phEsc(url)+'" aria-label="網址列" '+
    'placeholder="輸入遊戲內網站、搜尋字，或現實網址" '+
    'style="flex:1;min-width:0;padding:10px;border-radius:10px;border:1px solid #ccc">'+
    '<button class="phBtn" data-browser-nav="1">前往</button></div>';
  html+='<div class="phRow"><button class="phBtn" '+
    'data-browser-go="url.gov.capy">🌐 買網址（url.gov.capy）</button>'+
    '<button class="phBtn ghost" data-browser-go="capyhome.tw">瀏覽器首頁</button></div>';
  if(phState.bookmarks&&phState.bookmarks.length)
    html+='<div class="phRow" style="flex-wrap:wrap">'+
      phState.bookmarks.map(function(b){
        return '<button class="phMini" data-browser-go="'+phEsc(b)+'">★ '+
          phEsc(b)+"</button>";}).join("")+"</div>";
  if(browserState.pendingReal){
    var real=browserState.pendingReal;
    html+='<div class="phCard"><h3>即將開啟外部網站</h3><p>'+
      "你輸入的是現實網址：<b>"+phEsc(real)+"</b><br>"+
      "開啟後將離開遊戲內虛擬網站。瀏覽器不會自動填入帳號密碼、"+
      "不儲存真實個資；請勿在不信任的網站輸入密碼。</p>"+
      '<div class="phRow"><button class="phBtn" data-browser-real-iframe="1">'+
      "在遊戲內開啟</button>"+
      '<button class="phBtn ghost" data-browser-real-external="1">'+
      "在外部瀏覽器開啟</button>"+
      '<button class="phBtn ghost" data-browser-real-cancel="1">取消</button>'+
      "</div></div>";
  }else if(browserState.iframeUrl){
    html+='<div class="phCard"><h3>外部網站</h3><p>'+phEsc(browserState.iframeUrl)+
      "<br>若畫面空白，代表此網站不允許在遊戲內開啟，請用外部瀏覽器。</p>"+
      '<button class="phBtn" data-browser-real-external="1">在外部瀏覽器開啟</button></div>'+
      '<iframe id="browserFrame" title="外部網站" src="'+
      phEsc(browserState.iframeUrl)+'" sandbox="allow-scripts allow-forms '+
      'allow-popups" referrerpolicy="no-referrer" '+
      'style="width:100%;height:52dvh;border:1px solid #ccc;border-radius:12px;background:#fff"></iframe>';
  }else if(isVirtual){
    html+=browserVirtualPage(url);
  }else{
    html+='<div class="phCard"><h3>外部網站</h3><p>'+phEsc(url)+
      '</p><button class="phBtn" data-browser-real-confirm="1">開啟外部網站</button></div>';
  }
  html+='<div class="phSec">遊戲內網站</div><div class="phRow" style="flex-wrap:wrap">'+
    Object.keys(BROWSER_SITES).map(function(h){
      return '<button class="phMini" data-browser-go="'+h+'">'+
        BROWSER_SITES[h].title+"</button>";}).join("")+"</div>";
  /* player site directory (approved + mine) */
  if(browserState.siteList===null&&window.__siteBridge){
    browserState.siteList=[];
    window.__siteBridge.list().then(function(r){
      browserState.siteList=r.items||[];
      if(phOpen&&phApp==="browser")renderPhone();
    },function(){});
  }
  if(browserState.siteList&&browserState.siteList.length){
    html+='<div class="phSec">玩家網站目錄</div>'+
      browserState.siteList.map(function(st){
        return '<div class="phCard"><h3><button class="phMini" '+
          'data-browser-go="'+phEsc(st.domain)+'">'+phEsc(st.title)+
          "</button></h3><p>"+phEsc(st.domain)+" · 站主 "+
          phEsc(st.ownerName)+
          (st.status!=="approved"?" · 待審核（我的）":"")+
          (st.mine?siteExpiryText(st):"")+
          "<br>"+phEsc(st.description||"")+"</p></div>";
      }).join("");
  }
  /* buy a domain: entry to the registrar (form lives there) */
  if(host!=="url.gov.capy")
    html+='<div class="phCard"><h3>買網址（.capy）</h3><p>'+
      "想買自己的遊戲網址？到官方註冊入口查詢可用性、年費、購買與續費，"+
      "或在網址列輸入 url.gov.capy。</p>"+
      '<button class="phBtn" data-browser-go="url.gov.capy">'+
      "前往買網址 url.gov.capy</button></div>";
  return html;
}
document.addEventListener("click",function(e){
  var el=e.target.closest&&e.target.closest(
    "[data-browser-go],[data-browser-tab],[data-browser-newtab],"+
    "[data-browser-back],[data-browser-fwd],[data-browser-reload],"+
    "[data-browser-bookmark],[data-browser-nav],[data-browser-real-iframe],"+
    "[data-browser-real-external],[data-browser-real-cancel],"+
    "[data-browser-real-confirm],[data-browser-buy],"+
    "[data-browser-check],[data-browser-renew],"+
    "[data-browser-site-update]");
  if(!el)return;
  var t=browserCurTab();
  if(el.hasAttribute("data-browser-go")){
    browserGo(el.getAttribute("data-browser-go"));return;}
  if(el.hasAttribute("data-browser-tab")){
    browserState.active=+el.getAttribute("data-browser-tab");
    browserState.pendingReal=null;browserState.iframeUrl=null;
    renderPhone();return;}
  if(el.hasAttribute("data-browser-newtab")){
    browserState.tabs.push({stack:["capyhome.tw"],idx:0});
    browserState.active=browserState.tabs.length-1;
    browserState.pendingReal=null;browserState.iframeUrl=null;
    renderPhone();return;}
  if(el.hasAttribute("data-browser-back")){
    if(t.idx>0)t.idx--;
    browserState.pendingReal=null;browserState.iframeUrl=null;
    renderPhone();return;}
  if(el.hasAttribute("data-browser-fwd")){
    if(t.idx<t.stack.length-1)t.idx++;
    browserState.pendingReal=null;browserState.iframeUrl=null;
    renderPhone();return;}
  if(el.hasAttribute("data-browser-reload")){
    browserState.pendingReal=null;
    if(browserState.iframeUrl){
      var f=document.getElementById("browserFrame");
      if(f)f.src=browserState.iframeUrl;
    }
    renderPhone();showToast("已重新整理");return;}
  if(el.hasAttribute("data-browser-bookmark")){
    var url=browserCurUrl();
    if(!phState.bookmarks)phState.bookmarks=[];
    var bi=phState.bookmarks.indexOf(url);
    if(bi>=0)phState.bookmarks.splice(bi,1);
    else phState.bookmarks.push(url);
    phSave();renderPhone();return;}
  if(el.hasAttribute("data-browser-nav")){
    var input=document.getElementById("browserUrl");
    var raw=input?input.value.trim():"";
    if(!raw)return;
    var host=raw.replace(/^https?:\/\//,"").split("/")[0]
      .replace(/^www\./,"").toLowerCase();
    if(BROWSER_SITES[host]||/\.capy$/.test(host)){browserGo(host);return;}
    if(/^[^\s]+\.[^\s]+$/.test(raw.replace(/^https?:\/\//,""))){
      var real=/^https?:\/\//.test(raw)?raw:"https://"+raw;
      browserState.pendingReal=real;browserState.iframeUrl=null;
      renderPhone();return;
    }
    browserGo("search:"+raw);return;}
  if(el.hasAttribute("data-browser-real-confirm")){
    var cur=browserCurUrl();
    browserState.pendingReal=/^https?:\/\//.test(cur)?cur:"https://"+cur;
    renderPhone();return;}
  if(el.hasAttribute("data-browser-real-iframe")){
    var real2=browserState.pendingReal||browserCurUrl();
    browserState.iframeUrl=/^https?:\/\//.test(real2)?real2:"https://"+real2;
    browserState.pendingReal=null;
    var tt=browserCurTab();
    tt.stack=tt.stack.slice(0,tt.idx+1);
    tt.stack.push(browserState.iframeUrl);tt.idx++;
    renderPhone();return;}
  if(el.hasAttribute("data-browser-real-external")){
    var real3=browserState.pendingReal||browserState.iframeUrl||browserCurUrl();
    var url3=/^https?:\/\//.test(real3)?real3:"https://"+real3;
    window.open(url3,"_blank","noopener,noreferrer");
    showToast("已在外部瀏覽器開啟（若被攔截，請允許彈出視窗）",4800);
    return;}
  if(el.hasAttribute("data-browser-real-cancel")){
    browserState.pendingReal=null;renderPhone();return;}
  if(el.hasAttribute("data-browser-check")){
    var q=((document.getElementById("regDomain")||{}).value||"")
      .trim().toLowerCase().replace(/^www\./,"");
    if(q&&q.indexOf(".")<0)q=q+".capy";
    if(!q){showToast("先輸入想查詢的網址，例如 myshop.capy",4200);return;}
    if(!window.__siteBridge){showToast("網站服務載入中，請稍後再試",4200);return;}
    window.__siteBridge.check(q).then(function(r){
      browserState.checkResult=r;
      if(phOpen&&phApp==="browser")renderPhone();
    },function(){showToast("查詢失敗，請稍後再試",4200);});
    return;}
  if(el.hasAttribute("data-browser-renew")){
    var rdom=el.getAttribute("data-browser-renew");
    var rprice=browserSitePrice(rdom.slice(0,-5));
    if(phState.bank<rprice){
      showToast("銀行餘額不足 "+fmtMoney(rprice)+" 水豚台幣，先去工作賺錢吧",5200);
      return;}
    if(!window.__siteBridge){showToast("網站服務載入中，請稍後再試",4200);return;}
    /* server charges the saved bank balance; client never deducts first */
    window.__siteBridge.renew(rdom).then(function(r){
      if(!r.ok){showToast(r.error||"續費失敗",5600);return;}
      if(typeof r.balance==="number")phState.bank=r.balance;
      else phState.bank-=(r.price||rprice);
      phTxn("domain","虛擬網址續費 · "+rdom,-(r.price||rprice),"銀行扣款");
      phSave();updateWallet();
      delete browserState.siteCache[rdom];
      browserState.siteList=null;
      showToast("🎉 "+rdom+" 已續費一年",5600);
      renderPhone();
    },function(){showToast("續費失敗，請稍後再試",4800);});
    return;}
  if(el.hasAttribute("data-browser-buy")){
    var domain=(document.getElementById("siteDomain")||{}).value||"";
    domain=domain.trim().toLowerCase().replace(/^www\./,"");
    var title=(document.getElementById("siteTitle")||{}).value||"";
    var kind=(document.getElementById("siteKind")||{}).value||"personal";
    var desc=(document.getElementById("siteDesc")||{}).value||"";
    var content=(document.getElementById("siteContent")||{}).value||"";
    if(!/^[a-z0-9][a-z0-9-]{2,29}\.capy$/.test(domain)){
      showToast("虛擬網址格式：3–30字英文/數字/連字號 + .capy（例如 myshop.capy）",5200);
      return;}
    if(!title.trim()){showToast("請填網站標題",4200);return;}
    var price=browserSitePrice(domain.slice(0,-5));
    if(phState.bank<price){
      showToast("銀行餘額不足 "+fmtMoney(price)+" 水豚台幣，先去工作賺錢吧",5200);
      return;}
    if(!window.__siteBridge){showToast("網站服務載入中，請稍後再試",4200);return;}
    showToast("正在購買虛擬網址 "+domain+"…",4200);
    /* server charges the saved bank balance and returns the new
       balance; the client never deducts first, so a created site
       is always paid and a failed registration never charges */
    window.__siteBridge.register({domain:domain,title:title.trim(),
      kind:kind,description:desc.trim(),content:content.trim()})
    .then(function(r){
      if(!r.ok){showToast(r.error||"購買失敗",5600);return;}
      if(typeof r.balance==="number")phState.bank=r.balance;
      else phState.bank-=(r.price||price);
      phTxn("domain","買虛擬網址 · "+domain,-(r.price||price),"銀行扣款");
      phSave();updateWallet();
      delete browserState.siteCache[domain];
      browserState.siteList=null;browserState.checkResult=null;
      phNotify("虛擬網址已買下",domain+" 已建立，送後台審核中；核准後其他玩家可用手機瀏覽器開啟。你現在可先預覽。","browser");
      showToast("🎉 已買下 "+domain+"，送後台審核中（你可先預覽）",6200);
      browserGo(domain);
    },function(){showToast("購買失敗，請稍後再試",4800);});
    return;}
  if(el.hasAttribute("data-browser-site-update")){
    var domain2=el.getAttribute("data-browser-site-update");
    var title2=(document.getElementById("siteEditTitle")||{}).value||"";
    var desc2=(document.getElementById("siteEditDesc")||{}).value||"";
    var content2=(document.getElementById("siteEditContent")||{}).value||"";
    if(!window.__siteBridge)return;
    window.__siteBridge.update({domain:domain2,title:title2.trim(),
      description:desc2.trim(),content:content2.trim()})
    .then(function(r){
      if(!r.ok){showToast(r.error||"儲存失敗",5200);return;}
      delete browserState.siteCache[domain2];
      browserState.siteList=null;
      showToast("網站已儲存，重新送後台審核",5200);
      renderPhone();
    },function(){showToast("儲存失敗，請稍後再試",4800);});
    return;}
});


}
