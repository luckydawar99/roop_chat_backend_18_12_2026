import { Router } from 'express';
import * as chatController from '../controllers/chatController';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

router.post('/create', asyncHandler(chatController.createChat));
router.post('/:chatId/message/send', asyncHandler(chatController.sendMessage));
router.get('/:chatId/messages', asyncHandler(chatController.getMessages));
router.post('/:chatId/message/:messageId/read', asyncHandler(chatController.markMessageRead));
router.post('/:chatId/lastseen', asyncHandler(chatController.updateLastSeen));

export default router;
