import { type Response } from 'express';
import jwt from 'jsonwebtoken';

const generateToken = (userId: string, res: Response) => {
  const payload = { id: userId };
  const jwtSecret = process.env.JWT_SECRET;
  const expiresIn = process.env.JWT_EXPIRES_IN;

  if (!jwtSecret) {
    throw new Error('JWT_SECRET is not configured');
  }

  if (!expiresIn) {
    throw new Error('JWT_EXPIRES_IN is not configured');
  }

  const token = jwt.sign(payload, jwtSecret, {
    expiresIn: expiresIn as jwt.SignOptions['expiresIn'],
  });

  res.cookie('jwt', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 1000 * 60 * 60 * 24 * 7,
  });

  return token;
};

export { generateToken };
