import * as aiService from '../services/aiService.js';
import { sendSuccess } from '../utils/response.js';

export const getCodeFeedback = async (req, res, next) => {
  try {
    const { sourceCode, language, questionDescription } = req.body;
    const feedback = await aiService.generateCodeFeedback({
      sourceCode,
      language,
      questionDescription,
    });
    return sendSuccess(res, 'AI feedback generated successfully', feedback);
  } catch (error) {
    next(error);
  }
};

export const getHint = async (req, res, next) => {
  try {
    const { questionId, historyOfSubmissions } = req.body;
    const hint = await aiService.generateHint(questionId, historyOfSubmissions);
    return sendSuccess(res, 'AI hint generated successfully', hint);
  } catch (error) {
    next(error);
  }
};
