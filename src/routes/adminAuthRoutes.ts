import { Router } from 'express';
import {
  register,
  login,
  logout,
} from '../controllers/adminAuthControllers.ts';
import { ctrlWrapper } from '../utilts/ctrlWrapper.ts';

const router = Router();

router.post('/register', ctrlWrapper(register));

router.post('/login', ctrlWrapper(login));

router.post('/logout', ctrlWrapper(logout));

export default router;
