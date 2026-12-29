import type { Admin, Prisma } from '@prisma/client';

type User = Prisma.UserGetPayload<{
  include: {
    orders: true;
    customOrders: true;
  };
}>;

declare global {
  namespace Express {
    interface Request {
      admin?: Admin;
      user?: User;
    }
  }
}

export {};
