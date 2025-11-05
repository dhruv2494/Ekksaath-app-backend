const { verifyToken } = require('../shared/utils/jwt');
const { sessionHelper } = require('../config/redis');
const User = require('../modules/auth/models/User');

/**
 * Protect routes - Authentication middleware
 */
const protect = async (req, res, next) => {
  try {
    let token;

    // Check for token in header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized. Please login.',
      });
    }

    // Verify token
    const decoded = verifyToken(token);

    // Check if session exists in Redis
    const storedToken = await sessionHelper.getSession(decoded.id);
    if (!storedToken || storedToken !== token) {
      return res.status(401).json({
        success: false,
        message: 'Session expired. Please login again.',
      });
    }

    // Get user from database
    const user = await User.findByPk(decoded.id, {
      attributes: { exclude: ['password'] },
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found.',
      });
    }

    if (!user.is_active) {
      return res.status(403).json({
        success: false,
        message: 'Account has been deactivated.',
      });
    }

    // Attach user to request
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: error.message || 'Not authorized.',
    });
  }
};

/**
 * Role-based authorization middleware
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized.',
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Role '${req.user.role}' is not authorized to access this route.`,
      });
    }

    next();
  };
};

/**
 * Check if user is verified
 */
const isVerified = (req, res, next) => {
  if (!req.user.is_verified) {
    return res.status(403).json({
      success: false,
      message: 'Please verify your account first.',
    });
  }
  next();
};

/**
 * Check KYC status for specific roles
 */
const checkKYC = (req, res, next) => {
  const kycRequiredRoles = ['vendor', 'driver', 'delivery_boy', 'doctor', 'lab', 'pharmacy', 'hotel', 'service_provider'];
  
  if (kycRequiredRoles.includes(req.user.role) && req.user.kyc_status !== 'verified') {
    return res.status(403).json({
      success: false,
      message: 'KYC verification required. Please complete your KYC.',
      kyc_status: req.user.kyc_status,
    });
  }
  
  next();
};

module.exports = {
  protect,
  authorize,
  isVerified,
  checkKYC,
};