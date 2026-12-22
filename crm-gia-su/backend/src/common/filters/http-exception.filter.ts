import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { Request, Response } from 'express';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | string[] = 'Đã xảy ra lỗi hệ thống nội bộ';
    let error = 'Internal Server Error';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const resBody = exception.getResponse();
      if (typeof resBody === 'string') {
        message = resBody;
      } else if (typeof resBody === 'object' && resBody !== null) {
        const obj = resBody as Record<string, any>;
        message = obj.message || message;
        error = obj.error || exception.name;
      }
    } else if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      this.logger.error(
        `[${request.method}] ${request.url} -> Prisma ${exception.code}: ${exception.message}`,
        exception.stack,
      );
      switch (exception.code) {
        case 'P2023':
          status = HttpStatus.BAD_REQUEST;
          error = 'Bad Request';
          message = 'Định dạng mã định danh (ID) không hợp lệ';
          break;
        case 'P2025':
          status = HttpStatus.NOT_FOUND;
          error = 'Not Found';
          message = 'Không tìm thấy bản ghi dữ liệu yêu cầu';
          break;
        case 'P2002':
          status = HttpStatus.CONFLICT;
          error = 'Conflict';
          message = 'Dữ liệu bị trùng lặp với bản ghi đã tồn tại';
          break;
        case 'P2000':
          status = HttpStatus.BAD_REQUEST;
          error = 'Bad Request';
          message = 'Giá trị dữ liệu vượt quá độ dài cho phép';
          break;
        case 'P2003':
          status = HttpStatus.BAD_REQUEST;
          error = 'Bad Request';
          message = 'Dữ liệu tham chiếu không hợp lệ hoặc đang được sử dụng';
          break;
        default:
          status = HttpStatus.INTERNAL_SERVER_ERROR;
          error = 'Internal Server Error';
          message = 'Đã xảy ra lỗi truy vấn cơ sở dữ liệu';
      }
    } else if (exception instanceof Prisma.PrismaClientValidationError) {
      this.logger.error(
        `[${request.method}] ${request.url} -> PrismaValidationError: ${exception.message}`,
        exception.stack,
      );
      status = HttpStatus.BAD_REQUEST;
      error = 'Bad Request';
      message = 'Dữ liệu truy vấn không hợp lệ';
    } else if (exception instanceof Error) {
      this.logger.error(
        `[${request.method}] ${request.url} -> ${exception.message}`,
        exception.stack,
      );
      if (process.env.NODE_ENV !== 'production') {
        // Tránh lộ stack trace / đường dẫn file nội bộ nếu message chứa chi tiết Prisma/hệ thống
        const hasSensitiveDetail = /[A-Za-z]:\\|\/src\/|Invalid `/i.test(exception.message);
        if (!hasSensitiveDetail) {
          message = exception.message;
        }
      }
    }

    response.status(status).json({
      statusCode: status,
      error,
      message,
      path: request.url,
      timestamp: new Date().toISOString(),
    });
  }
}
