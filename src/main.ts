import { NestFactory } from '@nestjs/core';
import { ValidationPipe, HttpException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { AllExceptionFilter } from './core/exceptions/all-exception.filter';
import { HttpExceptionFilter } from './core/exceptions/http-exception.filter';
import { ApplicationExceptionFilter } from './core/exceptions/application-exception.filter';
import { DomainExceptionFilter } from './core/exceptions/domain-exception.filter';
import { ValidationError } from 'class-validator';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

  const isDev = config.get<string>('NODE_ENV') !== 'production';

  app.use(helmet());
  app.setGlobalPrefix('api');

  // Filters — LIFO: đăng ký sau = chạy trước
  // DomainExceptionFilter chạy đầu tiên, AllExceptionFilter là safety net cuối cùng
  app.useGlobalFilters(
    new AllExceptionFilter(isDev),
    new HttpExceptionFilter(),
    new ApplicationExceptionFilter(),
    new DomainExceptionFilter(),
  );

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // sẽ loại bỏ các thuộc tính không có trong DTO
      forbidNonWhitelisted: true, // ném lỗi nếu có thuộc tính không có trong DTO
      transform: true, // transform request payload to DTO
      exceptionFactory: (errors: ValidationError[]) => {
        const flattenErrors = (
          errs: ValidationError[],
          parent = '',
        ): Array<{ field: string; code: string; message: string }> =>
          errs.flatMap((e) => {
            const field = parent
              ? isNaN(Number(e.property))
                ? `${parent}.${e.property}`
                : `${parent}[${e.property}]`
              : e.property;

            const own = Object.entries(e.constraints ?? {}).map(([key, msg]) => ({
              field,
              code: key.replace(/([A-Z]+)/g, '_$1').toUpperCase(),
              message: msg,
            }));

            const nested = e.children?.length ? flattenErrors(e.children, field) : [];
            return [...own, ...nested];
          });

        return new HttpException(
          { message: 'Validation failed', errors: flattenErrors(errors) },
          400,
        );
      },
    }),
  );

  app.enableCors({
    origin: config.get<string>('ORIGIN'),
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID'],
  });

  const port = config.get<number>('PORT') ?? 3000;
  await app.listen(port);
}

bootstrap();
