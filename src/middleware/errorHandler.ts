import { NextFunction, Request, Response } from 'express';
import { HttpError } from '../utils/errors';

export const notFound = (_req: Request, res: Response): void => {
  res.status(404).json({ error: 'route not found' });
};

export const errorHandler = (err: unknown, _req: Request, res: Response, _next: NextFunction): void => {
  if (err instanceof HttpError) {
    res.status(err.status).json({ error: err.message });
    return;
  }
  console.error(err);
  res.status(500).json({ error: 'internal server error' });
};
