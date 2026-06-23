import * as chatService from '../services/chatService.js';
import { sendSuccess } from '../utils/response.js';

export const getRoomMessages = async (req, res, next) => {
  try {
    const { roomId } = req.params;
    const { limit, beforeTimestamp } = req.query;
    const messages = await chatService.getMessages(roomId, { limit, beforeTimestamp });
    return sendSuccess(res, 'Chat history retrieved', messages);
  } catch (error) {
    next(error);
  }
};

export const sendMessageToRoom = async (req, res, next) => {
  try {
    const senderId = req.user.id;
    const { roomId } = req.params;
    const { content } = req.body;
    const message = await chatService.saveMessage(roomId, senderId, content);
    return sendSuccess(res, 'Message sent successfully', message, 201);
  } catch (error) {
    next(error);
  }
};
