# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Lệnh thường dùng

```bash
# Phát triển
npm run start:dev     # Watch mode với hot-reload

# Build & Production
npm run build         # Compile → dist/
npm run start:prod    # Chạy dist/main.js

# Testing
npm run test          # Unit tests (Jest)
npm run test:watch    # Watch mode
npm run test:cov      # Coverage report
npm run test:e2e      # End-to-end tests

# Code quality
npm run lint          # ESLint với auto-fix
npm run format        # Prettier format
```

## Kiến trúc

**Framework**: NestJS 11 + TypeScript, MongoDB qua Mongoose, Express làm HTTP adapter.

**Clean Architecture** — mỗi module trong `src/modules/<tên>/` có 4 layer:

```
<tên>/
├── domain/               ← Business thuần — không có framework, không có DB import
│   ├── entities/         ← Plain TypeScript classes
│   └── repositories/     ← Chỉ là interfaces (i-<tên>.repository.ts)
├── application/          ← Use cases & internal services
│   ├── use-cases/        ← Mỗi action = 1 file: <action>.usecase.ts
│   │   └── <group>/
│   ├── services/         ← Chỉ tạo khi module cần expose API cho module khác
│   │   └── <tên>-internal.service.ts
│   └── exceptions/       ← Application-level exceptions
├── infrastructure/       ← Implementation kỹ thuật
│   └── persistence/
│       ├── schemas/      ← Mongoose @Schema definitions
│       ├── repositories/ ← Implement domain repository interfaces
│       └── mappers/      ← Document ↔ Entity conversion
├── presentation/         ← HTTP layer
│   ├── controllers/      ← Thin: extract params → gọi use-case → trả về response
│   └── dtos/
│       ├── request/      ← Input DTO với class-validator decorators
│       └── response/     ← Output DTO
├── contract/             ← Public API (chỉ tạo khi module được import bởi module khác)
│   ├── interfaces/       ← Interface module khác dùng để inject
│   └── dtos/             ← DTO module khác nhận được (không bao giờ trả Entity)
└── <tên>.module.ts
```

**Các folder dùng chung**:

- `src/core/` — guards, interceptors, pipes, exception filters, config, logger
- `src/common/` — shared decorators, types, utils
- `src/shared/` — wrapper cho external services (Firebase, AWS S3)

## Quy ước quan trọng

- **Repository DI**: service phụ thuộc vào **interface token**, infrastructure đăng ký concrete class dưới token đó
- **DTOs**: luôn dùng `class-validator` + enable `ValidationPipe` globally trong `main.ts`
- **Auth**: `JwtAuthGuard` (tạo trong `core/guards/`) cho các route cần bảo vệ
- **Đăng ký module**: mọi module mới phải được import vào `app.module.ts`

## Git Workflow

### Branch

Tạo branch trước khi bắt đầu migrate module:

```bash
git checkout -b feat/<module>-module
```

Không làm việc trực tiếp trên `main`.

### Commit timing — sau CP5, sau post-CP5 cleanup

Thứ tự bắt buộc:

1. `/migrate-usecase` chạy đến CP5 (tests pass)
2. Claude tự động merge docs + update INDEX.md + phase-1-core.md
3. **SAU ĐÓ** mới commit NestJS code — không trước

### Trước khi commit — propose staging plan cho user

Chạy `git status`. Phân loại từng file rồi **đề xuất cho user xem trước**, chỉ execute sau khi user confirm:

```
Tôi dự định stage như sau:

Commit A — shared service (trước, vì B phụ thuộc A):
  git add src/shared/firebase/

Commit B — usecase:
  git add src/modules/auth/
  git add src/common/constants/error-codes.constant.ts
  [app.module.ts nếu đây là usecase đầu tiên của module]

Confirm không?
```

### Decision rules — file nào vào commit nào

**Cùng commit với usecase** nếu:

- File nằm trong module đang migrate
- File bắt buộc để usecase này compile/run (error codes mới, app.module registration)
- File chỉ có nghĩa khi đi kèm usecase này

**Commit RIÊNG trước** nếu:

- File là shared service có thể dùng bởi nhiều module (`src/shared/`)
- File là thay đổi trong `src/core/` không do usecase yêu cầu
- File thuộc module khác

**Dependency rule**: nếu commit B import code từ commit A → commit A trước. Kiểm tra bằng cách đọc import statements.

### Commit message — Conventional Commits, tiếng Anh

```
<type>(<scope>): <subject>

[body — chỉ khi cần giải thích WHY, không giải thích WHAT]
```

Types thường dùng trong migration:

| Type | Khi nào |
|------|---------|
| `feat(<module>)` | Migrate usecase, thêm tính năng |
| `fix(<module>)` | Sửa bug phát hiện khi migrate |
| `feat(shared)` | Thêm shared service mới |
| `fix(core)` | Sửa core infrastructure |
| `chore(deps)` | Thay đổi dependencies |
| `chore(tooling)` | Thay đổi `.claude/`, CLAUDE.md |

Subject line rules — **cứng**:

- Imperative mood: "migrate", "add", "fix" — không dùng "migrated", "added"
- Không viết hoa chữ cái đầu sau colon
- Không dấu chấm cuối
- Max 72 ký tự

```
✅ feat(auth): migrate register usecase
✅ feat(shared): add FirebaseAuthService for auth module
✅ fix(core): correct nested validation error flattening

❌ feat(auth): Migrate Register Usecase   (viết hoa)
❌ feat(auth): migrate register usecase.  (dấu chấm)
❌ feat(auth): migrated register usecase  (past tense)
❌ feat: migrate register                 (thiếu scope)
❌ feat(auth): done                       (quá mơ hồ)
```

### Hoàn thành module — PR flow

```bash
git push origin feat/<module>-module
gh pr create --title "feat(<module>): complete <module> module migration" \
             --body "Migrate <module> module from Express to NestJS.

Usecases: <list>

Tracked in .claude/plans/phase-1-core.md"
gh pr merge --merge --delete-branch
git checkout main && git pull
git branch -d feat/<module>-module
```

## Biến môi trường

Tất cả biến cần được validate lúc khởi động (cùng cấu trúc với Express project). Các biến bắt buộc:

`PORT` · `NODE_ENV` · `ORIGIN` · `DB_URI` · `DB_NAME` · `AT_SECRET` · `RT_SECRET` · `AT_EXPIRES_IN` · `RT_EXPIRES_IN` · `GEMINI_API_KEY` · `OPENAI_API_KEY` · `YOUTUBE_API_KEY` · `GOOGLE_CLOUD_CREDENTIALS_JSON` · `AZURE_SPEECH_KEY` · `AZURE_SPEECH_REGION` · `AZURE_SPEECH_ENDPOINT` · `AWS_ACCESS_KEY_ID` · `AWS_SECRET_ACCESS_KEY` · `AWS_S3_BUCKET_NAME` · `AWS_S3_REGION` · `MOMO_ACCESS_KEY` · `MOMO_SECRET_KEY` · `FIREBASE_PROJECT_ID` · `FIREBASE_PRIVATE_KEY` · `FIREBASE_CLIENT_EMAIL` · `FIREBASE_API_KEY` · `FRONTEND_URL` · `BACKEND_URL`

## Lệnh khả dụng (project này)

| Lệnh | Cách dùng | Mô tả |
|------|-----------|-------|
| `/scaffold-module` | `/scaffold-module <tên>` | Tạo module mới theo clean architecture pattern |
| `/review-module` | `/review-module <tên>` | Review module đảm bảo đúng clean architecture |
