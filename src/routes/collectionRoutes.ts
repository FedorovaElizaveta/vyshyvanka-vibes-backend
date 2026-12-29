import { Router } from 'express';
import {
  getAllCollectionItems,
  getCollectionItem,
  addColletionItem,
  patchColletionItem,
  deleteCollectionItem,
} from '../controllers/collectionControllers.ts';
import { ctrlWrapper } from '../utilts/ctrlWrapper.ts';
import { adminAuthMiddleware } from '../middleware/adminAuthMiddleware.ts';

const router = Router();

router.get('/', ctrlWrapper(getAllCollectionItems));

router.get('/:id', ctrlWrapper(getCollectionItem));

router.post('/', adminAuthMiddleware, ctrlWrapper(addColletionItem));

router.patch('/:id', adminAuthMiddleware, ctrlWrapper(patchColletionItem));

router.delete('/:id', adminAuthMiddleware, ctrlWrapper(deleteCollectionItem));

export default router;
