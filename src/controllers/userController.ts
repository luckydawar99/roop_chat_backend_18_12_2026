import { Request, Response } from 'express';
import * as chatService from '../services/chatService';
import { toId } from '../utils/validate';

export const getUserChats = async (req: Request, res: Response): Promise<void> => {
  const userId = toId(req.params.userId, 'userId');
  const chats = await chatService.listUserChats(userId);
  res.json({ chats });
};
