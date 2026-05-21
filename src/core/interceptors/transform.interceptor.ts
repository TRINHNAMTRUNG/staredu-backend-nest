import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Response } from 'express';
import { requestContext } from '../context/request-context';

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

function isPaginatedResult<T>(data: unknown): data is PaginatedResult<T> {
  return (
    typeof data === 'object' &&
    data !== null &&
    'items' in data &&
    'total' in data &&
    'page' in data &&
    'limit' in data
  );
}

@Injectable()
export class TransformInterceptor implements NestInterceptor {
  constructor(private readonly config: ConfigService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const http = context.switchToHttp();
    const response = http.getResponse<Response>();
    const requestId = requestContext.getStore()?.requestId;
    const version = this.config.get<string>('API_VERSION') ?? '1.0.0';

    return next.handle().pipe(
      map((data: unknown) => {
        const statusCode = response.statusCode ?? 200;
        const meta: Record<string, unknown> = {
          timestamp: new Date().toISOString(),
          requestId,
          version,
        };

        if (isPaginatedResult(data)) {
          meta['total'] = data.total;
          meta['page'] = data.page;
          meta['limit'] = data.limit;
          return {
            message: 'Success',
            statusCode,
            data: data.items,
            meta,
          };
        }

        return {
          message: 'Success',
          statusCode,
          data,
          meta,
        };
      }),
    );
  }
}
