Review NestJS module "$ARGUMENTS" trong `src/modules/$ARGUMENTS/` để đảm bảo đúng clean architecture.

## Bước 1 — Đọc toàn bộ file của module

Đọc tất cả file bên trong `src/modules/$ARGUMENTS/` theo đệ quy.

## Bước 2 — Kiểm tra từng layer

### Domain layer (`domain/`)
- [ ] Entity là plain TypeScript class — không import Mongoose, không có framework decorator
- [ ] Repository interface chỉ dùng kiểu domain (entity, không phải Mongoose Document)
- [ ] Không có business logic bị leak từ application layer vào domain

### Application layer (`application/services/`)
- [ ] Service có decorator `@Injectable()`
- [ ] Service phụ thuộc vào **interface** của repository (qua DI token), không phải concrete Mongoose repository
- [ ] Không có `Model.find()` hay Mongoose call trực tiếp — tất cả DB access qua repository
- [ ] Business logic nằm ở đây, không phải trong controller

### Infrastructure layer (`infrastructure/persistence/`)
- [ ] Schema file định nghĩa Mongoose `@Schema()` + `SchemaFactory.createForFeature()`
- [ ] Repository class `implements I<Tên>Repository` (domain interface)
- [ ] Repository dùng `@InjectModel()` để lấy Mongoose model

### Presentation layer (`presentation/`)
- [ ] Controller thin: chỉ extract params, gọi service, trả về response — không có business logic
- [ ] DTO dùng `class-validator` decorators
- [ ] Route cần bảo vệ có `@UseGuards()` phù hợp
- [ ] Response shape nhất quán (dùng response DTO hoặc format chuẩn)

### Module file (`<tên>.module.ts`)
- [ ] Import `MongooseModule.forFeature([...])`
- [ ] Provide concrete repository và đăng ký dưới interface token
- [ ] Export service nếu module khác phụ thuộc
- [ ] Module đã được import trong `app.module.ts`

## Bước 3 — Báo cáo

Xuất checklist với ✅ đạt / ❌ không đạt / ⚠️ cảnh báo cho từng mục trên. Với mỗi lỗi, chỉ rõ file và dòng cụ thể, kèm gợi ý sửa.