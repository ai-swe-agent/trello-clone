import request from 'supertest';
import express, { Application, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

process.env.JWT_SECRET = 'test-secret-key-for-testing-only';

function createTestApp(): Application {
  const app = express();
  app.use(express.json());

  app.post('/api/auth/register', async (req: Request, res: Response) => {
    const { email, password, name } = req.body;
    
    if (!email || !password || !name) {
      res.status(400).json({ success: false, message: 'Email, password, and name are required' });
      return;
    }

    if (password.length < 8) {
      res.status(400).json({ success: false, message: 'Password must be at least 8 characters' });
      return;
    }

    const existingUser = testUsers.find(u => u.email === email.toLowerCase().trim());
    if (existingUser) {
      res.status(409).json({ success: false, message: 'Email already registered' });
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const userId = `user-${Date.now()}`;
    const user = {
      id: userId,
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      name: name.trim()
    };
    testUsers.push(user);

    const accessToken = jwt.sign(
      { sub: user.id, email: user.email, type: 'access' },
      process.env.JWT_SECRET!,
      { expiresIn: '15m' }
    );
    const refreshToken = jwt.sign(
      { sub: user.id, email: user.email, type: 'refresh' },
      process.env.JWT_SECRET!,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      success: true,
      data: {
        user: { id: user.id, email: user.email, name: user.name },
        accessToken,
        refreshToken
      }
    });
  });

  app.post('/api/auth/login', async (req: Request, res: Response) => {
    const { email, password } = req.body;
    
    if (!email || !password) {
      res.status(400).json({ success: false, message: 'Email and password are required' });
      return;
    }

    const user = testUsers.find(u => u.email === email.toLowerCase().trim());
    if (!user) {
      res.status(401).json({ success: false, message: 'Invalid credentials' });
      return;
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      res.status(401).json({ success: false, message: 'Invalid credentials' });
      return;
    }

    const accessToken = jwt.sign(
      { sub: user.id, email: user.email, type: 'access' },
      process.env.JWT_SECRET!,
      { expiresIn: '15m' }
    );
    const refreshToken = jwt.sign(
      { sub: user.id, email: user.email, type: 'refresh' },
      process.env.JWT_SECRET!,
      { expiresIn: '7d' }
    );

    res.status(200).json({
      success: true,
      data: {
        user: { id: user.id, email: user.email, name: user.name },
        accessToken,
        refreshToken
      }
    });
  });

  app.post('/api/auth/refresh', (req: Request, res: Response) => {
    const { refreshToken } = req.body;
    
    if (!refreshToken) {
      res.status(400).json({ success: false, message: 'Refresh token is required' });
      return;
    }

    try {
      jwt.verify(refreshToken, process.env.JWT_SECRET!);
      res.status(200).json({ success: true, data: { accessToken: 'new-token' } });
    } catch {
      res.status(401).json({ success: false, message: 'Invalid refresh token' });
    }
  });

  app.post('/api/auth/logout', authenticateMiddleware, (_req: Request, res: Response) => {
    res.status(200).json({ success: true, message: 'Logout successful' });
  });

  app.get('/api/protected', authenticateMiddleware, (req: Request, res: Response) => {
    res.json({ success: true, user: (req as any).user });
  });

  return app;
}

function authenticateMiddleware(req: Request, res: Response, next: express.NextFunction): void {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    res.status(401).json({ success: false, message: 'Access token required' });
    return;
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
    if (decoded.type !== 'access') {
      res.status(401).json({ success: false, message: 'Invalid token type' });
      return;
    }
    (req as any).user = decoded;
    next();
  } catch {
    res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
}

let testUsers: Array<{ id: string; email: string; password: string; name: string }> = [];

describe('Auth Integration Tests', () => {
  let app: Application;

  beforeAll(() => {
    app = createTestApp();
  });

  beforeEach(async () => {
    testUsers = [];
  });

  describe('POST /api/auth/register', () => {
    it('should return 201 with tokens on valid registration', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'test@example.com',
          password: 'Password123!',
          name: 'Test User'
        })
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('accessToken');
      expect(response.body.data).toHaveProperty('refreshToken');
      expect(response.body.data.user.email).toBe('test@example.com');
    });

    it('should return 400 when email is missing', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          password: 'Password123!',
          name: 'Test User'
        })
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should return 400 when password is too short', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'test@example.com',
          password: '123',
          name: 'Test User'
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('8 characters');
    });

    it('should return 409 when email already exists', async () => {
      const hashedPassword = await bcrypt.hash('Password123!', 12);
      testUsers.push({
        id: 'existing-user',
        email: 'existing@example.com',
        password: hashedPassword,
        name: 'Existing User'
      });

      const response = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'existing@example.com',
          password: 'Password123!',
          name: 'Test User'
        })
        .expect(409);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('already registered');
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      const hashedPassword = await bcrypt.hash('Password123!', 12);
      testUsers.push({
        id: 'test-user',
        email: 'test@example.com',
        password: hashedPassword,
        name: 'Test User'
      });
    });

    it('should return 200 with tokens on valid credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@example.com',
          password: 'Password123!'
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('accessToken');
      expect(response.body.data).toHaveProperty('refreshToken');
    });

    it('should return 401 on invalid password', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@example.com',
          password: 'WrongPassword'
        })
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Invalid credentials');
    });

    it('should return 401 on non-existent email', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'nonexistent@example.com',
          password: 'Password123!'
        })
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Invalid credentials');
    });

    it('should return 400 when credentials are missing', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({})
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/auth/refresh', () => {
    it('should return 400 when refresh token is missing', async () => {
      const response = await request(app)
        .post('/api/auth/refresh')
        .send({})
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should return 401 on invalid refresh token', async () => {
      const response = await request(app)
        .post('/api/auth/refresh')
        .send({ refreshToken: 'invalid-token' })
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/auth/logout', () => {
    it('should return 401 when not authenticated', async () => {
      const response = await request(app)
        .post('/api/auth/logout')
        .expect(401);

      expect(response.body.success).toBe(false);
    });

    it('should return 200 when authenticated', async () => {
      const token = jwt.sign(
        { sub: 'test-user', email: 'test@example.com', type: 'access' },
        process.env.JWT_SECRET!,
        { expiresIn: '15m' }
      );

      const response = await request(app)
        .post('/api/auth/logout')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(response.body.success).toBe(true);
    });
  });

  describe('Auth Middleware', () => {
    it('should return 401 when no token provided', async () => {
      const response = await request(app)
        .get('/api/protected')
        .expect(401);

      expect(response.body.success).toBe(false);
    });

    it('should return 401 when token is invalid', async () => {
      const response = await request(app)
        .get('/api/protected')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);

      expect(response.body.success).toBe(false);
    });

    it('should allow access with valid token', async () => {
      const token = jwt.sign(
        { sub: 'test-user', email: 'test@example.com', type: 'access' },
        process.env.JWT_SECRET!,
        { expiresIn: '15m' }
      );

      const response = await request(app)
        .get('/api/protected')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.user.sub).toBe('test-user');
    });

    it('should return 401 when token is expired', async () => {
      const token = jwt.sign(
        { sub: 'test-user', email: 'test@example.com', type: 'access' },
        process.env.JWT_SECRET!,
        { expiresIn: '-1s' }
      );

      const response = await request(app)
        .get('/api/protected')
        .set('Authorization', `Bearer ${token}`)
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });
});

describe('JWT Token Structure', () => {
  it('should generate tokens with correct structure', async () => {
    const token = jwt.sign(
      { sub: 'test-user', email: 'test@example.com', type: 'access' },
      process.env.JWT_SECRET!,
      { expiresIn: '15m' }
    );

    const parts = token.split('.');
    expect(parts).toHaveLength(3);
  });
});

describe('Password Hashing', () => {
  it('should hash passwords with bcrypt', async () => {
    const password = 'TestPassword123!';
    const hash = await bcrypt.hash(password, 12);

    expect(hash).not.toBe(password);
    expect(hash.startsWith('$2')).toBe(true);
    expect(await bcrypt.compare(password, hash)).toBe(true);
  });
});
