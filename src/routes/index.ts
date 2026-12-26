import { Router } from 'express';
import userAuthRoutes from './userAuthRoutes.ts';
import adminAuthRoutes from './adminAuthRoutes.ts';
import collectionRoutes from './collectionRoutes.ts';

const router = Router();

router.use('/admin/auth', adminAuthRoutes);
router.use('/admin/collection', collectionRoutes);

router.use('/auth', userAuthRoutes);

export default router;
