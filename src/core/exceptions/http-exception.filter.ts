import { ExceptionFilter, Catch, ArgumentsHost, HttpException, Logger } from '@nestjs/common';
import { Request, Response } from 'express';
import { requestContext } from '../context/request-context';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: HttpException, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const status = exception.getStatus();
    const requestId = requestContext.getStore()?.requestId;

    this.logger.warn(`[HTTP ${status}] ${request.method} ${request.url}`);

    const exceptionResponse = exception.getResponse() as Record<string, unknown>;
    const rawMessage = exceptionResponse['message'];

    // ValidationPipe with custom exceptionFactory → structured errors array
    if (Array.isArray(exceptionResponse['errors'])) {
      return void response.status(status).json({
        success: false,
        statusCode: status,
        errorCode: 'VAL_001',
        message: (exceptionResponse['message'] as string) ?? 'Validation failed',
        errors: exceptionResponse['errors'],
        requestId,
        timestamp: new Date().toISOString(),
        path: request.url,
      });
    }

    // ValidationPipe default (message is string array) — fallback
    if (Array.isArray(rawMessage)) {
      const errors = (rawMessage as string[]).map((m) => ({
        field: '',
        code: 'VAL_INVALID',
        message: m,
      }));
      return void response.status(status).json({
        success: false,
        statusCode: status,
        errorCode: 'VAL_001',
        message: 'Validation failed',
        errors,
        requestId,
        timestamp: new Date().toISOString(),
        path: request.url,
      });
    }

    response.status(status).json({
      success: false,
      statusCode: status,
      errorCode: (exceptionResponse['errorCode'] as string) ?? this.codeFromStatus(status),
      message: (rawMessage as string) ?? exception.message,
      requestId,
      timestamp: new Date().toISOString(),
      path: request.url,
    });
  }

  private codeFromStatus(status: number): string {
    const map: Record<number, string> = {
      400: 'BAD_REQUEST',
      401: 'UNAUTHORIZED',
      403: 'FORBIDDEN',
      404: 'NOT_FOUND',
      409: 'CONFLICT',
      422: 'UNPROCESSABLE_ENTITY',
      429: 'SYS_003',
      500: 'SYS_001',
    };
    return map[status] ?? 'ERROR';
  }
}
