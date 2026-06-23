import * as submissionService from '../services/submissionService.js';
import { sendSuccess } from '../utils/response.js';

export const submitCode = async (req, res, next) => {
  try {
    const userId = req.user.id;
    // Allow for frontend sending { code, language } or { sourceCode, languageId }
    const { questionId, matchId, sourceCode, languageId, code, language } = req.body;
    
    const submission = await submissionService.createAndExecuteSubmission(userId, {
      questionId,
      matchId,
      sourceCode: sourceCode || code,
      languageId: languageId || language,
    });

    return sendSuccess(res, 'Submission received and processing', submission, 202);
  } catch (error) {
    next(error);
  }
};

export const getSubmissionDetails = async (req, res, next) => {
  try {
    const { submissionId } = req.params;
    const submission = await submissionService.getSubmissionById(submissionId);
    return sendSuccess(res, 'Submission details retrieved', submission);
  } catch (error) {
    next(error);
  }
};

export const getSubmissionsForMatch = async (req, res, next) => {
  try {
    const { matchId } = req.params;
    const submissions = await submissionService.getSubmissionsByMatch(matchId);
    return sendSuccess(res, 'Match submissions retrieved', submissions);
  } catch (error) {
    next(error);
  }
};
