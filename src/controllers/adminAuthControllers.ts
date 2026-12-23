import { type Request, type Response } from 'express';
import { prisma } from '../config/db.ts';
import bcrypt from 'bcryptjs';

const register = async (req: Request, res: Response) => {
  const { login, password, ownerPassword } = req.body;

  if (ownerPassword !== process.env.OWNER_PASSWORD) {
    return res.status(400).json({ error: 'Invalid owner password' });
  }

  const adminExists = await prisma.admin.findUnique({ where: { login } });

  if (adminExists) {
    return res
      .status(400)
      .json({ error: 'Admin with this login already exists' });
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const admin = await prisma.admin.create({
    data: {
      login,
      password: hashedPassword,
    },
  });

  res.status(201).json({
    status: '201',
    message: 'Admin registered',
    data: {
      user: {
        id: admin.id,
        login: admin.login,
        role: admin.role,
      },
    },
  });
};

const login = async (req: Request, res: Response) => {};

const logout = async (req: Request, res: Response) => {};

export { register, login, logout };
