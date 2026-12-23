# Tiếng Việt cho Orca

Gói ngôn ngữ tiếng Việt cho Orca. Giao diện tự nhiên dành cho lập trình viên Việt Nam, giữ nguyên thuật ngữ kỹ thuật quen thuộc (agent, worktree, commit, prompt, skill, hook, workspace, repo...).

- Tương thích: Orca 1.4.293 trở lên (bản chuẩn 1.4.319, reference union 1.4.293–1.4.319).
  - Trước 1.4.245: giới hạn 20.000 khóa, catalog hiện có 26.944 khóa nên không tải được.
  - 1.4.245–1.4.292: Orca tính độ phủ trên catalog tiếng Anh rút gọn của main process (dưới 80%), nên gói bị ẩn khỏi mục chọn ngôn ngữ.
- Chỉ dữ liệu: không chạy mã, không xin quyền truy cập.
- Cài đặt: Settings → Plugins → Add plugin → From a Git URL (hoặc chọn thư mục local), sau đó chọn **Tiếng Việt** ở Settings → Appearance → Language.

## Phát triển

```sh
node scripts/validate.mjs
orca plugin validate . --json
```

`locales/vi-VN.json` sinh từ `reference/orca.json` (bản tiếng Anh union của Orca 1.4.293–1.4.319, đã bổ sung các chuỗi thiếu và loại bỏ khóa bảo vệ). Không sửa tay file reference.
