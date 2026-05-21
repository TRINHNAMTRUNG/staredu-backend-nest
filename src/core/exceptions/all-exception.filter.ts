import { ExceptionFilter, Catch, ArgumentsHost, HttpStatus, Logger } from '@nestjs/common';
import { Request, Response } from 'express';
import * as mongoose from 'mongoose';
import { ErrorCodes } from '../../common/constants/error-codes.constant';
import { requestContext } from '../context/request-context';

@Catch()
export class AllExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionFilter.name);

  constructor(private readonly isDev: boolean = false) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const requestId = requestContext.getStore()?.requestId;

    this.logger.error(
      `[Unexpected] ${request.method} ${request.url}`,
      exception instanceof Error ? exception.stack : String(exception),
    );

    const { statusCode, errorCode, message, errors } = this.resolveException(exception);

    const body: Record<string, unknown> = {
      success: false,
      statusCode,
      errorCode,
      message,
      requestId,
      timestamp: new Date().toISOString(),
      path: request.url,
    };

    if (errors) body['errors'] = errors;

    response.status(statusCode).json(body);
  }

  private resolveException(exception: unknown): {
    statusCode: number;
    errorCode: string;
    message: string;
    errors?: Array<{ field: string; code: string; message: string }>;
  } {
    if (exception instanceof mongoose.Error.ValidationError) {
      const errors = Object.values(exception.errors).map((e) => ({
        field: e.path,
        code: 'VAL_INVALID',
        message: e.message,
      }));
      return {
        statusCode: HttpStatus.UNPROCESSABLE_ENTITY,
        errorCode: ErrorCodes.VALIDATION.INVALID_INPUT,
        message: 'Database validation failed',
        errors,
      };
    }

    if (exception instanceof mongoose.Error.CastError) {
      return {
        statusCode: HttpStatus.BAD_REQUEST,
        errorCode: 'BAD_REQUEST',
        message: this.isDev
          ? `Invalid ${exception.path}: cannot cast "${exception.value}" to ${exception.kind}`
          : 'Invalid request data',
      };
    }

    if (this.isDuplicateKeyError(exception)) {
      const err = exception as { keyValue: Record<string, unknown> };
      const field = Object.keys(err.keyValue)[0];
      return {
        statusCode: HttpStatus.CONFLICT,
        errorCode: 'CONFLICT',
        message: `${field} already exists`,
      };
    }

    const err = exception as Error;
    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      errorCode: ErrorCodes.SYSTEM.INTERNAL_ERROR,
      message: this.isDev
        ? (err?.message ?? 'Internal server error')
        : 'Đã có lỗi xảy ra, vui lòng thử lại sau',
    };
  }

  private isDuplicateKeyError(exception: unknown): boolean {
    return (
      typeof exception === 'object' &&
      exception !== null &&
      'code' in exception &&
      (exception as { code: number }).code === 11000
    );
  }
}
