import { Router } from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { clearAuthCookie, REFRESH_COOKIE, requireAuth, setAuthCookie, setRefreshCookie, signAccessToken, signRefreshToken } from '../middleware/auth.js';
import jwt from 'jsonwebtoken';

const router = Router();

function normalizeHandle(value = '') {
  return value.trim().replace(/^@/, '').toLowerCase();
}

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, handle, password, bio = '' } = req.body;
    const normalizedEmail = email?.trim().toLowerCase();
    const normalizedHandle = normalizeHandle(handle);
    if (!name?.trim() || !normalizedEmail || !normalizedHandle || !password || password.length < 8) return res.status(400).json({ error: 'Name, email, unique ID, and an 8-character password are required' });
    if (!/^[a-z0-9._-]+$/.test(normalizedHandle)) return res.status(400).json({ error: 'Unique ID can use lowercase letters, numbers, dots, underscores, and hyphens' });
    const exists = await User.exists({ $or: [{ email: normalizedEmail }, { handle: normalizedHandle }] });
    if (exists) return res.status(409).json({ error: 'Email or unique ID is already in use' });
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ name: name.trim(), email: normalizedEmail, handle: normalizedHandle, bio: bio.trim(), passwordHash });
    const accessToken = signAccessToken(user);
    setAuthCookie(res, accessToken);
    setRefreshCookie(res, signRefreshToken(user));
    return res.status(201).json({ user: user.toPublicJSON(), accessToken });
  } catch (error) { return next(error); }
});

router.post('/login', async (req, res, next) => {
  try {
    const { identifier, password } = req.body;
    const normalizedIdentifier = identifier?.trim().toLowerCase().replace(/^@/, '');
    const user = await User.findOne({ $or: [{ email: identifier?.trim().toLowerCase() }, { handle: normalizedIdentifier }] }).select('+passwordHash');
    if (!user || !(await bcrypt.compare(password || '', user.passwordHash))) return res.status(401).json({ error: 'Email, unique ID, or password is incorrect' });
    const accessToken = signAccessToken(user);
    setAuthCookie(res, accessToken);
    setRefreshCookie(res, signRefreshToken(user));
    return res.json({ user: user.toPublicJSON(), accessToken });
  } catch (error) { return next(error); }
});

router.post('/logout', (req, res) => { clearAuthCookie(res); return res.status(204).send(); });

router.post('/refresh', async (req, res) => {
  try {
    const payload = jwt.verify(req.cookies?.[REFRESH_COOKIE] || '', process.env.JWT_SECRET);
    if (payload.type !== 'refresh') return res.status(401).json({ error: 'Invalid refresh session' });
    const user = await User.findById(payload.sub);
    if (!user) return res.status(401).json({ error: 'User not found' });
    const accessToken = signAccessToken(user);
    setAuthCookie(res, accessToken);
    return res.json({ user: user.toPublicJSON(), accessToken });
  } catch { return res.status(401).json({ error: 'Refresh session expired' }); }
});

router.get('/me', requireAuth, (req, res) => res.json({ user: req.user.toPublicJSON() }));

export default router;
