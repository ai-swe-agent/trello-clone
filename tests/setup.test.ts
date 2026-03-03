import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

describe('Setup Infrastructure Tests', () => {
  const rootDir = path.join(__dirname, '..');

  describe('TC-1: Package.json dependencies (AC-1)', () => {
    let packageJson: any;

    beforeAll(() => {
      const packagePath = path.join(rootDir, 'package.json');
      expect(fs.existsSync(packagePath)).toBe(true);
      packageJson = JSON.parse(fs.readFileSync(packagePath, 'utf8'));
    });

    test('should have express as dependency', () => {
      expect(packageJson.dependencies).toBeDefined();
      expect(packageJson.dependencies.express).toBeDefined();
    });

    test('should have helmet as dependency', () => {
      expect(packageJson.dependencies.helmet).toBeDefined();
    });

    test('should have cors as dependency', () => {
      expect(packageJson.dependencies.cors).toBeDefined();
    });

    test('should have morgan as dependency', () => {
      expect(packageJson.dependencies.morgan).toBeDefined();
    });

    test('should have typescript as devDependency', () => {
      expect(packageJson.devDependencies).toBeDefined();
      expect(packageJson.devDependencies.typescript).toBeDefined();
    });

    test('should have ts-node as devDependency', () => {
      expect(packageJson.devDependencies['ts-node']).toBeDefined();
    });

    test('should have @types/express as devDependency', () => {
      expect(packageJson.devDependencies['@types/express']).toBeDefined();
    });

    test('should have @types/node as devDependency', () => {
      expect(packageJson.devDependencies['@types/node']).toBeDefined();
    });

    test('should have @types/cors as devDependency', () => {
      expect(packageJson.devDependencies['@types/cors']).toBeDefined();
    });

    test('should have @types/morgan as devDependency', () => {
      expect(packageJson.devDependencies['@types/morgan']).toBeDefined();
    });

    test('should have dev script for running development server', () => {
      expect(packageJson.scripts).toBeDefined();
      expect(packageJson.scripts.dev).toBeDefined();
      expect(packageJson.scripts.dev).toContain('ts-node');
    });

    test('should have build script for production', () => {
      expect(packageJson.scripts.build).toBeDefined();
      expect(packageJson.scripts.build).toContain('tsc');
    });

    test('should have start script for production', () => {
      expect(packageJson.scripts.start).toBeDefined();
      expect(packageJson.scripts.start).toContain('node');
    });
  });

  describe('TC-2: TypeScript Configuration (AC-2)', () => {
    let tsconfigJson: any;

    test('should have tsconfig.json file', () => {
      const tsconfigPath = path.join(rootDir, 'tsconfig.json');
      expect(fs.existsSync(tsconfigPath)).toBe(true);
    });

    test('should have valid TypeScript configuration', () => {
      const tsconfigPath = path.join(rootDir, 'tsconfig.json');
      tsconfigJson = JSON.parse(fs.readFileSync(tsconfigPath, 'utf8'));
      expect(tsconfigJson.compilerOptions).toBeDefined();
    });

    test('should have moduleResolution set to node', () => {
      const tsconfigPath = path.join(rootDir, 'tsconfig.json');
      tsconfigJson = JSON.parse(fs.readFileSync(tsconfigPath, 'utf8'));
      expect(tsconfigJson.compilerOptions.moduleResolution).toBe('node');
    });

    test('should have target ES2020 or higher', () => {
      const tsconfigPath = path.join(rootDir, 'tsconfig.json');
      tsconfigJson = JSON.parse(fs.readFileSync(tsconfigPath, 'utf8'));
      const target = tsconfigJson.compilerOptions.target;
      const validTargets = ['ES2020', 'ES2021', 'ES2022', 'ESNext'];
      expect(validTargets).toContain(target);
    });

    test('should have outDir configured', () => {
      const tsconfigPath = path.join(rootDir, 'tsconfig.json');
      tsconfigJson = JSON.parse(fs.readFileSync(tsconfigPath, 'utf8'));
      expect(tsconfigJson.compilerOptions.outDir).toBeDefined();
    });

    test('should have strict mode enabled', () => {
      const tsconfigPath = path.join(rootDir, 'tsconfig.json');
      tsconfigJson = JSON.parse(fs.readFileSync(tsconfigPath, 'utf8'));
      expect(tsconfigJson.compilerOptions.strict).toBe(true);
    });

    test('should have esModuleInterop enabled', () => {
      const tsconfigPath = path.join(rootDir, 'tsconfig.json');
      tsconfigJson = JSON.parse(fs.readFileSync(tsconfigPath, 'utf8'));
      expect(tsconfigJson.compilerOptions.esModuleInterop).toBe(true);
    });

    test('should include src directory', () => {
      const tsconfigPath = path.join(rootDir, 'tsconfig.json');
      tsconfigJson = JSON.parse(fs.readFileSync(tsconfigPath, 'utf8'));
      expect(tsconfigJson.include).toContain('src/**/*');
    });
  });

  describe('TC-3: Server Implementation (AC-3)', () => {
    let serverCode: string;

    test('should have src/index.ts file', () => {
      const serverPath = path.join(rootDir, 'src', 'index.ts');
      expect(fs.existsSync(serverPath)).toBe(true);
    });

    test('should import express', () => {
      const serverPath = path.join(rootDir, 'src', 'index.ts');
      serverCode = fs.readFileSync(serverPath, 'utf8');
      expect(serverCode).toContain("import express");
    });

    test('should import helmet middleware', () => {
      const serverPath = path.join(rootDir, 'src', 'index.ts');
      serverCode = fs.readFileSync(serverPath, 'utf8');
      expect(serverCode).toContain("import helmet");
    });

    test('should import cors middleware', () => {
      const serverPath = path.join(rootDir, 'src', 'index.ts');
      serverCode = fs.readFileSync(serverPath, 'utf8');
      expect(serverCode).toContain("import cors");
    });

    test('should import morgan middleware', () => {
      const serverPath = path.join(rootDir, 'src', 'index.ts');
      serverCode = fs.readFileSync(serverPath, 'utf8');
      expect(serverCode).toContain("import morgan");
    });

    test('should use helmet middleware', () => {
      const serverPath = path.join(rootDir, 'src', 'index.ts');
      serverCode = fs.readFileSync(serverPath, 'utf8');
      expect(serverCode).toContain("app.use(helmet");
    });

    test('should use cors middleware', () => {
      const serverPath = path.join(rootDir, 'src', 'index.ts');
      serverCode = fs.readFileSync(serverPath, 'utf8');
      expect(serverCode).toContain("app.use(cors");
    });

    test('should use morgan middleware', () => {
      const serverPath = path.join(rootDir, 'src', 'index.ts');
      serverCode = fs.readFileSync(serverPath, 'utf8');
      expect(serverCode).toContain("app.use(morgan");
    });

    test('should use express.json() for body parsing', () => {
      const serverPath = path.join(rootDir, 'src', 'index.ts');
      serverCode = fs.readFileSync(serverPath, 'utf8');
      expect(serverCode).toContain("app.use(express.json()");
    });

    test('should use express.urlencoded() for form parsing', () => {
      const serverPath = path.join(rootDir, 'src', 'index.ts');
      serverCode = fs.readFileSync(serverPath, 'utf8');
      expect(serverCode).toContain("app.use(express.urlencoded");
    });

    test('should have a root endpoint', () => {
      const serverPath = path.join(rootDir, 'src', 'index.ts');
      serverCode = fs.readFileSync(serverPath, 'utf8');
      expect(serverCode).toMatch(/app\.get\(['"]\/['"]/);
    });

    test('should have error handling middleware', () => {
      const serverPath = path.join(rootDir, 'src', 'index.ts');
      serverCode = fs.readFileSync(serverPath, 'utf8');
      expect(serverCode).toMatch(/err|error/i);
    });

    test('should listen on port from environment variable or default', () => {
      const serverPath = path.join(rootDir, 'src', 'index.ts');
      serverCode = fs.readFileSync(serverPath, 'utf8');
      expect(serverCode).toContain("process.env.PORT");
      expect(serverCode).toContain("app.listen");
    });
  });

  describe('TC-4: Git Configuration (AC-6)', () => {
    test('should have .gitignore file', () => {
      const gitignorePath = path.join(rootDir, '.gitignore');
      expect(fs.existsSync(gitignorePath)).toBe(true);
    });

    test('should ignore node_modules', () => {
      const gitignorePath = path.join(rootDir, '.gitignore');
      const gitignoreContent = fs.readFileSync(gitignorePath, 'utf8');
      expect(gitignoreContent).toContain('node_modules');
    });

    test('should ignore dist directory', () => {
      const gitignorePath = path.join(rootDir, '.gitignore');
      const gitignoreContent = fs.readFileSync(gitignorePath, 'utf8');
      expect(gitignoreContent).toMatch(/dist\/?/);
    });
  });

  describe('TC-5: Package Integrity (AC-4)', () => {
    test('should have package.json that is valid JSON', () => {
      const packagePath = path.join(rootDir, 'package.json');
      const content = fs.readFileSync(packagePath, 'utf8');
      expect(() => JSON.parse(content)).not.toThrow();
    });
  });
});
