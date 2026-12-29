import { type Request, type Response } from 'express';
import { prisma } from '../config/db.ts';
import bcrypt from 'bcryptjs';
import { generateToken } from '../utilts/generateToken.ts';
import createHttpError from 'http-errors';

interface RegisterRequest extends Request {
  body: {
    name: string;
    email: string;
    phoneNumber: string;
    password: string;
  };
}

interface LoginRequest extends Request {
  body: {
    email: string;
    password: string;
  };
}

interface PatchUserRequest extends Request {
  body: {
    name: string;
    email: string;
    phoneNumber: string;
    password: string;
  };
}

const register = async (req: RegisterRequest, res: Response) => {
  const { name, email, phoneNumber, password } = req.body;

  if (!name || !email || !phoneNumber || !password) {
    throw createHttpError(
      400,
      'Name, email, phone number, and password are required',
    );
  }

  const userExists = await prisma.user.findUnique({ where: { email } });

  if (userExists) {
    throw createHttpError(400, 'User with the provided email already exists');
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const user = await prisma.user.create({
    data: {
      name,
      email,
      phoneNumber,
      password: hashedPassword,
    },
    include: {
      orders: true,
      customOrders: true,
    },
  });

  const token = generateToken(user.id, res);

  const updatedUser = Object.fromEntries(
    Object.entries(user).filter(([key]) => key !== 'password'),
  );

  res.status(201).json({
    status: '201',
    message: 'User registred',
    data: {
      user: updatedUser,
      token,
    },
  });
};

const login = async (req: LoginRequest, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw createHttpError(400, 'Email and password are required');
  }

  const user = await prisma.user.findUnique({
    where: { email },
    include: {
      orders: true,
      customOrders: true,
    },
  });

  if (!user) {
    throw createHttpError(404, 'User with the provided email is not found');
  }

  const isCorrectPassword = await bcrypt.compare(password, user.password);

  if (!isCorrectPassword) {
    throw createHttpError(400, 'Invalid email or password');
  }

  res.clearCookie('jwt');
  const token = generateToken(user.id, res);

  const updatedUser = Object.fromEntries(
    Object.entries(user).filter(([key]) => key !== 'password'),
  );

  res.status(200).json({
    status: '200',
    message: 'User logged in',
    data: {
      user: updatedUser,
      token,
    },
  });
};

const logout = async (req: Request, res: Response) => {
  res.clearCookie('jwt');

  res.status(204).end();
};

const patchUser = async (req: PatchUserRequest, res: Response) => {
  const { id } = req.params;
  const data = { ...req.body };

  if (!id || Array.isArray(id)) {
    throw createHttpError(400, 'Collection item ID is required');
  }

  const user = await prisma.user.findUnique({ where: { id } });

  if (!user) {
    throw createHttpError(404, 'User is not found');
  }

  const patchedUser = await prisma.user.update({
    data,
    where: { id },
    include: { orders: true, customOrders: true },
  });

  const updatedUser = Object.fromEntries(
    Object.entries(patchedUser).filter(([key]) => key !== 'password'),
  );

  res.status(200).json({
    status: '200',
    message: 'User info is updated',
    data: updatedUser,
  });
};

const deleteUser = async (req: Request, res: Response) => {
  const { id } = req.params;

  if (!id || Array.isArray(id)) {
    throw createHttpError(400, 'Collection item ID is required');
  }

  const user = await prisma.user.findUnique({ where: { id } });

  if (!user) {
    throw createHttpError(404, 'User is not found');
  }

  await prisma.user.delete({ where: { id } });

  res.status(204).end();
};

export { register, login, logout, patchUser, deleteUser };
