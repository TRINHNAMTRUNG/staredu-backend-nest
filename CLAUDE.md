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

## Biến môi trường

Tất cả biến cần được validate lúc khởi động (cùng cấu trúc với Express project). Các biến bắt buộc:

`PORT` · `NODE_ENV` · `ORIGIN` · `DB_URI` · `DB_NAME` · `AT_SECRET` · `RT_SECRET` · `AT_EXPIRES_IN` · `RT_EXPIRES_IN` · `GEMINI_API_KEY` · `OPENAI_API_KEY` · `YOUTUBE_API_KEY` · `GOOGLE_CLOUD_CREDENTIALS_JSON` · `AZURE_SPEECH_KEY` · `AZURE_SPEECH_REGION` · `AZURE_SPEECH_ENDPOINT` · `AWS_ACCESS_KEY_ID` · `AWS_SECRET_ACCESS_KEY` · `AWS_S3_BUCKET_NAME` · `AWS_S3_REGION` · `MOMO_ACCESS_KEY` · `MOMO_SECRET_KEY` · `FIREBASE_PROJECT_ID` · `FIREBASE_PRIVATE_KEY` · `FIREBASE_CLIENT_EMAIL` · `FIREBASE_API_KEY` · `FRONTEND_URL` · `BACKEND_URL`

## Lệnh khả dụng (project này)

| Lệnh | Cách dùng | Mô tả |
|------|-----------|-------|
| `/scaffold-module` | `/scaffold-module <tên>` | Tạo module mới theo clean architecture pattern |
| `/review-module` | `/review-module <tên>` | Review module đảm bảo đúng clean architecture |
