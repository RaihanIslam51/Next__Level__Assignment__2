import { Router } from 'express';
import { signup, login } from './auth.controller';
import { catchAsync } from '../../utils/catchAsync';

const router = Router();

router.post('/signup', catchAsync(signup));
router.post('/login', catchAsync(login));

export default router;
