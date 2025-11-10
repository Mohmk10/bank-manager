import { Request, Response, NextFunction } from 'express';

// Middleware générique de validation (OCP - ouvert à l'extension)
export class ValidationMiddleware {
  public static validateBody(schema: any) {
    return (req: Request, res: Response, next: NextFunction): void => {
      try {
        // Ici vous pouvez utiliser une lib comme Zod ou Joi
        // Pour l'instant on fait une validation simple
        const { error } = schema.validate(req.body);
        if (error) {
          res.status(400).json({
            success: false,
            error: {
              message: 'Validation error',
              details: error.details || error.message,
            },
          });
          return;
        }
        next();
      } catch (error) {
        next(error);
      }
    };
  }
}