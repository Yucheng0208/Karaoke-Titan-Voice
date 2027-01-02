<p align="center"><img src="images/banner.svg" width="100%" alt="Karaoke Titan Voice"></p>

<h1 align="center">歌神上聲（KTV）</h1>

<p align="center"><b>沙發一坐，你家就是包廂</b></p>

<p align="center">
  <a href="https://github.com/Yucheng0208/Karaoke-Titan-Voice/releases/latest/download/KTV-Mac-Apple.dmg"><img src="images/badges/get-mac-apple.svg" width="200" alt="下載 macOS (Apple)"></a>
  <a href="https://github.com/Yucheng0208/Karaoke-Titan-Voice/releases/latest/download/KTV-Mac-Intel.dmg"><img src="images/badges/get-mac-intel.svg" width="200" alt="下載 macOS (Intel)"></a>
  <a href="https://github.com/Yucheng0208/Karaoke-Titan-Voice/releases/latest/download/KTV-Windows.exe"><img src="images/badges/get-windows.svg" width="200" alt="下載 Windows"></a>
  <a href="https://github.com/Yucheng0208/Karaoke-Titan-Voice/releases/latest/download/KTV-Linux.AppImage"><img src="images/badges/get-linux.svg" width="200" alt="下載 Linux"></a>
  <a href="https://github.com/Yucheng0208/Karaoke-Titan-Voice/releases/latest/download/KTV-Android.apk"><img src="images/badges/get-android.svg" width="200" alt="下載 Android"></a>
</p>

<p align="center"><a href="https://yucheng0208.github.io/Karaoke-Titan-Voice/"><b>不知道選哪個？下載網站會自動幫你選</b></a></p>

<details align="center">
<summary><b>不知道選哪個？</b></summary>

<p><b>Windows</b>：螢幕下方工具列有 Windows 標誌，就按 <b>Windows</b>。</p>
<p><b>Mac</b>：點左上角的蘋果選單 &gt;「關於這台 Mac」。寫著<b>晶片 Apple M…</b> 就按 <b>macOS Apple</b>，寫著<b>處理器 Intel</b> 就按 <b>macOS Intel</b>。</p>
<p><b>Linux</b>：按 <b>Linux</b>。想用 deb 的話，到<a href="https://github.com/Yucheng0208/Karaoke-Titan-Voice/releases/latest">所有檔案</a>下載。</p>
<p><b>Android 手機、平板、車機、電視</b>：想直接在上面唱，按 <b>Android</b>。只是要點歌就不用安裝，掃描電腦上的 QR Code 即可。</p>

</details>

<p align="center">
  <a href="#用瀏覽器開docker"><img src="images/badges/docker.svg" height="34" alt="Docker"></a>
  <a href="../LICENSE"><img src="images/badges/license.svg" height="34" alt="GPL v3"></a>
</p>

<p align="center"><a href="#功能">功能</a> · <a href="#安裝">安裝</a> · <a href="#操作步驟">操作步驟</a> · <a href="#用瀏覽器開docker">用瀏覽器開（Docker）</a> · <a href="#免責聲明">免責聲明</a></p>

<p align="center">
  <a href="../README.md"><img src="images/languages/en.svg" width="150" alt="English: Singcerely"></a>
  <a href="README.zh-TW.md"><img src="images/languages/zh-TW-on.svg" width="150" alt="繁體中文: 歌神上聲"></a>
  <a href="README.zh-CN.md"><img src="images/languages/zh-CN.svg" width="150" alt="简体中文: 麦霸天下"></a>
  <a href="README.ja.md"><img src="images/languages/ja.svg" width="150" alt="日本語: 歌らオケ"></a>
  <a href="README.ko.md"><img src="images/languages/ko.svg" width="150" alt="한국어: 노래방구석"></a>
  <br>
  <a href="README.es.md"><img src="images/languages/es.svg" width="150" alt="Español: Encantados"></a>
  <a href="README.fr.md"><img src="images/languages/fr.svg" width="150" alt="Français: EnChanté"></a>
  <a href="README.de.md"><img src="images/languages/de.svg" width="150" alt="Deutsch: Singsationell"></a>
  <a href="README.pt.md"><img src="images/languages/pt.svg" width="150" alt="Português: Cantástico"></a>
  <a href="README.vi.md"><img src="images/languages/vi.svg" width="150" alt="Tiếng Việt: Hay Hát"></a>
