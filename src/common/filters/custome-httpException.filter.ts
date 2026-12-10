import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const req = ctx.getRequest<Request>();
    const res = ctx.getResponse<Response>();

    const isApi =
      req.originalUrl.startsWith('/api') ||
      req.headers.accept?.includes('application/json') ||
      req.xhr ||
      req.headers['x-requested-with'] === 'XMLHttpRequest';

    let statusCode = 500;
    let message = 'Internal server error';
    let messageLBL = 'INTERNAL_SERVER_ERROR';
    let payload: any = null;

    /* ================= HTTP EXCEPTIONS ================= */
    if (exception instanceof HttpException) {
      statusCode = exception.getStatus();
      const response: any = exception.getResponse();

      messageLBL = response.messageLBL || HttpStatus[statusCode];

      // Validation errors
      if (Array.isArray(response.message)) {
        payload = formatValidationErrors(response.message);
        message = Object.values(payload)[0]?.[0] ?? '';
      }
      // Normal error message
      else if (typeof response.message === 'string') {
        message = response.message;
      }
    }

    console.log('❌', exception, JSON.stringify(exception));
    /* ================= API RESPONSE ================= */
    if (isApi) {
      return res.status(200).json({
        requestId: req.requestId || uuidv4(),
        success: false,
        statusCode,
        payload,
        message,
        messageLBL,
      });
    }

    /* ================= EJS RESPONSE ================= */
    // Check if headers have already been sent (e.g., after render)
    if (res.headersSent) {
      return;
    }

    if (payload) {
      req.flash('errors', payload);
      req.flash('old', req.body);
    } else {
      req.flash('toast', { message, type: 'error' });
    }

    return res.redirect(req.headers.referer || '/');
  }
}

function formatValidationErrors(errors: any[]) {
  const result = {};

  errors.forEach((err) => {
    if (err.property && err.constraints) {
      result[err.property] = Object.values(err.constraints);
    }
  });

  return result;
}
