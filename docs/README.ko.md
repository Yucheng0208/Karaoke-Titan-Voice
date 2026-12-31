<p align="center"><img src="images/banner.svg" width="100%" alt="Karaoke Titan Voice"></p>

<h1 align="center">노래방구석 (KTV)</h1>

<p align="center"><b>소파에 앉는 순간, 우리 집이 노래방</b></p>

<p align="center">
  <a href="https://github.com/Yucheng0208/Karaoke-Titan-Voice/releases/latest"><img src="images/badges/download.svg" height="34" alt="Download"></a>
  <a href="https://github.com/Yucheng0208/Karaoke-Titan-Voice/releases/latest"><img src="images/badges/platforms.svg" height="34" alt="macOS, Windows, Linux"></a>
  <a href="#브라우저로-쓰기-docker"><img src="images/badges/docker.svg" height="34" alt="Docker"></a>
  <a href="../LICENSE"><img src="images/badges/license.svg" height="34" alt="GPL v3"></a>
</p>

<p align="center"><a href="#기능">기능</a> · <a href="#설치">설치</a> · <a href="#사용-방법">사용 방법</a> · <a href="#브라우저로-쓰기-docker">브라우저로 쓰기 (Docker)</a> · <a href="#면책-조항">면책 조항</a></p>

<p align="center">
  <a href="../README.md"><img src="images/languages/en.svg" width="150" alt="English: Singcerely"></a>
  <a href="README.zh-TW.md"><img src="images/languages/zh-TW.svg" width="150" alt="繁體中文: 歌神上聲"></a>
  <a href="README.zh-CN.md"><img src="images/languages/zh-CN.svg" width="150" alt="简体中文: 麦霸天下"></a>
  <a href="README.ja.md"><img src="images/languages/ja.svg" width="150" alt="日本語: 歌らオケ"></a>
  <a href="README.ko.md"><img src="images/languages/ko-on.svg" width="150" alt="한국어: 노래방구석"></a>
  <br>
  <a href="README.es.md"><img src="images/languages/es.svg" width="150" alt="Español: Encantados"></a>
  <a href="README.fr.md"><img src="images/languages/fr.svg" width="150" alt="Français: EnChanté"></a>
  <a href="README.de.md"><img src="images/languages/de.svg" width="150" alt="Deutsch: Singsationell"></a>
  <a href="README.pt.md"><img src="images/languages/pt.svg" width="150" alt="Português: Cantástico"></a>
  <a href="README.vi.md"><img src="images/languages/vi.svg" width="150" alt="Tiếng Việt: Hay Hát"></a>
</p>

---

YouTube 노래든 내 파일이든 고르면 바로 시작. 원곡 가수의 목소리는 AI가 즉석에서 빼 주니 마이크는 당신 차지입니다. Spotify, Apple Music, YouTube에서 아껴 둔 재생목록도 링크만 붙이면 오늘의 선곡표가 됩니다. macOS, Windows, Linux 지원. 교육용으로 직접 만든 프로젝트이며, 웹 영상과 실시간 오디오, AI 보컬 분리를 결합한 오픈 소스 예제입니다. YouTube 노래는 앱 안에서 재생되며 내려받지 않습니다.

<table>
<tr>
<td width="41%"><img src="images/preparing.png" alt="준비 화면과 QR 선곡"></td>
<td width="41%"><img src="images/game.png" alt="노래 맞히기"></td>
<td width="18%"><img src="images/phone.png" alt="휴대폰으로 효과음"></td>
</tr>
<tr>
<td align="center"><sub>준비 화면과 QR 선곡</sub></td>
<td align="center"><sub>노래 맞히기</sub></td>
<td align="center"><sub>휴대폰으로 효과음</sub></td>
</tr>
</table>

## 기능

