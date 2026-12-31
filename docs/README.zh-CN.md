<p align="center"><img src="images/banner.svg" width="100%" alt="Karaoke Titan Voice"></p>

<h1 align="center">麦霸天下（KTV）</h1>

<p align="center"><b>把 YouTube 和你的歌，变成你家的 KTV</b></p>

<p align="center">
  <a href="https://github.com/Yucheng0208/Karaoke-Titan-Voice/releases/latest"><img src="images/badges/download.svg" height="34" alt="Download"></a>
  <a href="https://github.com/Yucheng0208/Karaoke-Titan-Voice/releases/latest"><img src="images/badges/platforms.svg" height="34" alt="macOS, Windows, Linux"></a>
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

把 YouTube 视频和你自己的歌变成一间 KTV，支持 macOS、Windows、Linux。这是自制项目，供教学使用，也是结合网页影音、实时音频处理与 AI 人声分离的开源示例。YouTube 的歌直接在程序里播放，不会下载。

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
</table>

## 功能

<table>
<tr>
<td width="50%" valign="top"><img src="images/icons/magnifying-glass.svg" width="24" height="24" alt=""> <b>点歌</b><br>在程序里搜索。你自己的文件排最上面，接着是官方 MV，再来是其他；也可以粘贴链接。</td>
<td width="50%" valign="top"><img src="images/icons/mobile-screen.svg" width="24" height="24" alt=""> <b>手机点歌</b><br>扫描二维码，输入画面上的四位 PIN，就能搜索、排队、调整顺序和切歌。没有共用 Wi-Fi 时，让电脑和手机连同一部手机的热点。输错十次会锁定 15 分钟，电脑端可以解锁。手机还能发弹幕、放音效、当麦克风。</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="images/icons/wand-magic-sparkles.svg" width="24" height="24" alt=""> <b>AI 实时去人声</b><br>原唱、导唱、伴唱，或介于中间的任何比例。</td>
<td width="50%" valign="top"><img src="images/icons/closed-captioning.svg" width="24" height="24" alt=""> <b>歌词</b><br>来自 LRCLIB，自动对齐歌声，从左到右填色；可以选语言（繁体、简体、原文或罗马拼音）和来源，自己粘贴（纯文字会自动配上时间）或微调时间，按 <b>字幕</b> 就能开关。</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="images/icons/user-group.svg" width="24" height="24" alt=""> <b>对唱</b><br>男、女、合唱用不同颜色。</td>
<td width="50%" valign="top"><img src="images/icons/music.svg" width="24" height="24" alt=""> <b>音准</b><br>你的音高和原唱对照，有当前位置的线和约三秒预览。</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="images/icons/sliders.svg" width="24" height="24" alt=""> <b>声音</b><br>升降 key、速度、均衡器、echo、reverb，可分别选择麦克风和耳机。</td>
<td width="50%" valign="top"><img src="images/icons/gamepad.svg" width="24" height="24" alt=""> <b>游戏</b><br>猜歌（按语言、年代或歌手，五选一，有三选一、随机填字、求救）和猜音符，手机和电脑一起玩。</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="images/icons/champagne-glasses.svg" width="24" height="24" alt=""> <b>气氛</b><br>特效、音效、全屏、暖场、掌声、跑马灯、自定义配色。</td>
<td width="50%" valign="top"><img src="images/icons/film.svg" width="24" height="24" alt=""> <b>画面</b><br>可选画质，并修复低画质视频。</td>
</tr>
</table>

## 安装

1. 到本项目的 [Releases](https://github.com/Yucheng0208/Karaoke-Titan-Voice/releases/latest) 页面下载：macOS 用 dmg（Apple 芯片选 `arm64`，Intel 选 `x64`），Windows 用 `setup.exe`，Linux 用 `AppImage` 或 `deb`。
2. macOS：第一次打开会被拦下，请到“系统设置 > 隐私与安全性”点“仍要打开”。Windows：SmartScreen 出现时点“更多信息 > 仍要运行”。
3. 出现询问时，允许使用麦克风和局域网连接（手机点歌需要）。

> [!TIP]
> 请戴耳机唱，否则麦克风会收到音乐。

## 操作步骤

1. **点歌**：在最上面的输入框输入歌名、歌手或链接，按 **搜索**。在结果上按 **加入** 排到最后，按 **插播** 就下一首唱。第一首会自动开始。
2. **手机点歌**：扫描右下角的二维码，输入下方的四位数 PIN。手机被锁住时，在电脑上点一下二维码，再按 **解锁**。平时点一下二维码会放大几秒钟。
3. **唱歌**：按 **麦克风** 打开麦克风，再选 **原唱**、**导唱** 或 **伴唱**。**Key** 和 **速度** 用 − 和 + 调整。
4. **控制顺序**：**重唱** 从头唱，**切歌** 换下一首。在 **待唱** 里拖动九宫格按钮可以调整顺序，也可以删除。
5. **歌词**：在 **歌词** 用 **歌词时间** 微调快慢，也可以粘贴自己的歌词，或点歌词分配男、女、合唱。按 **字幕** 可以开关；歌词不对时，用 **字幕语言** 和 **字幕来源** 换语言或换版本。
6. **声音**：在 **音效** 选择麦克风和耳机，调整音量、echo 和 reverb。
7. **游戏**：按 **游戏**，选 **猜歌** 或 **猜音符**，再按 **开始**。手机扫同一个二维码就能加入，按 **离开游戏** 回到唱歌。
8. **气氛**：**气氛** 和 **掌声** 活跃气氛，**全屏** 放大画面。
9. **设置**：**设置** 里有语言、画质、滚动字幕和配色。按 **打开文件夹** 可以放自己的歌和图片。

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

- 开始播放或跳转后要等约 4.5 秒。
- 和声与很重的人声混响可能去不干净。
- 依赖 YouTube 网页的结构，对方改版时可能失效。
- 纯伴奏版没有人声，因此没有旋律预览、倒数和自动对齐歌词。

技术说明与开发方式请看[英文版](../README.md#how-it-works)。

## 免责声明

> [!IMPORTANT]
> 仅供个人学习、教学与研究。本软件与 YouTube、Google、KKBOX、LRCLIB 及任何唱片公司无关。著作权、所用网站的条款，以及不当使用的一切后果，由使用者自行负责。本软件按现状提供，不附任何保证。完整内容请看程序里的“关于”页面。

## 许可证

[GNU General Public License v3](../LICENSE)
