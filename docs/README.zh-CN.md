<p align="center"><img src="images/banner.svg" width="100%" alt="Karaoke Titan Voice"></p>

<h1 align="center">麦霸天下（KTV）</h1>

<p align="center"><b>沙发一坐，你家就是包厢</b></p>

<p align="center">
  <a href="https://github.com/Yucheng0208/Karaoke-Titan-Voice/releases/latest/download/KTV-Mac-Apple.dmg"><img src="images/badges/get-mac-apple.svg" width="200" alt="下载 macOS (Apple)"></a>
  <a href="https://github.com/Yucheng0208/Karaoke-Titan-Voice/releases/latest/download/KTV-Mac-Intel.dmg"><img src="images/badges/get-mac-intel.svg" width="200" alt="下载 macOS (Intel)"></a>
  <a href="https://github.com/Yucheng0208/Karaoke-Titan-Voice/releases/latest/download/KTV-Windows.exe"><img src="images/badges/get-windows.svg" width="200" alt="下载 Windows"></a>
  <a href="https://github.com/Yucheng0208/Karaoke-Titan-Voice/releases/latest/download/KTV-Linux.AppImage"><img src="images/badges/get-linux.svg" width="200" alt="下载 Linux"></a>
  <a href="https://github.com/Yucheng0208/Karaoke-Titan-Voice/releases/latest/download/KTV-Android.apk"><img src="images/badges/get-android.svg" width="200" alt="下载 Android"></a>
</p>

<p align="center"><a href="https://yucheng0208.github.io/Karaoke-Titan-Voice/"><b>不知道选哪个？下载网站会自动帮你选</b></a></p>

<details align="center">
<summary><b>不知道选哪个？</b></summary>

<p><b>Windows</b>：屏幕下方任务栏有 Windows 标志，就按 <b>Windows</b>。</p>
<p><b>Mac</b>：点左上角的苹果菜单 &gt;“关于本机”。写着<b>芯片 Apple M…</b> 就按 <b>macOS Apple</b>，写着<b>处理器 Intel</b> 就按 <b>macOS Intel</b>。</p>
<p><b>Linux</b>：按 <b>Linux</b>。想用 deb 的话，到<a href="https://github.com/Yucheng0208/Karaoke-Titan-Voice/releases/latest">所有文件</a>下载。</p>
<p><b>Android 手机、平板、车机、电视</b>：想直接在上面唱，按 <b>Android</b>。只是要点歌就不用安装，扫描电脑上的 QR Code 即可。</p>

</details>

<p align="center">
  <a href="#用浏览器打开docker"><img src="images/badges/docker.svg" height="34" alt="Docker"></a>
  <a href="../LICENSE"><img src="images/badges/license.svg" height="34" alt="GPL v3"></a>
</p>

<p align="center"><a href="#功能">功能</a> · <a href="#安装">安装</a> · <a href="#操作步骤">操作步骤</a> · <a href="#用浏览器打开docker">用浏览器打开（Docker）</a> · <a href="#免责声明">免责声明</a></p>

<p align="center">
  <a href="../README.md"><img src="images/languages/en.svg" width="150" alt="English: Singcerely"></a>
  <a href="README.zh-TW.md"><img src="images/languages/zh-TW.svg" width="150" alt="繁體中文: 歌神上聲"></a>
  <a href="README.zh-CN.md"><img src="images/languages/zh-CN-on.svg" width="150" alt="简体中文: 麦霸天下"></a>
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

YouTube 上想唱什么就点什么，自己的歌也能丢进来，AI 当场请原唱下台，话筒交给你。Spotify、Apple Music、YouTube 上攒好的歌单也别浪费，链接一贴，整张直接上场。支持 macOS、Windows、Linux、Android。这是自制项目，供教学使用，也是结合网页影音、实时音频处理与 AI 人声分离的开源范例。YouTube 的歌直接在程序里播放，不会下载。

