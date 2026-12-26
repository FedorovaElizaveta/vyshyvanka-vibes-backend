import { Router } from 'express';
import userAuthRoutes from './userAuthRoutes.ts';
import adminAuthRoutes from './adminAuthRoutes.ts';
import collectionRoutes from './collectionRoutes.ts';
import contactUsRoutes from './contactUsRoutes.ts';

const router = Router();

router.use('/admin/', adminAuthRoutes);
router.use('/admin/collection', collectionRoutes);

router.use('/user', userAuthRoutes);
router.use('/contactUs', contactUsRoutes);

export default router;
