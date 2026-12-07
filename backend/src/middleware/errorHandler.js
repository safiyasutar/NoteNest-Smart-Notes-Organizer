export function errorHandler(err, req, res, _next) {
  console.error('API Error:', err);
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Uploaded content is too large. Please keep files under 5 MB.' });
  }
  const status = err.status || 500;
  res.status(status).json({
    error: err.message || 'An unexpected server error occurred.'
  });
}
