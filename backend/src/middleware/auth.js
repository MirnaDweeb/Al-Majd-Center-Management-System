const { verifyAccessToken } = require('../utils/jwt');
const Admin = require('../models/Admin');
const { sendError } = require('../utils/response');

const protect = async (req, res, next) => {
  try {
    let token = null;

    // 1. Try Authorization header
    if (req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    // 2. Try cookie
    if (!token && req.cookies?.accessToken) {
      token = req.cookies.accessToken;
    }

    if (!token) {
      return sendError(res, 401, 'يجب تسجيل الدخول أولاً');
    }

    // Verify token
    const decoded = verifyAccessToken(token);

    // Get admin from DB
    const admin = await Admin.findById(decoded.id).select('-password -refreshTokens');

    if (!admin) {
      return sendError(res, 401, 'المستخدم غير موجود');
    }

    if (!admin.isActive) {
      return sendError(res, 403, 'تم تعليق هذا الحساب');
    }

    req.admin = admin;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return sendError(res, 401, 'انتهت الجلسة، يرجى تسجيل الدخول مجدداً');
    }
    return sendError(res, 401, 'رمز المصادقة غير صحيح');
  }
};

/**
 * Restrict to specific roles
 */
const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.admin.role)) {
      return sendError(res, 403, 'ليس لديك صلاحية للقيام بهذا الإجراء');
    }
    next();
  };
};

module.exports = { protect, restrictTo };
