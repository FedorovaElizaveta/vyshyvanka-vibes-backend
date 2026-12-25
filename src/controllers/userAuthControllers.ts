import { type Request, type Response } from 'express';
import { prisma } from '../config/db.ts';
import bcrypt from 'bcryptjs';
import { generateToken } from '../utilts/generateToken.ts';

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

const register = async (req: RegisterRequest, res: Response) => {
  const { name, email, phoneNumber, password } = req.body;

  if (!name || !email || !phoneNumber || !password) {
    return res.status(400).json({
      error:
        'Invalid values. Values expected for: name, email, phone number, password',
    });
  }

  const userExists = await prisma.user.findUnique({ where: { email } });

  if (userExists) {
    return res
      .status(400)
      .json({ error: 'User with this email already exists' });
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

  res.status(201).json({
    status: '201',
    message: 'User registred',
    data: {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phoneNumber: user.phoneNumber,
        orders: user.orders,
        customOrders: user.customOrders,
      },
      token,
    },
  });
};

const login = async (req: LoginRequest, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      error: 'Invalid values. Values expected for: email, password',
    });
  }

  const user = await prisma.user.findUnique({
    where: { email },
    include: {
      orders: true,
      customOrders: true,
    },
  });

  if (!user) {
    return res.status(404).json({ error: 'Cannot find user with this email' });
  }

  const isCorrectPassword = await bcrypt.compare(password, user.password);

  if (!isCorrectPassword) {
    return res.status(400).json({ error: 'Invalid email or password' });
  }

  res.clearCookie('jwt');
  const token = generateToken(user.id, res);

  res.status(200).json({
    status: '200',
    message: 'User logged in',
    data: {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phoneNumber: user.phoneNumber,
        orders: user.orders,
        customOrders: user.customOrders,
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
