import { type ErrorRequestHandler } from 'express';
import { HttpError } from 'http-errors';

const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  void req;
  void next;

  if (err instanceof HttpError) {
    return res.status(err.status).json({
      status: err.status,
      message: err.message,
      data: err,
    });
  }

  if (err instanceof Error) {
    return res.status(500).json({
      status: 500,
      message: err.message,
      data: err,
    });
  }

  return res.status(500).json({
    status: 500,
    message: 'Something went wrong',
    data: err,
  });
};

export { errorHandler };
