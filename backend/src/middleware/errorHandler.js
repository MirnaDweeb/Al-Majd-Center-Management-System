const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'حدث خطأ في الخادم';

  // Mongoose duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    const fieldMap = { email: 'البريد الإلكتروني', phone: 'رقم الهاتف', code: 'الكود' };
    message = `${fieldMap[field] || field} مستخدم بالفعل`;
    statusCode = 400;
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    message = Object.values(err.errors).map((e) => e.message).join(', ');
    statusCode = 400;
  }

  // Mongoose CastError (invalid ObjectId)
  if (err.name === 'CastError') {
    message = 'معرّف غير صحيح';
    statusCode = 400;
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    message = 'رمز المصادقة غير صحيح';
    statusCode = 401;
  }
  if (err.name === 'TokenExpiredError') {
    message = 'انتهت صلاحية رمز المصادقة';
    statusCode = 401;
  }

  if (process.env.NODE_ENV === 'development') {
    console.error(' Error:', err);
  }

  return res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = errorHandler;
