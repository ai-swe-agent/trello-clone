import jwt, { JwtPayload, Secret } from 'jsonwebtoken';
import crypto from 'crypto';

const JWT_SECRET: Secret = process.env.JWT_SECRET || '';
if (!JWT_SECRET) {
  throw new Error('JWT_SECRET environment variable is required');
}

const ACCESS_TOKEN_EXPIRY = 15 * 60;
const REFRESH_TOKEN_EXPIRY = 7 * 24 * 60 * 60;

export interface TokenPayload {
  sub: string;
  email: string;
  type: 'access' | 'refresh';
}

export interface DecodedToken extends Omit<JwtPayload, 'sub'>, TokenPayload {}

export function generateAccessToken(user: { id: string; email: string }): string {
  const payload: TokenPayload = {
    sub: user.id,
    email: user.email,
    type: 'access'
  };

  return jwt.sign(payload, JWT_SECRET, { 
    expiresIn: ACCESS_TOKEN_EXPIRY,
    algorithm: 'HS256'
  });
}

export function generateRefreshToken(user: { id: string; email: string }): string {
  const payload: TokenPayload = {
    sub: user.id,
    email: user.email,
    type: 'refresh'
  };

  return jwt.sign(payload, JWT_SECRET, { 
    expiresIn: REFRESH_TOKEN_EXPIRY,
    algorithm: 'HS256'
  });
}

export function verifyAccessToken(token: string): DecodedToken {
  const decoded = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] }) as DecodedToken;
  
  if (decoded.type !== 'access') {
    throw new Error('Invalid token type');
  }
  
  return decoded;
}

export function verifyRefreshToken(token: string): DecodedToken {
  const decoded = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] }) as DecodedToken;
  
  if (decoded.type !== 'refresh') {
    throw new Error('Invalid token type');
  }
  
  return decoded;
}

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function getTokenExpiration(token: string): Date | null {
  try {
    const decoded = jwt.decode(token) as JwtPayload;
    if (decoded?.exp) {
      return new Date(decoded.exp * 1000);
    }
    return null;
  } catch {
    return null;
  }
}
