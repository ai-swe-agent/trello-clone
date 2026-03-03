import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import UserModel from '../../app/models/user.js';
import RefreshToken from '../models/RefreshToken.js';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  hashToken,
  getTokenExpiration
} from '../utils/jwt.js';
import { Op } from 'sequelize';

const User = UserModel as any;
const BCRYPT_SALT_ROUNDS = 12;

interface RegisterRequestBody {
  email: string;
  password: string;
  name: string;
}

interface LoginRequestBody {
  email: string;
  password: string;
}

interface RefreshRequestBody {
  refreshToken: string;
}

interface UserData {
  id: string;
  email: string;
  password: string;
  name: string;
}

export async function register(req: Request<object, object, RegisterRequestBody>, res: Response): Promise<void> {
  try {
    const { email, password, name } = req.body;

    if (!email || !password || !name) {
      res.status(400).json({ success: false, message: 'Email, password, and name are required' });
      return;
    }

    if (password.length < 8) {
      res.status(400).json({ success: false, message: 'Password must be at least 8 characters' });
      return;
    }

    const existingUser = await User.findOne({ where: { email: email.toLowerCase().trim() } });
    if (existingUser) {
      res.status(409).json({ success: false, message: 'Email already registered' });
      return;
    }

    const hashedPassword = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);

    const user = await User.create({
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      name: name.trim()
    }) as UserData;

    const accessToken = generateAccessToken({ id: user.id, email: user.email });
    const refreshTokenValue = generateRefreshToken({ id: user.id, email: user.email });

    const expiresAt = getTokenExpiration(refreshTokenValue);
    await RefreshToken.create({
      user_id: user.id,
      token_hash: hashToken(refreshTokenValue),
      expires_at: expiresAt!
    });

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: {
          id: user.id,
          email: user.email,
          name: user.name
        },
        accessToken,
        refreshToken: refreshTokenValue
      }
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
}

export async function login(req: Request<object, object, LoginRequestBody>, res: Response): Promise<void> {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ success: false, message: 'Email and password are required' });
      return;
    }

    const user = await User.findOne({ where: { email: email.toLowerCase().trim() } }) as UserData | null;
    if (!user) {
      res.status(401).json({ success: false, message: 'Invalid credentials' });
      return;
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      res.status(401).json({ success: false, message: 'Invalid credentials' });
      return;
    }

    const accessToken = generateAccessToken({ id: user.id, email: user.email });
    const refreshTokenValue = generateRefreshToken({ id: user.id, email: user.email });

    const expiresAt = getTokenExpiration(refreshTokenValue);
    await RefreshToken.create({
      user_id: user.id,
      token_hash: hashToken(refreshTokenValue),
      expires_at: expiresAt!
    });

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: user.id,
          email: user.email,
          name: user.name
        },
        accessToken,
        refreshToken: refreshTokenValue
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
}

export async function refresh(req: Request<object, object, RefreshRequestBody>, res: Response): Promise<void> {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      res.status(400).json({ success: false, message: 'Refresh token is required' });
      return;
    }

    let decoded;
    try {
      decoded = verifyRefreshToken(refreshToken);
    } catch {
      res.status(401).json({ success: false, message: 'Invalid refresh token' });
      return;
    }

    const tokenHash = hashToken(refreshToken);
    const storedToken = await RefreshToken.findOne({
      where: {
        token_hash: tokenHash,
        revoked_at: null,
        expires_at: { [Op.gt]: new Date() }
      }
    });

    if (!storedToken) {
      res.status(401).json({ success: false, message: 'Invalid refresh token' });
      return;
    }

    await storedToken.update({ revoked_at: new Date() });

    const user = await User.findByPk(decoded.sub) as UserData | null;
    if (!user) {
      res.status(401).json({ success: false, message: 'User not found' });
      return;
    }

    const newAccessToken = generateAccessToken({ id: user.id, email: user.email });
    const newRefreshTokenValue = generateRefreshToken({ id: user.id, email: user.email });

    const expiresAt = getTokenExpiration(newRefreshTokenValue);
    await RefreshToken.create({
      user_id: user.id,
      token_hash: hashToken(newRefreshTokenValue),
      expires_at: expiresAt!
    });

    res.status(200).json({
      success: true,
      message: 'Token refreshed successfully',
      data: {
        accessToken: newAccessToken,
        refreshToken: newRefreshTokenValue
      }
    });
  } catch (error) {
    console.error('Refresh error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
}

export async function logout(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user?.sub;

    if (!userId) {
      res.status(401).json({ success: false, message: 'Not authenticated' });
      return;
    }

    await RefreshToken.update(
      { revoked_at: new Date() },
      { where: { user_id: userId, revoked_at: null } }
    );

    res.status(200).json({
      success: true,
      message: 'Logout successful'
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
}
