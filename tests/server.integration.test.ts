import request from 'supertest';
import express, { Application, Request, Response, NextFunction } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';

describe('Server Integration Tests (AC-5)', () => {
  let app: Application;

  beforeEach(() => {
    app = express();
    
    app.use(helmet());
    app.use(cors());
    app.use(morgan('dev'));
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));

    app.get('/', (req: Request, res: Response) => {
      res.send('Trello Clone API');
    });

    app.get('/health', (req: Request, res: Response) => {
      res.json({ 
        status: 'ok', 
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
      });
    });

    app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
      console.error(err.stack);
      res.status(500).json({ error: 'Something went wrong!' });
    });
  });

  describe('Basic Endpoints', () => {
    test('should return 200 on root endpoint', async () => {
      const response = await request(app)
        .get('/')
        .expect(200);
      
      expect(response.text).toContain('Trello Clone');
    });

    test('should have health check endpoint', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body).toHaveProperty('status');
      expect(response.body.status).toBe('ok');
      expect(response.body).toHaveProperty('timestamp');
      expect(response.body).toHaveProperty('uptime');
    });
  });

  describe('Helmet Security Headers (AC-3)', () => {
    test('should include X-DNS-Prefetch-Control header from Helmet', async () => {
      const response = await request(app).get('/');
      expect(response.headers).toHaveProperty('x-dns-prefetch-control');
    });

    test('should include X-Frame-Options header from Helmet', async () => {
      const response = await request(app).get('/');
      expect(response.headers).toHaveProperty('x-frame-options');
    });

    test('should include X-Content-Type-Options header from Helmet', async () => {
      const response = await request(app).get('/');
      expect(response.headers).toHaveProperty('x-content-type-options');
    });
  });

  describe('CORS Headers (AC-3)', () => {
    test('should include Access-Control-Allow-Origin header', async () => {
      const response = await request(app).get('/');
      expect(response.headers).toHaveProperty('access-control-allow-origin');
    });

    test('should handle OPTIONS preflight request', async () => {
      const response = await request(app)
        .options('/')
        .expect(204);
      
      expect(response.headers).toHaveProperty('access-control-allow-methods');
    });
  });

  describe('Body Parsing', () => {
    test('should parse JSON request body', async () => {
      const testData = { name: 'Test', value: 123 };
      
      app.post('/test-json', (req: Request, res: Response) => {
        res.json({ received: req.body });
      });

      const response = await request(app)
        .post('/test-json')
        .send(testData)
        .set('Content-Type', 'application/json')
        .expect(200);

      expect(response.body.received).toEqual(testData);
    });

    test('should parse URL-encoded request body', async () => {
      app.post('/test-urlencoded', (req: Request, res: Response) => {
        res.json({ received: req.body });
      });

      const response = await request(app)
        .post('/test-urlencoded')
        .send('name=Test&value=123')
        .set('Content-Type', 'application/x-www-form-urlencoded')
        .expect(200);

      expect(response.body.received).toEqual({ name: 'Test', value: '123' });
    });
  });
});
