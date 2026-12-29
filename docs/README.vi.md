[English](../README.md) | [繁體中文](README.zh-TW.md) | [简体中文](README.zh-CN.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [Español](README.es.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Português](README.pt.md) | **Tiếng Việt**

# Hay Hát (KTV)

Biến video YouTube và bài hát của bạn thành phòng karaoke trên macOS, Windows và Linux. Đây là dự án tự làm phục vụ giảng dạy, đồng thời là ví dụ mã nguồn mở kết hợp video trên web, xử lý âm thanh thời gian thực và tách giọng bằng AI. Bài hát YouTube phát ngay trong ứng dụng; không tải gì về.

## Tính năng

- **Chọn bài**: tìm ngay trong ứng dụng. Tệp của bạn đứng đầu, rồi đến MV chính thức, sau đó là phần còn lại. Cũng có thể dán liên kết.
- **Chọn bài bằng điện thoại**: quét mã QR và nhập mã PIN bốn số để tìm, thêm, sắp xếp và chuyển bài. Nếu không có Wi-Fi chung, hãy kết nối máy tính và điện thoại vào điểm phát của một điện thoại. Nhập sai mười lần sẽ bị khóa 15 phút; máy tính có thể mở khóa. Điện thoại còn gửi lời chúc, phát hiệu ứng, xem MV đồng bộ và làm micro.
- **AI tách giọng** theo thời gian thực: bản gốc, hát mẫu, karaoke hoặc bất kỳ mức nào ở giữa.
- **Lời bài hát** từ LRCLIB, tự khớp với giọng hát và tô màu từ trái sang phải; có thể tự dán hoặc chỉnh thời gian.
- **Song ca**: màu riêng cho nam, nữ và cả hai.
- **Cao độ**: nốt của bạn so với giai điệu gốc, xem trước khoảng ba giây.
- **Âm thanh**: tông, tốc độ, bộ cân bằng, echo, reverb; chọn riêng micro và tai nghe.
- **Trò chơi**: đoán bài hát (theo ngôn ngữ, thời kỳ hoặc ca sĩ, năm đáp án và ba trợ giúp) và đoán nốt nhạc, chơi cùng lúc trên điện thoại và máy tính.
- **Không khí**: hiệu ứng, âm thanh, toàn màn hình, hình chờ, vỗ tay, chữ chạy và màu sắc.
- **Hình ảnh**: chọn chất lượng và cải thiện video kém nét.

## Cài đặt

1. Tải từ trang Releases: dmg cho macOS (`arm64` cho Apple silicon, `x64` cho Intel), `setup.exe` cho Windows, `AppImage` hoặc `deb` cho Linux.
2. macOS chặn lần mở đầu tiên: cho phép trong Cài đặt hệ thống > Quyền riêng tư & Bảo mật > Vẫn mở. Trên Windows, nếu SmartScreen hiện ra, chọn More info > Run anyway.
3. Cho phép micro và mạng nội bộ khi được hỏi (điện thoại cần mạng này).
4. Hãy dùng tai nghe, nếu không micro sẽ thu cả nhạc.

## Thư mục của bạn

`KTV` trong thư mục video (`~/Movies/KTV` trên macOS):

| | |
|---|---|
| `Songs` | bài hát của bạn (MP3, MP4, M4A, WAV, FLAC...); tệp `.lrc` cùng tên là lời bài hát |
| `Ads` | hình hoặc video hiện khi đang chuẩn bị bài |
| `marquee.txt` | chữ chạy, mỗi dòng một câu |
| hình hoặc video khác | màn hình chờ |

## Giới hạn

- Sau khi bắt đầu hoặc tua phải chờ khoảng 4,5 giây.
- Giọng bè và tiếng vang mạnh có thể còn lại.
- Ứng dụng phụ thuộc vào cấu trúc trang YouTube, có thể thay đổi.
- Bản chỉ có nhạc không có giọng nên không có xem trước giai điệu, đếm ngược và tự khớp lời.

Cách hoạt động và phát triển: xem [bản tiếng Anh](../README.md#how-it-works).

## Tuyên bố miễn trừ

Chỉ dùng cho học tập cá nhân, giảng dạy và nghiên cứu. Ứng dụng không liên quan đến YouTube, Google, KKBOX, LRCLIB hay hãng đĩa nào. Bạn tự chịu trách nhiệm về bản quyền, điều khoản của các trang được dùng và mọi hậu quả của việc sử dụng sai. Cung cấp nguyên trạng, không bảo hành. Toàn văn có ở trang giới thiệu trong ứng dụng.
