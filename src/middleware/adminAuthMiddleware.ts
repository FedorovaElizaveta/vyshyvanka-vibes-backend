import { type Request, type Response, type NextFunction } from 'express';
import createHttpError from 'http-errors';
import jwt, { type JwtPayload } from 'jsonwebtoken';
import { prisma } from '../config/db.ts';

const isTokenPayload = (
  payload: string | JwtPayload,
): payload is JwtPayload & { id: string } =>
  typeof payload !== 'string' && typeof payload.id === 'string';

const adminAuthMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  let token: string | undefined;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies?.jwt) {
    token = req.cookies.jwt;
  }

  if (!token) {
    throw createHttpError(401, 'Unauthorized');
  }

  try {
    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret) {
      throw createHttpError(400, 'JWT_SECRET is not configured');
    }

    const decoded = jwt.verify(token, jwtSecret);

    if (!isTokenPayload(decoded)) {
      throw createHttpError(401, 'Invalid token payload');
    }

    const admin = await prisma.admin.findUnique({ where: { id: decoded.id } });

    if (!admin) {
      throw createHttpError(404, 'Admin is not found');
    }

    req.admin = admin;
    next();
  } catch (error) {
    void error;
    throw createHttpError(401, 'Not authorized, token failed');
  }
};

export { adminAuthMiddleware };
