<p align="center"><img src="images/banner.svg" width="100%" alt="Karaoke Titan Voice"></p>

<h1 align="center">Hay Hát (KTV)</h1>

<p align="center"><b>Biến YouTube và nhạc của bạn thành phòng karaoke</b></p>

<p align="center">
  <a href="https://github.com/Yucheng0208/Karaoke-Titan-Voice/releases/latest"><img src="images/badges/download.svg" height="34" alt="Download"></a>
  <a href="https://github.com/Yucheng0208/Karaoke-Titan-Voice/releases/latest"><img src="images/badges/platforms.svg" height="34" alt="macOS, Windows, Linux"></a>
  <a href="#dùng-trên-trình-duyệt-với-docker"><img src="images/badges/docker.svg" height="34" alt="Docker"></a>
  <a href="../LICENSE"><img src="images/badges/license.svg" height="34" alt="GPL v3"></a>
</p>

<p align="center"><a href="#tính-năng">Tính năng</a> · <a href="#cài-đặt">Cài đặt</a> · <a href="#cách-sử-dụng">Cách sử dụng</a> · <a href="#dùng-trên-trình-duyệt-với-docker">Dùng trên trình duyệt, với Docker</a> · <a href="#tuyên-bố-miễn-trừ">Tuyên bố miễn trừ</a></p>

<p align="center">
  <a href="../README.md"><img src="images/languages/en.svg" width="150" alt="English: Singcerely"></a>
  <a href="README.zh-TW.md"><img src="images/languages/zh-TW.svg" width="150" alt="繁體中文: 歌神上聲"></a>
  <a href="README.zh-CN.md"><img src="images/languages/zh-CN.svg" width="150" alt="简体中文: 麦霸天下"></a>
  <a href="README.ja.md"><img src="images/languages/ja.svg" width="150" alt="日本語: 歌らオケ"></a>
  <a href="README.ko.md"><img src="images/languages/ko.svg" width="150" alt="한국어: 노래방구석"></a>
  <br>
  <a href="README.es.md"><img src="images/languages/es.svg" width="150" alt="Español: Encantados"></a>
  <a href="README.fr.md"><img src="images/languages/fr.svg" width="150" alt="Français: EnChanté"></a>
  <a href="README.de.md"><img src="images/languages/de.svg" width="150" alt="Deutsch: Singsationell"></a>
  <a href="README.pt.md"><img src="images/languages/pt.svg" width="150" alt="Português: Cantástico"></a>
  <a href="README.vi.md"><img src="images/languages/vi-on.svg" width="150" alt="Tiếng Việt: Hay Hát"></a>
</p>

---

Biến video YouTube và bài hát của bạn thành phòng karaoke trên macOS, Windows và Linux. Đây là dự án tự làm phục vụ giảng dạy, đồng thời là ví dụ mã nguồn mở kết hợp video trên web, xử lý âm thanh thời gian thực và tách giọng bằng AI. Bài hát YouTube phát ngay trong ứng dụng; không tải gì về.

<table>
<tr>
<td width="41%"><img src="images/preparing.png" alt="Màn hình chờ và mã QR"></td>
<td width="41%"><img src="images/game.png" alt="Đoán bài hát"></td>
<td width="18%"><img src="images/phone.png" alt="Hiệu ứng từ điện thoại"></td>
</tr>
<tr>
<td align="center"><sub>Màn hình chờ và mã QR</sub></td>
<td align="center"><sub>Đoán bài hát</sub></td>
<td align="center"><sub>Hiệu ứng từ điện thoại</sub></td>
</tr>
</table>

## Tính năng

