# Tiếng Việt cho Orca

![Orca, bằng tiếng Việt](assets/cover.png)

Gói ngôn ngữ tiếng Việt cho [Orca](https://github.com/stablyai/orca), app chạy nhiều coding agent song song. Hơn 28.000 chuỗi đã dịch, giữ nguyên thuật ngữ kỹ thuật quen thuộc (agent, worktree, commit, prompt, skill, hook, workspace, repo...).

*Vietnamese language pack for Orca. Data only: runs no code and asks for no permissions.*

![Orca chạy với giao diện tiếng Việt](docs/screenshot.png)

![Trang Cài đặt bằng tiếng Việt](docs/settings.png)

## Cài đặt

```sh
orca plugin install chuccv/orca-vietnamese
```

Sau đó chọn **Tiếng Việt** ở Settings → Appearance → Language.

Không dùng CLI: Settings → Plugins → Add plugin → From a Git URL, dán `https://github.com/chuccv/orca-vietnamese`.

## Góp ý

Thấy câu nào dịch gượng hoặc sai, [mở issue](https://github.com/chuccv/orca-vietnamese/issues) kèm ảnh chụp hoặc câu gốc.

## Tương thích

- Tương thích: Orca 1.4.293 trở lên (bản chuẩn 1.4.327, reference union 1.4.293–1.4.327).
  - Trước 1.4.245: giới hạn 20.000 khóa, catalog hiện có 28.234 khóa nên không tải được.
  - 1.4.245–1.4.292: Orca tính độ phủ trên catalog tiếng Anh rút gọn của main process (dưới 80%), nên gói bị ẩn khỏi mục chọn ngôn ngữ.
- Chỉ dữ liệu: không chạy mã, không xin quyền truy cập.

## Phát triển

```sh
node scripts/validate.mjs
orca plugin validate . --json
```

`locales/vi-VN.json` sinh từ `reference/orca.json` (bản tiếng Anh union của Orca 1.4.293–1.4.327, đã bổ sung các chuỗi thiếu và loại bỏ khóa bảo vệ). Không sửa tay file reference.
