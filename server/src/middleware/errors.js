export function notFound(req, res) {
  const message = process.env.NODE_ENV === 'production'
    ? 'Route not found'
    : `Route not found: ${req.method} ${req.path}`;
  res.status(404).json({ message });
}

export function errorHandler(error, req, res, next) {
  const production = process.env.NODE_ENV === 'production';
  if (production) {
    console.error('Request failed', { name: error.name, code: error.code, status: error.status });
  } else {
    console.error(error);
  }
  if (res.headersSent) return next(error);
  if (error.code === 11000) return res.status(409).json({ message: 'A record with that value already exists' });
  if (error.name === 'ValidationError' || error.name === 'CastError') {
    return res.status(400).json({
      message: 'Invalid request data',
      ...(production ? {} : { detail: error.message })
    });
  }
  const status = error.status || 500;
  const message = production && status >= 500
    ? 'An unexpected server error occurred'
    : error.status ? error.message : 'An unexpected server error occurred';
  return res.status(status).json({ message });
}
