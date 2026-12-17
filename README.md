# Tiếng Việt cho Orca

Gói ngôn ngữ tiếng Việt cho Orca. Giao diện tự nhiên dành cho lập trình viên Việt Nam, giữ nguyên thuật ngữ kỹ thuật quen thuộc (agent, worktree, commit, prompt, skill, hook, workspace, repo...).

- Bản chuẩn: Orca 1.4.312.
- Chỉ dữ liệu: không chạy mã, không xin quyền truy cập.
- Cài đặt: Settings → Plugins → Add plugin → From a Git URL (hoặc chọn thư mục local), sau đó chọn **Tiếng Việt** ở Settings → Appearance → Language.

## Phát triển

```sh
node scripts/validate.mjs
orca plugin validate . --json
```

`locales/vi-VN.json` sinh từ `reference/orca.json` (bản tiếng Anh của Orca 1.4.312 sau khi bỏ các khóa bảo vệ). Không sửa tay file reference.
