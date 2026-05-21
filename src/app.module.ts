import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { CoreModule } from './core/core.module';
import { RequestIdMiddleware } from './core/middleware/request-id.middleware';

@Module({
  imports: [CoreModule],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer
      .apply(RequestIdMiddleware)
      .forRoutes({ path: '*', method: RequestMethod.ALL });
  }
}
