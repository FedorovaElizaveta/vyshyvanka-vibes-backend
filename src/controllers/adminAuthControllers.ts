import { type Request, type Response } from 'express';
import { prisma } from '../config/db.ts';
import bcrypt from 'bcryptjs';
import { generateToken } from '../utilts/generateToken.ts';

interface RegisterRequest extends Request {
  body: {
    email: string;
    login: string;
    password: string;
    ownerPassword: string;
  };
}

interface LoginRequest extends Request {
  body: {
    email: string;
    login: string;
    password: string;
  };
}

const register = async (req: RegisterRequest, res: Response) => {
  const { email, login, password, ownerPassword } = req.body;

  console.log(email, login, password, ownerPassword);

  if (!email || !login || !password || !ownerPassword) {
    return res.status(400).json({
      error:
        'Invalid values. Values expected for: email, login, password, owner password',
    });
  }

  if (ownerPassword !== process.env.OWNER_PASSWORD) {
    return res.status(400).json({ error: 'Invalid owner password' });
  }

  const adminExists = await prisma.admin.findUnique({ where: { email } });

  if (adminExists) {
    return res
      .status(400)
      .json({ error: 'Admin with this email already exists' });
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

  res.status(201).json({
    status: '201',
    message: 'Admin registered',
    data: {
      user: {
        id: admin.id,
        login: admin.login,
        role: admin.role,
      },
      token,
    },
  });
};

const login = async (req: LoginRequest, res: Response) => {
  const { email, login, password } = req.body;

  if (!email || !login || !password) {
    return res.status(400).json({
      error: 'Invalid values. Values expected for: email, login, password',
    });
  }

  const admin = await prisma.admin.findUnique({ where: { email } });

  if (!admin) {
    return res
      .status(404)
      .json({ error: 'Admin with this email is not found' });
  }

  const isCorrectPassword = await bcrypt.compare(password, admin.password);

  if (login !== admin.login || !isCorrectPassword) {
    return res.status(400).json({ error: 'Invalid login or password' });
  }

  res.clearCookie('jwt');
  const token = generateToken(admin.id, res);

  res.status(200).json({
    status: '200',
    message: 'Admin logged in',
    data: {
      user: {
        id: admin.id,
        email: admin.email,
      },
      token,
    },
  });
};

const logout = async (req: Request, res: Response) => {
  res.clearCookie('jwt');

  res.status(204).end();
};

export { register, login, logout };
