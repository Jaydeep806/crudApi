import cors from 'cors';
import express, { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import userRouter from './routes/userRoutes';

const app = express();

app.use(
  cors({
    origin: (origin, callback) => {
      const configuredOrigins = process.env.CORS_ORIGIN
        ?.split(',')
        .map((item) => item.trim())
        .filter(Boolean);

      if (!origin || !configuredOrigins || configuredOrigins.length === 0) {
        callback(null, true);
        return;
      }

      callback(null, configuredOrigins.includes(origin));
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  })
);
app.use(express.json());

app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({ status: 'ok' });
});

app.use('/api/users', userRouter);

app.use((_req: Request, res: Response) => {
  res.status(404).json({ message: 'Route not found' });
});

interface ErrorWithStatus extends Error {
  status?: number;
  code?: number;
}

app.use((err: ErrorWithStatus, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    res.status(400).json({ message: 'Invalid JSON payload' });
    return;
  }

  if (err.code === 11000) {
    res.status(409).json({ message: 'Email already exists' });
    return;
  }

  if (err instanceof mongoose.Error.ValidationError) {
    const errors = Object.values(err.errors).map((e) => e.message);
    res.status(400).json({ message: 'Validation failed', errors });
    return;
  }

  console.error(err);
  res.status(err.status ?? 500).json({ message: 'Internal server error' });
});

export default app;