<table>
<tr>
<td width="41%"><img src="images/preparing.png" alt="准备画面与扫码点歌"></td>
<td width="41%"><img src="images/game.png" alt="猜歌游戏"></td>
<td width="18%"><img src="images/phone.png" alt="手机放音效"></td>
</tr>
<tr>
<td align="center"><sub>准备画面与扫码点歌</sub></td>
<td align="center"><sub>猜歌游戏</sub></td>
<td align="center"><sub>手机放音效</sub></td>
</tr>
<tr>
<td><img src="images/android-tv.png" alt="Android 电视，用遥控器操作"></td>
<td><img src="images/android-wide.png" alt="横屏手机和车机，打开「更多」"></td>
<td><img src="images/android-phone.png" alt="Android 手机"></td>
</tr>
<tr>
<td align="center"><sub>Android 电视，用遥控器操作</sub></td>
<td align="center"><sub>横屏手机和车机，打开「更多」</sub></td>
<td align="center"><sub>Android 手机</sub></td>
</tr>
</table>

## 功能

<table>
<tr>
<td width="50%" valign="top"><img src="images/icons/magnifying-glass.svg" width="24" height="24" alt=""> <b>想唱就点</b><br>在程序里直接搜，你自己的文件站 C 位，官方 MV 紧随其后，标上「官方推荐」。有链接？粘贴就唱。</td>
<td width="50%" valign="top"><img src="images/icons/list-ul.svg" width="24" height="24" alt=""> <b>歌单整张搬过来</b><br>粘贴 Spotify、Apple Music 或 YouTube 的公开播放列表，整张自动排进待唱，手机也能贴。Spotify 和 Apple Music 的歌会自动配上 YouTube 视频，官方 MV 优先。现场有人点歌会排在列表前面，贴错了按 <b>撤销</b> 就好。</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="images/icons/mobile-screen.svg" width="24" height="24" alt=""> <b>人手一个遥控器</b><br>扫二维码、输入四位 PIN，躺着就能点歌、排歌、切歌。没有共用 Wi-Fi，连同一部手机的热点也行。还能发弹幕、放音效、把手机当麦克风。PIN 错十次就冷静 15 分钟，除非电脑端放人。</td>
<td width="50%" valign="top"><img src="images/icons/wand-magic-sparkles.svg" width="24" height="24" alt=""> <b>原唱请下台</b><br>AI 实时抽掉人声。原唱带路、小声导唱、纯伴奏，比例随你拉。<br><i>请注意：去人声、调整 Key 和速度等功能，只能用在你拥有权利或已取得授权的影音。</i></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="images/icons/language.svg" width="24" height="24" alt=""> <b>歌词跟得上你</b><br>歌词来自 YouTube Music 与 LRCLIB，自动对准歌声，边唱边填色。繁体、简体、原文、罗马拼音随你换，也能换版本；粘贴纯文字，时间自动配好。不想看就按 <b>字幕</b> 关掉。</td>
<td width="50%" valign="top"><img src="images/icons/user-group.svg" width="24" height="24" alt=""> <b>对唱神器</b><br>男生一色、女生一色、合唱再一色，谁该开口一眼就懂。</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="images/icons/music.svg" width="24" height="24" alt=""> <b>音准全摊开</b><br>你的音高和原唱旋律摆在一起，还提前约三秒预告，准不准骗不了人。</td>
<td width="50%" valign="top"><img src="images/icons/star.svg" width="24" height="24" alt=""> <b>几分？屏幕说了算</b><br>开了麦克风再按 <b>音准</b>，边唱边看分数，唱完还会公布成绩。只想吼两句？不开就没人打分。</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="images/icons/sliders.svg" width="24" height="24" alt=""> <b>音场自己调</b><br>音调、速度、均衡器、回声、混响全开放，麦克风和耳机各选各的。</td>
<td width="50%" valign="top"><img src="images/icons/gamepad.svg" width="24" height="24" alt=""> <b>唱累了来猜歌</b><br>选语言、年代或歌手，五选一抢答；卡住就用三选一、随机填字或求救。还有猜音符，手机电脑一起拼。</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="images/icons/champagne-glasses.svg" width="24" height="24" alt=""> <b>气氛组上线</b><br>36 种特效，从烟花、Disco 球、飞吻到木鱼都有，再加上飘过的掌声、暖场视频、跑马灯、全屏，配色也能换成你的风格。</td>
<td width="50%" valign="top"><img src="images/icons/film.svg" width="24" height="24" alt=""> <b>老 MV 也能打</b><br>画质自己选，太糊的视频尽量救回来。</td>
</tr>
</table>

## 安装

