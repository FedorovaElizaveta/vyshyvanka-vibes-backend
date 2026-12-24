import { Router } from 'express';
import userAuthRoutes from './userAuthRoutes.ts';
import adminAuthRoutes from './adminAuthRoutes.ts';

const router = Router();

router.use('/admin/auth', adminAuthRoutes);

router.use('/auth', userAuthRoutes);

router.get('/', (req, res) => {
  res.status(200).json({ message: 'Success' });
});

export default router;
