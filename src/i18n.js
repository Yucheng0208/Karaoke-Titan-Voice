'use strict';
// Interface text. Columns follow LANGUAGES. Shared by the app and the phone page.
(function (root) {
  const LANGUAGES = {
    'zh-TW': '繁體中文', 'zh-CN': '简体中文', en: 'English', ja: '日本語', ko: '한국어',
    es: 'Español', fr: 'Français', de: 'Deutsch', pt: 'Português', vi: 'Tiếng Việt',
  };
  const TEXT = {
    // The app's name: a pun about singing in each language.
    appName: ['歌神上聲', '麦霸天下', 'Singcerely', '歌らオケ', '노래방구석', 'Encantados', 'EnChanté', 'Singsationell', 'Cantástico', 'Hay Hát'],
    colors: ['配色', '配色', 'Colors', '配色', '색상', 'Colores', 'Couleurs', 'Farben', 'Cores', 'Màu sắc'],
    accent: ['主色', '主色', 'Accent', 'メインカラー', '강조색', 'Principal', 'Accent', 'Akzent', 'Destaque', 'Màu chính'],
    background: ['背景色', '背景色', 'Background', '背景色', '배경색', 'Fondo', 'Fond', 'Hintergrund', 'Fundo', 'Màu nền'],
    search: ['搜尋', '搜索', 'Search', '検索', '검색', 'Buscar', 'Rechercher', 'Suchen', 'Buscar', 'Tìm'],
    searchHint: ['歌名、歌手，或貼上連結', '歌名、歌手，或粘贴链接', 'Song, artist, or paste a link', '曲名・歌手、またはリンクを貼り付け', '곡명, 가수 또는 링크 붙여넣기', 'Canción, artista o pega un enlace', 'Titre, artiste ou lien à coller', 'Titel, Interpret oder Link einfügen', 'Música, artista ou cole um link', 'Tên bài, ca sĩ hoặc dán liên kết'],
    songs: ['點歌', '点歌', 'Songs', '選曲', '선곡', 'Canciones', 'Chansons', 'Songs', 'Músicas', 'Chọn bài'],
    queue: ['待唱', '待唱', 'Up next', '予約', '예약곡', 'En cola', 'À suivre', 'Warteliste', 'Na fila', 'Chờ hát'],
    queueEmpty: ['歌單是空的', '歌单是空的', 'The queue is empty', '予約はありません', '예약곡이 없습니다', 'La cola está vacía', 'La file est vide', 'Die Warteliste ist leer', 'A fila está vazia', 'Danh sách đang trống'],
    idleTitle: ['今晚唱什麼？', '今晚唱什么？', 'What will you sing?', '今夜は何を歌う？', '오늘 밤 뭐 부를까요?', '¿Qué vas a cantar?', 'On chante quoi ?', 'Was singst du heute?', 'O que vamos cantar?', 'Tối nay hát gì?'],
    scan: ['手機掃描點歌', '手机扫码点歌', 'Scan to pick songs', 'スキャンして選曲', '스캔해서 선곡하기', 'Escanea para elegir', 'Scannez pour choisir', 'Scannen und auswählen', 'Escaneie para escolher', 'Quét mã để chọn bài'],
    sameWifi: ['手機要連同一個 Wi-Fi', '手机要连同一个 Wi-Fi', 'Use the same Wi-Fi', '同じ Wi-Fi に接続', '같은 Wi-Fi에 연결하세요', 'Usa la misma red Wi-Fi', 'Sur le même Wi-Fi', 'Im selben WLAN', 'Use o mesmo Wi-Fi', 'Dùng chung Wi-Fi'],
    play: ['播放', '播放', 'Play', '再生', '재생', 'Reproducir', 'Lecture', 'Abspielen', 'Tocar', 'Phát'],
    pause: ['暫停', '暂停', 'Pause', '一時停止', '일시정지', 'Pausa', 'Pause', 'Pause', 'Pausar', 'Tạm dừng'],
    replay: ['重唱', '重唱', 'Restart', '歌い直し', '다시 부르기', 'Repetir', 'Reprendre', 'Neustart', 'Recomeçar', 'Hát lại'],
    next: ['切歌', '切歌', 'Skip', '次の曲', '다음 곡', 'Siguiente', 'Passer', 'Weiter', 'Pular', 'Qua bài'],
    singNow: ['跳歌', '跳歌', 'Sing now', '今すぐ歌う', '바로 부르기', 'Cantar ya', 'Chanter', 'Jetzt singen', 'Cantar já', 'Hát ngay'],
    playNext: ['插播', '插播', 'Play next', '割り込み', '우선 예약', 'Poner después', 'En suivant', 'Als Nächstes', 'Tocar depois', 'Ưu tiên'],
    remove: ['刪除', '删除', 'Remove', '削除', '삭제', 'Quitar', 'Retirer', 'Entfernen', 'Remover', 'Xóa'],
    original: ['原唱', '原唱', 'Original', '原曲', '원곡', 'Original', 'Original', 'Original', 'Original', 'Bản gốc'],
    guide: ['導唱', '导唱', 'Guide', 'ガイド', '가이드', 'Guía', 'Guide', 'Begleitstimme', 'Guia', 'Hát mẫu'],
    karaoke: ['伴唱', '伴唱', 'Karaoke', 'カラオケ', '반주', 'Karaoke', 'Karaoké', 'Karaoke', 'Karaokê', 'Karaoke'],
    key: ['Key', 'Key', 'Key', 'キー', '키', 'Tono', 'Tonalité', 'Tonart', 'Tom', 'Tông'],
    tempo: ['速度', '速度', 'Speed', 'テンポ', '템포', 'Velocidad', 'Tempo', 'Tempo', 'Velocidade', 'Tốc độ'],
    captions: ['字幕', '字幕', 'Captions', '字幕', '자막', 'Subtítulos', 'Sous-titres', 'Untertitel', 'Legendas', 'Phụ đề'],
    mic: ['麥克風', '麦克风', 'Microphone', 'マイク', '마이크', 'Micrófono', 'Micro', 'Mikrofon', 'Microfone', 'Micro'],
    applause: ['掌聲', '掌声', 'Applause', '拍手', '박수', 'Aplausos', 'Applaudir', 'Applaus', 'Aplausos', 'Vỗ tay'],
    applauseBanner: ['來賓請掌聲鼓勵鼓勵！', '来宾请掌声鼓励鼓励！', 'Give it up for the singer!', '盛大な拍手をお願いします！', '큰 박수 부탁드립니다!', '¡Un fuerte aplauso!', 'On applaudit bien fort !', 'Bitte einen kräftigen Applaus!', 'Uma salva de palmas!', 'Xin một tràng pháo tay!'],
    sound: ['音效', '音效', 'Sound', '音質', '사운드', 'Sonido', 'Son', 'Klang', 'Som', 'Âm thanh'],
    settings: ['設定', '设置', 'Settings', '設定', '설정', 'Ajustes', 'Réglages', 'Einstellungen', 'Ajustes', 'Cài đặt'],
    fullScreen: ['全螢幕', '全屏', 'Full screen', '全画面', '전체 화면', 'Pantalla completa', 'Plein écran', 'Vollbild', 'Tela cheia', 'Toàn màn hình'],
    exitFullScreen: ['離開全螢幕', '退出全屏', 'Exit full screen', '全画面を終了', '전체 화면 종료', 'Salir', 'Quitter', 'Vollbild beenden', 'Sair', 'Thoát'],
    music: ['音樂', '音乐', 'Music', '音楽', '음악', 'Música', 'Musique', 'Musik', 'Música', 'Nhạc'],
    volume: ['音量', '音量', 'Volume', '音量', '음량', 'Volumen', 'Volume', 'Lautstärke', 'Volume', 'Âm lượng'],
    vocals: ['保留人聲', '保留人声', 'Vocals kept', 'ボーカル残量', '보컬 유지', 'Voz original', 'Voix gardée', 'Gesang behalten', 'Voz mantida', 'Giữ giọng hát'],
    bass: ['低音', '低音', 'Bass', '低音', '저음', 'Graves', 'Graves', 'Bass', 'Graves', 'Âm trầm'],
    mid: ['中音', '中音', 'Mid', '中音', '중음', 'Medios', 'Médiums', 'Mitten', 'Médios', 'Âm trung'],
    treble: ['高音', '高音', 'Treble', '高音', '고음', 'Agudos', 'Aigus', 'Höhen', 'Agudos', 'Âm cao'],
    echo: ['回音', '回音', 'Echo', 'エコー', '에코', 'Eco', 'Écho', 'Echo', 'Eco', 'Tiếng vọng'],
    echoTime: ['回音間隔', '回音间隔', 'Echo time', 'エコー間隔', '에코 간격', 'Tiempo de eco', 'Délai d’écho', 'Echozeit', 'Tempo do eco', 'Độ trễ vọng'],
    reverb: ['殘響', '混响', 'Reverb', 'リバーブ', '리버브', 'Reverberación', 'Réverbération', 'Hall', 'Reverberação', 'Độ vang'],
    channel: ['聲道', '声道', 'Channel', 'チャンネル', '채널', 'Canal', 'Canal', 'Kanal', 'Canal', 'Kênh'],
    stereo: ['立體聲', '立体声', 'Stereo', 'ステレオ', '스테레오', 'Estéreo', 'Stéréo', 'Stereo', 'Estéreo', 'Stereo'],
    left: ['左', '左', 'Left', '左', '왼쪽', 'Izq.', 'Gauche', 'Links', 'Esq.', 'Trái'],
    right: ['右', '右', 'Right', '右', '오른쪽', 'Der.', 'Droite', 'Rechts', 'Dir.', 'Phải'],
    input: ['麥克風裝置', '麦克风设备', 'Microphone device', 'マイク機器', '마이크 장치', 'Micrófono', 'Micro utilisé', 'Mikrofongerät', 'Microfone', 'Thiết bị micro'],
    output: ['耳機／喇叭', '耳机／扬声器', 'Headphones or speakers', 'ヘッドホン／スピーカー', '헤드폰/스피커', 'Auriculares o altavoces', 'Casque ou enceintes', 'Kopfhörer oder Lautsprecher', 'Fones ou alto-falantes', 'Tai nghe hoặc loa'],
    systemDefault: ['系統預設', '系统默认', 'System default', 'システム標準', '시스템 기본값', 'Predeterminado', 'Par défaut', 'Systemstandard', 'Padrão do sistema', 'Mặc định'],
    language: ['語言', '语言', 'Language', '言語', '언어', 'Idioma', 'Langue', 'Sprache', 'Idioma', 'Ngôn ngữ'],
    followSystem: ['跟隨系統', '跟随系统', 'Same as system', 'システムに合わせる', '시스템 언어', 'Como el sistema', 'Comme le système', 'Wie das System', 'Igual ao sistema', 'Theo hệ thống'],
    marquee: ['廣告跑馬燈（選填）', '广告跑马灯（选填）', 'Scrolling message (optional)', '流れる文字（任意）', '흐르는 문구(선택)', 'Mensaje en movimiento (opcional)', 'Message défilant (facultatif)', 'Lauftext (optional)', 'Mensagem rolante (opcional)', 'Dòng chữ chạy (tùy chọn)'],
    warmup: ['暖場影片或圖片', '暖场视频或图片', 'Warm-up videos or pictures', '待機中の動画・画像', '대기 화면 영상/사진', 'Vídeos o fotos de espera', 'Vidéos ou images d’attente', 'Videos oder Bilder für die Pause', 'Vídeos ou fotos de espera', 'Video hoặc ảnh chờ'],
    openFolder: ['打開資料夾', '打开文件夹', 'Open folder', 'フォルダを開く', '폴더 열기', 'Abrir carpeta', 'Ouvrir le dossier', 'Ordner öffnen', 'Abrir pasta', 'Mở thư mục'],
    folderHint: ['把影片或圖片放進這個資料夾，沒人唱歌時會自動輪播。跑馬燈寫在同資料夾的 marquee.txt。', '把视频或图片放进这个文件夹，没人唱歌时会自动轮播。跑马灯写在同一文件夹的 marquee.txt。', 'Put videos or pictures in this folder and they play whenever nobody is singing. Scrolling messages are in marquee.txt in the same folder.', 'このフォルダに動画や画像を入れると、歌っていない間に流れます。流れる文字は同じフォルダの marquee.txt にあります。', '이 폴더에 영상이나 사진을 넣으면 노래하지 않을 때 재생됩니다. 흐르는 문구는 같은 폴더의 marquee.txt에 있습니다.', 'Pon vídeos o fotos en esta carpeta y se mostrarán cuando nadie cante. Los mensajes están en marquee.txt, en la misma carpeta.', 'Placez des vidéos ou images dans ce dossier : elles défilent quand personne ne chante. Les messages sont dans marquee.txt, au même endroit.', 'Videos oder Bilder in diesem Ordner laufen, wenn niemand singt. Die Lauftexte stehen im selben Ordner in marquee.txt.', 'Coloque vídeos ou fotos nesta pasta para exibi-los quando ninguém canta. As mensagens ficam em marquee.txt, na mesma pasta.', 'Đặt video hoặc ảnh vào thư mục này để phát khi không có ai hát. Dòng chữ chạy nằm trong marquee.txt cùng thư mục.'],
    onePerLine: ['一行一則', '一行一条', 'One message per line', '1 行に 1 件', '한 줄에 하나씩', 'Un mensaje por línea', 'Un message par ligne', 'Eine Nachricht pro Zeile', 'Uma mensagem por linha', 'Mỗi dòng một nội dung'],
    fileCount: ['{n} 個檔案', '{n} 个文件', '{n} files', '{n} 件', '파일 {n}개', '{n} archivos', '{n} fichiers', '{n} Dateien', '{n} arquivos', '{n} tệp'],
    autoApplause: ['唱完自動鼓掌', '唱完自动鼓掌', 'Applause after each song', '歌い終わりに拍手', '노래가 끝나면 박수', 'Aplausos al terminar', 'Applaudir après chaque chanson', 'Applaus nach jedem Song', 'Aplausos ao terminar', 'Vỗ tay sau mỗi bài'],
    officialMv: ['官方 MV', '官方 MV', 'Official MV', '公式 MV', '공식 MV', 'MV oficial', 'Clip officiel', 'Offizielles MV', 'MV oficial', 'MV chính thức'],
    added: ['已點歌', '已点歌', 'Added', '予約しました', '예약됨', 'Añadida', 'Ajoutée', 'Hinzugefügt', 'Adicionada', 'Đã thêm'],
    requested: ['{name} 點歌：{title}', '{name} 点歌：{title}', '{name} requested: {title}', '{name} さんのリクエスト：{title}', '{name}님의 신청곡: {title}', '{name} pidió: {title}', '{name} a choisi : {title}', '{name} wünscht sich: {title}', '{name} pediu: {title}', '{name} yêu cầu: {title}'],
    visit: ['手機點歌請開：{address}（同一個 Wi-Fi）', '手机点歌请打开：{address}（同一个 Wi-Fi）', 'Pick songs on your phone: {address} (same Wi-Fi)', 'スマホで選曲：{address}（同じ Wi-Fi）', '휴대폰으로 선곡: {address} (같은 Wi-Fi)', 'Elige canciones con tu móvil: {address} (misma Wi-Fi)', 'Choisissez sur votre téléphone : {address} (même Wi-Fi)', 'Songs per Handy wählen: {address} (gleiches WLAN)', 'Escolha pelo celular: {address} (mesmo Wi-Fi)', 'Chọn bài bằng điện thoại: {address} (cùng Wi-Fi)'],
    nextSong: ['下一首：{title}', '下一首：{title}', 'Next: {title}', '次の曲：{title}', '다음 곡: {title}', 'Siguiente: {title}', 'À suivre : {title}', 'Als Nächstes: {title}', 'Próxima: {title}', 'Bài tiếp theo: {title}'],
    yourName: ['你的名字', '你的名字', 'Your name', 'あなたの名前', '이름', 'Tu nombre', 'Votre nom', 'Dein Name', 'Seu nome', 'Tên của bạn'],
    nowSinging: ['正在唱', '正在唱', 'Now singing', '歌唱中', '지금 부르는 곡', 'Sonando', 'En cours', 'Jetzt läuft', 'Cantando', 'Đang hát'],
    preparing: ['歌曲準備中', '歌曲准备中', 'Getting the song ready', '曲を準備中', '곡 준비 중', 'Preparando la canción', 'Préparation du morceau', 'Song wird vorbereitet', 'Preparando a música', 'Đang chuẩn bị bài hát'],
    aiOn: ['AI 去人聲', 'AI 去人声', 'AI vocal removal', 'AI ボーカル除去', 'AI 보컬 제거', 'IA quita la voz', 'Voix retirée par IA', 'KI entfernt Gesang', 'IA remove a voz', 'AI tách giọng'],
    basicOn: ['基本去人聲（AI 準備中）', '基本去人声（AI 准备中）', 'Basic vocal removal (AI not ready)', '簡易ボーカル除去（AI 準備中）', '기본 보컬 제거(AI 준비 중)', 'Modo básico (IA no lista)', 'Mode simple (IA pas prête)', 'Einfacher Modus (KI nicht bereit)', 'Modo básico (IA não pronta)', 'Chế độ cơ bản (AI chưa sẵn sàng)'],
    noEffects: ['這個來源無法調整聲音', '这个来源无法调整声音', 'Sound cannot be adjusted for this source', 'この音源は調整できません', '이 소스는 소리를 조절할 수 없습니다', 'No se puede ajustar el sonido de esta fuente', 'Son non réglable pour cette source', 'Klang dieser Quelle nicht anpassbar', 'Não dá para ajustar o som desta fonte', 'Không chỉnh được âm thanh nguồn này'],
    loadFailed: ['載入失敗，請檢查網路或切歌', '加载失败，请检查网络或切歌', 'Could not load. Check the network or skip.', '読み込めません。通信を確認するか次の曲へ', '불러오지 못했습니다. 네트워크를 확인하거나 건너뛰세요', 'No se pudo cargar. Revisa la red o pasa a otra.', 'Échec du chargement. Vérifiez le réseau ou passez.', 'Laden fehlgeschlagen. Netzwerk prüfen oder weiter.', 'Falha ao carregar. Verifique a rede ou pule.', 'Không tải được. Kiểm tra mạng hoặc qua bài.'],
    unplayable: ['這部影片無法播放，請切歌', '这个视频无法播放，请切歌', 'This video cannot be played. Skip it.', 'この動画は再生できません。次の曲へ', '재생할 수 없는 영상입니다. 건너뛰세요', 'Este vídeo no se puede reproducir. Pásalo.', 'Vidéo illisible. Passez à la suivante.', 'Dieses Video läuft nicht. Bitte weiter.', 'Este vídeo não pode ser tocado. Pule.', 'Không phát được video này. Hãy qua bài.'],
    noResults: ['找不到歌曲', '找不到歌曲', 'No songs found', '曲が見つかりません', '곡을 찾을 수 없습니다', 'No se encontraron canciones', 'Aucun résultat', 'Keine Songs gefunden', 'Nenhuma música encontrada', 'Không tìm thấy bài hát'],
    searchFailed: ['無法連上 YouTube，請檢查網路', '无法连上 YouTube，请检查网络', 'Could not reach YouTube. Check the network.', 'YouTube に接続できません', 'YouTube에 연결할 수 없습니다', 'No se pudo conectar con YouTube', 'YouTube est injoignable', 'YouTube ist nicht erreichbar', 'Não foi possível acessar o YouTube', 'Không kết nối được YouTube'],
    offline: ['連不上 KTV，請確認 App 開著', '连不上 KTV，请确认 App 开着', 'KTV is not reachable. Is the app open?', 'KTV に接続できません', 'KTV에 연결할 수 없습니다', 'No se puede conectar con KTV', 'KTV est injoignable', 'KTV ist nicht erreichbar', 'Não foi possível conectar ao KTV', 'Không kết nối được KTV'],
    micDenied: ['請在系統設定允許 KTV 使用麥克風', '请在系统设置允许 KTV 使用麦克风', 'Allow KTV to use the microphone in System Settings', 'システム設定でマイクを許可してください', '시스템 설정에서 마이크를 허용하세요', 'Permite el micrófono en Ajustes del Sistema', 'Autorisez le micro dans Réglages Système', 'Mikrofon in den Systemeinstellungen erlauben', 'Permita o microfone nos Ajustes do Sistema', 'Hãy cho phép dùng micro trong Cài đặt hệ thống'],
    micFailed: ['無法使用麥克風', '无法使用麦克风', 'The microphone could not be used', 'マイクを使用できません', '마이크를 사용할 수 없습니다', 'No se pudo usar el micrófono', 'Micro inutilisable', 'Mikrofon nicht verwendbar', 'Não foi possível usar o microfone', 'Không dùng được micro'],
    waitingVoice: ['等待歌聲', '等待歌声', 'Waiting for your voice', '歌声を待っています', '노래를 기다리는 중', 'Esperando tu voz', 'En attente de la voix', 'Warte auf Gesang', 'Aguardando sua voz', 'Đang chờ giọng hát'],
    good: ['準', '准', 'In tune', '合ってる', '정확', 'Afinado', 'Juste', 'Richtig', 'Afinado', 'Chuẩn'],
    high: ['偏高', '偏高', 'Too high', '高い', '높음', 'Muy alto', 'Trop haut', 'Zu hoch', 'Muito alto', 'Cao quá'],
    low: ['偏低', '偏低', 'Too low', '低い', '낮음', 'Muy bajo', 'Trop bas', 'Zu tief', 'Muito baixo', 'Thấp quá'],
    singerNote: ['原唱 {note}', '原唱 {note}', 'Singer: {note}', '原曲 {note}', '원곡 {note}', 'Original: {note}', 'Original : {note}', 'Original: {note}', 'Original: {note}', 'Bản gốc: {note}'],
    nearestNote: ['對照最近半音', '对照最近半音', 'Against nearest note', '最も近い音と比較', '가장 가까운 음 기준', 'Según la nota cercana', 'Note la plus proche', 'Nächstgelegener Ton', 'Pela nota mais próxima', 'So với nốt gần nhất'],
    seek: ['播放進度', '播放进度', 'Position', '再生位置', '재생 위치', 'Posición', 'Position', 'Position', 'Posição', 'Vị trí'],
    lower: ['降低', '降低', 'Lower', '下げる', '낮추기', 'Bajar', 'Baisser', 'Senken', 'Diminuir', 'Giảm'],
    lyrics: ['歌詞', '歌词', 'Lyrics', '歌詞', '가사', 'Letra', 'Paroles', 'Songtext', 'Letra', 'Lời bài hát'],
    showLyrics: ['在畫面顯示歌詞', '在画面显示歌词', 'Show lyrics on screen', '画面に歌詞を表示', '화면에 가사 표시', 'Mostrar la letra', 'Afficher les paroles', 'Songtext anzeigen', 'Mostrar a letra', 'Hiện lời trên màn hình'],
    lyricsTiming: ['歌詞時間', '歌词时间', 'Lyrics timing', '歌詞のタイミング', '가사 타이밍', 'Sincronía de la letra', 'Calage des paroles', 'Timing des Textes', 'Tempo da letra', 'Căn thời gian lời'],
    lyricsNone: ['沒有找到這首歌的歌詞，可以自己貼上', '没有找到这首歌的歌词，可以自己粘贴', 'No lyrics found for this song. You can paste your own.', '歌詞が見つかりません。貼り付けできます', '가사를 찾지 못했습니다. 직접 붙여넣을 수 있습니다', 'No se encontró la letra. Puedes pegar la tuya.', 'Aucune parole trouvée. Vous pouvez coller les vôtres.', 'Kein Songtext gefunden. Du kannst deinen eigenen einfügen.', 'Letra não encontrada. Você pode colar a sua.', 'Không tìm thấy lời. Bạn có thể tự dán.'],
    lyricsPaste: ['貼上歌詞（有 LRC 時間標記才會跟著歌走）', '粘贴歌词（有 LRC 时间标记才会跟着歌走）', 'Paste lyrics (LRC time tags make them follow the song)', '歌詞を貼り付け（LRC の時間タグで曲に同期）', '가사 붙여넣기(LRC 시간 태그가 있으면 곡에 맞춰 표시)', 'Pega la letra (con marcas LRC sigue la canción)', 'Collez les paroles (les balises LRC les synchronisent)', 'Songtext einfügen (LRC-Zeitmarken folgen dem Song)', 'Cole a letra (marcas LRC acompanham a música)', 'Dán lời (có mốc thời gian LRC thì chạy theo nhạc)'],
    saveText: ['儲存', '保存', 'Save', '保存', '저장', 'Guardar', 'Enregistrer', 'Speichern', 'Salvar', 'Lưu'],
    openKkbox: ['在 KKBOX 搜尋', '在 KKBOX 搜索', 'Search on KKBOX', 'KKBOX で検索', 'KKBOX에서 검색', 'Buscar en KKBOX', 'Chercher sur KKBOX', 'Auf KKBOX suchen', 'Buscar no KKBOX', 'Tìm trên KKBOX'],
    about: ['說明', '说明', 'About', 'このアプリについて', '정보', 'Acerca de', 'À propos', 'Info', 'Sobre', 'Giới thiệu'],
    raise: ['提高', '提高', 'Raise', '上げる', '높이기', 'Subir', 'Monter', 'Erhöhen', 'Aumentar', 'Tăng'],
  };
  const codes = Object.keys(LANGUAGES);

  // Best match for a list of BCP 47 tags; English when none is supported.
  function pickLanguage(tags) {
    for (const tag of tags) {
      const t = String(tag).toLowerCase();
      if (t.startsWith('zh')) return /hans|cn|sg|my/.test(t) ? 'zh-CN' : /hant|tw|hk|mo/.test(t) ? 'zh-TW' : 'zh-CN';
      const code = codes.find((c) => c === t.split('-')[0]);
      if (code) return code;
    }
    return 'en';
  }

  function translate(language, key, values = {}) {
    const i = Math.max(0, codes.indexOf(language));
    return TEXT[key][i].replace(/\{(\w+)\}/g, (_, name) => values[name] ?? '');
  }

  const api = { LANGUAGES, TEXT, pickLanguage, translate };
  if (typeof module !== 'undefined') module.exports = api;
  else root.i18n = api;
})(globalThis);