1. 到本项目的 [Releases](https://github.com/Yucheng0208/Karaoke-Titan-Voice/releases/latest) 页面下载：macOS 用 dmg（Apple 芯片选 `arm64`，Intel 选 `x64`），Windows 用 `setup.exe`，Linux 用 `AppImage` 或 `deb`，Android 8 以上用 `android.apk`。
2. macOS：第一次打开会被拦下，请到“系统设置 > 隐私与安全性”点“仍要打开”。Windows：SmartScreen 出现时点“更多信息 > 仍要运行”。Android：出现提示时，允许浏览器“安装未知应用”。
3. 出现询问时，允许使用麦克风和局域网连接（手机点歌需要）。

> [!TIP]
> 请戴耳机唱，否则麦克风会收到音乐。

> [!NOTE]
> Android 版没有 AI，只有基本去人声，比较适合近年的设备。电视可以用遥控器的方向键操作，较少用的按钮收在 **更多** 里。画面不正常时，请更新“Android System WebView”。行车时请勿操作。

## 操作步骤

1. **点歌**：在最上面的输入框输入歌名、歌手或链接，按 **搜索**。在结果上按 **加入** 排到最后，按 **插播** 就下一首唱。第一首会自动开始。粘贴 Spotify、Apple Music 或 YouTube 的公开播放列表链接，会把整张排进待唱。
2. **手机点歌**：扫描右下角的二维码，输入下方的四位数 PIN。手机被锁住时，在电脑上点一下二维码，再按 **解锁**。平时点一下二维码会放大几秒钟。
3. **唱歌**：按 **麦克风** 打开麦克风，再选 **原唱**、**导唱** 或 **伴唱**。**Key** 和 **速度** 用 − 和 + 调整。打开麦克风后，按 **音准** 可以显示或隐藏音准和分数。 **请注意：去人声、调整 Key 和速度等功能，只能用在你拥有权利或已取得授权的影音。**
4. **控制顺序**：**重唱** 从头唱，**切歌** 换下一首。在 **待唱** 里拖动九宫格按钮可以调整顺序，也可以删除。
5. **歌词**：在 **歌词** 用 **歌词时间** 微调快慢，也可以粘贴自己的歌词，或点歌词分配男、女、合唱。按 **字幕** 可以开关；歌词不对时，用 **字幕语言** 和 **字幕来源** 换语言或换版本。某一句时间不对或有错字，就打开 **校正歌词** 边听边按：只会移动那句和后面的歌词，改好会记住，下次直接用。
6. **声音**：在 **音效** 选择麦克风和耳机，调整音量、echo 和 reverb。按 **节拍器** 可以随时开关，在 **音效** 里调 BPM，或按 **跟着点拍** 对上歌曲。**音乐风格** 可以一次调好高中低音：流行、摇滚、抒情等任你选，也有按歌曲判断的 **自动** 和记住你自己数值的 **自定义**。
7. **游戏**：按 **游戏**，选 **猜歌** 或 **猜音符**，再按 **开始**。手机扫同一个二维码就能加入，按 **离开游戏** 回到唱歌。**看歌词猜歌** 会给上一句和下一句，猜中间正在唱的是哪首歌。题数可以自己填，1 到 50 题都行。
8. **派对**：**派对** 和 **掌声** 活跃气氛，**全屏** 放大画面。**派对** 里还有 **歌神降临** 命运转盘：输入人数或名字，抽出谁唱歌，或排好全部人的顺序。三分钟没人点歌时，app 会自己随兴播 MV，有人点歌时会继续播到那首歌加载好再换过去。随兴播、开场和烟火道别画面都可以在设置里关闭，也可以开启日期时间：24 或 12 小时制、多种日期格式，放在左上角、右上角或跑马灯。
9. **设置**：**设置** 里有语言、画质、滚动字幕和配色。按 **打开文件夹** 可以放自己的歌和图片。打开时会自动下载新版，好了上方会出现 **安装** 按钮，按一下就装好；也可以在 **设置** 按 **检查更新**。macOS 最后要自己把 KTV 拖进“应用程序”。**时间** 里可以显示秒数、星期和农历。元旦、春节和中秋节当天，app 会自动播放庆祝动画并祝大家节日快乐。

## 你的文件夹

视频文件夹里的 `KTV`（macOS 是 `~/Movies/KTV`）：

| | |
|---|---|
| `Songs` | 自己的歌，MP3、MP4、M4A、WAV、FLAC 等；同名的 `.lrc` 是歌词 |
| `Ads` | 歌曲准备中轮播的图片或视频 |
| `marquee.txt` | 跑马灯，一行一条 |
| 其他图片或视频 | 没人唱歌时的暖场画面 |

## 用浏览器打开（Docker）

1. 安装 [Docker Desktop](https://www.docker.com/products/docker-desktop/) 并启动。
2. 下载本项目：

   ```bash
   git clone https://github.com/Yucheng0208/Karaoke-Titan-Voice.git
   ```

   ```bash
   cd Karaoke-Titan-Voice
   ```

3. 在这个文件夹里新建名为 `.env` 的文本文件，填入电脑的局域网 IP（macOS：系统设置 > Wi-Fi > 详细信息；Windows：运行 `ipconfig`）：

   ```text
   KTV_ADDRESS=192.168.1.23
   ```

4. 新建放歌的文件夹，然后构建并启动。第一次需要几分钟：

   ```bash
   mkdir KTV
   ```

   ```bash
   docker compose up -d --build
   ```

5. 用 Chrome 或 Edge 打开 <http://localhost:8080>，按下开始。歌曲、广告和 `marquee.txt` 放在 `KTV` 文件夹。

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

不正常时，查看信息：

```bash
docker compose logs
```

- 自己的歌：功能和桌面版相同，包括 AI 去人声。
- YouTube 的歌：使用 YouTube 内嵌播放器，可以点歌、排歌、显示歌词、用手机和玩游戏。浏览器不让网页取得它的声音，所以没有去人声、升降调和音准线；可能有广告，有些视频也不允许内嵌。桌面版没有这些限制。
- 点歌画面默认只有这台电脑能打开。要从别的电脑打开，请去掉 `compose.yaml` 里的 `127.0.0.1:`、设置 `KTV_PASSWORD`，再打开 `https://<IP>:8081`；证书是自制的，浏览器会警告一次。

## 限制

- 开始播放或跳转后要等约 4.5 秒，Android 版不用等。
- 和声与很重的人声混响可能去不干净。
- 依赖 YouTube 网页的结构，对方改版时可能失效。
- 纯伴奏版没有人声，因此没有旋律预览、倒数和自动对齐歌词。
- 播放列表必须是公开的。Spotify 最多读到前 100 首，找不到对应视频的歌会自动跳过。
- 分数是根据分离出来的人声估算的，好玩就好。

技术说明与开发方式请看[英文版](../README.md#how-it-works)。

## 免责声明

> [!IMPORTANT]
> 仅供私人使用、教学、学习与研究，请勿用于营业场所、公开演出或任何商业用途。本软件与 YouTube、YouTube Music、Google、Spotify、Apple Music、KKBOX、LRCLIB 及任何唱片公司无关。著作权、所用网站的条款，以及不当使用的一切后果，由使用者自行负责。本软件按现状提供，不附任何保证。使用即表示同意以下全文，程序里的“关于”页面也有同样内容。
>
> 请注意：去人声、调整 Key 和速度等功能，只能用在你拥有权利或已取得授权的影音。

<details>
<summary><b>完整免责声明与使用条款</b></summary>

这是一套自制软件，供私人使用、教学、学习与开源示例之用，演示如何结合网页影音、实时音频处理与 AI 人声分离。它不是商业产品，也不是影音或音乐服务。

1. **个人使用**：本软件是为个人在私人场合使用而制作，例如自己练唱，或在家中与家人朋友同乐，以及教学、学习与技术研究。
2. **不适用的场合**：请勿用于 KTV、餐厅、酒吧等营业场所、公开演出、对外活动、直播或录像上传、收费服务，或任何其他商业用途。
3. **教学与开源**：本项目以现有技术演示原理，不代表鼓励任何侵权或违反平台条款的行为。作者未从用户的点播内容获得任何收益。
4. **与平台的关系**：本软件与 YouTube、YouTube Music、Google、Spotify、Apple Music、KKBOX、LRCLIB、唱片公司及著作权团体均无隶属、合作、赞助或授权关系。所有名称与商标属于其所有人，仅用于说明。
5. **著作权**：本软件不提供、不下载、也不传播任何歌曲、视频或歌词，内容由各平台或你自己提供，权利属于原权利人。使用前请确认你有权使用；公开表演、广播或网络传播通常须另外取得授权。
6. **改动声音的功能**：去人声、导唱、声道、升降 Key、变速与均衡等功能，是为合法的学习、研究与实验而保留，只能用在你拥有权利或已取得授权的影音。未经权利人同意，请勿用来改动、录制或传播他人的作品，也请勿用于任何违法或侵权行为；提供这些功能不代表取得权利人或平台的同意。
7. **平台条款**：你须自行了解并遵守所使用网站的服务条款。静音、遮盖或跳过广告、隐藏网站界面及调整声音等功能，可能不符合部分平台的条款，并可能导致账号或连接受限。是否使用由你自行决定并负责。
8. **自备文件与播放列表**：你放入文件夹的歌曲、视频、图片与歌词，以及导入的播放列表，须是你有权使用的内容。本软件不检查其来源或合法性。
9. **自动产生的结果**：人声分离、音准、分数、歌词、对时与搜索结果由程序自动产生或来自第三方，可能有误、不完整或不适当，仅供娱乐参考，不可作为评量或专业判断的依据。
10. **用户显示的内容**：跑马灯、弹幕、点歌者名称、暖场与广告内容由用户提供，与作者无关。请勿显示违法、侵权、骚扰或泄露他人个人信息的内容；主办的人应自行管理。
11. **不提供保证**：本软件按“现状”及“现有功能”免费提供，不作任何明示或默示的保证，包括正确性、不中断、无错误、安全性、兼容性、适合特定用途及不侵权。平台改版可能使功能随时失效，作者没有维护、更新或提供支持的义务。
12. **责任限制**：在法律允许的最大范围内，作者与贡献者不对使用或无法使用本软件造成的任何直接、间接、附带或衍生损害负责，包括数据丢失、设备损坏、账号受限、营业损失及第三方索赔，即使事前已被告知可能发生。
13. **听力与设备安全**：请使用适当音量并适时休息；长时间大声聆听可能损害听力。使用前请先调低音量，避免麦克风啸叫。画面含有闪光与动态效果，对光敏感者请留意并停止使用。
14. **隐私与连接**：作者不收集你的个人信息，也没有自己的服务器。设置、歌单与校正过的歌词只存在这台电脑；麦克风声音实时处理，不录音也不上传到互联网。搜索与播放会连接 YouTube，查歌词会把歌名与频道名称发往 YouTube Music 与 LRCLIB，导入播放列表会连接该平台，检查更新会连接 GitHub；这些服务依各自的隐私政策处理数据。
15. **手机与局域网**：手机点歌与手机麦克风通过你的局域网连到这台电脑。请只在信任的网络使用，并妥善保管 PIN；因网络设置不当或让他人连接所产生的问题，由你自行负责。
16. **未成年人**：未成年人应在家长或监护人同意与陪同下使用。平台上的视频可能不适合儿童，请由大人先行确认。
17. **不当使用与索赔**：因违反法律、侵害他人权利、违反平台条款或未依本声明使用所产生的一切后果与费用，由用户自行承担；因此使作者受到第三方索赔时，亦由用户负责处理。
18. **权利人通知**：作者尊重知识产权。权利人若认为本项目的代码或文档侵害其权利，请到 GitHub 项目页面提出 Issue，说明权利内容与具体位置；作者查证后会尽快修改或移除。平台上的视频与歌词并非由作者提供或保存，请直接向该平台提出。
19. **修改版与再分发**：他人修改、重新打包或分发的版本，由该行为人自行负责，不代表作者的立场，作者也不对其内容或安全性负责。请只从本项目的 GitHub 页面下载。
20. **适用法律与争议处理**：在不影响用户所在地强制性规定的前提下，本声明适用中华民国（台湾）法律。如有争议，双方应先以诚信协商解决。
21. **开源许可与效力**：代码依 GNU GPL v3 许可，本声明不限缩该许可给你的复制、修改与分发权利；上述用途说明是针对内容权利、平台条款与使用风险的提醒。本声明任何部分若依法无效，其余部分仍然有效；法律上不得排除的责任与消费者权利不受影响。本声明不是法律意见。第三方组件的许可全文附在程序的 licenses 文件夹与 GitHub。
22. **同意**：使用本软件即表示你已阅读、了解并同意以上内容；若不同意，请停止使用并卸载。内容可能随新版本更新，以你所使用版本中的内容为准。

</details>

## 许可证

[GNU General Public License v3](../LICENSE)
