import { type Request, type Response } from 'express';
import { prisma } from '../config/db.ts';
import bcrypt from 'bcryptjs';
import { generateToken } from '../utilts/generateToken.ts';
import createHttpError from 'http-errors';

interface RegisterRequest extends Request {
  body: {
    ownerEmail: string;
    ownerPassword: string;
    email: string;
    login: string;
    password: string;
  };
}

interface LoginRequest extends Request {
  body: {
    email: string;
    login: string;
    password: string;
  };
}

interface DeleteAdminRequest extends Request {
  body: {
    ownerEmail: string;
    ownerPassword: string;
  };
}

const register = async (req: RegisterRequest, res: Response) => {
  const { ownerEmail, ownerPassword, email, login, password } = req.body;

  if (!ownerEmail || !ownerPassword || !email || !login || !password) {
    throw createHttpError(
      400,
      'Owner email and password, adimin email, login, and password are required',
    );
  }

  if (
    ownerEmail !== process.env.OWNER_EMAIL ||
    ownerPassword !== process.env.OWNER_PASSWORD
  ) {
    throw createHttpError(400, 'Invalid owner email or password');
  }

  const adminExists = await prisma.admin.findUnique({ where: { email } });

  if (adminExists) {
    throw createHttpError(400, 'Admin with the provided email already exists');
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const admin = await prisma.admin.create({
    data: {
      email,
      login,
      password: hashedPassword,
    },
  });

  const token = generateToken(admin.id, res);

  const updatedAdmin = Object.fromEntries(
    Object.entries(admin).filter(
      ([key]) => key !== 'login' && key !== 'password',
    ),
  );

  res.status(201).json({
    status: '201',
    message: 'Admin registered',
    data: {
      user: updatedAdmin,
      token,
    },
  });
};

const login = async (req: LoginRequest, res: Response) => {
  const { email, login, password } = req.body;

  if (!email || !login || !password) {
    throw createHttpError(400, 'Email, login, and password are required');
  }

  const admin = await prisma.admin.findUnique({ where: { email } });

  if (!admin) {
    throw createHttpError(404, 'Admin with the provided email is not found');
  }

  const isCorrectPassword = await bcrypt.compare(password, admin.password);

  if (login !== admin.login || !isCorrectPassword) {
    throw createHttpError(400, 'Invalid login or password');
  }

  res.clearCookie('jwt');
  const token = generateToken(admin.id, res);

  const updatedAdmin = Object.fromEntries(
    Object.entries(admin).filter(
      ([key]) => key !== 'login' && key !== 'password',
    ),
  );

  res.status(200).json({
    status: '200',
    message: 'Admin logged in',
    data: {
      user: updatedAdmin,
      token,
    },
  });
};

const logout = async (req: Request, res: Response) => {
  res.clearCookie('jwt');

  res.status(204).end();
};

const deleteAdmin = async (req: DeleteAdminRequest, res: Response) => {
  const { id } = req.params;
  const { ownerEmail, ownerPassword } = req.body;

  if (!id || Array.isArray(id) || !ownerEmail || !ownerPassword) {
    throw createHttpError(
      400,
      'Owner email, password, and user ID are required',
    );
  }

  if (
    ownerEmail !== process.env.OWNER_EMAIL ||
    ownerPassword !== process.env.OWNER_PASSWORD
  ) {
    throw createHttpError(400, 'Invalid owner email or password');
  }

  const admin = await prisma.admin.findUnique({ where: { id } });

  if (!admin) {
    throw createHttpError(404, 'Admin is not found');
  }

  await prisma.admin.delete({ where: { id } });

  res.status(204).end();
};

export { register, login, logout, deleteAdmin };
