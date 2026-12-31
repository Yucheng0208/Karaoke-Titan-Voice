<p align="center"><img src="images/banner.svg" width="100%" alt="Karaoke Titan Voice"></p>

<h1 align="center">歌らオケ（KTV）</h1>

<p align="center"><b>YouTube も手持ちの曲も、そのままカラオケルームに</b></p>

<p align="center">
  <a href="https://github.com/Yucheng0208/Karaoke-Titan-Voice/releases/latest"><img src="images/badges/download.svg" height="34" alt="Download"></a>
  <a href="https://github.com/Yucheng0208/Karaoke-Titan-Voice/releases/latest"><img src="images/badges/platforms.svg" height="34" alt="macOS, Windows, Linux"></a>
  <a href="#ブラウザで使うdocker"><img src="images/badges/docker.svg" height="34" alt="Docker"></a>
  <a href="../LICENSE"><img src="images/badges/license.svg" height="34" alt="GPL v3"></a>
</p>

<p align="center"><a href="#機能">機能</a> · <a href="#インストール">インストール</a> · <a href="#使い方">使い方</a> · <a href="#ブラウザで使うdocker">ブラウザで使う（Docker）</a> · <a href="#免責事項">免責事項</a></p>

<p align="center">
  <a href="../README.md"><img src="images/languages/en.svg" width="150" alt="English: Singcerely"></a>
  <a href="README.zh-TW.md"><img src="images/languages/zh-TW.svg" width="150" alt="繁體中文: 歌神上聲"></a>
  <a href="README.zh-CN.md"><img src="images/languages/zh-CN.svg" width="150" alt="简体中文: 麦霸天下"></a>
  <a href="README.ja.md"><img src="images/languages/ja-on.svg" width="150" alt="日本語: 歌らオケ"></a>
  <a href="README.ko.md"><img src="images/languages/ko.svg" width="150" alt="한국어: 노래방구석"></a>
  <br>
  <a href="README.es.md"><img src="images/languages/es.svg" width="150" alt="Español: Encantados"></a>
  <a href="README.fr.md"><img src="images/languages/fr.svg" width="150" alt="Français: EnChanté"></a>
  <a href="README.de.md"><img src="images/languages/de.svg" width="150" alt="Deutsch: Singsationell"></a>
  <a href="README.pt.md"><img src="images/languages/pt.svg" width="150" alt="Português: Cantástico"></a>
  <a href="README.vi.md"><img src="images/languages/vi.svg" width="150" alt="Tiếng Việt: Hay Hát"></a>
</p>

---

YouTube の動画と手持ちの曲でカラオケルームを作るアプリです。macOS、Windows、Linux に対応。教育用の自作プロジェクトで、ウェブ動画、リアルタイム音声処理、AI ボーカル分離を組み合わせたオープンソースの例でもあります。YouTube の曲はアプリ内で再生し、ダウンロードはしません。

<table>
<tr>
<td width="41%"><img src="images/preparing.png" alt="準備画面と QR 予約"></td>
<td width="41%"><img src="images/game.png" alt="曲当てゲーム"></td>
<td width="18%"><img src="images/phone.png" alt="スマホから効果音"></td>
</tr>
<tr>
<td align="center"><sub>準備画面と QR 予約</sub></td>
<td align="center"><sub>曲当てゲーム</sub></td>
<td align="center"><sub>スマホから効果音</sub></td>
</tr>
</table>

## 機能

<table>
<tr>
<td width="50%" valign="top"><img src="images/icons/magnifying-glass.svg" width="24" height="24" alt=""> <b>選曲</b><br>アプリ内で検索。自分のファイル、公式 MV、その他の順に表示します。リンクの貼り付けもできます。</td>
<td width="50%" valign="top"><img src="images/icons/mobile-screen.svg" width="24" height="24" alt=""> <b>スマホで予約</b><br>QR コードを読み取り、画面の 4 桁の PIN を入力すると、検索、予約、並べ替え、スキップができます。共通の Wi-Fi がないときは、パソコンとスマホを同じスマホのテザリングにつなぎます。10 回間違えると 15 分ロックされ、パソコン側で解除できます。メッセージ送信、効果音、マイクとしても使えます。</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="images/icons/wand-magic-sparkles.svg" width="24" height="24" alt=""> <b>AI ボーカル除去</b><br>原曲、ガイド、カラオケ、その中間も自由に選べます。</td>
<td width="50%" valign="top"><img src="images/icons/closed-captioning.svg" width="24" height="24" alt=""> <b>歌詞</b><br>LRCLIB から取得し、歌声に自動で合わせ、左から右へ色が変わります。言語とバージョンを選べ、貼り付け（時間なしでも可）や時間調整もでき、<b>字幕</b> で表示を切り替えます。</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="images/icons/user-group.svg" width="24" height="24" alt=""> <b>デュエット</b><br>男性、女性、合唱を色分けします。</td>
<td width="50%" valign="top"><img src="images/icons/music.svg" width="24" height="24" alt=""> <b>音程</b><br>自分の音程と原曲を比べ、現在位置の線と約 3 秒の先読みを表示します。</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="images/icons/sliders.svg" width="24" height="24" alt=""> <b>サウンド</b><br>キー、速度、イコライザー、エコー、リバーブ。マイクとヘッドホンを別々に選べます。</td>
<td width="50%" valign="top"><img src="images/icons/gamepad.svg" width="24" height="24" alt=""> <b>ゲーム</b><br>曲当て（言語、年代、歌手から 5 択。三択にする、文字を見る、みんなに聞く）と音当て。スマホとパソコンで一緒に遊べます。</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="images/icons/champagne-glasses.svg" width="24" height="24" alt=""> <b>演出</b><br>エフェクト、効果音、全画面、待機映像、拍手、流れるメッセージ、配色。</td>
<td width="50%" valign="top"><img src="images/icons/film.svg" width="24" height="24" alt=""> <b>映像</b><br>画質の選択と低画質動画の補正。</td>
</tr>
</table>

