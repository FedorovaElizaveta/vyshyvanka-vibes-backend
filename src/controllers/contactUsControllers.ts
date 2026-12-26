import { type Request, type Response } from 'express';
import { prisma } from '../config/db.ts';
import createHttpError from 'http-errors';

interface AddRequestRequest extends Request {
  body: {
    fullName: string;
    email: string;
    phoneNumber: string;
    text: string;
  };
}

const getAllRequests = async (req: Request, res: Response) => {
  const questions = await prisma.contactUs.findMany({
    orderBy: { createdAt: 'asc' },
  });

  res.status(200).json({
    status: '200',
    message: 'All user requests are returned',
    total: questions.length,
    data: questions,
  });
};

const getRequest = async (req: Request, res: Response) => {
  const { id } = req.params;

  if (!id || Array.isArray(id)) {
    throw createHttpError(400, 'Request ID is required');
  }

  const question = await prisma.contactUs.findUnique({ where: { id } });

  if (!question) {
    throw createHttpError(404, 'User request is not found');
  }

  res.status(200).json({
    status: '200',
    message: 'User request is returned',
    data: question,
  });
};

const addRequest = async (req: AddRequestRequest, res: Response) => {
  const { fullName, email, phoneNumber, text } = req.body;

  const requestExists = await prisma.contactUs.findUnique({ where: { email } });

  if (requestExists) {
    throw createHttpError(400, 'This user has already contacted support');
  }

  const request = await prisma.contactUs.create({
    data: { fullName, email, phoneNumber, text },
  });

  res.status(201).json({
    status: '201',
    message: 'User request is created',
    data: request,
  });
};

const deleteRequest = async (req: Request, res: Response) => {
  const { id } = req.params;

  if (!id || Array.isArray(id)) {
    throw createHttpError(400, 'Request ID is required');
  }

  const question = await prisma.contactUs.findUnique({ where: { id } });

  if (!question) {
    throw createHttpError(404, 'User request is not found');
  }

  await prisma.contactUs.delete({ where: { id } });

  res.status(204).end();
};

export { getAllRequests, getRequest, addRequest, deleteRequest };
