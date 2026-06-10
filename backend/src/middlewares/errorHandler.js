const errorHandler = (err, req, res, next) => {
  console.error(`[${new Date().toISOString()}] ERROR:`, err.message);
  if (process.env.NODE_ENV === 'development') console.error(err.stack);

  const status  = err.status || 500;
  const message = status === 500 ? 'Erro interno do servidor.' : err.message;

  res.status(status).json({ success: false, message });
};

module.exports = errorHandler;
