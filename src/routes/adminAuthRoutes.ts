import { Router } from 'express';
import {
  register,
  login,
  logout,
  deleteAdmin,
} from '../controllers/adminAuthControllers.ts';
import { ctrlWrapper } from '../utilts/ctrlWrapper.ts';

const router = Router();

router.post('/register', ctrlWrapper(register));

router.post('/login', ctrlWrapper(login));

router.post('/logout', ctrlWrapper(logout));

router.delete('/:id', ctrlWrapper(deleteAdmin));

export default router;
