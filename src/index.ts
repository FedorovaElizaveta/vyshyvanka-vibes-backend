import express from 'express';
import { config } from 'dotenv';
import cors from 'cors';
import { connectDB, disconnectDB } from './config/db.ts';

config();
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
