'use strict';
// Well-known songs for the guessing game, by language and decade: title|singer.
// "now" is 2020 and later. Only names; the songs are looked up when they are played.
const LANGUAGES = { zh: '華語', nan: '台語', yue: '粵語', en: 'English', ja: '日本語', ko: '한국어' };

const SONGS = {
  zh: {
    80: '我只在乎你|鄧麗君;酒矸倘賣無|蘇芮;讀你|蔡琴;童年|羅大佑;大約在冬季|齊秦;一無所有|崔健;青蘋果樂園|小虎隊;夢醒時分|陳淑樺;我是不是你最疼愛的人|潘越雲;就在今夜|丘丘合唱團;一場遊戲一場夢|王傑;冬天裡的一把火|費翔',
    90: '愛如潮水|張信哲;吻別|張學友;忘情水|劉德華;新不了情|萬芳;紅豆|王菲;心太軟|任賢齊;姐妹|張惠妹;領悟|辛曉琪;為愛痴狂|劉若英;浪人情歌|伍佰;心動|林曉培;擁抱|五月天;太委屈|陶晶瑩;鬼迷心竅|李宗盛;飄洋過海來看你|娃娃',
    '00': '晴天|周杰倫;江南|林俊傑;至少還有你|林憶蓮;情非得已|庾澄慶;遇見|孫燕姿;倔強|五月天;勇氣|梁靜茹;十年|陳奕迅;流星雨|F4;Super Star|S.H.E;說愛你|蔡依林;隱形的翅膀|張韶涵;背叛|曹格;你是我的眼|蕭煌奇;旅行的意義|陳綺貞;老鼠愛大米|楊臣剛;曖昧|楊丞琳;我們的愛|F.I.R.',
    10: '小幸運|田馥甄;告白氣球|周杰倫;平凡之路|朴樹;演員|薛之謙;年少有為|李榮浩;光年之外|鄧紫棋;修煉愛情|林俊傑;體面|于文文;成都|趙雷;小蘋果|筷子兄弟;說散就散|袁婭維;你，好不好？|周興哲;煎熬|李佳薇;芒種|音闕詩聽',
    now: '刻在我心底的名字|盧廣仲;孤勇者|陳奕迅;好不容易|告五人;如果呢|鄭潤澤;最偉大的作品|周杰倫;若月亮沒來|王宇宙Leto;向雲端|小霞;星辰大海|黃霄雲;踏山河|是七叔呢;白月光與硃砂痣|大籽;錯位時空|艾辰;漠河舞廳|柳爽;羅剎海市|刀郎;大風吹|王赫野',
  },
  nan: {
    80: '愛拚才會贏|葉啟田;心事誰人知|沈文程;惜別的海岸|江蕙;舞女|陳小雲;一支小雨傘|洪榮宏;金包銀|蔡秋鳳;紅燈碼頭|陳一郎;海海人生|陳盈潔',
    90: '向前走|林強;酒後的心聲|江蕙;歡喜就好|陳雷;愛情限時批|伍佰;車站|張秀卿;浪子的心情|葉啟田;志明與春嬌|五月天;世界第一等|劉德華;心肝寶貝|鳳飛飛;流浪到淡水|金門王與李炳輝;雙人枕頭|蔡小虎',
    '00': '家後|江蕙;阿嬤的話|蕭煌奇;我問天|翁立友;無字的情批|黃乙玲;晚安台灣|滅火器',
    10: '島嶼天光|滅火器;浪流連|茄子蛋;末班車|蕭煌奇;落雨聲|江蕙;捲菸|美秀集團',
  },
  yue: {
    80: '千千闋歌|陳慧嫻;Monica|張國榮;上海灘|葉麗儀;愛在深秋|譚詠麟;大地|Beyond;壞女孩|梅艷芳;月半小夜曲|李克勤;鐵血丹心|羅文、甄妮;誰明浪子心|王傑;沉默是金|許冠傑',
    90: '海闊天空|Beyond;紅日|李克勤;每天愛你多一些|張學友;容易受傷的女人|王菲;一生中最愛|譚詠麟;追|張國榮;似是故人來|梅艷芳;飄雪|陳慧嫻;今夜你會不會來|黎明',
    '00': 'K歌之王|陳奕迅;囍帖街|謝安琪;愛與誠|古巨基;下一站天后|Twins;小城大事|楊千嬅;好心分手|盧巧音;我的驕傲|容祖兒;無賴|鄭中基;電燈膽|鄧麗欣',
    10: '高山低谷|林奕匡;青春頌|許廷鏗;陀飛輪|陳奕迅;羅生門|麥浚龍、謝安琪;你瞞我瞞|陳柏宇;越難越愛|吳若希;女神|鄭欣宜',
    now: 'Master Class|姜濤;Warrior|MIRROR;留一天與你喘息|陳卓賢;記憶棉|MC 張天賦;黑之呼吸|洪嘉豪;一表人才|林家謙;E先生連環不幸事件|呂爵安',
  },
  en: {
    80: "Billie Jean|Michael Jackson;Like a Virgin|Madonna;Take On Me|a-ha;Livin' on a Prayer|Bon Jovi;Every Breath You Take|The Police;Sweet Child O' Mine|Guns N' Roses;Girls Just Want to Have Fun|Cyndi Lauper;Careless Whisper|George Michael;Africa|Toto;Never Gonna Give You Up|Rick Astley;Purple Rain|Prince;With or Without You|U2;I Wanna Dance with Somebody|Whitney Houston",
    90: 'My Heart Will Go On|Céline Dion;Wonderwall|Oasis;Smells Like Teen Spirit|Nirvana;...Baby One More Time|Britney Spears;I Want It That Way|Backstreet Boys;Wannabe|Spice Girls;Losing My Religion|R.E.M.;All I Want for Christmas Is You|Mariah Carey;Creep|Radiohead;Torn|Natalie Imbruglia;Zombie|The Cranberries;No Scrubs|TLC;Believe|Cher',
    '00': "Crazy in Love|Beyoncé;In the End|Linkin Park;Viva la Vida|Coldplay;Umbrella|Rihanna;Complicated|Avril Lavigne;Poker Face|Lady Gaga;Love Story|Taylor Swift;Lose Yourself|Eminem;Mr. Brightside|The Killers;You're Beautiful|James Blunt;Fallin'|Alicia Keys;I'm Yours|Jason Mraz;Since U Been Gone|Kelly Clarkson",
    10: 'Rolling in the Deep|Adele;Shape of You|Ed Sheeran;Uptown Funk|Mark Ronson;Happy|Pharrell Williams;Firework|Katy Perry;Shake It Off|Taylor Swift;Sorry|Justin Bieber;Counting Stars|OneRepublic;Radioactive|Imagine Dragons;Let It Go|Idina Menzel;bad guy|Billie Eilish;Havana|Camila Cabello;Call Me Maybe|Carly Rae Jepsen;What Makes You Beautiful|One Direction',
    now: 'Blinding Lights|The Weeknd;Levitating|Dua Lipa;drivers license|Olivia Rodrigo;As It Was|Harry Styles;Flowers|Miley Cyrus;Stay|The Kid LAROI;Anti-Hero|Taylor Swift;Espresso|Sabrina Carpenter;Birds of a Feather|Billie Eilish;Beautiful Things|Benson Boone;Heat Waves|Glass Animals;About Damn Time|Lizzo;Too Sweet|Hozier;Lose Control|Teddy Swims',
  },
  ja: {
    80: '赤いスイートピー|松田聖子;DESIRE|中森明菜;ルビーの指環|寺尾聰;ダンシング・ヒーロー|荻野目洋子;時の流れに身をまかせ|テレサ・テン;クリスマス・イブ|山下達郎;川の流れのように|美空ひばり;涙のリクエスト|チェッカーズ;人生いろいろ|島倉千代子;乾杯|長渕剛;雪國|吉幾三;プラスティック・ラブ|竹内まりや;Get Wild|TM NETWORK',
    90: 'チェリー|スピッツ;LOVE LOVE LOVE|DREAMS COME TRUE;負けないで|ZARD;SAY YES|CHAGE and ASKA;innocent world|Mr.Children;First Love|宇多田ヒカル;LOVEマシーン|モーニング娘。;CAN YOU CELEBRATE?|安室奈美恵;HOWEVER|GLAY;Forever Love|X JAPAN;真夏の果実|サザンオールスターズ;どんなときも。|槇原敬之;残酷な天使のテーゼ|高橋洋子',
    '00': '世界に一つだけの花|SMAP;雪の華|中島美嘉;天体観測|BUMP OF CHICKEN;島人ぬ宝|BEGIN;涙そうそう|夏川りみ;さくら|森山直太朗;粉雪|レミオロメン;千の風になって|秋川雅史;キセキ|GReeeeN;瞳をとじて|平井堅;TSUNAMI|サザンオールスターズ;secret base ～君がくれたもの～|ZONE;Everything|MISIA;青春アミーゴ|修二と彰;ハナミズキ|一青窈',
    10: 'Lemon|米津玄師;恋|星野源;前前前世|RADWIMPS;紅蓮華|LiSA;ヘビーローテーション|AKB48;マリーゴールド|あいみょん;Pretender|Official髭男dism;白日|King Gnu;女々しくて|ゴールデンボンバー;パプリカ|Foorin;にんじゃりばんばん|きゃりーぱみゅぱみゅ;打上花火|DAOKO',
    now: '夜に駆ける|YOASOBI;うっせぇわ|Ado;ドライフラワー|優里;炎|LiSA;KICK BACK|米津玄師;Bling-Bang-Bang-Born|Creepy Nuts;怪獣の花唄|Vaundy;きらり|藤井風;Subtitle|Official髭男dism;晩餐歌|tuki.;ライラック|Mrs. GREEN APPLE;水平線|back number',
  },
  ko: {
    80: '단발머리|조용필;붉은 노을|이문세;사랑하기 때문에|유재하;J에게|이선희;담다디|이상은;어젯밤 이야기|소방차;그것만이 내 세상|들국화;빙글빙글|나미;잊혀진 계절|이용;리듬 속의 그 춤을|김완선;희나리|구창모',
    90: "난 알아요|서태지와 아이들;보이지 않는 사랑|신승훈;잘못된 만남|김건모;캔디|H.O.T.;폼생폼사|젝스키스;I'm Your Girl|S.E.S.;내 남자친구에게|핑클;천생연분|솔리드;이별공식|R.ef;꿍따리샤바라|클론;초대|엄정화;트위스트 킹|터보;어머님께|god;사랑했지만|김광석",
    '00': 'Tell Me|원더걸스;Gee|소녀시대;거짓말|빅뱅;주문-MIROTIC|동방신기;No.1|보아;벌써 일년|브라운 아이즈;어머나|장윤정;쏘리 쏘리|슈퍼주니어;태양을 피하는 방법|비;10 Minutes|이효리;눈의 꽃|박효신;총 맞은 것처럼|백지영;보고 싶다|김범수',
    10: '강남스타일|싸이;봄날|방탄소년단;으르렁|EXO;CHEER UP|TWICE;뚜두뚜두|BLACKPINK;좋은 날|아이유;벚꽃 엔딩|버스커 버스커;내가 제일 잘 나가|2NE1;빨간 맛|레드벨벳;야생화|박효신;사랑을 했다|iKON;벌써 12시|청하;위아래|EXID;LATATA|(여자)아이들',
    now: 'Dynamite|방탄소년단;Next Level|aespa;ELEVEN|IVE;Hype Boy|NewJeans;ANTIFRAGILE|르세라핌;TOMBOY|(여자)아이들;아무노래|지코;사건의 지평선|윤하;헤어지자 말해요|박재정;첫 만남은 계획대로 되지 않아|TWS;APT.|로제;신호등|이무진',
  },
};

const ERAS = ['80', '90', '00', '10', 'now'];
const parse = (text) => text.split(';').map((s) => { const [title, singer] = s.split('|'); return { title, singer }; });

// Songs of one language, from one era or all of them.
function catalog(language, era = 'all') {
  if (!Object.hasOwn(SONGS, language)) return [];
  return ERAS.filter((e) => (era === 'all' || e === era) && SONGS[language][e]).flatMap((e) => parse(SONGS[language][e]));
}
const everySong = () => Object.keys(SONGS).flatMap((language) => catalog(language));
// For the setup page: which eras each language has.
const choices = Object.entries(LANGUAGES).map(([code, name]) => ({ code, name, eras: ERAS.filter((e) => SONGS[code][e]) }));

module.exports = { catalog, everySong, choices };
