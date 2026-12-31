<p align="center"><img src="images/banner.svg" width="100%" alt="Karaoke Titan Voice"></p>

<h1 align="center">노래방구석 (KTV)</h1>

<p align="center"><b>YouTube와 내 노래를 그대로 노래방으로</b></p>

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

YouTube 영상과 내 노래로 노래방을 만드는 앱입니다. macOS, Windows, Linux를 지원합니다. 교육용으로 직접 만든 프로젝트이며, 웹 영상, 실시간 오디오 처리, AI 보컬 분리를 결합한 오픈 소스 예제입니다. YouTube 노래는 앱 안에서 재생되며 다운로드하지 않습니다.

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
<td width="50%" valign="top"><img src="images/icons/magnifying-glass.svg" width="24" height="24" alt=""> <b>선곡</b><br>앱 안에서 검색합니다. 내 파일, 공식 MV, 나머지 순서로 나오며 링크도 붙여넣을 수 있습니다.</td>
<td width="50%" valign="top"><img src="images/icons/mobile-screen.svg" width="24" height="24" alt=""> <b>휴대폰 예약</b><br>QR 코드를 스캔하고 화면의 네 자리 PIN을 입력하면 검색, 예약, 순서 변경, 넘기기를 할 수 있습니다. 같은 Wi-Fi가 없으면 컴퓨터와 휴대폰을 한 휴대폰의 핫스팟에 연결하세요. 열 번 틀리면 15분 동안 잠기며 컴퓨터에서 풀 수 있습니다. 메시지, 효과음, 마이크로도 쓸 수 있습니다.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="images/icons/wand-magic-sparkles.svg" width="24" height="24" alt=""> <b>AI 실시간 보컬 제거</b><br>원곡, 가이드, 반주, 그 사이의 모든 비율.</td>
<td width="50%" valign="top"><img src="images/icons/closed-captioning.svg" width="24" height="24" alt=""> <b>가사</b><br>LRCLIB에서 가져와 노래에 자동으로 맞추고 왼쪽에서 오른쪽으로 채웁니다. 언어와 버전을 고르고, 직접 붙여넣거나(시간 정보가 없어도 됨) 시간을 조정하고, <b>자막</b>으로 켜고 끌 수 있습니다.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="images/icons/user-group.svg" width="24" height="24" alt=""> <b>듀엣</b><br>남, 여, 합창을 색으로 구분합니다.</td>
<td width="50%" valign="top"><img src="images/icons/music.svg" width="24" height="24" alt=""> <b>음정</b><br>내 음과 원곡을 비교하며 현재 위치 선과 약 3초 미리보기를 보여 줍니다.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="images/icons/sliders.svg" width="24" height="24" alt=""> <b>소리</b><br>키, 속도, 이퀄라이저, 에코, 리버브. 마이크와 헤드폰을 따로 고를 수 있습니다.</td>
<td width="50%" valign="top"><img src="images/icons/gamepad.svg" width="24" height="24" alt=""> <b>게임</b><br>노래 맞히기(언어, 연대, 가수별 5지선다와 도움 세 가지)와 음 맞히기를 휴대폰과 컴퓨터로 함께 합니다.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="images/icons/champagne-glasses.svg" width="24" height="24" alt=""> <b>분위기</b><br>효과, 효과음, 전체 화면, 대기 영상, 박수, 흐르는 메시지, 색상.</td>
<td width="50%" valign="top"><img src="images/icons/film.svg" width="24" height="24" alt=""> <b>화면</b><br>화질 선택과 저화질 영상 보정.</td>
</tr>
</table>

## 설치

1. [Releases](https://github.com/Yucheng0208/Karaoke-Titan-Voice/releases/latest) 페이지에서 내려받으세요. macOS는 dmg(Apple 실리콘은 `arm64`, Intel은 `x64`), Windows는 `setup.exe`, Linux는 `AppImage` 또는 `deb`입니다.
2. macOS: 처음 실행하면 차단됩니다. “시스템 설정 > 개인정보 보호 및 보안”에서 “그래도 열기”를 누르세요. Windows: SmartScreen이 나오면 “추가 정보 > 실행”을 누르세요.
3. 마이크와 로컬 네트워크 사용을 허용하세요(휴대폰 예약에 필요합니다).

> [!TIP]
> 음악이 마이크로 들어가지 않도록 헤드폰을 쓰세요.

## 사용 방법

1. **선곡**: 맨 위 입력란에 제목, 가수 또는 링크를 넣고 **검색**을 누르세요. 결과에서 **예약**을 누르면 맨 뒤에, **우선 예약**을 누르면 바로 다음에 들어갑니다. 첫 곡은 자동으로 시작합니다.
2. **휴대폰으로 신청**: 오른쪽 아래 QR 코드를 스캔하고 그 아래의 네 자리 PIN을 입력하세요. 휴대폰이 잠기면 컴퓨터에서 QR 코드를 클릭하고 **잠금 해제**를 누르세요. 평소에는 클릭하면 몇 초 동안 크게 보입니다.
3. **노래하기**: **마이크**를 켜고 **원곡**, **가이드**, **반주** 중에서 고르세요. **키**와 **템포**는 −와 +로 바꿉니다.
4. **순서**: **다시 부르기**는 처음부터, **다음 곡**은 다음 노래로 넘어갑니다. **예약곡**에서 격자 버튼을 끌어 순서를 바꾸거나 삭제할 수 있습니다.
5. **가사**: **가사**의 **가사 타이밍**으로 빠르기를 맞추고, 직접 붙여넣거나 줄을 눌러 듀엣 파트를 나눌 수 있습니다. **자막**으로 켜고 끄며, 가사가 맞지 않으면 **가사 언어**와 **가사 버전**에서 바꾸세요.
6. **소리**: **사운드**에서 마이크와 헤드폰을 고르고 음량, 에코, 리버브를 조절하세요.
7. **게임**: **게임**을 누르고 **노래 맞히기** 또는 **음 맞히기**를 고른 뒤 **시작**을 누르세요. 휴대폰은 같은 QR 코드로 참여합니다. **게임 나가기**를 누르면 노래로 돌아갑니다.
8. **분위기**: **분위기**와 **박수**로 흥을 돋우고 **전체 화면**으로 크게 볼 수 있습니다.
9. **설정**: **설정**에 언어, 화질, 흐르는 문구, 색상이 있습니다. **폴더 열기**로 내 노래와 사진을 넣을 수 있습니다.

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

작동 원리와 개발 방법은 [영어판](../README.md#how-it-works)을 보세요.

## 면책 조항

> [!IMPORTANT]
> 개인 학습, 교육, 연구용입니다. YouTube, Google, KKBOX, LRCLIB 및 음반사와 관련이 없습니다. 저작권, 이용하는 사이트의 약관, 잘못된 사용의 모든 결과는 사용자 책임입니다. 있는 그대로 제공되며 보증하지 않습니다. 전문은 앱의 정보 페이지에 있습니다.

## 라이선스

[GNU General Public License v3](../LICENSE)
