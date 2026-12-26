import { Router } from 'express';
import {
  getAllCollectionItems,
  getCollectionItem,
  addColletionItem,
  patchColletionItem,
  deleteCollectionItem,
} from '../controllers/collectionControllers.ts';
import { ctrlWrapper } from '../utilts/ctrlWrapper.ts';

const router = Router();

router.get('/', ctrlWrapper(getAllCollectionItems));

router.get('/:id', ctrlWrapper(getCollectionItem));

router.post('/', ctrlWrapper(addColletionItem));

router.patch('/:id', ctrlWrapper(patchColletionItem));

router.delete('/:id', ctrlWrapper(deleteCollectionItem));

export default router;
