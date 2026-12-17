import HttpError from './HttpError.js';

export default function errorHandler(err, _req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  if (err instanceof HttpError) {
    const payload = {
      status: err.status,
      message: err.message,
    };
    if (err.details !== undefined) {
      payload.details = err.details;
    }
    return res.status(err.status).json({ error: payload });
  }

  if (err?.name === 'ValidationError' && err?.errors) {
    const details = Object.values(err.errors).map((fieldErr) => ({
      field: fieldErr.path,
      message: fieldErr.message,
    }));
    return res.status(400).json({
      error: {
        status: 400,
        message: 'Validation failed',
        details,
      },
    });
  }

  if (err?.name === 'CastError') {
    return res.status(400).json({
      error: {
        status: 400,
        message: 'Invalid id',
      },
    });
  }

  if (err?.code === 11000) {
    return res.status(409).json({
      error: {
        status: 409,
        message: 'Duplicate value',
      },
    });
  }

  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      error: {
        status: 400,
        message: 'Invalid JSON',
      },
    });
  }

  console.error('Unhandled error:', err);
  return res.status(500).json({
    error: {
      status: 500,
      message: 'Internal server error',
    },
  });
}