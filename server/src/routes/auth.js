import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/index.js';
import { requireAuth } from '../middleware/auth.js';
import { createAccessToken, createOpaqueToken, refreshCookieOptions, tokenHash } from '../utils/tokens.js';

const router = Router();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role, avatar: user.avatar, emailVerifiedAt: user.emailVerifiedAt };
}

function issueSession(user, res) {
  const refreshToken = createOpaqueToken();
  user.refreshTokenHash = tokenHash(refreshToken);
  res.cookie('refreshToken', refreshToken, refreshCookieOptions());
  return createAccessToken(user);
}

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!name?.trim() || !emailPattern.test(email || '') || !password || password.length < 10) {
      return res.status(400).json({ message: 'Name, valid email, and a password of at least 10 characters are required' });
    }
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: await bcrypt.hash(password, 12)
    });
    const verificationToken = createOpaqueToken();
    user.verificationTokenHash = tokenHash(verificationToken);
    const accessToken = issueSession(user, res);
    await user.save();
    if (process.env.NODE_ENV !== 'production') console.info(`Email verification simulation token for ${user.email}: ${verificationToken}`);
    return res.status(201).json({ user: publicUser(user), accessToken, message: 'Account created. Email verification has been simulated.' });
  } catch (error) {
    return next(error);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email?.toLowerCase().trim() }).select('+password');
    if (!user || !(await bcrypt.compare(password || '', user.password))) {
      return res.status(401).json({ message: 'Email or password is incorrect' });
    }
    const accessToken = issueSession(user, res);
    await user.save();
    return res.json({ user: publicUser(user), accessToken });
  } catch (error) {
    return next(error);
  }
});

router.post('/refresh', async (req, res, next) => {
  try {
    const refreshToken = req.cookies.refreshToken;
    if (!refreshToken) return res.status(401).json({ message: 'Session expired. Please sign in again.' });
    const user = await User.findOne({ refreshTokenHash: tokenHash(refreshToken) }).select('+refreshTokenHash');
    if (!user) return res.status(401).json({ message: 'Session expired. Please sign in again.' });
    const accessToken = issueSession(user, res);
    await user.save();
    return res.json({ user: publicUser(user), accessToken });
  } catch (error) {
    return next(error);
  }
});

router.post('/logout', async (req, res, next) => {
  try {
    const refreshToken = req.cookies.refreshToken;
    if (refreshToken) {
      await User.updateOne({ refreshTokenHash: tokenHash(refreshToken) }, { $set: { refreshTokenHash: null } });
    }
    res.clearCookie('refreshToken', refreshCookieOptions());
    return res.json({ message: 'Signed out successfully' });
  } catch (error) {
    return next(error);
  }
});

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(401).json({ message: 'User account no longer exists' });
    return res.json({ user: publicUser(user) });
  } catch (error) {
    return next(error);
  }
});

router.post('/forgot-password', async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email?.toLowerCase().trim() });
    if (user) {
      const token = createOpaqueToken();
      user.resetTokenHash = tokenHash(token);
      user.resetTokenExpiresAt = new Date(Date.now() + 30 * 60 * 1000);
      await user.save();
      if (process.env.NODE_ENV !== 'production') console.info(`Password reset simulation token for ${user.email}: ${token}`);
    }
    return res.json({ message: 'If that email is registered, reset instructions have been sent.' });
  } catch (error) {
    return next(error);
  }
});

router.post('/reset-password', async (req, res, next) => {
  try {
    const { token, password } = req.body;
    if (!token || !password || password.length < 10) {
      return res.status(400).json({ message: 'A valid token and password of at least 10 characters are required' });
    }
    const user = await User.findOne({
      resetTokenHash: tokenHash(token),
      resetTokenExpiresAt: { $gt: new Date() }
    }).select('+resetTokenHash +resetTokenExpiresAt');
    if (!user) return res.status(400).json({ message: 'Reset link is invalid or has expired' });
    user.password = await bcrypt.hash(password, 12);
    user.resetTokenHash = null;
    user.resetTokenExpiresAt = null;
    user.refreshTokenHash = null;
    await user.save();
    res.clearCookie('refreshToken', refreshCookieOptions());
    return res.json({ message: 'Password reset successfully. Please sign in again.' });
  } catch (error) {
    return next(error);
  }
});

router.post('/verify-email', async (req, res, next) => {
  try {
    const { token } = req.body;
    const user = token && await User.findOne({ verificationTokenHash: tokenHash(token) }).select('+verificationTokenHash');
    if (!user) return res.status(400).json({ message: 'Verification token is invalid or has already been used' });
    user.emailVerifiedAt = new Date();
    user.verificationTokenHash = null;
    await user.save();
    return res.json({ message: 'Email verified successfully' });
  } catch (error) {
    return next(error);
  }
});

export default router;