<table>
<tr>
<td width="50%" valign="top"><img src="images/icons/magnifying-glass.svg" width="24" height="24" alt=""> <b>부르고 싶으면 바로</b><br>앱 안에서 바로 검색. 내 파일이 맨 앞줄, 그다음이 공식 MV. 링크는 붙여넣으면 끝.</td>
<td width="50%" valign="top"><img src="images/icons/list-ul.svg" width="24" height="24" alt=""> <b>재생목록째 가져오기</b><br>Spotify, Apple Music, YouTube의 공개 재생목록을 붙여넣으면 통째로 예약됩니다. 휴대폰에서도 됩니다. Spotify와 Apple Music의 곡은 YouTube 영상을 자동으로 찾고 공식 MV를 먼저 고릅니다. 직접 고른 곡은 목록보다 앞에 들어가고, 잘못 붙였으면 <b>되돌리기</b> 한 번이면 끝.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="images/icons/mobile-screen.svg" width="24" height="24" alt=""> <b>모두의 휴대폰이 리모컨</b><br>QR 코드를 찍고 네 자리 PIN만 넣으면 앉은 자리에서 예약, 순서 변경, 넘기기까지. 같은 Wi-Fi가 없으면 휴대폰 한 대의 핫스팟이면 됩니다. 메시지와 효과음도 날리고 마이크로도 씁니다. PIN을 열 번 틀리면 15분 휴식, 컴퓨터에서 풀어 줄 수 있습니다.</td>
<td width="50%" valign="top"><img src="images/icons/wand-magic-sparkles.svg" width="24" height="24" alt=""> <b>원곡 가수, 잠시 퇴장</b><br>AI가 실시간으로 목소리를 뺍니다. 원곡, 가이드, 반주, 그 사이 어디든 마음대로.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="images/icons/closed-captioning.svg" width="24" height="24" alt=""> <b>가사가 알아서 따라온다</b><br>LRCLIB 가사가 노래에 자동으로 맞고 부르는 대로 색이 찹니다. 언어, 로마자, 다른 버전으로 바꿀 수 있고, 텍스트만 붙여넣어도 시간이 저절로 맞습니다. 필요 없으면 <b>자막</b>으로 끄세요.</td>
<td width="50%" valign="top"><img src="images/icons/user-group.svg" width="24" height="24" alt=""> <b>듀엣은 색으로</b><br>남자, 여자, 함께. 색만 보면 누구 차례인지 압니다.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="images/icons/music.svg" width="24" height="24" alt=""> <b>음정, 숨길 수 없다</b><br>내 음과 원곡 멜로디를 나란히, 약 3초 앞까지 미리 보여 줍니다.</td>
<td width="50%" valign="top"><img src="images/icons/star.svg" width="24" height="24" alt=""> <b>그래서 몇 점?</b><br>마이크를 켜고 <b>음정</b>을 누르면 부르는 동안 점수가 보이고, 끝나면 결과가 나옵니다. 편하게 부르고 싶은 날엔 꺼 두세요.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="images/icons/sliders.svg" width="24" height="24" alt=""> <b>사운드는 내 취향대로</b><br>키, 속도, 이퀄라이저, 에코, 리버브. 마이크와 헤드폰도 따로 고릅니다.</td>
<td width="50%" valign="top"><img src="images/icons/gamepad.svg" width="24" height="24" alt=""> <b>목이 쉬면 게임 타임</b><br>언어, 시대, 가수를 골라 다섯 개 중 하나 맞히기. 막히면 도움 세 가지. 음 맞히기도 있고 휴대폰과 컴퓨터가 함께 겨룹니다.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="images/icons/champagne-glasses.svg" width="24" height="24" alt=""> <b>분위기 담당</b><br>불꽃놀이, 디스코 볼, 뽀뽀부터 목탁까지 효과 22가지에 흘러가는 박수, 대기 영상, 흐르는 메시지, 전체 화면, 그리고 내 맘대로 색상.</td>
<td width="50%" valign="top"><img src="images/icons/film.svg" width="24" height="24" alt=""> <b>옛날 MV도 다시 선명하게</b><br>화질을 고르고, 흐린 영상은 최대한 살려 냅니다.</td>
</tr>
</table>

