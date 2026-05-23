import { Router } from 'express';
import { createIssue, getIssues, getIssue, updateIssue, deleteIssue } from './issues.controller';
import { authenticate, authorizeRoles } from '../../middleware/auth.middleware';
import { catchAsync } from '../../utils/catchAsync';

const router = Router();

router.post('/', authenticate, catchAsync(createIssue));
router.get('/', catchAsync(getIssues));
router.get('/:id', catchAsync(getIssue));
router.patch('/:id', authenticate, catchAsync(updateIssue));
router.delete('/:id', authenticate, authorizeRoles('maintainer'), catchAsync(deleteIssue));

export default router;
