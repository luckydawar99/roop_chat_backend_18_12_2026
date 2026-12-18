import { Router } from 'express';
import * as userController from '../controllers/userController';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

router.get('/:userId/chats', asyncHandler(userController.getUserChats));

export default router;
