import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    
    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const exceptionResponse = 
      exception instanceof HttpException 
        ? exception.getResponse() 
        : null;

    let message = 'Ocurrió un error inesperado en el servidor';
    let details = null;
    let patientId = null;

    if (exception instanceof HttpException) {
      const res = exception.getResponse();
      if (typeof res === 'string') {
        message = res;
      } else if (typeof res === 'object' && res !== null) {
        message = (res as any).message || message;
        details = (res as any).error || null;
        patientId = (res as any).patientId || null;
      }
    } else if (exception instanceof Error) {
      // Log generic errors but don't leak raw SQL to the user in production
      console.error('Unhandled Error:', exception.message);
      message = exception.message; // Use caution here if in production
    }

    const jsonResponse: any = {
      success: false,
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      message: Array.isArray(message) ? message[0] : message, // Handle ValidationPipe arrays
      details: details,
    };

    if (patientId) {
      jsonResponse.patientId = patientId;
    }

    response.status(status).json(jsonResponse);
  }
}
