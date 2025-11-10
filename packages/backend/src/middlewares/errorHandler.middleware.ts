import { Request, Response, NextFunction } from 'express';

// Middleware pour gérer les erreurs globalement (SRP)
export class ErrorHandlerMiddleware {
  public static handle(
    error: Error,
    req: Request,
    res: Response,
    next: NextFunction
  ): void {
    console.error('Error:', error);

    const statusCode = (error as any).statusCode || 500;
    const message = error.message || 'Internal Server Error';

    res.status(statusCode).json({
      success: false,
      error: {
        message,
        ...(process.env.NODE_ENV === 'development' && { stack: error.stack }),
      },
    });
  }
}