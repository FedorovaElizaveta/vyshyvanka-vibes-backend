import { Router } from 'express';
import {
  register,
  login,
  logout,
  patchUser,
  deleteUser,
} from '../controllers/userAuthControllers.ts';
import { ctrlWrapper } from '../utilts/ctrlWrapper.ts';

const router = Router();

router.post('/register', ctrlWrapper(register));

router.post('/login', ctrlWrapper(login));

router.post('/logout', ctrlWrapper(logout));

router.patch('/:id', ctrlWrapper(patchUser));

router.delete('/:id', ctrlWrapper(deleteUser));

export default router;
