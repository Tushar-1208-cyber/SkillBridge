import { Request, Response, NextFunction } from 'express';
import logger from '../utils/logger';
import apiResponse from '../utils/apiResponse';

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  logger.error(`Error: ${err.message}\nStack: ${err.stack}`);

  const statusCode = err.statusCode || 500;
  const message = err.message || 'An unexpected error occurred on the server.';
  
  const errorDetails = process.env.NODE_ENV === 'development' ? err.stack : null;

  return apiResponse.error(res, message, errorDetails, statusCode);
};

export default errorHandler;
