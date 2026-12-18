import User from '../models/User.js';
import { clearAuthCookie, setAuthCookie, signAuthToken } from '../utils/jwt.js';
import { validateLoginInput, validateRegisterInput } from '../utils/validators.js';

export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body || {};
    const { isValid, errors } = validateRegisterInput({ name, email, password });

    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: 'Please correct the highlighted registration fields.',
        errors,
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email address already exists.',
        errors: { email: 'Email is already registered.' },
      });
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
    });

    const token = signAuthToken(user._id);
    setAuthCookie(res, token);

    return res.status(201).json({
      success: true,
      message: 'Welcome to Celestia. Your account has been created.',
      user: user.toSafeObject(),
    });
  } catch (error) {
    return next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};
    const { isValid, errors } = validateLoginInput({ email, password });

    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email and password.',
        errors,
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select('+password');

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const token = signAuthToken(user._id);
    setAuthCookie(res, token);

    return res.status(200).json({
      success: true,
      message: 'Signed in successfully.',
      user: user.toSafeObject(),
    });
  } catch (error) {
    return next(error);
  }
}

export async function logout(_req, res) {
  clearAuthCookie(res);
  return res.status(200).json({
    success: true,
    message: 'You have been signed out.',
  });
}

export async function getMe(req, res) {
  return res.status(200).json({
    success: true,
    user: req.user.toSafeObject(),
  });
}

export async function updateProfile(req, res, next) {
  try {
    const { name, defaultBirthInfo, currentPassword, newPassword } = req.body || {};
    const user = await User.findById(req.user._id).select('+password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User account not found.',
      });
    }

    const errors = {};

    if (name !== undefined) {
      if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 100) {
        errors.name = 'Name must be between 2 and 100 characters.';
      } else {
        user.name = name.trim();
      }
    }

    if (defaultBirthInfo && typeof defaultBirthInfo === 'object') {
      user.defaultBirthInfo = {
        dateOfBirth: String(defaultBirthInfo.dateOfBirth || '').trim(),
        timeOfBirth: String(defaultBirthInfo.timeOfBirth || '').trim(),
        birthplace: String(defaultBirthInfo.birthplace || '').trim(),
        timezone:
          defaultBirthInfo.timezone !== undefined && defaultBirthInfo.timezone !== ''
            ? Number(defaultBirthInfo.timezone)
            : 5.5,
      };
    }

    if (newPassword !== undefined && newPassword !== '') {
      if (!currentPassword) {
        errors.currentPassword = 'Current password is required to set a new password.';
      } else if (!(await user.comparePassword(currentPassword))) {
        errors.currentPassword = 'Current password is incorrect.';
      } else if (typeof newPassword !== 'string' || newPassword.length < 8) {
        errors.newPassword = 'New password must be at least 8 characters.';
      } else {
        user.password = newPassword;
      }
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Please correct the highlighted profile fields.',
        errors,
      });
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Profile settings updated successfully.',
      user: user.toSafeObject(),
    });
  } catch (error) {
    return next(error);
  }
}
