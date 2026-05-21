Tạo mới một NestJS module tên "$ARGUMENTS" theo clean architecture đã được thiết lập trong project này.

Lệnh này dành cho **feature hoàn toàn mới** — không phải migrate từ Express. Nếu cần migrate, dùng `/migrate-module`.

## Bước 1 — Kiểm tra xung đột

Xác nhận `src/modules/$ARGUMENTS/` chưa tồn tại.

## Bước 2 — Tạo tất cả file

Tạo cấu trúc sau trong `src/modules/$ARGUMENTS/`:

### `domain/entities/$ARGUMENTS.entity.ts`
Plain TypeScript class với các property cốt lõi. Không có Mongoose, không có decorator. Dùng comment `// TODO: thêm các field cần thiết` nếu chưa rõ.

### `domain/repositories/i-$ARGUMENTS.repository.ts`
Interface định nghĩa tất cả thao tác persistence (findById, findAll, create, update, delete và các query đặc thù). Chỉ dùng kiểu domain entity, không dùng Mongoose Document.

### `infrastructure/persistence/schemas/$ARGUMENTS.schema.ts`
Mongoose `@Schema()` class + `SchemaFactory.createForFeature()`. Thêm `timestamps: true`.

### `infrastructure/persistence/repositories/$ARGUMENTS.repository.ts`
Class `implements I$ARGUMENTSRepository`. Dùng `@InjectModel()`. Map giữa Mongoose Document và domain entity.

### `application/services/$ARGUMENTS.service.ts`
`@Injectable()` service. Nhận repository qua constructor injection bằng interface token. Chứa business logic.

### `presentation/dtos/request/create-$ARGUMENTS.dto.ts`
Input DTO với `class-validator` decorators (`@IsString()`, `@IsNotEmpty()`, `@IsOptional()`, v.v.).

### `presentation/dtos/request/update-$ARGUMENTS.dto.ts`
Partial version của create DTO.

### `presentation/dtos/response/$ARGUMENTS-response.dto.ts`
Output DTO — những gì API trả về cho client.

### `presentation/controllers/$ARGUMENTS.controller.ts`
`@Controller('$ARGUMENTS')` thin layer. Các endpoint CRUD chuẩn: POST /, GET /, GET /:id, PATCH /:id, DELETE /:id. Thêm `@UseGuards(JwtAuthGuard)` cho route cần bảo vệ.

### `$ARGUMENTS.module.ts`
- Import `MongooseModule.forFeature([{ name: $ARGUMENTS.name, schema: $ARGUMENTSSchema }])`
- Provide concrete repository và đăng ký dưới interface token
- Provide service, declare controller
- Export service để module khác có thể inject

## Bước 3 — Đăng ký vào app.module.ts

Import `$ARGUMENTSModule` mới vào `src/app.module.ts`.

## Bước 4 — Báo cáo

Liệt kê tất cả file đã tạo. Ghi chú các giả định về property của entity (field đã stub cần được điền sau).