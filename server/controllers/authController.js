const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { createHttpError } = require('../middleware/authMiddleware');

const ALLOWED_ROLES = ['user', 'manager', 'admin'];
const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

/**
 * Generate a signed JWT token containing user id and role.
 */
const generateToken = (user) => {
  if (!process.env.JWT_SECRET) {
    throw createHttpError('Server configuration error: JWT_SECRET is missing', 500);
  }

  return jwt.sign(
    { id: user._id.toString(), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
  );
};

/**
 * Format safe user payload (never expose password hash).
 */
const formatSafeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  createdAt: user.createdAt
});

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body || {};

    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      return next(createHttpError('Full name must be at least 2 characters', 400));
    }
    if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
      return next(createHttpError('Please enter a valid email address', 400));
    }
    if (!password || typeof password !== 'string' || password.length < 6) {
      return next(createHttpError('Password must be at least 6 characters', 400));
    }

    const selectedRole = role ? String(role).toLowerCase() : 'user';
    if (!ALLOWED_ROLES.includes(selectedRole)) {
      return next(createHttpError('Role must be user, manager, or admin', 400));
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return next(createHttpError('An account with this email already exists', 409));
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: selectedRole
    });

    const token = generateToken(user);

    res.status(201).json({
      success: true,
      token,
      user: formatSafeUser(user)
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Login existing user
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
      return next(createHttpError('Please enter a valid email address', 400));
    }
    if (!password || typeof password !== 'string') {
      return next(createHttpError('Password is required', 400));
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select('+password');

    if (!user) {
      return next(createHttpError('Invalid email or password', 401));
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return next(createHttpError('Invalid email or password', 401));
    }

    const token = generateToken(user);

    res.status(200).json({
      success: true,
      token,
      user: formatSafeUser(user)
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get logged-in user profile
 * @route   GET /api/auth/me
 * @access  Private
 */
const getMe = async (req, res) => {
  res.status(200).json({
    success: true,
    user: formatSafeUser(req.user)
  });
};

module.exports = { register, login, getMe };

