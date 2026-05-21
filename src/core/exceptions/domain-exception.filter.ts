import { ExceptionFilter, Catch, ArgumentsHost, Logger } from '@nestjs/common';
import { Request, Response } from 'express';
import { DomainException } from '../../common/exceptions/domain.exception';
import { requestContext } from '../context/request-context';

@Catch(DomainException)
export class DomainExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(DomainExceptionFilter.name);

  catch(exception: DomainException, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const requestId = requestContext.getStore()?.requestId;

    this.logger.warn(
      `[Domain] ${exception.code}: ${exception.message} | ${request.method} ${request.url}`,
    );

    response.status(exception.statusCode).json({
      success: false,
      statusCode: exception.statusCode,
      errorCode: exception.code,
      message: exception.message,
      requestId,
      timestamp: new Date().toISOString(),
      path: request.url,
    });
  }
}
