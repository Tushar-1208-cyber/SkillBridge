import { Response } from 'express';

export interface ApiResponsePayload<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: any;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export const apiResponse = {
  success: <T>(res: Response, message: string, data?: T, statusCode = 200) => {
    return res.status(statusCode).json({
      success: true,
      message,
      data,
    });
  },

  error: (res: Response, message: string, error?: any, statusCode = 500) => {
    return res.status(statusCode).json({
      success: false,
      message,
      error: error || null,
    });
  },

  paginated: <T>(
    res: Response,
    message: string,
    data: T[],
    page: number,
    limit: number,
    total: number,
    statusCode = 200
  ) => {
    const pages = Math.ceil(total / limit);
    return res.status(statusCode).json({
      success: true,
      message,
      data,
      pagination: {
        page,
        limit,
        total,
        pages,
      },
    });
  },
};

export default apiResponse;
