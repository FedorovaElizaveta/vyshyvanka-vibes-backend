import { type Request, type Response } from 'express';
import { prisma } from '../config/db.ts';
import createHttpError from 'http-errors';

interface AddItemRequest extends Request {
  body: {
    name: string;
    price: number;
    photo: string;
    description: string;
    size: 'XS' | 'S' | 'M' | 'L' | 'XL';
  };
}

interface PatchItemRequest extends Request {
  body: {
    name?: string;
    price?: number;
    photo?: string;
    description?: string;
    size?: 'XS' | 'S' | 'M' | 'L' | 'XL';
  };
}

const getAllCollectionItems = async (req: Request, res: Response) => {
  const items = await prisma.collection.findMany({
    include: { reviews: true },
    orderBy: { createdAt: 'asc' },
  });

  res.status(200).json({
    status: '200',
    message: 'All collection items are returned',
    total: items.length,
    data: items,
  });
};

const getCollectionItem = async (req: Request, res: Response) => {
  const { id } = req.params;

  if (!id || Array.isArray(id)) {
    throw createHttpError(400, 'Collection item ID is required');
  }

  const item = await prisma.collection.findUnique({
    where: { id },
    include: { reviews: true },
  });

  if (!item) {
    throw createHttpError(404, 'Collection item is not found');
  }

  res.status(200).json({
    status: '200',
    message: 'Collection item is returned',
    data: item,
  });
};

const addColletionItem = async (req: AddItemRequest, res: Response) => {
  const { name, price, photo, description, size } = req.body;

  const item = await prisma.collection.create({
    data: { name, price, photo, description, size },
    include: { reviews: true },
  });

  res.status(201).json({
    status: '200',
    message: 'Collection item is created',
    data: item,
  });
};

const patchColletionItem = async (req: PatchItemRequest, res: Response) => {
  const { id } = req.params;
  const data = { ...req.body };

  if (!id || Array.isArray(id)) {
    throw createHttpError(400, 'Collection item ID is required');
  }

  const item = await prisma.collection.findUnique({ where: { id } });

  if (!item) {
    throw createHttpError(404, 'Collection item is not found');
  }

  const patchedItem = await prisma.collection.update({
    data,
    where: { id },
    include: { reviews: true },
  });

  res.status(200).json({
    status: '200',
    message: 'Collection item is updated',
    data: patchedItem,
  });
};

const deleteCollectionItem = async (req: Request, res: Response) => {
  const { id } = req.params;

  if (!id || Array.isArray(id)) {
    throw createHttpError(400, 'Collection item ID is required');
  }

  const item = await prisma.collection.findUnique({ where: { id } });

  if (!item) {
    throw createHttpError(404, 'Collection item is not found');
  }

  await prisma.collection.delete({ where: { id } });

  res.status(204).end();
};

export {
  getAllCollectionItems,
  getCollectionItem,
  addColletionItem,
  patchColletionItem,
  deleteCollectionItem,
};
