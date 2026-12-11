import { Request, Response, NextFunction } from 'express';
import { AnyZodObject, ZodError } from 'zod';
import apiResponse from '../utils/apiResponse';

export const validateRequest = (schema: AnyZodObject) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      await schema.parseAsync({
        body: req.body,
        query: req.query,
        params: req.params,
      });
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const formattedErrors = error.errors.map((err) => ({
          field: err.path.join('.').replace(/^(body|query|params)\./, ''),
          message: err.message,
        }));
        return apiResponse.error(res, 'Request validation failed', formattedErrors, 400);
      }
      next(error);
    }
  };
};

export default validateRequest;
