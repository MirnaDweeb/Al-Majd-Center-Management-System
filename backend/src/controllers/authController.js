const Admin = require('../models/Admin');
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  getRefreshTokenExpiry,
  getCookieOptions,
} = require('../utils/jwt');
const { sendSuccess, sendError } = require('../utils/response');

// ─── Login ────────────────────────────────────────────────────────────────────
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // 1. Find admin with password
    const admin = await Admin.findOne({ email }).select(
      '+password +loginAttempts +lockUntil +refreshTokens'
    );

    if (!admin) {
      return sendError(res, 401, 'البريد الإلكتروني أو كلمة المرور غير صحيحة');
    }

    // 2. Check if account is locked
    if (admin.isLocked()) {
      const remaining = Math.ceil((admin.lockUntil - Date.now()) / 60000);
      return sendError(res, 423, `الحساب مقفل مؤقتاً. حاول مجدداً بعد ${remaining} دقيقة`);
    }

    // 3. Check if active
    if (!admin.isActive) {
      return sendError(res, 403, 'تم تعليق هذا الحساب، تواصل مع المسؤول');
    }

    // 4. Verify password
    const isMatch = await admin.comparePassword(password);
    if (!isMatch) {
      await admin.incrementLoginAttempts();
      const attemptsLeft = 5 - admin.loginAttempts;
      return sendError(
        res,
        401,
        attemptsLeft > 0
          ? `كلمة المرور غير صحيحة. متبقي ${attemptsLeft} محاولات`
          : 'تم قفل الحساب لمدة 30 دقيقة بسبب المحاولات المتكررة'
      );
    }

    // 5. Generate tokens
    const accessToken = generateAccessToken(admin._id);
    const refreshToken = generateRefreshToken(admin._id);

    // 6. Save refresh token
    admin.refreshTokens.push({
      token: refreshToken,
      expiresAt: getRefreshTokenExpiry(),
    });

    // Keep only last 5 refresh tokens
    if (admin.refreshTokens.length > 5) {
      admin.refreshTokens = admin.refreshTokens.slice(-5);
    }

    await admin.resetLoginAttempts();

    // 7. Set cookies
    res.cookie('accessToken', accessToken, getCookieOptions(false));
    res.cookie('refreshToken', refreshToken, getCookieOptions(true));

    return sendSuccess(res, 200, 'تم تسجيل الدخول بنجاح', {
      admin: admin.toSafeObject(),
      accessToken,
    });
  } catch (error) {
    next(error);
  }
};

// ─── Refresh Token ────────────────────────────────────────────────────────────
const refreshToken = async (req, res, next) => {
  try {
    const token = req.cookies?.refreshToken || req.body?.refreshToken;

    if (!token) {
      return sendError(res, 401, 'رمز التجديد غير موجود');
    }

    const decoded = verifyRefreshToken(token);

    const admin = await Admin.findById(decoded.id).select('+refreshTokens');
    if (!admin) {
      return sendError(res, 401, 'المستخدم غير موجود');
    }

    // Check token exists and not expired
    const tokenExists = admin.refreshTokens.find(
      (t) => t.token === token && t.expiresAt > new Date()
    );

    if (!tokenExists) {
      return sendError(res, 401, 'رمز التجديد منتهي أو غير صحيح');
    }

    // Generate new access token
    const newAccessToken = generateAccessToken(admin._id);

    res.cookie('accessToken', newAccessToken, getCookieOptions(false));

    return sendSuccess(res, 200, 'تم تجديد الجلسة', { accessToken: newAccessToken });
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return sendError(res, 401, 'انتهت الجلسة، يرجى تسجيل الدخول مجدداً');
    }
    next(error);
  }
};

// ─── Logout ───────────────────────────────────────────────────────────────────
const logout = async (req, res, next) => {
  try {
    const token = req.cookies?.refreshToken;

    if (token && req.admin) {
      const admin = await Admin.findById(req.admin._id).select('+refreshTokens');
      if (admin) {
        admin.refreshTokens = admin.refreshTokens.filter((t) => t.token !== token);
        await admin.save({ validateBeforeSave: false });
      }
    }

    res.clearCookie('accessToken');
    res.clearCookie('refreshToken');

    return sendSuccess(res, 200, 'تم تسجيل الخروج بنجاح');
  } catch (error) {
    next(error);
  }
};

// ─── Get current admin ────────────────────────────────────────────────────────
const getMe = async (req, res, next) => {
  try {
    return sendSuccess(res, 200, 'بيانات المستخدم', { admin: req.admin });
  } catch (error) {
    next(error);
  }
};

module.exports = { login, refreshToken, logout, getMe };