<table>
<tr>
<td width="50%" valign="top"><img src="images/icons/magnifying-glass.svg" width="24" height="24" alt=""> <b>Chọn bài</b><br>Tìm ngay trong ứng dụng. Tệp của bạn đứng đầu, rồi đến MV chính thức, sau đó là phần còn lại. Cũng có thể dán liên kết.</td>
<td width="50%" valign="top"><img src="images/icons/mobile-screen.svg" width="24" height="24" alt=""> <b>Chọn bài bằng điện thoại</b><br>Quét mã QR và nhập mã PIN bốn số để tìm, thêm, sắp xếp và chuyển bài. Nếu không có Wi-Fi chung, hãy kết nối máy tính và điện thoại vào điểm phát của một điện thoại. Nhập sai mười lần sẽ bị khóa 15 phút; máy tính có thể mở khóa. Điện thoại còn gửi lời chúc, phát hiệu ứng và làm micro.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="images/icons/wand-magic-sparkles.svg" width="24" height="24" alt=""> <b>AI tách giọng</b><br>Theo thời gian thực: bản gốc, hát mẫu, karaoke hoặc bất kỳ mức nào ở giữa.</td>
<td width="50%" valign="top"><img src="images/icons/closed-captioning.svg" width="24" height="24" alt=""> <b>Lời bài hát</b><br>Từ LRCLIB, tự khớp với giọng hát và tô màu từ trái sang phải; chọn ngôn ngữ và phiên bản, tự dán (không cần mốc thời gian), chỉnh thời gian hoặc bật tắt bằng <b>Phụ đề</b>.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="images/icons/user-group.svg" width="24" height="24" alt=""> <b>Song ca</b><br>Màu riêng cho nam, nữ và cả hai.</td>
<td width="50%" valign="top"><img src="images/icons/music.svg" width="24" height="24" alt=""> <b>Cao độ</b><br>Nốt của bạn so với giai điệu gốc, xem trước khoảng ba giây.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="images/icons/sliders.svg" width="24" height="24" alt=""> <b>Âm thanh</b><br>Tông, tốc độ, bộ cân bằng, echo, reverb; chọn riêng micro và tai nghe.</td>
<td width="50%" valign="top"><img src="images/icons/gamepad.svg" width="24" height="24" alt=""> <b>Trò chơi</b><br>Đoán bài hát (theo ngôn ngữ, thời kỳ hoặc ca sĩ, năm đáp án và ba trợ giúp) và đoán nốt nhạc, chơi cùng lúc trên điện thoại và máy tính.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="images/icons/champagne-glasses.svg" width="24" height="24" alt=""> <b>Không khí</b><br>Hiệu ứng, âm thanh, toàn màn hình, hình chờ, vỗ tay, chữ chạy và màu sắc.</td>
<td width="50%" valign="top"><img src="images/icons/film.svg" width="24" height="24" alt=""> <b>Hình ảnh</b><br>Chọn chất lượng và cải thiện video kém nét.</td>
</tr>
</table>

## Cài đặt

