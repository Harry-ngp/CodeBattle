import * as questionService from '../services/questionService.js';
import { sendSuccess } from '../utils/response.js';

export const getAllQuestions = async (req, res, next) => {
  try {
    const { difficulty, tags } = req.query;
    const questions = await questionService.listQuestions({ difficulty, tags });
    return sendSuccess(res, 'Questions retrieved successfully', questions);
  } catch (error) {
    next(error);
  }
};

export const getQuestionById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const question = await questionService.findQuestionById(id);
    return sendSuccess(res, 'Question details retrieved', question);
  } catch (error) {
    next(error);
  }
};

export const createQuestion = async (req, res, next) => {
  try {
    // Admin only check can be handled by middleware
    const questionData = req.body;
    const newQuestion = await questionService.addQuestion(questionData);
    return sendSuccess(res, 'Question created successfully', newQuestion, 201);
  } catch (error) {
    next(error);
  }
};