## インストール

1. [Releases](https://github.com/Yucheng0208/Karaoke-Titan-Voice/releases/latest) ページからダウンロードします。macOS は dmg（Apple シリコンは `arm64`、Intel は `x64`）、Windows は `setup.exe`、Linux は `AppImage` または `deb` です。
2. macOS：初回起動はブロックされます。「システム設定 > プライバシーとセキュリティ」で「このまま開く」を選んでください。Windows：SmartScreen が出たら「詳細情報 > 実行」を選びます。
3. マイクとローカルネットワークの使用を許可してください（スマホ予約に必要です）。

> [!TIP]
> マイクに音楽が入らないよう、ヘッドホンを使ってください。

## 使い方

1. **選曲**：上の入力欄に曲名、歌手名、リンクのどれかを入れて **検索** を押します。結果の **予約** で予約の最後に、**割り込み** で次に入ります。最初の曲は自動で始まります。
2. **スマホから予約**：右下の QR コードを読み取り、その下の 4 桁の PIN を入力します。スマホがロックされたら、パソコンで QR コードをクリックして **解除** を押します。ふだんはクリックすると数秒間大きく表示されます。
3. **歌う**：**マイク** を押してマイクを入れ、**原曲**、**ガイド**、**カラオケ** から選びます。**キー** と **テンポ** は − と + で変えます。
4. **曲順**：**歌い直し** で最初から、**次の曲** で次へ進みます。**予約** では格子のボタンをドラッグして並べ替えでき、削除もできます。
5. **歌詞**：**歌詞** の **歌詞のタイミング** でずれを直せます。自分の歌詞の貼り付けや、行をタップしてデュエットのパート分けもできます。**字幕** で表示を切り替え、歌詞が違うときは **歌詞の言語** と **歌詞のバージョン** で選び直せます。
6. **音**：**音質** でマイクとヘッドホンを選び、音量、エコー、リバーブを調整します。
7. **ゲーム**：**ゲーム** を押し、**曲当て** か **音当て** を選んで **スタート**。スマホは同じ QR コードで参加できます。**ゲーム終了** で歌に戻ります。
8. **盛り上げ**：**盛り上げ** と **拍手** で場を盛り上げ、**全画面** で大きく映します。
9. **設定**：**設定** に言語、画質、流れる文字、配色があります。**フォルダを開く** から自分の曲や画像を入れられます。

## 自分のフォルダ

ビデオフォルダ内の `KTV`（macOS は `~/Movies/KTV`）：

| | |
|---|---|
| `Songs` | 自分の曲（MP3、MP4、M4A、WAV、FLAC など）。同じ名前の `.lrc` は歌詞 |
| `Ads` | 曲の準備中に流す画像や動画 |
| `marquee.txt` | 流れるメッセージ。1 行に 1 件 |
| その他の画像や動画 | 待機中に表示 |

## ブラウザで使う（Docker）

1. [Docker Desktop](https://www.docker.com/products/docker-desktop/) をインストールして起動します。
2. このプロジェクトを取得します。

   ```bash
   git clone https://github.com/Yucheng0208/Karaoke-Titan-Voice.git
   ```

   ```bash
   cd Karaoke-Titan-Voice
   ```

3. そのフォルダに `.env` というテキストファイルを作り、パソコンの LAN 内 IP を書きます（macOS：システム設定 > Wi-Fi > 詳細、Windows：`ipconfig`）。

   ```text
   KTV_ADDRESS=192.168.1.23
   ```

4. 曲を入れるフォルダを作り、ビルドして起動します。初回は数分かかります。

   ```bash
   mkdir KTV
   ```

   ```bash
   docker compose up -d --build
   ```

5. Chrome か Edge で <http://localhost:8080> を開き、スタートを押します。曲、広告、`marquee.txt` は `KTV` フォルダに入れます。

停止：

```bash
docker compose down
```

最新版に更新：

```bash
git pull
```

```bash
docker compose up -d --build
```

うまく動かないときはメッセージを確認：

```bash
docker compose logs
```

- 手持ちの曲：AI ボーカル除去を含め、アプリ版と同じ機能が使えます。
- YouTube の曲：YouTube の埋め込みプレーヤーで再生し、予約、歌詞、スマホ、ゲームが使えます。ブラウザでは音声を取り出せないため、ボーカル除去、キー変更、音程表示は使えません。広告が出ることや、埋め込みできない動画もあります。アプリ版にこの制限はありません。
- カラオケ画面は初期設定ではそのパソコンだけで開けます。ほかから開くには `compose.yaml` の `127.0.0.1:` を消し、`KTV_PASSWORD` を設定して `https://<IP>:8081` を開きます。自作の証明書なので、ブラウザが一度警告します。

## 制限

- 再生開始や移動のあと、約 4.5 秒待ちます。
- コーラスや強いリバーブは残ることがあります。
- YouTube のページ構造に依存するため、変更されると動かなくなることがあります。
- 伴奏だけの曲には歌声がないため、メロディーの先読み、カウントダウン、歌詞の自動調整はありません。

仕組みと開発方法は[英語版](../README.md#how-it-works)をご覧ください。

## 免責事項

> [!IMPORTANT]
> 個人の学習、教育、研究のためだけのものです。YouTube、Google、KKBOX、LRCLIB、レコード会社とは関係ありません。著作権、利用するサイトの規約、不適切な使用による結果はすべて利用者の責任です。現状のまま、無保証で提供します。全文はアプリの「このアプリについて」にあります。

## ライセンス

[GNU General Public License v3](../LICENSE)