## 설치

1. [Releases](https://github.com/Yucheng0208/Karaoke-Titan-Voice/releases/latest) 페이지에서 내려받으세요. macOS는 dmg(Apple 실리콘은 `arm64`, Intel은 `x64`), Windows는 `setup.exe`, Linux는 `AppImage` 또는 `deb`입니다.
2. macOS: 처음 실행하면 차단됩니다. “시스템 설정 > 개인정보 보호 및 보안”에서 “그래도 열기”를 누르세요. Windows: SmartScreen이 나오면 “추가 정보 > 실행”을 누르세요.
3. 마이크와 로컬 네트워크 사용을 허용하세요(휴대폰 예약에 필요합니다).

> [!TIP]
> 음악이 마이크로 들어가지 않도록 헤드폰을 쓰세요.

## 사용 방법

1. **선곡**: 맨 위 입력란에 제목, 가수 또는 링크를 넣고 **검색**을 누르세요. 결과에서 **예약**을 누르면 맨 뒤에, **우선 예약**을 누르면 바로 다음에 들어갑니다. 첫 곡은 자동으로 시작합니다. Spotify, Apple Music, YouTube의 공개 재생목록 링크를 넣으면 통째로 예약됩니다.
2. **휴대폰으로 신청**: 오른쪽 아래 QR 코드를 스캔하고 그 아래의 네 자리 PIN을 입력하세요. 휴대폰이 잠기면 컴퓨터에서 QR 코드를 클릭하고 **잠금 해제**를 누르세요. 평소에는 클릭하면 몇 초 동안 크게 보입니다.
3. **노래하기**: **마이크**를 켜고 **원곡**, **가이드**, **반주** 중에서 고르세요. **키**와 **템포**는 −와 +로 바꿉니다. 마이크가 켜져 있을 때 **음정**으로 음정과 점수 표시를 켜고 끕니다.
4. **순서**: **다시 부르기**는 처음부터, **다음 곡**은 다음 노래로 넘어갑니다. **예약곡**에서 격자 버튼을 끌어 순서를 바꾸거나 삭제할 수 있습니다.
5. **가사**: **가사**의 **가사 타이밍**으로 빠르기를 맞추고, 직접 붙여넣거나 줄을 눌러 듀엣 파트를 나눌 수 있습니다. **자막**으로 켜고 끄며, 가사가 맞지 않으면 **가사 언어**와 **가사 버전**에서 바꾸세요. 타이밍이 어긋나거나 오타가 있으면 **가사 고치기**를 열고 들으면서 누르세요. 그 줄부터 뒤만 움직이고, 다음에도 기억합니다.
6. **소리**: **사운드**에서 마이크와 헤드폰을 고르고 음량, 에코, 리버브를 조절하세요. **메트로놈**은 언제든 켜고 끌 수 있고, **사운드**에서 BPM을 바꾸거나 **박자에 맞춰 누르기**로 노래에 맞춥니다.
7. **게임**: **게임**을 누르고 **노래 맞히기** 또는 **음 맞히기**를 고른 뒤 **시작**을 누르세요. 휴대폰은 같은 QR 코드로 참여합니다. **게임 나가기**를 누르면 노래로 돌아갑니다.
8. **분위기**: **분위기**와 **박수**로 흥을 돋우고 **전체 화면**으로 크게 볼 수 있습니다.
9. **설정**: **설정**에 언어, 화질, 흐르는 문구, 색상이 있습니다. **폴더 열기**로 내 노래와 사진을 넣을 수 있습니다. 새 버전이 나오면 위쪽에 업데이트 버튼이 나타나며, 누르면 내려받아 설치합니다. **설정**의 **업데이트 확인**으로도 찾을 수 있습니다. macOS에서는 마지막에 KTV를 응용 프로그램으로 끌어 놓으세요.

## 내 폴더

비디오 폴더 안의 `KTV`(macOS는 `~/Movies/KTV`):

| | |
|---|---|
| `Songs` | 내 노래(MP3, MP4, M4A, WAV, FLAC 등). 이름이 같은 `.lrc`는 가사 |
| `Ads` | 곡 준비 중에 보여 줄 그림이나 영상 |
| `marquee.txt` | 흐르는 메시지, 한 줄에 하나 |
| 그 밖의 그림이나 영상 | 대기 화면 |

## 브라우저로 쓰기 (Docker)

1. [Docker Desktop](https://www.docker.com/products/docker-desktop/)을 설치하고 실행하세요.
2. 프로젝트를 내려받으세요:

   ```bash
   git clone https://github.com/Yucheng0208/Karaoke-Titan-Voice.git
   ```

   ```bash
   cd Karaoke-Titan-Voice
   ```

3. 그 폴더에 `.env`라는 텍스트 파일을 만들고 컴퓨터의 내부 네트워크 IP를 적으세요(macOS: 시스템 설정 > Wi-Fi > 세부사항, Windows: `ipconfig`):

   ```text
   KTV_ADDRESS=192.168.1.23
   ```

4. 노래를 넣을 폴더를 만든 뒤 빌드하고 시작하세요. 처음에는 몇 분 걸립니다:

   ```bash
   mkdir KTV
   ```

   ```bash
   docker compose up -d --build
   ```

5. Chrome이나 Edge에서 <http://localhost:8080>을 열고 시작을 누르세요. 노래, 광고, `marquee.txt`는 `KTV` 폴더에 넣습니다.

중지:

```bash
docker compose down
```

최신 버전으로 업데이트:

```bash
git pull
```

```bash
docker compose up -d --build
```

문제가 있으면 메시지를 확인하세요:

```bash
docker compose logs
```

- 내 노래: AI 보컬 제거를 포함해 앱과 기능이 같습니다.
- YouTube 노래: YouTube 내장 플레이어로 재생하며 예약, 가사, 휴대폰, 게임을 쓸 수 있습니다. 브라우저에서는 소리를 가져올 수 없어 보컬 제거, 키 변경, 음정 표시가 없습니다. 광고가 나올 수 있고 재생이 허용되지 않는 영상도 있습니다. 앱에는 이런 제한이 없습니다.
- 노래방 화면은 기본적으로 이 컴퓨터에서만 열립니다. 다른 컴퓨터에서 열려면 `compose.yaml`의 `127.0.0.1:`을 지우고 `KTV_PASSWORD`를 설정한 뒤 `https://<IP>:8081`을 여세요. 직접 만든 인증서라 브라우저가 한 번 경고합니다.

## 제한

- 재생을 시작하거나 이동하면 약 4.5초 기다립니다.
- 코러스와 강한 울림은 남을 수 있습니다.
- YouTube 페이지 구조에 의존하므로 바뀌면 작동하지 않을 수 있습니다.
- 반주 전용 곡에는 보컬이 없어 멜로디 미리보기, 카운트다운, 가사 자동 맞춤이 없습니다.
- 재생목록은 공개 상태여야 합니다. Spotify는 앞의 100곡까지 읽으며, 맞는 영상이 없는 곡은 건너뜁니다.
- 점수는 분리한 보컬로 추정한 것이니 재미로 봐 주세요.

작동 원리와 개발 방법은 [영어판](../README.md#how-it-works)을 보세요.

## 면책 조항

> [!IMPORTANT]
> 개인 학습, 교육, 연구용입니다. YouTube, Google, KKBOX, LRCLIB 및 음반사와 관련이 없습니다. 저작권, 이용하는 사이트의 약관, 잘못된 사용의 모든 결과는 사용자 책임입니다. 있는 그대로 제공되며 보증하지 않습니다. 전문은 앱의 정보 페이지에 있습니다.

## 라이선스

[GNU General Public License v3](../LICENSE)
