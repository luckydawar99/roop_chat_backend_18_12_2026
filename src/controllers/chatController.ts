import { Request, Response } from 'express';
import * as chatService from '../services/chatService';
import { toId, toLimit, toMessageId, toText } from '../utils/validate';

export const createChat = async (req: Request, res: Response): Promise<void> => {
  const userAId = toId(req.body.userAId, 'userAId');
  const userBId = toId(req.body.userBId, 'userBId');
  const chatId = await chatService.createOrGetChat(userAId, userBId);
  res.json({ chatId });
};

export const sendMessage = async (req: Request, res: Response): Promise<void> => {
  const chatId = toId(req.params.chatId, 'chatId');
  const senderId = toId(req.body.senderId, 'senderId');
  const text = toText(req.body.text);
  const message = await chatService.sendMessage(chatId, senderId, text);
  res.status(201).json(message);
};

export const getMessages = async (req: Request, res: Response): Promise<void> => {
  const chatId = toId(req.params.chatId, 'chatId');
  const limit = toLimit(req.query.limit);
  const messages = await chatService.getMessages(chatId, limit);
  res.json({ messages });
};

export const markMessageRead = async (req: Request, res: Response): Promise<void> => {
  const chatId = toId(req.params.chatId, 'chatId');
  const messageId = toMessageId(req.params.messageId);
  const userId = toId(req.body.userId, 'userId');
  await chatService.markMessageRead(chatId, messageId, userId);
  res.json({ success: true });
};

export const updateLastSeen = async (req: Request, res: Response): Promise<void> => {
  const chatId = toId(req.params.chatId, 'chatId');
  const userId = toId(req.body.userId, 'userId');
  const messageId = toMessageId(req.body.messageId);
  await chatService.updateLastSeen(chatId, userId, messageId);
  res.json({ success: true });
};
