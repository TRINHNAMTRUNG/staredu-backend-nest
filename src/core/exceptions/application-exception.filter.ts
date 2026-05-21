import { ExceptionFilter, Catch, ArgumentsHost, Logger } from '@nestjs/common';
import { Request, Response } from 'express';
import { ApplicationException } from '../../common/exceptions/application.exception';
import { requestContext } from '../context/request-context';

@Catch(ApplicationException)
export class ApplicationExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(ApplicationExceptionFilter.name);

  catch(exception: ApplicationException, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const requestId = requestContext.getStore()?.requestId;

    this.logger.warn(
      `[Application] ${exception.code}: ${exception.message} | ${request.method} ${request.url}`,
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
