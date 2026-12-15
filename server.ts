import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express, { type Request, type Response } from 'express';

dotenv.config();

type AccessRole = 'aca' | 'al';

interface SessionClaims {
  role: AccessRole;
  jti: string;
  iat: number;
  exp: number;
}

// Salted scrypt digests (never plaintext passcodes) used when env overrides are unset.
const DEFAULT_ACA_SCRYPT =
  'aaad0c2ff486d5e96d7fab6bc22cf98f:0a38bd10e34ead7c0867bc77c096d80aa1b048521b279a6110f9c16b141663e2a2b127b94e4b2417c75cc812bd1b97f27a7f539c935c5409c56a0f3df54ed8b7';
const DEFAULT_AL_SCRYPT =
  'a0a93c695fd923e9825e0112d98c792b:bc2d1fa138da11e47157ea5baeed9ad1f76add5b68a639263b2ebe0df55d4540a471ad211e16253cc03ff97712e96e76158e39afaf67475392889aa328fd0325';

const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

const SESSION_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours
const RATE_LIMIT_WINDOW_MS = 5 * 60 * 1000; // 5 minutes
const RATE_LIMIT_MAX_ATTEMPTS = 12;

const revokedTokens = new Map<string, number>();
const loginAttempts = new Map<string, number[]>();

function pruneMaps(now: number): void {
  for (const [jti, exp] of revokedTokens.entries()) {
    if (exp <= now) {
      revokedTokens.delete(jti);
    }
  }
  for (const [ip, timestamps] of loginAttempts.entries()) {
    const active = timestamps.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
    if (active.length === 0) {
      loginAttempts.delete(ip);
    } else {
      loginAttempts.set(ip, active);
    }
  }
}

function constantTimeStringEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function verifyScryptHash(candidate: string, saltedHash: string): boolean {
  const parts = saltedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  const derived = crypto.scryptSync(candidate, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function verifyRoleCode(candidate: string): AccessRole | null {
  const envAl = process.env.AL_ACCESS_CODE?.trim();
  const envAca = process.env.ACA_ACCESS_CODE?.trim();

  const matchesAl = envAl
    ? constantTimeStringEqual(candidate, envAl)
    : verifyScryptHash(candidate, DEFAULT_AL_SCRYPT);
  if (matchesAl) return 'al';

  const matchesAca = envAca
    ? constantTimeStringEqual(candidate, envAca)
    : verifyScryptHash(candidate, DEFAULT_ACA_SCRYPT);
  if (matchesAca) return 'aca';

  return null;
}

function signToken(claims: SessionClaims): string {
  const payload = Buffer.from(JSON.stringify(claims), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token: string): SessionClaims | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payloadB64)
    .digest();
  let providedSig: Buffer;
  try {
    providedSig = Buffer.from(sigB64, 'base64url');
  } catch {
    return null;
  }
  if (providedSig.length !== expectedSig.length) return null;
  if (!crypto.timingSafeEqual(providedSig, expectedSig)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf8'),
    ) as Partial<SessionClaims>;
    if (
      (parsed.role !== 'aca' && parsed.role !== 'al') ||
      typeof parsed.jti !== 'string' ||
      typeof parsed.iat !== 'number' ||
      typeof parsed.exp !== 'number'
    ) {
      return null;
    }
    const now = Date.now();
    if (parsed.exp <= now) return null;
    if (revokedTokens.has(parsed.jti)) return null;
    return parsed as SessionClaims;
  } catch {
    return null;
  }
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  return token.length > 0 ? token : null;
}

function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || 'unknown';
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '16kb' }));

  app.use('/api/auth', (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  app.post('/api/auth/verify-code', (req: Request, res: Response) => {
    const now = Date.now();
    pruneMaps(now);

    const ip = getClientIp(req);
    const recent = loginAttempts.get(ip) ?? [];
    if (recent.length >= RATE_LIMIT_MAX_ATTEMPTS) {
      res.status(429).json({
        ok: false,
        message: 'Terlalu banyak percobaan. Tunggu sebentar sebelum mencoba lagi.',
      });
      return;
    }

    const rawCode = req.body?.code;
    if (typeof rawCode !== 'string') {
      res.status(400).json({
        ok: false,
        message: 'Kata sandi tidak sesuai. Coba lagi.',
      });
      return;
    }

    const candidate = rawCode.trim();
    if (candidate.length === 0 || candidate.length > 64) {
      recent.push(now);
      loginAttempts.set(ip, recent);
      res.status(401).json({
        ok: false,
        message: 'Kata sandi tidak sesuai. Coba lagi.',
      });
      return;
    }

    const role = verifyRoleCode(candidate);
    if (!role) {
      recent.push(now);
      loginAttempts.set(ip, recent);
      res.status(401).json({
        ok: false,
        message: 'Kata sandi tidak sesuai. Coba lagi.',
      });
      return;
    }

    loginAttempts.delete(ip);
    const claims: SessionClaims = {
      role,
      jti: crypto.randomUUID(),
      iat: now,
      exp: now + SESSION_TTL_MS,
    };
    const token = signToken(claims);
    res.status(200).json({
      ok: true,
      role,
      token,
      expiresAt: claims.exp,
    });
  });

  app.get('/api/auth/session', (req: Request, res: Response) => {
    const now = Date.now();
    pruneMaps(now);

    const token = extractBearerToken(req);
    if (!token) {
      res.status(401).json({ ok: false });
      return;
    }

    const claims = verifyToken(token);
    if (!claims) {
      res.status(401).json({ ok: false });
      return;
    }

    res.status(200).json({
      ok: true,
      role: claims.role,
      expiresAt: claims.exp,
    });
  });

  app.post('/api/auth/logout', (req: Request, res: Response) => {
    const now = Date.now();
    pruneMaps(now);

    const token = extractBearerToken(req);
    if (token) {
      const claims = verifyToken(token);
      if (claims) {
        revokedTokens.set(claims.jti, claims.exp);
      }
    }
    res.status(200).json({ ok: true });
  });

  const rootDir = import.meta.dirname;
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(rootDir, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.resolve(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

void startServer();
