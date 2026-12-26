import 'dotenv/config';
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import cors from 'cors';
import { connectDB, disconnectDB } from './config/db.ts';
import router from './routes/index.ts';
import { errorHandler } from './middleware/errorHandler.ts';
import { handleNonExistingRoute } from './middleware/handleNonExistingRoute.ts';

connectDB();

const PORT = process.env.PORT;

const app = express();

const corsOptions = {
  origin: '*',
  credentials: true,
};
app.use(cors(corsOptions));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: true,
  legacyHeaders: false,
  ipv6Subnet: 56,
});

app.use(limiter);

app.use(router);
app.use(handleNonExistingRoute);
app.use(errorHandler);

const server = app.listen(PORT, () => {
  console.log(`Server is running on port: ${PORT}`);
});

process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err);
  server.close(async () => {
    await disconnectDB();
    process.exit(1);
  });
});

process.on('uncaughtException', async (err) => {
  console.error('Unhandled Exception:', err);

  await disconnectDB();
  process.exit(1);
});

process.on('SIGTERM', async () => {
  console.error('SIGTERM received, shutting down');
  server.close(async () => {
    await disconnectDB();
    process.exit(0);
  });
});