</p>

---

YouTube 上想唱什麼就點什麼，自己的歌也能丟進來，AI 當場請原唱下台，麥克風交給你。Spotify、Apple Music、YouTube 上養好的歌單也別浪費，連結一貼，整張直接上場。支援 macOS、Windows、Linux、Android。這是自製專案，供教學使用，也是結合網頁影音、即時音訊處理與 AI 人聲分離的開源範例。YouTube 的歌直接在程式裡播放，不會下載。

<table>
<tr>
<td width="41%"><img src="images/preparing.png" alt="準備畫面與掃碼點歌"></td>
<td width="41%"><img src="images/game.png" alt="猜歌遊戲"></td>
<td width="18%"><img src="images/phone.png" alt="手機放音效"></td>
</tr>
<tr>
<td align="center"><sub>準備畫面與掃碼點歌</sub></td>
<td align="center"><sub>猜歌遊戲</sub></td>
<td align="center"><sub>手機放音效</sub></td>
</tr>
<tr>
<td><img src="images/android-tv.png" alt="Android 電視，用遙控器操作"></td>
<td><img src="images/android-wide.png" alt="橫式手機和車機，打開「更多」"></td>
<td><img src="images/android-phone.png" alt="Android 手機"></td>
</tr>
<tr>
<td align="center"><sub>Android 電視，用遙控器操作</sub></td>
<td align="center"><sub>橫式手機和車機，打開「更多」</sub></td>
<td align="center"><sub>Android 手機</sub></td>
</tr>
</table>

## 功能

<table>
<tr>
<td width="50%" valign="top"><img src="images/icons/magnifying-glass.svg" width="24" height="24" alt=""> <b>想唱就點</b><br>在程式裡直接搜，你自己的檔案站 C 位，官方 MV 緊接在後，標上「官方推薦」。有連結？貼上就唱。</td>
<td width="50%" valign="top"><img src="images/icons/list-ul.svg" width="24" height="24" alt=""> <b>歌單整張搬過來</b><br>貼上 Spotify、Apple Music 或 YouTube 的公開播放清單，整張自動排進待唱，手機也能貼。Spotify 和 Apple Music 的歌會自動配上 YouTube 影片，官方 MV 優先。現場有人點歌會排在清單前面，貼錯了按 <b>復原</b> 就好。</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="images/icons/mobile-screen.svg" width="24" height="24" alt=""> <b>人人都有遙控器</b><br>掃 QR Code、輸入四位數 PIN，坐著就能點歌、排歌、切歌。沒有共用 Wi-Fi，連同一支手機的熱點也行。還能丟彈幕、放音效、把手機當麥克風。PIN 錯十次就罰坐 15 分鐘，除非電腦端放人。</td>
<td width="50%" valign="top"><img src="images/icons/wand-magic-sparkles.svg" width="24" height="24" alt=""> <b>原唱請下台</b><br>AI 即時抽掉人聲。原唱帶路、小聲導唱、全伴唱，比例隨你拉。<br><i>請注意：去人聲、調整 Key 和速度等功能，只能用在你擁有權利或已取得授權的影音。</i></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="images/icons/language.svg" width="24" height="24" alt=""> <b>歌詞跟得上你</b><br>歌詞來自 YouTube Music 與 LRCLIB，自動對準歌聲，邊唱邊填色。繁體、簡體、原文、羅馬拼音隨你換，也能換版本；貼上純文字，時間自動配好。不想看就按 <b>字幕</b> 關掉。</td>
<td width="50%" valign="top"><img src="images/icons/user-group.svg" width="24" height="24" alt=""> <b>對唱神器</b><br>男生一色、女生一色、合唱再一色，誰該開口一眼就懂。</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="images/icons/music.svg" width="24" height="24" alt=""> <b>音準全攤開</b><br>你的音高和原唱旋律擺在一起，還提前約三秒預告，準不準騙不了人。</td>
<td width="50%" valign="top"><img src="images/icons/star.svg" width="24" height="24" alt=""> <b>幾分？螢幕說了算</b><br>開了麥克風再按 <b>音準</b>，邊唱邊看分數，唱完還會公布成績。只想吼兩句？不開就沒人打分。</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="images/icons/sliders.svg" width="24" height="24" alt=""> <b>音場自己調</b><br>Key、速度、等化器、echo、reverb 全開放，麥克風和耳機各選各的。</td>
<td width="50%" valign="top"><img src="images/icons/gamepad.svg" width="24" height="24" alt=""> <b>唱累了來猜歌</b><br>選語言、年代或歌手，五選一搶答；卡住就用三選一、隨機填字或求救。還有猜音符，手機電腦一起拚。</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="images/icons/champagne-glasses.svg" width="24" height="24" alt=""> <b>氣氛組上線</b><br>36 種特效，從煙火、Disco 球、飛吻到木魚都有，再加上飄過的掌聲、暖場影片、跑馬燈、全螢幕，配色也能換成你的風格。</td>
<td width="50%" valign="top"><img src="images/icons/film.svg" width="24" height="24" alt=""> <b>老 MV 也能打</b><br>畫質自己選，太糊的影片盡量救回來。</td>
</tr>
</table>

