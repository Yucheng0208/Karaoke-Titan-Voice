<p align="center"><img src="images/banner.svg" width="100%" alt="Karaoke Titan Voice"></p>

<h1 align="center">歌神上聲（KTV）</h1>

<p align="center"><b>把 YouTube 和你的歌，變成你家的 KTV</b></p>

<p align="center">
  <a href="https://github.com/Yucheng0208/Karaoke-Titan-Voice/releases/latest"><img src="images/badges/download.svg" height="34" alt="Download"></a>
  <a href="https://github.com/Yucheng0208/Karaoke-Titan-Voice/releases/latest"><img src="images/badges/platforms.svg" height="34" alt="macOS, Windows, Linux"></a>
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

把 YouTube 影片和你自己的歌變成一間 KTV，支援 macOS、Windows、Linux。這是自製專案，供教學使用，也是結合網頁影音、即時音訊處理與 AI 人聲分離的開源範例。YouTube 的歌直接在程式裡播放，不會下載。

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
</table>

## 功能

<table>
<tr>
<td width="50%" valign="top"><img src="images/icons/magnifying-glass.svg" width="24" height="24" alt=""> <b>點歌</b><br>在程式裡搜尋。你自己的檔案排最上面，接著是官方 MV，再來是其他；也可以貼上連結。</td>
<td width="50%" valign="top"><img src="images/icons/mobile-screen.svg" width="24" height="24" alt=""> <b>手機點歌</b><br>掃描 QR Code，輸入畫面上的四位數 PIN，就能搜尋、排隊、調整順序和切歌。沒有共用 Wi-Fi 時，讓電腦和手機連同一支手機的熱點。輸錯十次會鎖定 15 分鐘，電腦端可以解鎖。手機還能傳彈幕、放音效、當麥克風。</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="images/icons/wand-magic-sparkles.svg" width="24" height="24" alt=""> <b>AI 即時去人聲</b><br>原唱、導唱、伴唱，或介於中間的任何比例。</td>
<td width="50%" valign="top"><img src="images/icons/closed-captioning.svg" width="24" height="24" alt=""> <b>歌詞</b><br>來自 LRCLIB，自動對齊歌聲，由左到右填色；可以選語言（繁體、簡體、原文或羅馬拼音）和來源，自己貼上（純文字會自動配上時間）或微調時間，按 <b>字幕</b> 就能開關。</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="images/icons/user-group.svg" width="24" height="24" alt=""> <b>對唱</b><br>男、女、合唱用不同顏色。</td>
<td width="50%" valign="top"><img src="images/icons/music.svg" width="24" height="24" alt=""> <b>音準</b><br>你的音高和原唱對照，有目前位置的線和約三秒預覽。</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="images/icons/sliders.svg" width="24" height="24" alt=""> <b>聲音</b><br>升降 key、速度、等化器、echo、reverb，可分別選擇麥克風和耳機。</td>
<td width="50%" valign="top"><img src="images/icons/gamepad.svg" width="24" height="24" alt=""> <b>遊戲</b><br>猜歌（依語言、年代或歌手，五選一，有三選一、隨機填字、求救）和猜音符，手機和電腦一起玩。</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="images/icons/champagne-glasses.svg" width="24" height="24" alt=""> <b>氣氛</b><br>特效、音效、全螢幕、暖場、掌聲、跑馬燈、自訂配色。</td>
<td width="50%" valign="top"><img src="images/icons/film.svg" width="24" height="24" alt=""> <b>畫面</b><br>可選畫質，並修復低畫質影片。</td>
</tr>
</table>

## 安裝

1. 到本專案的 [Releases](https://github.com/Yucheng0208/Karaoke-Titan-Voice/releases/latest) 頁面下載：macOS 用 dmg（Apple 晶片選 `arm64`，Intel 選 `x64`），Windows 用 `setup.exe`，Linux 用 `AppImage` 或 `deb`。
2. macOS：第一次開啟會被擋下，請到「系統設定 > 隱私權與安全性」按「強制打開」。Windows：SmartScreen 出現時按「其他資訊 > 仍要執行」。
3. 出現詢問時，允許使用麥克風和區域網路連線（手機點歌需要）。

> [!TIP]
> 請戴耳機唱，否則麥克風會收到音樂。

## 操作步驟

1. **點歌**：在最上面的欄位輸入歌名、歌手或連結，按 **搜尋**。在結果上按 **加入** 排到最後，按 **插播** 就下一首唱。第一首會自動開始。
2. **手機點歌**：掃描右下角的 QR Code，輸入下方的四位數 PIN。手機被鎖住時，在電腦點一下 QR Code，再按 **解鎖**。平時點一下 QR Code 會放大幾秒鐘。
3. **唱歌**：按 **麥克風** 開啟麥克風，再選 **原唱**、**導唱** 或 **伴唱**。**Key** 和 **速度** 用 − 和 + 調整。
4. **控制順序**：**重唱** 從頭唱，**切歌** 換下一首。在 **待唱** 裡拖曳九宮格按鈕可以調整順序，也可以刪除。
5. **歌詞**：在 **歌詞** 用 **歌詞時間** 微調快慢，也可以貼上自己的歌詞，或點歌詞分配男、女、合唱。按 **字幕** 可以開關；歌詞不對時，用 **字幕語言** 和 **字幕來源** 換語言或換版本。
6. **聲音**：在 **音效** 選擇麥克風和耳機，調整音量、echo 和 reverb。
7. **遊戲**：按 **遊戲**，選 **猜歌** 或 **猜音符**，再按 **開始**。手機掃同一個 QR Code 就能加入，按 **離開遊戲** 回到唱歌。
8. **氣氛**：**氣氛** 和 **掌聲** 炒熱場子，**全螢幕** 放大畫面。
9. **設定**：**設定** 裡有語言、影像品質、跑馬燈和配色。按 **打開資料夾** 可以放自己的歌和圖片。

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

- 開始播放或跳轉後要等約 4.5 秒。
- 和聲與很重的人聲殘響可能去不乾淨。
- 依賴 YouTube 網頁的結構，對方改版時可能失效。
- 純伴奏版沒有人聲，因此沒有旋律預覽、倒數和自動對齊歌詞。

技術說明與開發方式請看[英文版](../README.md#how-it-works)。

## 免責聲明

> [!IMPORTANT]
> 僅供個人學習、教學與研究。本軟體與 YouTube、Google、KKBOX、LRCLIB 及任何唱片公司無關。著作權、所用網站的條款，以及不當使用的一切後果，由使用者自行負責。本軟體依現狀提供，不附任何保證。完整內容請看程式裡的「關於」頁面。

## 授權

[GNU General Public License v3](../LICENSE)
