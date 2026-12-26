import { Router } from 'express';
import { ctrlWrapper } from '../utilts/ctrlWrapper.ts';
import {
  getAllRequests,
  getRequest,
  addRequest,
  deleteRequest,
} from '../controllers/contactUsControllers.ts';

const router = Router();

router.get('/', ctrlWrapper(getAllRequests));

router.get('/:id', ctrlWrapper(getRequest));

router.post('/', ctrlWrapper(addRequest));

router.delete('/:id', ctrlWrapper(deleteRequest));

export default router;