1. Tải từ trang [Releases](https://github.com/Yucheng0208/Karaoke-Titan-Voice/releases/latest): dmg cho macOS (`arm64` cho Apple silicon, `x64` cho Intel), `setup.exe` cho Windows, `AppImage` hoặc `deb` cho Linux.
2. macOS chặn lần mở đầu tiên: cho phép trong Cài đặt hệ thống > Quyền riêng tư & Bảo mật > Vẫn mở. Trên Windows, nếu SmartScreen hiện ra, chọn More info > Run anyway.
3. Cho phép micro và mạng nội bộ khi được hỏi (điện thoại cần mạng này).

> [!TIP]
> Hãy dùng tai nghe, nếu không micro sẽ thu cả nhạc.

## Cách sử dụng

1. **Chọn bài.** Nhập tên bài, ca sĩ hoặc liên kết vào ô trên cùng rồi bấm **Tìm**. Ở kết quả, bấm **Thêm** để thêm vào cuối, hoặc **Ưu tiên** để hát ngay sau đó. Bài đầu tiên tự bắt đầu.
2. **Chọn bài bằng điện thoại.** Quét mã QR ở góc dưới bên phải và nhập mã PIN bốn số bên dưới. Nếu điện thoại bị khóa, bấm vào mã QR trên máy tính rồi bấm **Mở khóa**. Bình thường, bấm vào mã sẽ phóng to vài giây.
3. **Hát.** Bật **Micro**, rồi chọn **Bản gốc**, **Hát mẫu** hoặc **Karaoke**. Đổi **Tông** và **Tốc độ** bằng − và +.
4. **Thứ tự.** **Hát lại** hát lại từ đầu, **Qua bài** chuyển bài. Trong **Chờ hát**, kéo nút hình lưới để đổi thứ tự, hoặc xóa bài.
5. **Lời.** Trong **Lời bài hát**, chỉnh bằng **Căn thời gian lời**, dán lời của bạn, hoặc chạm vào từng dòng để chia phần song ca. **Phụ đề** để bật tắt; nếu lời sai, đổi **Ngôn ngữ lời** hoặc **Phiên bản lời**.
6. **Âm thanh.** Trong **Âm thanh**, chọn micro và tai nghe, chỉnh âm lượng, echo và reverb.
7. **Trò chơi.** Bấm **Trò chơi**, chọn **Đoán bài hát** hoặc **Đoán nốt nhạc**, rồi **Bắt đầu**. Điện thoại tham gia bằng cùng mã QR; **Thoát trò chơi** để quay lại hát.
8. **Không khí.** **Hiệu ứng** và **Vỗ tay** để khuấy động, **Toàn màn hình** để xem lớn.
9. **Cài đặt.** **Cài đặt** có ngôn ngữ, chất lượng video, chữ chạy và màu sắc. **Mở thư mục** mở thư mục cho bài hát và hình ảnh của bạn.

## Thư mục của bạn

`KTV` trong thư mục video (`~/Movies/KTV` trên macOS):

| | |
|---|---|
| `Songs` | bài hát của bạn (MP3, MP4, M4A, WAV, FLAC...); tệp `.lrc` cùng tên là lời bài hát |
| `Ads` | hình hoặc video hiện khi đang chuẩn bị bài |
| `marquee.txt` | chữ chạy, mỗi dòng một câu |
| hình hoặc video khác | màn hình chờ |

## Dùng trên trình duyệt, với Docker

1. Cài [Docker Desktop](https://www.docker.com/products/docker-desktop/) và mở lên.
2. Tải dự án về:

   ```bash
   git clone https://github.com/Yucheng0208/Karaoke-Titan-Voice.git
   ```

   ```bash
   cd Karaoke-Titan-Voice
   ```

3. Tạo trong thư mục đó một tệp văn bản tên `.env`, ghi địa chỉ IP nội bộ của máy tính (macOS: Cài đặt hệ thống > Wi-Fi > Chi tiết; Windows: `ipconfig`):

   ```text
   KTV_ADDRESS=192.168.1.23
   ```

4. Tạo thư mục chứa bài hát, rồi dựng và khởi động. Lần đầu mất vài phút:

   ```bash
   mkdir KTV
   ```

   ```bash
   docker compose up -d --build
   ```

5. Mở <http://localhost:8080> bằng Chrome hoặc Edge và bấm nút bắt đầu. Bài hát, quảng cáo và `marquee.txt` đặt trong thư mục `KTV`.

Dừng:

```bash
docker compose down
```

Cập nhật lên bản mới nhất:

```bash
git pull
```

```bash
docker compose up -d --build
```

Nếu có trục trặc, hãy xem thông báo:

```bash
docker compose logs
```

- Bài hát của bạn: có đủ tính năng như ứng dụng, kể cả tách giọng bằng AI.
- Bài hát YouTube: phát trong trình phát nhúng của YouTube, có danh sách chờ, lời, điện thoại và trò chơi. Trình duyệt không cho lấy âm thanh nên không có tách giọng, đổi tông và đường cao độ; có thể có quảng cáo và một số video không cho nhúng. Ứng dụng máy tính không có các giới hạn này.
- Màn hình karaoke mặc định chỉ mở được trên chính máy đó. Để mở từ máy khác, bỏ `127.0.0.1:` trong `compose.yaml`, đặt `KTV_PASSWORD` rồi mở `https://<IP>:8081`; trình duyệt sẽ cảnh báo một lần vì chứng chỉ tự tạo.

## Giới hạn

- Sau khi bắt đầu hoặc tua phải chờ khoảng 4,5 giây.
- Giọng bè và tiếng vang mạnh có thể còn lại.
- Ứng dụng phụ thuộc vào cấu trúc trang YouTube, có thể thay đổi.
- Bản chỉ có nhạc không có giọng nên không có xem trước giai điệu, đếm ngược và tự khớp lời.

Cách hoạt động và phát triển: xem [bản tiếng Anh](../README.md#how-it-works).

## Tuyên bố miễn trừ

> [!IMPORTANT]
> Chỉ dùng cho học tập cá nhân, giảng dạy và nghiên cứu. Ứng dụng không liên quan đến YouTube, Google, KKBOX, LRCLIB hay hãng đĩa nào. Bạn tự chịu trách nhiệm về bản quyền, điều khoản của các trang được dùng và mọi hậu quả của việc sử dụng sai. Cung cấp nguyên trạng, không bảo hành. Toàn văn có ở trang giới thiệu trong ứng dụng.

## Giấy phép

[GNU General Public License v3](../LICENSE)
