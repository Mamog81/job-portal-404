const jwt = require('jsonwebtoken');
const User = require('../models/User');
const TokenBlacklist = require('../models/TokenBlacklist');

const protect = async (req, res, next) => {
  try {
    let token;

    // Check for token in headers
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({ 
        success: false,
        message: 'Not authorized, no token provided' 
      });
    }

    // چک کردن بلک‌لیست قبل از verify
    const blacklisted = await TokenBlacklist.findOne({ token });
    if (blacklisted) {
      return res.status(401).json({ 
        success: false,
        message: 'Token is blacklisted, please login again' 
      });
    }

    try {
      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret');
      
      // Get user from token
      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        return res.status(401).json({ 
          success: false,
          message: 'Not authorized, user not found' 
        });
      }

      if (!req.user.isActive) {
        return res.status(401).json({ 
          success: false,
          message: 'Account is deactivated' 
        });
      }

      next();
    } catch (error) {
      console.error('Token verification error:', error);
      return res.status(401).json({ 
        success: false,
        message: 'Not authorized, token failed' 
      });
    }
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error in authentication' 
    });
  }
};

const isEmployer = (req, res, next) => {
  if (req.user && req.user.isEmployer) {
    next();
  } else {
    res.status(403).json({ 
      success: false,
      message: 'Access denied. Employer access required.' 
    });
  }
};

const isSeeker = (req, res, next) => {
  if (req.user && req.user.isSeeker) {
    next();
  } else {
    res.status(403).json({ 
      success: false,
      message: 'Access denied. Job seeker access required.' 
    });
  }
};

const isOwnerOrAdmin = (model) => {
  return async (req, res, next) => {
    try {
      const resource = await model.findById(req.params.id);
      
      if (!resource) {
        return res.status(404).json({ 
          success: false,
          message: 'Resource not found' 
        });
      }

      // Check if user is owner of the resource
      const isOwner = resource.employer?.toString() === req.user._id.toString() || 
                     resource.user?.toString() === req.user._id.toString() ||
                     resource.applicant?.toString() === req.user._id.toString();

      if (isOwner || req.user.isStaff) {
        req.resource = resource;
        next();
      } else {
        res.status(403).json({ 
          success: false,
          message: 'Access denied. Owner or admin access required.' 
        });
      }
    } catch (error) {
      console.error('Permission check error:', error);
      res.status(500).json({ 
        success: false,
        message: 'Server error in permission check' 
      });
    }
  };
};

module.exports = { 
  protect, 
  isEmployer, 
  isSeeker, 
  isOwnerOrAdmin 
};