## 安裝

1. 到本專案的 [Releases](https://github.com/Yucheng0208/Karaoke-Titan-Voice/releases/latest) 頁面下載：macOS 用 dmg（Apple 晶片選 `arm64`，Intel 選 `x64`），Windows 用 `setup.exe`，Linux 用 `AppImage` 或 `deb`，Android 8 以上用 `android.apk`。
2. macOS：第一次開啟會被擋下，請到「系統設定 > 隱私權與安全性」按「強制打開」。Windows：SmartScreen 出現時按「其他資訊 > 仍要執行」。Android：出現提示時，允許瀏覽器「安裝未知的應用程式」。
3. 出現詢問時，允許使用麥克風和區域網路連線（手機點歌需要）。

> [!TIP]
> 請戴耳機唱，否則麥克風會收到音樂。

> [!NOTE]
> Android 版沒有 AI，只有基本去人聲，比較適合近年的裝置。電視可以用遙控器的方向鍵操作，較少用的按鈕收在 **更多** 裡。畫面不正常時，請到 Google Play 更新「Android System WebView」。行車時請勿操作。

## 操作步驟

1. **點歌**：在最上面的欄位輸入歌名、歌手或連結，按 **搜尋**。在結果上按 **加入** 排到最後，按 **插播** 就下一首唱。第一首會自動開始。貼上 Spotify、Apple Music 或 YouTube 的公開播放清單連結，會把整張排進待唱。
2. **手機點歌**：掃描右下角的 QR Code，輸入下方的四位數 PIN。手機被鎖住時，在電腦點一下 QR Code，再按 **解鎖**。平時點一下 QR Code 會放大幾秒鐘。
3. **唱歌**：按 **麥克風** 開啟麥克風，再選 **原唱**、**導唱** 或 **伴唱**。**Key** 和 **速度** 用 − 和 + 調整。開啟麥克風後，按 **音準** 可以顯示或隱藏音準和分數。 **請注意：去人聲、調整 Key 和速度等功能，只能用在你擁有權利或已取得授權的影音。**
4. **控制順序**：**重唱** 從頭唱，**切歌** 換下一首。在 **待唱** 裡拖曳九宮格按鈕可以調整順序，也可以刪除。
5. **歌詞**：在 **歌詞** 用 **歌詞時間** 微調快慢，也可以貼上自己的歌詞，或點歌詞分配男、女、合唱。按 **字幕** 可以開關；歌詞不對時，用 **字幕語言** 和 **字幕來源** 換語言或換版本。某一句時間不對或有錯字，就打開 **校正歌詞** 邊聽邊按：只會移動那句和後面的歌詞，改好會記住，下次直接用。
6. **聲音**：在 **音效** 選擇麥克風和耳機，調整音量、echo 和 reverb。按 **節拍器** 可以隨時開關，在 **音效** 裡調 BPM，或按 **跟著點拍** 對上歌曲。**音樂風格** 可以一次調好高中低音：流行、搖滾、抒情等任你選，也有依歌曲判斷的 **自動** 和記住你自己數值的 **自訂**。
7. **遊戲**：按 **遊戲**，選 **猜歌** 或 **猜音符**，再按 **開始**。手機掃同一個 QR Code 就能加入，按 **離開遊戲** 回到唱歌。**看歌詞猜歌** 會給上一句和下一句，猜中間正在唱的是哪首歌。題數可以自己填，1 到 50 題都行。
8. **派對**：**派對** 和 **掌聲** 炒熱場子，**全螢幕** 放大畫面。**派對** 裡還有 **歌神降臨** 命運轉盤：輸入人數或名字，抽出誰唱歌，或排好全部人的順序。三分鐘沒人點歌時，app 會自己隨興播 MV，有人點歌時會繼續播到那首歌載好再換過去。隨興播、開場和煙火道別畫面都可以在設定裡關閉，也可以開啟日期時間：24 或 12 小時制、多種日期格式，放在左上角、右上角或跑馬燈。
9. **設定**：**設定** 裡有語言、影像品質、跑馬燈和配色。按 **打開資料夾** 可以放自己的歌和圖片。開啟時會自動下載新版，好了上方會出現 **安裝** 按鈕，按一下就裝好；也可以在 **設定** 按 **檢查更新**。macOS 最後要自己把 KTV 拖進「應用程式」。**時間** 裡可以顯示秒數、星期、農曆和民國年。元旦、農曆年和中秋節當天，app 會自動播放慶祝動畫並祝大家節日快樂。中文介面分成臺灣和香港兩種用語。

## 你的資料夾

影片資料夾裡的 `KTV`（macOS 是 `~/Movies/KTV`）：

| | |
|---|---|
| `Songs` | 自己的歌，MP3、MP4、M4A、WAV、FLAC 等；同名的 `.lrc` 是歌詞 |
| `Ads` | 歌曲準備中輪播的圖片或影片 |
| `marquee.txt` | 跑馬燈，一行一則 |
| 其他圖片或影片 | 沒人唱歌時的暖場畫面 |

## 用瀏覽器開（Docker）

1. 安裝 [Docker Desktop](https://www.docker.com/products/docker-desktop/) 並啟動。
2. 下載這個專案：

   ```bash
   git clone https://github.com/Yucheng0208/Karaoke-Titan-Voice.git
   ```

   ```bash
   cd Karaoke-Titan-Voice
   ```

3. 在這個資料夾建立名為 `.env` 的文字檔，填入你電腦的區網 IP（macOS：系統設定 > Wi-Fi > 詳細資訊；Windows：執行 `ipconfig`）：

   ```text
   KTV_ADDRESS=192.168.1.23
   ```

4. 建立放歌的資料夾，然後建置並啟動。第一次需要幾分鐘：

   ```bash
   mkdir KTV
   ```

   ```bash
   docker compose up -d --build
   ```

5. 用 Chrome 或 Edge 開 <http://localhost:8080>，按下開始。歌曲、廣告和 `marquee.txt` 放在 `KTV` 資料夾。

停止：

```bash
docker compose down
```

更新到最新版：

```bash
git pull
```

```bash
docker compose up -d --build
```

不正常時，查看訊息：

```bash
docker compose logs
```

- 自己的歌：功能和電腦版相同，包含 AI 去人聲。
- YouTube 的歌：用 YouTube 內嵌播放器，可以點歌、排歌、顯示歌詞、用手機和玩遊戲。瀏覽器不讓網頁取得它的聲音，所以沒有去人聲、升降 Key 和音準線；可能有廣告，有些影片也不允許內嵌。電腦版沒有這些限制。
- 點歌畫面預設只有這台電腦能開。要從別台開，請拿掉 `compose.yaml` 裡的 `127.0.0.1:`、設定 `KTV_PASSWORD`，再開 `https://<IP>:8081`；憑證是自製的，瀏覽器會警告一次。

## 限制

- 開始播放或跳轉後要等約 4.5 秒，Android 版不用等。
- 和聲與很重的人聲殘響可能去不乾淨。
- 依賴 YouTube 網頁的結構，對方改版時可能失效。
- 純伴奏版沒有人聲，因此沒有旋律預覽、倒數和自動對齊歌詞。
- 播放清單必須是公開的。Spotify 最多讀到前 100 首，找不到對應影片的歌會自動跳過。
- 分數是依照分離出來的人聲估算的，好玩就好。

技術說明與開發方式請看[英文版](../README.md#how-it-works)。

## 免責聲明

> [!IMPORTANT]
> 僅供私人使用、教學、學習與研究，請勿用於營業場所、公開演出或任何商業用途。本軟體與 YouTube、YouTube Music、Google、Spotify、Apple Music、KKBOX、LRCLIB 及任何唱片公司無關。著作權、所用網站的條款，以及不當使用的一切後果，由使用者自行負責。本軟體依現狀提供，不附任何保證。使用即表示同意以下全文，程式裡的「關於」頁面也有同樣內容。
>
> 請注意：去人聲、調整 Key 和速度等功能，只能用在你擁有權利或已取得授權的影音。

<details>
<summary><b>完整免責聲明與使用條款</b></summary>

這是一套自製軟體，供私人使用、教學、學習與開源範例之用，示範如何結合網頁影音、即時音訊處理與 AI 人聲分離。它不是商業產品，也不是影音或音樂服務。

1. **個人使用**：本軟體是為個人在私人場合使用而製作，例如自己練唱，或在家中與家人朋友同樂，以及教學、學習與技術研究。
2. **不適用的場合**：請勿用於 KTV、餐廳、酒吧等營業場所、公開演出、對外活動、直播或錄影上傳、收費服務，或任何其他商業用途。
3. **教學與開源**：本專案以現有技術示範原理，不代表鼓勵任何侵權或違反平台條款的行為。作者未從使用者的點播內容獲得任何收益。
4. **與平台的關係**：本軟體與 YouTube、YouTube Music、Google、Spotify、Apple Music、KKBOX、LRCLIB、唱片公司及著作權團體均無隸屬、合作、贊助或授權關係。所有名稱與商標屬於其所有人，僅用於說明。
5. **著作權**：本軟體不提供、不下載、也不散布任何歌曲、影片或歌詞，內容由各平台或你自己提供，權利屬於原權利人。使用前請確認你有權使用；公開演出、公開播送或公開傳輸通常須另外取得授權。
6. **改動聲音的功能**：去人聲、導唱、聲道、升降 Key、變速與等化等功能，是為合法的學習、研究與實驗而保留，只能用在你擁有權利或已取得授權的影音。未經權利人同意，請勿用來改動、錄製或散布他人的作品，也請勿用於任何違法或侵權行為；提供這些功能不代表取得權利人或平台的同意。
7. **平台條款**：你須自行了解並遵守所使用網站的服務條款。靜音、遮蓋或略過廣告、隱藏網站介面及調整聲音等功能，可能不符合部分平台的條款，並可能導致帳號或連線受限。是否使用由你自行決定並負責。
8. **自備檔案與播放清單**：你放入資料夾的歌曲、影片、圖片與歌詞，以及匯入的播放清單，須是你有權使用的內容。本軟體不檢查其來源或合法性。
9. **自動產生的結果**：人聲分離、音準、分數、歌詞、對時與搜尋結果由程式自動產生或來自第三方，可能有誤、不完整或不適當，僅供娛樂參考，不可作為評量或專業判斷的依據。
10. **使用者顯示的內容**：跑馬燈、彈幕、點歌者名稱、暖場與廣告內容由使用者提供，與作者無關。請勿顯示違法、侵權、騷擾或洩漏他人個資的內容；主辦的人應自行管理。
11. **不提供保證**：本軟體依「現狀」及「現有功能」免費提供，不作任何明示或默示的保證，包括正確性、不中斷、無錯誤、安全性、相容性、適合特定用途及不侵權。平台改版可能使功能隨時失效，作者沒有維護、更新或提供支援的義務。
12. **責任限制**：在法律允許的最大範圍內，作者與貢獻者不對使用或無法使用本軟體造成的任何直接、間接、附帶或衍生損害負責，包括資料遺失、設備損壞、帳號受限、營業損失及第三方求償，即使事前已被告知可能發生。
13. **聽力與設備安全**：請使用適當音量並適時休息；長時間大聲聆聽可能損害聽力。使用前請先調低音量，避免麥克風回授。畫面含有閃光與動態效果，對光敏感者請留意並停止使用。
14. **隱私與連線**：作者不蒐集你的個人資料，也沒有自己的伺服器。設定、歌單與校正過的歌詞只存在這台電腦；麥克風聲音即時處理，不錄音也不上傳到網際網路。搜尋與播放會連到 YouTube，查歌詞會把歌名與頻道名稱送往 YouTube Music 與 LRCLIB，匯入播放清單會連到該平台，檢查更新會連到 GitHub；這些服務依各自的隱私權政策處理資料。
15. **手機與區域網路**：手機點歌與手機麥克風透過你的區域網路連到這台電腦。請只在信任的網路使用，並妥善保管 PIN；因網路設定不當或讓他人連線所生的問題，由你自行負責。
16. **未成年人**：未成年人應在家長或監護人同意與陪同下使用。平台上的影片可能不適合兒童，請由大人先行確認。
17. **不當使用與求償**：因違反法律、侵害他人權利、違反平台條款或未依本聲明使用所生的一切後果與費用，由使用者自行承擔；因此使作者受到第三方求償時，亦由使用者負責處理。
18. **權利人通知**：作者尊重智慧財產權。權利人若認為本專案的程式碼或文件侵害其權利，請到 GitHub 專案頁面提出 Issue，說明權利內容與具體位置；作者查證後會儘速修改或移除。平台上的影片與歌詞並非由作者提供或保存，請直接向該平台提出。
19. **修改版與再散布**：他人修改、重新包裝或散布的版本，由該行為人自行負責，不代表作者的立場，作者也不對其內容或安全性負責。請只從本專案的 GitHub 頁面下載。
20. **準據法與爭議處理**：在不影響使用者所在地強制規定的前提下，本聲明以中華民國（臺灣）法律為準據法。如有爭議，雙方應先以誠信協商解決。
21. **開源授權與效力**：程式碼依 GNU GPL v3 授權，本聲明不限縮該授權給你的複製、修改與散布權利；上述用途說明是針對內容權利、平台條款與使用風險的提醒。本聲明任何部分若依法無效，其餘部分仍然有效；法律上不得排除的責任與消費者權利不受影響。本聲明不是法律意見。第三方元件的授權全文附在程式的 licenses 資料夾與 GitHub。
22. **同意**：使用本軟體即表示你已閱讀、了解並同意以上內容；若不同意，請停止使用並移除。內容可能隨新版本更新，以你所使用版本中的內容為準。

</details>

## 授權

[GNU General Public License v3](../LICENSE)
