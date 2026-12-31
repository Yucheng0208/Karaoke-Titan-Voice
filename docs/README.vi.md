[English](../README.md) | [繁體中文](README.zh-TW.md) | [简体中文](README.zh-CN.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [Español](README.es.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Português](README.pt.md) | **Tiếng Việt**

<p align="center"><img src="../src/ui/logo.png" width="180" alt="Hay Hát"></p>

# Hay Hát (KTV)

Biến video YouTube và bài hát của bạn thành phòng karaoke trên macOS, Windows và Linux. Đây là dự án tự làm phục vụ giảng dạy, đồng thời là ví dụ mã nguồn mở kết hợp video trên web, xử lý âm thanh thời gian thực và tách giọng bằng AI. Bài hát YouTube phát ngay trong ứng dụng; không tải gì về.

## Tính năng

- **Chọn bài**: tìm ngay trong ứng dụng. Tệp của bạn đứng đầu, rồi đến MV chính thức, sau đó là phần còn lại. Cũng có thể dán liên kết.
- **Chọn bài bằng điện thoại**: quét mã QR và nhập mã PIN bốn số để tìm, thêm, sắp xếp và chuyển bài. Nếu không có Wi-Fi chung, hãy kết nối máy tính và điện thoại vào điểm phát của một điện thoại. Nhập sai mười lần sẽ bị khóa 15 phút; máy tính có thể mở khóa. Điện thoại còn gửi lời chúc, phát hiệu ứng và làm micro.
- **AI tách giọng** theo thời gian thực: bản gốc, hát mẫu, karaoke hoặc bất kỳ mức nào ở giữa.
- **Lời bài hát** từ LRCLIB, tự khớp với giọng hát và tô màu từ trái sang phải; chọn ngôn ngữ và phiên bản, tự dán (không cần mốc thời gian), chỉnh thời gian hoặc bật tắt bằng **Phụ đề**.
- **Song ca**: màu riêng cho nam, nữ và cả hai.
- **Cao độ**: nốt của bạn so với giai điệu gốc, xem trước khoảng ba giây.
- **Âm thanh**: tông, tốc độ, bộ cân bằng, echo, reverb; chọn riêng micro và tai nghe.
- **Trò chơi**: đoán bài hát (theo ngôn ngữ, thời kỳ hoặc ca sĩ, năm đáp án và ba trợ giúp) và đoán nốt nhạc, chơi cùng lúc trên điện thoại và máy tính.
- **Không khí**: hiệu ứng, âm thanh, toàn màn hình, hình chờ, vỗ tay, chữ chạy và màu sắc.
- **Hình ảnh**: chọn chất lượng và cải thiện video kém nét.

## Cài đặt

1. Tải từ trang [Releases](https://github.com/Yucheng0208/Karaoke-Titan-Voice/releases/latest): dmg cho macOS (`arm64` cho Apple silicon, `x64` cho Intel), `setup.exe` cho Windows, `AppImage` hoặc `deb` cho Linux.
2. macOS chặn lần mở đầu tiên: cho phép trong Cài đặt hệ thống > Quyền riêng tư & Bảo mật > Vẫn mở. Trên Windows, nếu SmartScreen hiện ra, chọn More info > Run anyway.
3. Cho phép micro và mạng nội bộ khi được hỏi (điện thoại cần mạng này).
4. Hãy dùng tai nghe, nếu không micro sẽ thu cả nhạc.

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

Chỉ dùng cho học tập cá nhân, giảng dạy và nghiên cứu. Ứng dụng không liên quan đến YouTube, Google, KKBOX, LRCLIB hay hãng đĩa nào. Bạn tự chịu trách nhiệm về bản quyền, điều khoản của các trang được dùng và mọi hậu quả của việc sử dụng sai. Cung cấp nguyên trạng, không bảo hành. Toàn văn có ở trang giới thiệu trong ứng dụng.

## Giấy phép

[GNU General Public License v3](../LICENSE)
