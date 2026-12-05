import 'dotenv/config';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Request, type Response, type NextFunction } from 'express';
import cors from 'cors';
import {
  ORDER_STATUSES,
  validateQuotePayload,
  type OrderStatus,
} from './src/shared/pricing.ts';
import {
  createOrderQuote,
  getClaimedAdminHash,
  getStorageMode,
  initDatabase,
  listOrderQuotes,
  saveClaimedAdminHash,
  updateOrderQuoteStatus,
} from './server/store.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = 3000;
const SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

function hashPasscode(passcode: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyScryptHash(passcode: string, stored: string): boolean {
  const [salt, hashHex] = stored.split(':');
  if (!salt || !hashHex) return false;
  const derived = crypto.scryptSync(passcode, salt, 64);
  const expected = Buffer.from(hashHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function verifyConstantTimeString(a: string, b: string): boolean {
  const bufA = crypto.createHash('sha256').update(a).digest();
  const bufB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(bufA, bufB);
}

function issueAdminToken(): string {
  const payload = JSON.stringify({
    role: 'admin',
    exp: Date.now() + TOKEN_TTL_MS,
    nonce: crypto.randomBytes(8).toString('hex'),
  });
  const encoded = Buffer.from(payload, 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyAdminToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  const a = Buffer.from(sig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return false;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return parsed.role === 'admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Admin authentication required.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!verifyAdminToken(token)) {
    res.status(401).json({ error: 'Invalid or expired admin session.' });
    return;
  }
  next();
}

function buildAllowedOrigins(): Set<string> {
  const origins = new Set<string>([
    'http://localhost:3000',
    'http://127.0.0.1:3000',
  ]);
  const appUrl = process.env.APP_URL?.trim();
  if (appUrl && appUrl !== 'MY_APP_URL') {
    try {
      origins.add(new URL(appUrl).origin);
    } catch {
      // Ignore malformed APP_URL
    }
  }
  return origins;
}

async function startServer() {
  await initDatabase();

  const app = express();
  const allowedOrigins = buildAllowedOrigins();

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) {
          callback(null, true);
          return;
        }
        if (allowedOrigins.has(origin) || origin.endsWith('.run.app')) {
          callback(null, true);
          return;
        }
        callback(null, false);
      },
      methods: ['GET', 'POST', 'PATCH', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  app.use(express.json({ limit: '3mb' }));

  // Public B2B Quote Submission
  app.post('/api/quotes', async (req: Request, res: Response) => {
    try {
      const validation = validateQuotePayload(req.body);
      if (!validation.ok || !validation.data) {
        res.status(400).json({
          error: 'Please review the highlighted fields before submitting.',
          fieldErrors: validation.errors,
        });
        return;
      }

      const saved = await createOrderQuote(validation.data);
      res.status(201).json({
        quote: saved,
        storageMode: getStorageMode(),
      });
    } catch (err) {
      console.error('[Vellora] POST /api/quotes error:', err);
      res.status(500).json({ error: 'Unable to save quote request right now. Please try again.' });
    }
  });

  // Admin Auth Status (never exposes secrets)
  app.get('/api/admin/status', async (_req: Request, res: Response) => {
    const envPasscodeSet = Boolean(process.env.ADMIN_PASSCODE?.trim());
    const claimedHash = envPasscodeSet ? null : await getClaimedAdminHash();
    res.json({
      requiresSetup: !envPasscodeSet && !claimedHash,
      storageMode: getStorageMode(),
    });
  });

  // One-time Admin Passcode Claim (only available when ADMIN_PASSCODE env is unset and unclaimed)
  app.post('/api/admin/setup', async (req: Request, res: Response) => {
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    if (envPasscode) {
      res.status(409).json({ error: 'Admin passcode is already configured on the server.' });
      return;
    }
    const existing = await getClaimedAdminHash();
    if (existing) {
      res.status(409).json({ error: 'Admin passcode has already been claimed. Please sign in.' });
      return;
    }

    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (passcode.length < 6 || passcode.length > 64) {
      res.status(400).json({ error: 'Choose an admin passcode between 6 and 64 characters.' });
      return;
    }

    const hash = hashPasscode(passcode);
    const saved = await saveClaimedAdminHash(hash);
    if (!saved) {
      res.status(409).json({ error: 'Admin passcode was already claimed. Please sign in.' });
      return;
    }

    res.status(201).json({ token: issueAdminToken() });
  });

  // Admin Sign-In
  app.post('/api/admin/login', async (req: Request, res: Response) => {
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!passcode) {
      res.status(400).json({ error: 'Enter your admin passcode.' });
      return;
    }

    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    if (envPasscode) {
      if (!verifyConstantTimeString(passcode, envPasscode)) {
        res.status(401).json({ error: 'Incorrect admin passcode.' });
        return;
      }
      res.json({ token: issueAdminToken() });
      return;
    }

    const claimedHash = await getClaimedAdminHash();
    if (!claimedHash) {
      res.status(409).json({ error: 'No admin passcode configured yet. Set one up first.' });
      return;
    }

    if (!verifyScryptHash(passcode, claimedHash)) {
      res.status(401).json({ error: 'Incorrect admin passcode.' });
      return;
    }

    res.json({ token: issueAdminToken() });
  });

  // Protected Admin Orders Retrieval
  app.get('/api/quotes', requireAdminAuth, async (_req: Request, res: Response) => {
    try {
      const quotes = await listOrderQuotes();
      res.json({
        quotes,
        storageMode: getStorageMode(),
      });
    } catch (err) {
      console.error('[Vellora] GET /api/quotes error:', err);
      res.status(500).json({ error: 'Unable to retrieve quotes.' });
    }
  });

  // Protected Admin Quote Status Update
  app.patch('/api/quotes/:id/status', requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const id = typeof req.params.id === 'string' ? req.params.id.trim() : '';
      const status = req.body?.status;
      if (!id || !ORDER_STATUSES.includes(status as OrderStatus)) {
        res.status(400).json({ error: 'Invalid order ID or status value.' });
        return;
      }
      const updated = await updateOrderQuoteStatus(id, status as OrderStatus);
      if (!updated) {
        res.status(404).json({ error: 'Order quote not found.' });
        return;
      }
      res.json({ quote: updated });
    } catch (err) {
      console.error('[Vellora] PATCH /api/quotes/:id/status error:', err);
      res.status(500).json({ error: 'Unable to update order status.' });
    }
  });

  // Mount Vite middleware in development or static dist in production
  const isProduction = process.env.NODE_ENV === 'production';
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.info(`[Vellora] Server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('[Vellora] Fatal startup error:', err);
  process.exit(1);
});
